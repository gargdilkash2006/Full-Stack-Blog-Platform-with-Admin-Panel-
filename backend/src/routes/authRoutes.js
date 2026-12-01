const express = require('express');
const router = express.Router();

const { register, login, getMe, updateProfile, uploadAvatarImage } = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const uploadAvatar = require('../middleware/upload');
const { registerValidator, loginValidator } = require('../validators/authValidator');
const { handleValidationErrors } = require('../middleware/validate');

// Public routes
router.post('/register', registerValidator, handleValidationErrors, register);
router.post('/login', loginValidator, handleValidationErrors, login);

// Protected routes
router.get('/me', requireAuth, getMe);
router.put('/profile', requireAuth, updateProfile);
router.post('/avatar', requireAuth, uploadAvatar.single('avatar'), uploadAvatarImage);

module.exports = router;
