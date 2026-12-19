//middleeware->auth.js
const jwt = require('jsonwebtoken');
const verifyToken = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) {
        return res.status(401).json({
            message: 'Authorization denied'
        });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded.user;
        // console.log('verify token check')
        // console.log(req.user)
        next();
    } catch (e) {
        return res.status(401).json({
            message: 'Token is not valid'
        });
    }
};

module.exports = { verifyToken };
