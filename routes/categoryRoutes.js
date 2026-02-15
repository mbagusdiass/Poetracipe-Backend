const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { uploadCloud } = require('../config/cloudinary');

// --- PUBLIC ROUTES ---
router.get('/', categoryController.getAllCategories);
router.get('/:id', categoryController.getCategoryById);

// --- ADMIN ONLY ROUTES ---
router.use(protect, adminOnly); // Kunci semua rute di bawah untuk Admin

router.post('/', uploadCloud.single('image'), categoryController.createCategory);
router.put('/:id', uploadCloud.single('image'), categoryController.updateCategory);
router.delete('/:id', categoryController.deleteCategory);

module.exports = router;