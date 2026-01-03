const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
    validateLogin,
    validatePasswordChange,
    validateForgotPassword,
    validateResetPassword,
    handleValidationErrors
} = require('../middleware/validators');
const {
    login,
    changePassword,
    forgotPassword,
    verifyOTP,
    resetPassword,
    logout,
    getMe
} = require('../controllers/authController');

// Public routes
router.post('/login', validateLogin, handleValidationErrors, login);
router.post('/forgot-password', validateForgotPassword, handleValidationErrors, forgotPassword);
router.post('/verify-otp', verifyOTP);
router.post('/reset-password', validateResetPassword, handleValidationErrors, resetPassword);

// Protected routes
router.post('/change-password', protect, validatePasswordChange, handleValidationErrors, changePassword);
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);

module.exports = router;
