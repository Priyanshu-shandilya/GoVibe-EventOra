
const User = require('../models/User');
const OTP = require('../models/OTP');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { sendOTPEmail } = require('../utils/email');

const ACTION = 'account_verification';
const OTP_EXPIRY = 5 * 60 * 1000;

// Generate six-digit OTP
const generateOTP = () => {
    return crypto.randomInt(100000, 1000000).toString();
};

// Generate JWT token
const generateToken = (id, role) => {
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is missing');
    }

    return jwt.sign(
        { id, role },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
    );
};

// Validate input
const isText = (...values) =>
    values.every(value =>
        typeof value === 'string' && value.trim() !== ''
    );

const normalizeEmail = email => email.trim().toLowerCase();

// Send verification OTP
const sendVerificationOTP = async (email) => {
    const otp = generateOTP();

    await OTP.deleteMany({
        email,
        action: ACTION
    });

    await OTP.create({
        email,
        otp,
        action: ACTION,
        expiresAt: new Date(Date.now() + OTP_EXPIRY)
    });

    try {
        await sendOTPEmail(email, otp, ACTION);
        console.log('Verification OTP sent:', email);
    } catch (error) {
        await OTP.deleteMany({
            email,
            action: ACTION
        });

        console.error('OTP EMAIL ERROR:', error.message);
        throw error;
    }
};

// User response with JWT
const userResponse = (user) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    token: generateToken(user._id, user.role)
});

// Server error handler
const serverError = (res, label, error) => {
    console.error(`${label} ERROR:`, error);

    return res.status(500).json({
        message: 'Something went wrong. Please try again.'
    });
};

// ==========================================
// REGISTER
// ==========================================

exports.register = async (req, res) => {
    let createdUser = null;

    try {
        let { name, email, password } = req.body;

        if (!isText(name, email, password)) {
            return res.status(400).json({
                message: 'Name, email and password are required'
            });
        }

        name = name.trim();
        email = normalizeEmail(email);

        if (!/^\S+@\S+\.\S+$/.test(email)) {
            return res.status(400).json({
                message: 'Invalid email address'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters'
            });
        }

        let user = await User.findOne({ email });

        if (user && user.isVerified) {
            return res.status(400).json({
                message: 'User already exists. Please login.'
            });
        }

        // Create new user if one does not exist
        if (!user) {
            const hashedPassword = await bcrypt.hash(password, 10);

            user = await User.create({
                name,
                email,
                password: hashedPassword,
                role: 'user',
                isVerified: false
            });

            createdUser = user;
        }

        // Send OTP
        try {
            await sendVerificationOTP(user.email);
        } catch (error) {
            if (createdUser) {
                await User.deleteOne({ _id: createdUser._id });
            }

            return res.status(502).json({
                message: 'Unable to send OTP. Please try again.'
            });
        }

        return res.status(201).json({
            message: 'OTP sent successfully. Please check your email.',
            email: user.email,
            needsVerification: true
        });

    } catch (error) {
        return serverError(res, 'REGISTER', error);
    }
};

// ==========================================
// LOGIN
// ==========================================

exports.login = async (req, res) => {
    try {
        let { email, password } = req.body;

        if (!isText(email, password)) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        email = normalizeEmail(email);

        const user = await User.findOne({ email });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(400).json({
                message: 'Invalid email or password'
            });
        }

        // Unverified user must verify email first
        if (!user.isVerified && user.role !== 'admin') {
            try {
                await sendVerificationOTP(user.email);
            } catch (error) {
                return res.status(502).json({
                    message: 'Unable to send verification OTP.'
                });
            }

            return res.status(403).json({
                message: 'Account not verified. OTP sent.',
                needsVerification: true,
                email: user.email
            });
        }

        // Verified user gets JWT
        return res.json(userResponse(user));

    } catch (error) {
        return serverError(res, 'LOGIN', error);
    }
};

// ==========================================
// VERIFY OTP
// ==========================================

exports.verifyOTP = async (req, res) => {
    try {
        let { email, otp } = req.body;

        if (!isText(email, otp)) {
            return res.status(400).json({
                message: 'Email and OTP are required'
            });
        }

        email = normalizeEmail(email);
        otp = otp.trim();

        if (!/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                message: 'Enter a valid six-digit OTP'
            });
        }

        const validOTP = await OTP.findOne({
            email,
            otp,
            action: ACTION,
            expiresAt: { $gt: new Date() }
        });

        if (!validOTP) {
            return res.status(400).json({
                message: 'Invalid or expired OTP'
            });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        if (user.isVerified) {
            await OTP.deleteMany({ email, action: ACTION });

            return res.status(400).json({
                message: 'Account already verified. Please login.'
            });
        }

        // Delete OTP so it cannot be reused
        const consumedOTP = await OTP.findOneAndDelete({
            _id: validOTP._id,
            expiresAt: { $gt: new Date() }
        });

        if (!consumedOTP) {
            return res.status(400).json({
                message: 'OTP expired or already used'
            });
        }

        // Verify account
        user.isVerified = true;
        await user.save();

        await OTP.deleteMany({
            email,
            action: ACTION
        });

        // Return JWT after successful verification
        return res.json({
            message: 'Email verified successfully!',
            ...userResponse(user)
        });

    } catch (error) {
        return serverError(res, 'VERIFY OTP', error);
    }
};
