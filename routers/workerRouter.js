// routers/workerRouter.js
const express = require('express');
const router = express.Router();
const Worker = require('../models/WorkerSchema');
const {
    registerWorker,
    loginWorker,
    getWorkers,
    getMyProfile
} = require('../controllers/workerController');
const { verifyToken } = require('../middleware/auth.js');
router.post('/fcm-token', verifyToken, async (req, res) => {
  try {
    const { fcmToken } = req.body;
    if (!fcmToken || typeof fcmToken !== 'string') {
      return res.status(400).json({ message: 'Valid fcmToken is required' });
    }

    const workerId = req.user?.id || req.user?._id;
    const updatedWorker = await Worker.findByIdAndUpdate(
      workerId,
      { $set: { fcmToken } },
      { returnDocument: 'after' }
    ).select('-password');

    if (!updatedWorker) {
      return res.status(404).json({ message: 'Worker not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Worker FCM token saved successfully',
      fcmToken: updatedWorker.fcmToken,
    });
  } catch (err) {
    console.error('Error saving worker FCM token:', err);
    return res.status(500).json({ message: 'Server error while saving FCM token' });
  }
});

// Save FCM Token for Push Notifications
router.post('/save-fcm-token', verifyToken, async (req, res) => {
    try {
        const { token } = req.body;
        const id = req.user.id || req.user._id || req.user.userId;

        if (!token) {
            return res.status(400).json({ success: false, message: 'Token missing.' });
        }

        const updated = await Worker.findByIdAndUpdate(
            id,
            { $addToSet: { fcmTokens: token } },
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({ success: false, message: 'Worker not found.' });
        }

        return res.status(200).json({ success: true, message: 'FCM token saved.' });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
});

// Auth & Public Routes
router.post('/signup', registerWorker);
router.post('/login', loginWorker);
router.get('/', getWorkers);

// Protected Routes: Live worker profile from MongoDB
router.get('/me', verifyToken, getMyProfile);
router.get('/profile', verifyToken, (req, res) => {
    res.json({ success: true, user: req.user });
});

module.exports = router;