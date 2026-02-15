const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Fungsi untuk membuat Token
const createToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' }); // Aktif selama 7 hari
};

exports.register = async (req, res) => {
    try {
        const { name, username, email, password, address, phone } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: "Email sudah digunakan" });
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = await User.create({
            name, 
            username, 
            email, 
            password: hashedPassword, 
            address, 
            phone, 
            role: 'user' 
        });

        res.status(201).json({ message: "Registrasi berhasil sebagai User!" });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (!user) return res.status(404).json({ message: "User tidak ditemukan" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Password salah" });

        const token = createToken(user._id);

        // FITUR COOKIE: Mengirim token lewat cookie (khusus untuk Web)
        res.cookie('token', token, {
            httpOnly: true, // Tidak bisa dibaca oleh script JS luar (Aman!)
            secure: process.env.NODE_ENV === 'production', // Hanya aktif di HTTPS
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 hari
        });

        res.status(200).json({
            message: "Login berhasil",
            token, // Tetap dikirim untuk kebutuhan Expo (Mobile)
            user: { id: user._id, name: user.name, role: user.role }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};