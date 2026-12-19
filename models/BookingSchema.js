// models/BookingSchema.js
const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, required: true, trim: true },
    userEmail: { type: String, required: true, lowercase: true, trim: true },
    userMobile: { type: String, required: true, trim: true },
    userAddress: { type: String, required: true, trim: true },
    problemNote: { type: String, default: '', trim: true },
    service: { type: String, required: true, trim: true },
    workerName: { type: String, required: true, trim: true },
    workerMobile: { type: String, required: true, trim: true },
    status: {
        type: String,
        enum: ['Requested', 'Completed', 'Cancelled'],
        default: 'Requested'
    },
    date: {
        type: String,
        default: () => new Date().toISOString().slice(0, 10)
    }
}, { timestamps: true });

module.exports = mongoose.model('Booking', BookingSchema);