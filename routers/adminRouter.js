// routers/adminRouter.js
const express = require('express');
const router = express.Router();
const {
  getAllWorkers,
  approveWorker,
  getAllUsers,
  getAllBookings, // <-- 1. Ye import add karein
} = require('../controllers/adminController');
const { verifyToken } = require('../middleware/Auth.js');

router.get('/workers', verifyToken, getAllWorkers);
router.patch('/workers/:id', verifyToken, approveWorker);
router.get('/users', verifyToken, getAllUsers);
router.get('/bookings', verifyToken, getAllBookings); // <-- 2. Ye route add karein

module.exports = router;