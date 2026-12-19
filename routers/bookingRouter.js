const express = require('express');
const router = express.Router();
const {
    createBooking,
    getMyBookings,
    getWorkerBookings,
    updateBookingStatus,
    cancelBookingByUser
} = require('../controllers/bookingController');
const { verifyToken } = require('../middleware/Auth.js');

router.post('/', verifyToken, createBooking);
router.get('/me', verifyToken, getMyBookings);
router.get('/worker', verifyToken, getWorkerBookings);
router.patch('/:id/status', verifyToken, updateBookingStatus);
router.patch('/:id/cancel', verifyToken, cancelBookingByUser);

module.exports = router;