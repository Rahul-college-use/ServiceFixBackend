// routers/complaintRouter.js
const express = require('express');
const router = express.Router();
const { createComplaint, getAllComplaints, resolveComplaint } = require('../controllers/complaintController');
const { verifyToken } = require('../middleware/Auth.js');

router.post('/', verifyToken, createComplaint);
router.get('/', verifyToken, getAllComplaints);
router.patch('/:id/resolve', verifyToken, resolveComplaint);

module.exports = router;