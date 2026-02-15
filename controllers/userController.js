const User = require('../models/User');
const bcrypt = require('bcryptjs');

// 1. GET ALL USERS
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 2. CREATE USER (Manual oleh Admin)
exports.createUserByAdmin = async (req, res) => {
    try {
        const { name, username, email, password, role, address, phone } = req.body;
        
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: "Email sudah digunakan" });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            name, username, email, 
            password: hashedPassword, 
            role: role || 'user',
            address, phone
        });

        res.status(201).json({ success: true, data: newUser });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// 3. UPDATE USER ROLE / DATA
exports.updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { role, name, address, phone } = req.body;

        const updatedUser = await User.findByIdAndUpdate(
            id, 
            { role, name, address, phone }, 
            { new: true }
        ).select('-password');

        if (!updatedUser) return res.status(404).json({ message: "User tidak ditemukan" });
        res.status(200).json({ success: true, data: updatedUser });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 4. DELETE USER
exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        if (id === req.user.id) {
            return res.status(400).json({ message: "Tidak bisa menghapus diri sendiri" });
        }
        await User.findByIdAndDelete(id);
        res.status(200).json({ success: true, message: "User berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};