// routers/serviceRouter.js
const express = require('express');
const router = express.Router();
const { getServices, addService } = require('../controllers/serviceController');
const { verifyToken } = require('../middleware/Auth.js');

// Public route: HomePage & UserDashboard
router.get('/', getServices);

// Protected route: AdminDashboard
router.post('/', verifyToken, addService);

module.exports = router;