const jwt = require('jsonwebtoken');
const Employee = require('../models/Employee');

// Authenticate - verify JWT token (alias for protect)
exports.authenticate = async (req, res, next) => {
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

            // Also set req.user for compatibility
            req.user = {
                ...req.employee.toObject(),
                userId: req.employee._id
            };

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

// Protect routes - alias for authenticate
exports.protect = exports.authenticate;
