const jwt = require('jsonwebtoken');
const Employee = require('../models/Employee');
const OTP = require('../models/OTP');
const { sendOTPEmail } = require('../utils/emailService');

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE || '24h'
    });
};

// @desc    Login employee
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
    try {
        const { loginId, password } = req.body;

        // Find employee by loginId or email
        const employee = await Employee.findOne({
            $or: [
                { loginId: loginId.toUpperCase() },
                { email: loginId.toLowerCase() }
            ]
        }).select('+password');

        if (!employee) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check if account is active
        if (!employee.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Your account has been deactivated. Please contact HR.'
            });
        }

        // Check password
        const isPasswordCorrect = await employee.comparePassword(password);

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Generate token
        const token = generateToken(employee._id);

        // Remove password from response
        employee.password = undefined;

        res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            employee: {
                id: employee._id,
                loginId: employee.loginId,
                fullName: employee.fullName,
                email: employee.email,
                role: employee.role,
                isFirstLogin: employee.isFirstLogin
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during login'
        });
    }
};

// @desc    Change password (for first-time login or regular password change)
// @route   POST /api/auth/change-password
// @access  Private
exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        // Get employee with password
        const employee = await Employee.findById(req.employee._id).select('+password +passwordHistory');

        // Verify current password
        const isPasswordCorrect = await employee.comparePassword(currentPassword);

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        // Check if new password is same as current
        const isSamePassword = await employee.comparePassword(newPassword);
        if (isSamePassword) {
            return res.status(400).json({
                success: false,
                message: 'New password cannot be the same as current password'
            });
        }

        // Check if password was used before
        const wasUsedBefore = await employee.isPasswordUsedBefore(newPassword);
        if (wasUsedBefore) {
            return res.status(400).json({
                success: false,
                message: 'You cannot reuse a previous password'
            });
        }

        // Add current password to history
        if (!employee.passwordHistory) {
            employee.passwordHistory = [];
        }
        employee.passwordHistory.push(employee.password);

        // Keep only last 5 passwords in history
        if (employee.passwordHistory.length > 5) {
            employee.passwordHistory = employee.passwordHistory.slice(-5);
        }

        // Update password
        employee.password = newPassword;
        employee.isFirstLogin = false;
        employee.lastPasswordChange = new Date();

        await employee.save();

        res.status(200).json({
            success: true,
            message: 'Password changed successfully'
        });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during password change'
        });
    }
};

// @desc    Request password reset (Forgot Password)
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        // Check if employee exists
        const employee = await Employee.findOne({ email: email.toLowerCase() });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'No account found with this email address'
            });
        }

        // Generate OTP
        const otpCode = await OTP.createOTP(email, 'password-reset', 10);

        // Try to send OTP via email
        const emailResult = await sendOTPEmail(email, otpCode, employee.fullName);

        if (!emailResult.success) {
            // Log OTP to console for development/testing
            console.log('\n========================================');
            console.log('📧 OTP Email Send Failed - Development Mode');
            console.log('========================================');
            console.log(`Email: ${email}`);
            console.log(`Employee: ${employee.fullName}`);
            console.log(`OTP Code: ${otpCode}`);
            console.log(`Valid for: 10 minutes`);
            console.log('========================================\n');

            // Still return success but with a note
            return res.status(200).json({
                success: true,
                message: 'OTP generated successfully. Check server console for OTP (Email service not configured)',
                devMode: true,
                otp: process.env.NODE_ENV === 'development' ? otpCode : undefined
            });
        }

        res.status(200).json({
            success: true,
            message: 'OTP sent to your registered email address'
        });
    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during password reset request'
        });
    }
};

// @desc    Verify OTP
// @route   POST /api/auth/verify-otp
// @access  Public
exports.verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        const result = await OTP.verifyOTP(email, otp, 'password-reset');

        if (!result.valid) {
            return res.status(400).json({
                success: false,
                message: result.message
            });
        }

        res.status(200).json({
            success: true,
            message: result.message
        });
    } catch (error) {
        console.error('Verify OTP error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during OTP verification'
        });
    }
};

// @desc    Reset password
// @route   POST /api/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res) => {
    try {
        const { email, otp, password } = req.body;

        // Verify OTP first
        const otpResult = await OTP.verifyOTP(email, otp, 'password-reset');

        if (!otpResult.valid) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired OTP'
            });
        }

        // Find employee
        const employee = await Employee.findOne({ email: email.toLowerCase() }).select('+password +passwordHistory');

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        // Check if new password is same as current
        const isSamePassword = await employee.comparePassword(password);
        if (isSamePassword) {
            return res.status(400).json({
                success: false,
                message: 'New password cannot be the same as current password'
            });
        }

        // Check if password was used before
        const wasUsedBefore = await employee.isPasswordUsedBefore(password);
        if (wasUsedBefore) {
            return res.status(400).json({
                success: false,
                message: 'You cannot reuse a previous password'
            });
        }

        // Add current password to history
        if (!employee.passwordHistory) {
            employee.passwordHistory = [];
        }
        employee.passwordHistory.push(employee.password);

        // Keep only last 5 passwords
        if (employee.passwordHistory.length > 5) {
            employee.passwordHistory = employee.passwordHistory.slice(-5);
        }

        // Update password
        employee.password = password;
        employee.lastPasswordChange = new Date();

        await employee.save();

        res.status(200).json({
            success: true,
            message: 'Password reset successfully. You can now login with your new password.'
        });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during password reset'
        });
    }
};

// @desc    Logout
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res) => {
    try {
        res.status(200).json({
            success: true,
            message: 'Logged out successfully'
        });
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during logout'
        });
    }
};

// @desc    Get current logged in employee
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
    try {
        const employee = await Employee.findById(req.employee._id);

        res.status(200).json({
            success: true,
            employee
        });
    } catch (error) {
        console.error('Get me error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};
