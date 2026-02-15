const Category = require('../models/Category');
const Recipe = require('../models/Recipe');
const { cloudinary } = require('../config/cloudinary');

// 1. CREATE CATEGORY
exports.createCategory = async (req, res) => {
    try {
        const { name } = req.body;
        const file = req.file;

        const category = await Category.create({
            name,
            imageUrl: file ? file.path : '',
            publicId: file ? file.filename : ''
        });

        res.status(201).json({ success: true, data: category });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 2. READ ALL CATEGORIES
exports.getAllCategories = async (req, res) => {
    try {
        const categories = await Category.find();
        res.status(200).json({ success: true, data: categories });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 3. READ CATEGORY BY ID
exports.getCategoryById = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) return res.status(404).json({ message: "Kategori tidak ditemukan" });
        res.status(200).json({ success: true, data: category });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 4. UPDATE CATEGORY
exports.updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const category = await Category.findById(id);
        if (!category) return res.status(404).json({ message: "Kategori tidak ditemukan" });

        const updateData = { name: req.body.name };

        // Jika ada gambar baru yang diunggah
        if (req.file) {
            // Hapus gambar lama di Cloudinary jika ada
            if (category.publicId) {
                await cloudinary.uploader.destroy(category.publicId);
            }
            updateData.imageUrl = req.file.path;
            updateData.publicId = req.file.filename;
        }

        const updatedCategory = await Category.findByIdAndUpdate(id, updateData, { new: true });
        res.status(200).json({ success: true, data: updatedCategory });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 5. DELETE CATEGORY
exports.deleteCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) return res.status(404).json({ message: "Kategori tidak ditemukan" });

        // CEK RELASI: Jangan hapus kategori jika masih ada resep yang menggunakannya
        const recipeInUse = await Recipe.findOne({ categoryId: req.params.id });
        if (recipeInUse) {
            return res.status(400).json({ 
                success: false, 
                message: "Kategori tidak bisa dihapus karena masih digunakan oleh beberapa resep." 
            });
        }

        // Hapus gambar di Cloudinary
        if (category.publicId) {
            await cloudinary.uploader.destroy(category.publicId);
        }

        await Category.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: "Kategori berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};