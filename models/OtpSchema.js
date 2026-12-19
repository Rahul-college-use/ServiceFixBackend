// models/OtpSchema.js
const mongoose = require('mongoose');

const OtpSchema = new mongoose.Schema({
    identifier: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },
    otp: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 600 // 10 minutes (600 seconds) baad MongoDB isse auto-delete kar dega
    }
});

module.exports = mongoose.model('Otp', OtpSchema);