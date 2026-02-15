const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    imageUrl: { type: String }, // Link dari Cloudinary
    publicId: { type: String }  // Penting untuk hapus gambar di Cloudinary
});

module.exports = mongoose.model('Category', categorySchema);