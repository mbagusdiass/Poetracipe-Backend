const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Semua rute di bawah ini memerlukan Login & Role Admin [cite: 2025-06-27]
router.use(protect, adminOnly);

router.get('/', userController.getAllUsers);
router.post('/', userController.createUserByAdmin);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

module.exports = router;