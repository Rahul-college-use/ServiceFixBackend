// controllers/otpController.js
const Otp = require('../models/OtpSchema');
const User = require('../models/UserSchema');
const Worker = require('../models/WorkerSchema');
const { sendEmail } = require('../utils/notify');

// 1. Send OTP to Email only (with parallel email/mobile check + 2-min cooldown)

const crypto = require('crypto');

exports.sendOtp = async (req, res) => {
    try {
        const { email, mobile } = req.body;

        // 1. Input validation
        if (!email || !mobile) {
            return res.status(400).json({
                success: false,
                message: 'Email and mobile number are required.'
            });
        }

        const cleanEmail = String(email).trim().toLowerCase();
        const cleanMobile = String(mobile).replace(/\s+/g, '');

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const mobileRegex = /^[6-9]\d{9}$/;

        if (!emailRegex.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email address.'
            });
        }

        if (!mobileRegex.test(cleanMobile)) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid 10-digit mobile number.'
            });
        }

        // 2. Check existing User, Worker and OTP
        const [existingUser, existingWorker, existingOtp] =
            await Promise.all([
                User.findOne({
                    $or: [
                        { email: cleanEmail },
                        { mobile: cleanMobile }
                    ]
                }),

                Worker.findOne({
                    $or: [
                        { email: cleanEmail },
                        { mobile: cleanMobile }
                    ]
                }),

                Otp.findOne({
                    identifier: cleanEmail
                }).sort({ createdAt: -1 })
            ]);

        // 3. Duplicate account validation
        if (existingUser || existingWorker) {
            const matched = existingUser || existingWorker;

            const isEmailRegistered =
                matched.email?.toLowerCase() === cleanEmail;

            return res.status(409).json({
                success: false,
                message: isEmailRegistered
                    ? 'This email is already registered.'
                    : 'This mobile number is already registered.'
            });
        }

        // 4. OTP resend cooldown (120 seconds)
        if (existingOtp) {
            const elapsedSeconds =
                (Date.now() - existingOtp.createdAt.getTime()) / 1000;

            const cooldown = 120;

            if (elapsedSeconds < cooldown) {
                const remainingSeconds = Math.ceil(
                    cooldown - elapsedSeconds
                );

                return res.status(429).json({
                    success: false,
                    message: `Please wait ${remainingSeconds} seconds before requesting a new OTP.`,
                    retryAfter: remainingSeconds
                });
            }
        }

        // 5. Generate cryptographically secure OTP
        const otpCode = crypto.randomInt(100000, 1000000).toString();

        // 6. Save OTP
        await Otp.deleteMany({
            identifier: cleanEmail
        });

        await Otp.create({
            identifier: cleanEmail,
            otp: otpCode
        });

        // 7. Send verification email
        const subject = 'QuickFix - Email Verification';

        const message = `
            Hello,

            Your QuickFix verification OTP is: ${otpCode}

            This OTP is valid for 10 minutes.

            Please do not share this OTP with anyone.

            Regards,
            QuickFix Team
        `;

        await sendEmail(cleanEmail, subject, message);

        // 8. Success response
        return res.status(200).json({
            success: true,
            message: 'Verification OTP sent successfully to your email.'
        });

    } catch (error) {
        console.error('Send OTP Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to send OTP. Please try again later.'
        });
    }
};


// 2. Verify OTP
exports.verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: 'Email aur OTP dono zaroori hain.'
            });
        }

        const cleanEmail = email.toLowerCase().trim();
        const record = await Otp.findOne({
            identifier: cleanEmail,
            otp: otp.toString().trim()
        });

        if (!record) {
            return res.status(400).json({
                success: false,
                message: 'Galat ya expire OTP!'
            });
        }

        await Otp.deleteMany({ identifier: cleanEmail });

        return res.status(200).json({
            success: true,
            message: 'OTP verify ho gaya!'
        });
    } catch (error) {
        console.error('Error in verifyOtp:', error);
        return res.status(500).json({
            success: false,
            message: 'OTP verify karne me samasya aayi.',
            error: error.message
        });
    }
};