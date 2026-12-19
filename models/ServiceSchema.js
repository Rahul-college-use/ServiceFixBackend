// models/ServiceSchema.js
const mongoose = require('mongoose');

const ServiceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    icon: {
        type: String,
        enum: ['zap', 'droplets', 'wrench', 'hammer'],
        default: 'wrench'
    }
}, { timestamps: true });

module.exports = mongoose.model('Service', ServiceSchema);