// controllers/complaintController.js
const Complaint = require('../models/ComplaintSchema');

exports.createComplaint = async (req, res) => {
    try {
        const userId = req.user.id || req.user._id || req.user.userId;
        const { userName, userEmail, userMobile, subject, message } = req.body;
        if (!subject || !message) {
            return res.status(400).json({ success: false, message: 'Subject aur message zaroori hain.' });
        }

        const complaint = await Complaint.create({
            userId,
            userName: userName || 'User',
            userEmail,
            userMobile: userMobile || '',
            subject: subject.trim(),
            message: message.trim()
        });

        return res.status(201).json({
            success: true,
            message: 'Aapki complaint Admin ko bhej di gayi hai.',
            data: complaint
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

exports.getAllComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find().sort({ createdAt: -1 });
        return res.status(200).json({ success: true, data: complaints });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

exports.resolveComplaint = async (req, res) => {
    try {
        const complaint = await Complaint.findByIdAndUpdate(
            req.params.id,
            { status: 'Resolved' },
            { new: true }
        );
        if (!complaint) {
            return res.status(404).json({ success: false, message: 'Complaint nahi mili.' });
        }
        return res.status(200).json({ success: true, data: complaint });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};