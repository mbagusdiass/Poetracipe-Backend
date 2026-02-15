const jwt = require('jsonwebtoken');

exports.protect = (req, res, next) => {
    let token;
    // Cek token di Header (untuk Expo) atau di Cookie (untuk Web)
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
        token = req.cookies.token;
    }

    if (!token) return res.status(401).json({ message: "Anda belum login" });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ message: "Token tidak valid" });
    }
};

// Middleware khusus Admin
exports.adminOnly = async (req, res, next) => {
    const User = require('../models/User');
    const user = await User.findById(req.user.id);
    
    if (user && user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: "Akses ditolak! Khusus Admin." });
    }
};