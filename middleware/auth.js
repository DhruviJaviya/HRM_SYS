const jwt = require('jsonwebtoken');
const Employee = require('../models/Employee');

// Protect routes - verify JWT token
exports.protect = async (req, res, next) => {
    try {
        let token;

        // Check for token in Authorization header
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }
        // Check for token in cookies
        else if (req.cookies.token) {
            token = req.cookies.token;
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to access this route - No token provided'
            });
        }

        try {
            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Find employee by ID from token
            req.employee = await Employee.findById(decoded.id).select('-password -passwordHistory');

            if (!req.employee) {
                return res.status(401).json({
                    success: false,
                    message: 'Employee not found'
                });
            }

            if (!req.employee.isActive) {
                return res.status(401).json({
                    success: false,
                    message: 'Your account has been deactivated. Please contact HR.'
                });
            }

            next();
        } catch (error) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized - Invalid token'
            });
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Server error during authentication'
        });
    }
};

// Restrict to specific roles
exports.restrictTo = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.employee.role)) {
            return res.status(403).json({
                success: false,
                message: 'You do not have permission to perform this action'
            });
        }
        next();
    };
};

// Check if first login
exports.checkFirstLogin = async (req, res, next) => {
    try {
        if (req.employee.isFirstLogin) {
            return res.status(403).json({
                success: false,
                message: 'You must change your password before accessing the system',
                requirePasswordChange: true
            });
        }
        next();
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};
