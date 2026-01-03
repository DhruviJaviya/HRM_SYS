const Attendance = require('../models/Attendance');
const Employee = require('../models/Employee');

// Check-In
exports.checkIn = async (req, res) => {
    try {
        const employeeId = req.user?.userId || req.body.employeeId;

        if (!employeeId) {
            return res.status(400).json({
                success: false,
                message: 'Employee ID is required'
            });
        }

        // Get today's date (start of day)
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Check if already checked in today
        const existingAttendance = await Attendance.findOne({
            employeeId,
            date: today
        });

        if (existingAttendance && existingAttendance.checkInTime) {
            return res.status(400).json({
                success: false,
                message: 'Already checked in today',
                attendance: existingAttendance
            });
        }

        // Create or update attendance record
        const attendance = existingAttendance || new Attendance({
            employeeId,
            date: today
        });

        attendance.checkInTime = new Date();
        attendance.status = 'Present';
        await attendance.save();

        // Update employee status
        await Employee.findByIdAndUpdate(employeeId, {
            attendanceStatus: 'Present'
        });

        res.status(200).json({
            success: true,
            message: 'Checked in successfully',
            attendance
        });
    } catch (error) {
        console.error('Check-in error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to check in',
            error: error.message
        });
    }
};

// Check-Out
exports.checkOut = async (req, res) => {
    try {
        const employeeId = req.user?.userId || req.body.employeeId;

        if (!employeeId) {
            return res.status(400).json({
                success: false,
                message: 'Employee ID is required'
            });
        }

        // Get today's date (start of day)
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Find today's attendance record
        const attendance = await Attendance.findOne({
            employeeId,
            date: today
        });

        if (!attendance) {
            return res.status(400).json({
                success: false,
                message: 'No check-in record found for today'
            });
        }

        if (!attendance.checkInTime) {
            return res.status(400).json({
                success: false,
                message: 'Please check in first'
            });
        }

        if (attendance.checkOutTime) {
            return res.status(400).json({
                success: false,
                message: 'Already checked out today',
                attendance
            });
        }

        attendance.checkOutTime = new Date();
        await attendance.save();

        res.status(200).json({
            success: true,
            message: 'Checked out successfully',
            attendance
        });
    } catch (error) {
        console.error('Check-out error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to check out',
            error: error.message
        });
    }
};

// Get today's attendance status
exports.getTodayAttendance = async (req, res) => {
    try {
        const employeeId = req.user?.userId || req.params.employeeId;

        if (!employeeId) {
            return res.status(400).json({
                success: false,
                message: 'Employee ID is required'
            });
        }

        // Get today's date (start of day)
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const attendance = await Attendance.findOne({
            employeeId,
            date: today
        });

        res.status(200).json({
            success: true,
            attendance: attendance || {
                status: 'Not Checked In',
                checkInTime: null,
                checkOutTime: null
            }
        });
    } catch (error) {
        console.error('Get attendance error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get attendance',
            error: error.message
        });
    }
};

// Get attendance history
exports.getAttendanceHistory = async (req, res) => {
    try {
        const employeeId = req.user?.userId || req.params.employeeId;
        const { startDate, endDate, limit = 30 } = req.query;

        if (!employeeId) {
            return res.status(400).json({
                success: false,
                message: 'Employee ID is required'
            });
        }

        const query = { employeeId };

        if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) query.date.$lte = new Date(endDate);
        }

        const attendanceRecords = await Attendance.find(query)
            .sort({ date: -1 })
            .limit(parseInt(limit));

        res.status(200).json({
            success: true,
            count: attendanceRecords.length,
            attendance: attendanceRecords
        });
    } catch (error) {
        console.error('Get attendance history error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get attendance history',
            error: error.message
        });
    }
};

// Get all employees attendance for today (for HR/Admin)
exports.getAllTodayAttendance = async (req, res) => {
    try {
        // Get today's date (start of day)
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const attendanceRecords = await Attendance.find({
            date: today
        }).populate('employeeId', 'fullName email loginId avatar department');

        // Get all active employees
        const allEmployees = await Employee.find({ isActive: true })
            .select('fullName email loginId avatar department attendanceStatus');

        // Create a map of attendance records
        const attendanceMap = new Map();
        attendanceRecords.forEach(record => {
            if (record.employeeId) {
                attendanceMap.set(record.employeeId._id.toString(), record);
            }
        });

        // Combine employee data with attendance
        const result = allEmployees.map(employee => {
            const attendance = attendanceMap.get(employee._id.toString());
            return {
                employee: {
                    _id: employee._id,
                    fullName: employee.fullName,
                    email: employee.email,
                    loginId: employee.loginId,
                    avatar: employee.avatar,
                    department: employee.department,
                    attendanceStatus: employee.attendanceStatus
                },
                attendance: attendance || {
                    status: 'Not Checked In',
                    checkInTime: null,
                    checkOutTime: null
                }
            };
        });

        res.status(200).json({
            success: true,
            count: result.length,
            data: result
        });
    } catch (error) {
        console.error('Get all attendance error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get attendance data',
            error: error.message
        });
    }
};
