// models/ComplaintSchema.js
const mongoose = require('mongoose');

const ComplaintSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, required: true, trim: true },
    userEmail: { type: String, required: true, lowercase: true, trim: true },
    userMobile: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: {
        type: String,
        enum: ['Open', 'Resolved'],
        default: 'Open'
    },
    date: {
        type: String,
        default: () => new Date().toISOString().slice(0, 10)
    }
}, { timestamps: true });

module.exports = mongoose.model('Complaint', ComplaintSchema);