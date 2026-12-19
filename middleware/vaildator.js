const userModel = require('../models/UserSchema.js');

exports.checkRole = (role) => {
    return (req, res, next) => {
        if (req.user.role !== role) {
            return res.status(403).json({ message: "Access denied" })
        }
        next()
    }
}

exports.vaildUser = (req, res, next) => {
    // console.log('vailduser')
    const { name, email, address, mobile, password } = req.body
    if (!name || !email || !address || !mobile || !password)
        return res.status(400).json({
            success: false,
            message: "Please fill all required fields"
        })
    next()
}


exports.AlreadyAccount = async (req, res, next) => {
    // console.log('AlreadyAccount')
    const { email, mobile } = req.body
    const AlreadyAccount = await userModel.findOne({
        $or: [{ email }, { mobile }],
    })
    if (AlreadyAccount) return res.status(400).json({
        success: false,
        message: 'User with this email or mobile number already exists.',
    })
    next()
}


exports.vaildWorker = (req, res, next) => {
    const { name, email, address, mobile, password, skills } = req.body
    if (!name || !email || !address || !mobile || !password || !skills)
        return res.status(400).json({
            success: false,
            message: "Please fill all required fields"
        })
    next()
}