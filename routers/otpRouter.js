// routers/otpRouter.js
const express = require('express');
const router = express.Router();
const { sendOtp, verifyOtp } = require('../controllers/otpController');

// Send OTP to Email & WhatsApp
router.post('/send', sendOtp);

// Verify OTP
router.post('/verify', verifyOtp);

module.exports = router;