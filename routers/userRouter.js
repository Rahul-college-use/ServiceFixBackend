

//roters->userRouter.js
const express = require('express')
const router = express.Router();
const { verifyToken } = require('../middleware/Auth')
const { checkRole, vaildUser, AlreadyAccount } = require('../middleware/vaildator')
const { createUser, login } = require('../controllers/userController')
const User = require('../models/UserSchema.js');
router.get('/', (req, res) => {
    res.send('heelo')
})
router.post('/save-fcm-token', verifyToken, async (req, res) => {
    try {
        const { token } = req.body;
        const id = req.user.id || req.user._id || req.user.userId;
        if (!token) return res.status(400).json({ success: false, message: 'Token missing' });

        await Worker.findByIdAndUpdate(id, { $addToSet: { fcmTokens: token } });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});
router.post('/fcm-token', verifyToken, async (req, res) => {
  try {
    const { fcmToken } = req.body;
    if (!fcmToken || typeof fcmToken !== 'string') {
      return res.status(400).json({ message: 'Valid fcmToken is required' });
    }

    const userId = req.user?.id || req.user?._id;
   // Naya (no warning)
const updatedUser = await User.findByIdAndUpdate(
  userId,
  { $set: { fcmToken } },
  { returnDocument: 'after' }
).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'User FCM token saved successfully',
      fcmToken: updatedUser.fcmToken,
    });
  } catch (err) {
    console.error('Error saving user FCM token:', err);
    return res.status(500).json({ message: 'Server error while saving FCM token' });
  }
});
router.post('/signup', vaildUser, AlreadyAccount, createUser)
router.post('/login', login);

module.exports = router;

