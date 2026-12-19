// controllers/workerController.js
const Worker = require('../models/WorkerSchema');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// 1. Worker Signup (Registration)
exports.registerWorker = async (req, res) => {
    try {
        const { name, email, mobile, address, password, skills, experience, bio } = req.body;

        if (!name || !email || !mobile || !address || !password || !skills || !experience) {
            return res.status(400).json({
                success: false,
                message: 'Please fill in all required fields (name, email, mobile, address, password, skills, experience).'
            });
        }

        const normalizedEmail = email.toString().toLowerCase().trim();
        const normalizedMobile = mobile.toString().trim();

        const existingWorker = await Worker.findOne({
            $or: [{ email: normalizedEmail }, { mobile: normalizedMobile }]
        });

        if (existingWorker) {
            return res.status(409).json({
                success: false,
                message: existingWorker.email === normalizedEmail
                    ? 'A worker is already registered with this email address.'
                    : 'A worker is already registered with this mobile number.'
            });
        }

        const normalizedSkills = (Array.isArray(skills) ? skills : [skills])
            .map((s) => s.toString().trim())
            .filter(Boolean);

        if (!normalizedSkills.length) {
            return res.status(400).json({
                success: false,
                message: 'Please provide at least one valid skill.'
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newWorker = await Worker.create({
            name: name.toString().trim(),
            email: normalizedEmail,
            mobile: normalizedMobile,
            address: address.toString().trim(),
            password: hashedPassword,
            role: 'worker',
            skills: normalizedSkills,
            experience: experience.toString().trim(),
            bio: (bio || '').toString().trim(),
            approved: false
        });

        const workerResponse = newWorker.toObject();
        delete workerResponse.password;

        return res.status(201).json({
            success: true,
            message: 'Worker registered successfully. Waiting for admin approval.',
            data: workerResponse
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'A worker with this email or mobile number already exists.'
            });
        }
        console.error('Error in registerWorker:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error.',
            error: error.message
        });
    }
};

// 2. Worker Login
exports.loginWorker = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required.'
            });
        }

        const normalizedEmail = email.toString().toLowerCase().trim();
        const worker = await Worker.findOne({ email: normalizedEmail });

        if (!worker) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        const isMatch = await bcrypt.compare(password, worker.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        const payload = {
            user: {
                id: worker._id,
                role: worker.role
            }
        };

        const token = jwt.sign(payload, process.env.JWT_SECRET, {
            expiresIn: '1d'
        });

        const workerResponse = worker.toObject();
        delete workerResponse.password;

        return res.status(200).json({
            success: true,
            message: 'Worker login successful.',
            token,
            data: workerResponse
        });
    } catch (error) {
        console.error('Error in loginWorker:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error.',
            error: error.message
        });
    }
};

// 3. Get Logged-in Worker Profile (GET /worker/me)
exports.getMyProfile = async (req, res) => {
    try {
        const workerId = req.user?.id || req.user?._id || req.user?.userId;
        if (!workerId) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized access.'
            });
        }

        const worker = await Worker.findById(workerId).select('-password');
        if (!worker) {
            return res.status(404).json({
                success: false,
                message: 'Worker profile not found.'
            });
        }

        return res.status(200).json({
            success: true,
            data: worker
        });
    } catch (error) {
        console.error('Error in getMyProfile:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch worker profile.',
            error: error.message
        });
    }
};

// 4. Get Workers List (GET /worker?approved=true)
exports.getWorkers = async (req, res) => {
    try {
        const approvedOnly = req.query.approved === 'true';
        const filter = approvedOnly ? { approved: true } : {};

        const workers = await Worker.find(filter)
            .select('-password')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            data: workers
        });
    } catch (error) {
        console.error('Error in getWorkers:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch workers.',
            error: error.message
        });
    }
};