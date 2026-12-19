// controllers/bookingController.js
const Booking = require('../models/BookingSchema');
const Worker = require('../models/WorkerSchema');
const User = require('../models/UserSchema');
const sendPushNotification = require('../utils/sendNotification');

// 1. Create Booking (Max 2 active 'Requested' bookings per user)
exports.createBooking = async (req, res) => {
    try {
        const userId = req.user.id || req.user._id || req.user.userId;
        const {
            userName,
            userEmail,
            userMobile,
            userAddress,
            problemNote,
            service,
            workerName,
            workerMobile
        } = req.body;

        if (!userName || !userEmail || !userMobile || !userAddress || !service || !workerName || !workerMobile) {
            return res.status(400).json({
                success: false,
                message: 'Saari zaroori details (Name, Mobile, Address, Service) bharein.'
            });
        }

        // Max 2 active booking check
        const activeCount = await Booking.countDocuments({
            userId,
            status: 'Requested'
        });

        if (activeCount >= 2) {
            return res.status(400).json({
                success: false,
                message: 'Aap ek baar me sirf 2 hi active bookings kar sakte hain. Pehle purani booking complete ya cancel hone dein.'
            });
        }

        const newBooking = await Booking.create({
            userId,
            userName: userName.trim(),
            userEmail: userEmail.toLowerCase().trim(),
            userMobile: userMobile.toString().trim(),
            userAddress: userAddress.trim(),
            problemNote: (problemNote || '').trim(),
            service: service.trim(),
            workerName: workerName.trim(),
            workerMobile: workerMobile.toString().trim(),
            status: 'Requested',
            date: new Date().toISOString().slice(0, 10)
        });

        // Worker ko push notification bhejein
        const worker = await Worker.findOne({ mobile: workerMobile.toString().trim() }).select('fcmTokens');
        if (worker?.fcmTokens?.length) {
            await sendPushNotification(
                worker.fcmTokens,
                'Nayi Service Booking!',
                `${userName} ne ${service} book kiya hai (${userAddress}).`,
                { bookingId: String(newBooking._id), type: 'NEW_BOOKING' }
            );
        }

        return res.status(201).json({
            success: true,
            message: 'Booking request worker ko bhej di gayi hai!',
            data: newBooking
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// 2. Get User's Bookings (GET /bookings/me)
exports.getMyBookings = async (req, res) => {
    try {
        const userId = req.user.id || req.user._id || req.user.userId;
        const bookings = await Booking.find({ userId }).sort({ createdAt: -1 });
        return res.status(200).json({ success: true, data: bookings });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// 3. Get Worker's Bookings (GET /bookings/worker)
exports.getWorkerBookings = async (req, res) => {
    try {
        const workerId = req.user.id || req.user._id || req.user.userId;
        const worker = await Worker.findById(workerId).select('mobile');
        if (!worker) {
            return res.status(404).json({ success: false, message: 'Worker nahi mila.' });
        }
        const bookings = await Booking.find({ workerMobile: worker.mobile }).sort({ createdAt: -1 });
        return res.status(200).json({ success: true, data: bookings });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// 4. Worker updates status (Completed / Cancelled)
exports.updateBookingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        if (!['Completed', 'Cancelled'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status.' });
        }

        const workerId = req.user.id || req.user._id || req.user.userId;
        const worker = await Worker.findById(workerId).select('mobile');
        if (!worker) {
            return res.status(404).json({ success: false, message: 'Worker nahi mila.' });
        }

        const booking = await Booking.findOneAndUpdate(
            { _id: id, workerMobile: worker.mobile },
            { status },
            { new: true }
        );
        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking nahi mili.' });
        }

        // User ko push notification bhejein
        const user = await User.findById(booking.userId).select('fcmTokens');
        if (user?.fcmTokens?.length) {
            await sendPushNotification(
                user.fcmTokens,
                `Booking ${status}`,
                `Aapki ${booking.service} booking ${booking.workerName} ne ${status} kar di hai.`,
                { bookingId: String(booking._id), type: 'STATUS_UPDATE' }
            );
        }

        return res.status(200).json({ success: true, data: booking });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// 5. User cancels own booking (PATCH /bookings/:id/cancel)
exports.cancelBookingByUser = async (req, res) => {
    try {
        const userId = req.user.id || req.user._id || req.user.userId;
        const booking = await Booking.findOneAndUpdate(
            { _id: req.params.id, userId, status: 'Requested' },
            { status: 'Cancelled' },
            { new: true }
        );
        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Active booking nahi mili ya pehle hi update ho chuki hai.'
            });
        }

        // Worker ko cancellation notification bhejein
        const worker = await Worker.findOne({ mobile: booking.workerMobile }).select('fcmTokens');
        if (worker?.fcmTokens?.length) {
            await sendPushNotification(
                worker.fcmTokens,
                'Booking Cancelled',
                `${booking.userName} ne ${booking.service} ki booking cancel kar di hai.`,
                { bookingId: String(booking._id), type: 'BOOKING_CANCELLED' }
            );
        }

        return res.status(200).json({
            success: true,
            message: 'Booking cancel ho gayi.',
            data: booking
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};