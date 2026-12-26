const User = require('../models/User');
const OTP = require('../models/OTP');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { sendOTPEmail } = require('../utils/email');

const ACTION = 'account_verification';

const generateOTP = () => crypto.randomInt(100000, 1000000).toString();

const generateToken = (id, role) =>
    jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '30d' });

// Rejects missing values and objects such as { "$ne": null }
const isText = (...values) => values.every(v => typeof v === 'string' && v.trim() !== '');

const sendVerificationOTP = async (email) => {
    const otp = generateOTP();
    await OTP.deleteMany({ email, action: ACTION });
    await OTP.create({ email, otp, action: ACTION });
    await sendOTPEmail(email, otp, ACTION);
};

const userResponse = (user) => ({
    _id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    token: generateToken(user.id, user.role)
});

const serverError = (res, label, error) => {
    console.error(`${label} ERROR:`, error);
    res.status(500).json({ message: 'Server Error' });
};

exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!isText(name, email, password)) {
            return res.status(400).json({ message: 'Name, email and password are required' });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: 'User already exists' });

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'user',
            isVerified: false
        });

        await sendVerificationOTP(user.email);

        res.status(201).json({ message: 'OTP sent to email. Please verify.', email: user.email });
    } catch (error) {
        serverError(res, 'REGISTER', error);
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!isText(email, password)) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const user = await User.findOne({ email });
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        if (!user.isVerified && user.role !== 'admin') {
            await sendVerificationOTP(user.email);
            return res.status(403).json({
                message: 'Account not verified',
                needsVerification: true,
                email: user.email
            });
        }

        res.json(userResponse(user));
    } catch (error) {
        serverError(res, 'LOGIN', error);
    }
};

exports.verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;
        if (!isText(email, otp)) {
            return res.status(400).json({ message: 'Email and OTP are required' });
        }

        const validOTP = await OTP.findOne({ email, otp, action: ACTION });
        if (!validOTP) return res.status(400).json({ message: 'Invalid or expired OTP' });

        const user = await User.findOneAndUpdate(
            { email },
            { isVerified: true },
            { returnDocument: 'after' }
        );
        if (!user) return res.status(404).json({ message: 'User not found' });

        const response = userResponse(user); // create the token before deleting the OTP
        await OTP.deleteOne({ _id: validOTP._id });

        res.json(response);
    } catch (error) {
        serverError(res, 'VERIFY OTP', error);
    }
};