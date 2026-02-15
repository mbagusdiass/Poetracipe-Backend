const express = require('express');
const router = express.Router();
const recipeController = require('../controllers/recipeController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { uploadCloud } = require('../config/cloudinary');

// --- PUBLIC ROUTES ---
router.get('/', recipeController.getAllRecipes);
router.get('/:id', recipeController.getRecipeById);

// --- ADMIN ONLY ROUTES ---
router.use(protect, adminOnly); // Semua rute di bawah baris ini otomatis terproteksi

router.post('/', uploadCloud.fields([
    { name: 'thumbnail', maxCount: 1 },
    { name: 'video', maxCount: 1 }
]), recipeController.createRecipe);

router.put('/:id', uploadCloud.fields([
    { name: 'thumbnail', maxCount: 1 },
    { name: 'video', maxCount: 1 }
]), recipeController.updateRecipe);

router.delete('/:id', recipeController.deleteRecipe);

module.exports = router;