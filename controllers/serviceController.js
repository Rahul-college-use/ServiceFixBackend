// controllers/serviceController.js
const Service = require('../models/ServiceSchema');

// 1. Get All Services (Public)
exports.getServices = async (req, res) => {
    try {
        const services = await Service.find().sort({ createdAt: 1 });
        return res.status(200).json({
            success: true,
            data: services
        });
    } catch (error) {
        console.error('Error in getServices:', error);
        return res.status(500).json({
            success: false,
            message: 'Services load karne me samasya aayi.',
            error: error.message
        });
    }
};

// 2. Add New Service (Admin only)
exports.addService = async (req, res) => {
    try {
        const { name, description, icon } = req.body;

        if (!name || !description) {
            return res.status(400).json({
                success: false,
                message: 'Service name aur description dono zaroori hain.'
            });
        }

        const existing = await Service.findOne({
            name: { $regex: new RegExp(`^${name.trim()}$`, 'i') }
        });

        if (existing) {
            return res.status(409).json({
                success: false,
                message: 'Yeh service pehle se maujood hai.'
            });
        }

        const newService = await Service.create({
            name: name.trim(),
            description: description.trim(),
            icon: icon || 'wrench'
        });

        return res.status(201).json({
            success: true,
            message: 'Service successfully add ho gayi.',
            data: newService
        });
    } catch (error) {
        console.error('Error in addService:', error);
        return res.status(500).json({
            success: false,
            message: 'Service add karne me samasya aayi.',
            error: error.message
        });
    }
};