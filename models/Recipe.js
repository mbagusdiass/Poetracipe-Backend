const mongoose = require('mongoose');

const recipeSchema = new mongoose.Schema({
    title: { type: String, required: true },
    thumbnail: { type: String },      // Gambar cover
    videoUrl: { type: String },       // Link video Cloudinary untuk Autoplay
    videoPublicId: { type: String },  // ID video untuk manage file
    categoryId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Category', 
        required: true 
    },
    adminId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    }
}, { timestamps: true });

module.exports = mongoose.model('Recipe', recipeSchema);