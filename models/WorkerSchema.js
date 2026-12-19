// models/WorkerSchema.js
const mongoose = require('mongoose');

const WorkerSchema = new mongoose.Schema({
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
    mobile: {
        type: String,
        required: true,
        unique: true
    },
    address: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    },
    role: {
        type: String,
        default: 'worker'
    },
    skills: {
        type: [String],
        required: true
    },
    experience: {
        type: String,
        required: true
    },
    bio: {
        type: String,
        default: ''
    },
    approved: {
        type: Boolean,
        default: false
    },
    fcmToken: {
        type: [String],
        default: [],
    },
}, { timestamps: true });

module.exports = mongoose.model('Worker', WorkerSchema);