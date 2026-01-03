const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { authenticate } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(authenticate);

// Check-in
router.post('/check-in', attendanceController.checkIn);

// Check-out
router.post('/check-out', attendanceController.checkOut);

// Get today's attendance
router.get('/today', attendanceController.getTodayAttendance);
router.get('/today/:employeeId', attendanceController.getTodayAttendance);

// Get attendance history
router.get('/history', attendanceController.getAttendanceHistory);
router.get('/history/:employeeId', attendanceController.getAttendanceHistory);

// Get all employees attendance (for HR/Admin)
router.get('/all/today', attendanceController.getAllTodayAttendance);

module.exports = router;
