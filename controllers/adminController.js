// controllers/adminController.js
const Worker = require('../models/WorkerSchema');
const User = require('../models/UserSchema');
const Booking = require('../models/BookingSchema');
const { sendWhatsApp, sendEmail } = require('../utils/notify');
const sendPushNotification = require('../utils/sendNotification');

// 1. सभी Workers देखें (Admin Panel के लिए)
exports.getAllWorkers = async (req, res) => {
    try {
        const workers = await Worker.find().select('-password').sort({ createdAt: -1 });
        return res.status(200).json({ success: true, data: workers });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// 2. Worker को Approve (true) या Reject (false) करें + WhatsApp, Email & FCM Push भेजें
exports.approveWorker = async (req, res) => {
    try {
        const { id } = req.params;
        const { approved } = req.body; // true या false

        const worker = await Worker.findByIdAndUpdate(
            id,
            { approved: Boolean(approved) },
            { new: true }
        ).select('-password');

        if (!worker) {
            return res.status(404).json({ success: false, message: 'Worker नहीं मिला।' });
        }

        const statusText = approved ? 'APPROVED ✅' : 'REJECTED ❌';
        const msg = `QuickFix Update: ${statusText}\nName: ${worker.name}\nEmail: ${worker.email}\nMobile: ${worker.mobile}\nSkills: ${worker.skills.join(', ')}`;

        // Push notification task
        const pushTask = worker.fcmTokens?.length
            ? sendPushNotification(
                worker.fcmTokens,
                approved ? 'Account Approved! 🎉' : 'Account Rejected ❌',
                approved
                    ? 'Aapka QuickFix worker account approve ho gaya hai. Ab aapki profile users ko dikhegi.'
                    : 'Aapka QuickFix worker account reject kar diya gaya hai. Kripya admin se sampark karein.',
                { type: 'WORKER_APPROVAL', approved: String(Boolean(approved)) }
            )
            : Promise.resolve();

        // Worker के WhatsApp, Email और FCM Push पर एक साथ सूचना भेजें
        await Promise.allSettled([
            sendWhatsApp(worker.mobile, msg),
            sendEmail(worker.email, `QuickFix Account ${statusText}`, msg),
            pushTask
        ]);

        // Admin के WhatsApp पर भी रिकॉर्ड भेजें
        if (process.env.ADMIN_WHATSAPP) {
            await sendWhatsApp(process.env.ADMIN_WHATSAPP, `[ADMIN LOG]\n${msg}`);
        }

        return res.status(200).json({
            success: true,
            message: `Worker ${approved ? 'Approved' : 'Rejected'} और सूचना भेजी गई।`,
            data: worker
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// 3. Get All Users
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        return res.status(200).json({ success: true, data: users });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// 4. Get All Platform Bookings (GET /admin/bookings)
exports.getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find().sort({ createdAt: -1 });
        return res.status(200).json({
            success: true,
            data: bookings
        });
    } catch (error) {
        console.error('Error in getAllBookings:', error);
        return res.status(500).json({
            success: false,
            message: 'Bookings load karne me samasya aayi.',
            error: error.message
        });
    }
};