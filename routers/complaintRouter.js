// routers/complaintRouter.js
const express = require('express');
const router = express.Router();
const { createComplaint, getAllComplaints, resolveComplaint } = require('../controllers/complaintController');
const { verifyToken } = require('../middleware/auth');

router.post('/', verifyToken, createComplaint);
router.get('/', verifyToken, getAllComplaints);
router.patch('/:id/resolve', verifyToken, resolveComplaint);

module.exports = router;