// controllers/userController.js
const userModel = require('../models/UserSchema.js');
const bcrypt = require('bcryptjs');

exports.createUser = async (req, res) => {
    try {
        const { name, email, password, role, address, mobile } = req.body;
       
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 4. Create and save the user
        const newUser = await userModel.create({
            name,
            email,
            password: hashedPassword,
            address,
            mobile,
            role,
        });

        // 5. Send response without returning the password
        const userResponse = newUser.toObject();
        delete userResponse.password;

        return res.status(201).json({
            success: true,
            message: 'User created successfully.',
            data: userResponse,
        });
    } catch (error) {
        console.error('Error in createUser:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error.',
            error: error.message,
        });
    }
};

// Add this at the top of controllers/userController.js
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Validate required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required.',
            });
        }

        // 2. Find user by email
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.',
            });
        }

        // 3. Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.',
            });
        }

        // 4. Sign JWT matching your auth.js middleware (req.user = decoded.user)
        const payload = {
            user: {
                id: user._id,
                role: user.role, // ensure 'role' exists in your UserSchema
            },
        };

        const token = jwt.sign(payload, process.env.JWT_SECRET, {
            expiresIn: '7d',
        });

        // 5. Return token and safe user data
        const userResponse = user.toObject();
        delete userResponse.password;

        return res.status(200).json({
            success: true,
            message: 'Login successful.',
            token,
            data: userResponse,
        });
    } catch (error) {
        console.error('Error in login:', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error.',
            error: error.message,
        });
    }
};