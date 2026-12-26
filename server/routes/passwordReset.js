// Backend: server/routes/passwordReset.js
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { sendOTPEmail } = require('../utils/email');
const User = require('../models/User'); // change if your user model is elsewhere

const router = express.Router();

const resetSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    otpHash: String,
    tokenHash: String,
    attempts: { type: Number, default: 0 },
    sentAt: Date,
    expiresAt: { type: Date, expires: 0 }, // MongoDB removes old records
});
const PasswordReset = mongoose.models.PasswordReset || mongoose.model('PasswordReset', resetSchema);

const hash = (value) => crypto.createHash('sha256').update(value).digest('hex');
const clean = (email) => String(email || '').trim().toLowerCase();

// 1. Send OTP
router.post('/forgot-password', async (req, res) => {
    try {
        const email = clean(req.body.email);
        if (!email) return res.status(400).json({ message: 'Email is required' });

        const old = await PasswordReset.findOne({ email });
        if (old && Date.now() - old.sentAt < 60 * 1000) {
            return res.status(429).json({ message: 'Please wait a minute before asking for another code' });
        }

        const otp = String(crypto.randomInt(100000, 1000000));
        await PasswordReset.findOneAndUpdate(
            { email },
            { otpHash: hash(otp), tokenHash: null, attempts: 0, sentAt: new Date(), expiresAt: new Date(Date.now() + 5 * 60 * 1000) },
            { upsert: true }
        );

        const user = await User.findOne({ email }).collation({ locale: 'en', strength: 2 });
        if (user) {
            await sendOTPEmail(user.email, otp, 'password_reset'); // wait, or Vercel may stop before it sends
        }

        // Same reply either way, so nobody can find out who has an account
        res.json({ message: 'If that email is registered, a code has been sent' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Could not send the code' });
    }
});

// 2. Verify OTP (maximum 5 tries)
router.post('/verify-reset-otp', async (req, res) => {
    try {
        const email = clean(req.body.email);
        const record = await PasswordReset.findOneAndUpdate(
            { email, attempts: { $lt: 5 }, expiresAt: { $gt: new Date() } },
            { $inc: { attempts: 1 } },
            { new: true }
        );
        if (!record || record.otpHash !== hash(String(req.body.otp || ''))) {
            return res.status(400).json({ message: 'Wrong or expired code' });
        }

        const resetToken = crypto.randomBytes(32).toString('hex');
        record.otpHash = null;
        record.tokenHash = hash(resetToken);
        record.expiresAt = new Date(Date.now() + 10 * 60 * 1000);
        await record.save();
        res.json({ resetToken });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Verification failed' });
    }
});

// 3. Save the new password
router.post('/reset-password', async (req, res) => {
    try {
        const email = clean(req.body.email);
        const password = String(req.body.password || '');
        if (password.length < 8) return res.status(400).json({ message: 'Use at least 8 characters' });

        // Deleting the record here means each token works only once
        const record = await PasswordReset.findOneAndDelete({
            email,
            tokenHash: hash(String(req.body.resetToken || '')),
            expiresAt: { $gt: new Date() },
        });
        const user = record && await User.findOne({ email }).collation({ locale: 'en', strength: 2 });
        if (!user) return res.status(400).json({ message: 'Session expired. Please start again' });

        // updateOne skips save hooks, so the password is hashed only once
        await User.updateOne({ _id: user._id }, { password: await bcrypt.hash(password, 10) });
        res.json({ message: 'Password updated' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Could not update the password' });
    }
});

module.exports = router;