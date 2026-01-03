const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/auth');
const { validateEmployeeRegistration, handleValidationErrors } = require('../middleware/validators');
const {
    createEmployee,
    getAllEmployees,
    getEmployee,
    updateEmployee,
    deactivateEmployee,
    resetEmployeePassword,
    getMyProfile,
    updateMyProfile,
    updateResume,
    updatePrivateInfo,
    updateSalaryInfo
} = require('../controllers/employeeController');

// All routes require authentication
router.use(authenticate);

// Self-service routes (any authenticated employee)
router.get('/me', getMyProfile);
router.put('/me/profile', updateMyProfile);
router.put('/me/resume', updateResume);
router.put('/me/private-info', updatePrivateInfo);

// Admin only routes
router.route('/')
    .get(restrictTo('admin'), getAllEmployees)
    .post(restrictTo('admin'), validateEmployeeRegistration, handleValidationErrors, createEmployee);

router.route('/:id')
    .get(restrictTo('admin'), getEmployee)
    .put(restrictTo('admin'), updateEmployee)
    .delete(restrictTo('admin'), deactivateEmployee);

router.post('/:id/reset-password', restrictTo('admin'), resetEmployeePassword);
router.put('/:id/salary', restrictTo('admin'), updateSalaryInfo);

module.exports = router;

