// models/UserSchema.js
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    address: {
        type: String,
        required: true
    },
    mobile: {
        type: String,
        required: true,
        unique: true, // duplicate mobile number rokne ke liye
        trim: true
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    },
    role: {
        type: String,
        enum: ['user', 'worker', 'admin'], // 'admin' add kiya gaya
        default: 'user'
    },
    isVerified: {
        type: Boolean,
        default: false // OTP verify hone ke baad true hoga
    },
    fcmToken: {
        type: [String],
        default: [],
    },
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);