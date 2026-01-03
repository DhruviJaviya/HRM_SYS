const Employee = require('../models/Employee');
const { sendWelcomeEmail } = require('../utils/emailService');

// @desc    Create new employee (Admin/HR only)
// @route   POST /api/employees
// @access  Private (Admin/HR)
exports.createEmployee = async (req, res) => {
    try {
        const { fullName, email, phoneNumber, password, role, yearOfJoining } = req.body;

        // Check if employee with email already exists
        const existingEmployee = await Employee.findOne({ email: email.toLowerCase() });
        if (existingEmployee) {
            return res.status(400).json({
                success: false,
                message: 'An employee with this email already exists'
            });
        }

        // Set year of joining (default to current year)
        const joiningYear = yearOfJoining || new Date().getFullYear();

        // Generate Login ID
        const { loginId, serialNumber } = await Employee.generateLoginId(
            fullName,
            joiningYear,
            process.env.COMPANY_CODE || 'OI'
        );

        // Generate random password if not provided
        const employeePassword = password || Employee.generateRandomPassword();

        // Create employee
        const employee = await Employee.create({
            loginId,
            fullName,
            email: email.toLowerCase(),
            phoneNumber,
            password: employeePassword,
            role: role || 'employee',
            yearOfJoining: joiningYear,
            serialNumber,
            isFirstLogin: true,
            createdBy: req.employee._id
        });

        // Send welcome email with credentials
        try {
            await sendWelcomeEmail(email, loginId, employeePassword, fullName);
        } catch (emailError) {
            console.error('Failed to send welcome email:', emailError);
            // Continue even if email fails
        }

        // Remove password from response
        employee.password = undefined;

        res.status(201).json({
            success: true,
            message: 'Employee created successfully',
            employee: {
                id: employee._id,
                loginId: employee.loginId,
                fullName: employee.fullName,
                email: employee.email,
                phoneNumber: employee.phoneNumber,
                role: employee.role,
                yearOfJoining: employee.yearOfJoining
            },
            credentials: {
                loginId,
                temporaryPassword: employeePassword
            }
        });
    } catch (error) {
        console.error('Create employee error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during employee creation',
            error: error.message
        });
    }
};

// @desc    Get all employees (Admin/HR only)
// @route   GET /api/employees
// @access  Private (Admin/HR)
exports.getAllEmployees = async (req, res) => {
    try {
        const { role, isActive, search } = req.query;

        // Build query
        let query = {};

        if (role) {
            query.role = role;
        }

        if (isActive !== undefined) {
            query.isActive = isActive === 'true';
        }

        if (search) {
            query.$or = [
                { fullName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { loginId: { $regex: search, $options: 'i' } }
            ];
        }

        const employees = await Employee.find(query)
            .select('-password -passwordHistory')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: employees.length,
            employees
        });
    } catch (error) {
        console.error('Get employees error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching employees'
        });
    }
};

// @desc    Get single employee (Admin/HR only)
// @route   GET /api/employees/:id
// @access  Private (Admin/HR)
exports.getEmployee = async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id).select('-password -passwordHistory');

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        res.status(200).json({
            success: true,
            employee
        });
    } catch (error) {
        console.error('Get employee error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching employee'
        });
    }
};

// @desc    Update employee (Admin/HR only)
// @route   PUT /api/employees/:id
// @access  Private (Admin/HR)
exports.updateEmployee = async (req, res) => {
    try {
        const { fullName, email, phoneNumber, role, isActive } = req.body;

        const employee = await Employee.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        // Check if email is being changed and if it's already in use
        if (email && email.toLowerCase() !== employee.email) {
            const existingEmployee = await Employee.findOne({ email: email.toLowerCase() });
            if (existingEmployee) {
                return res.status(400).json({
                    success: false,
                    message: 'Email already in use'
                });
            }
        }

        // Update fields
        if (fullName) employee.fullName = fullName;
        if (email) employee.email = email.toLowerCase();
        if (phoneNumber) employee.phoneNumber = phoneNumber;
        if (role) employee.role = role;
        if (isActive !== undefined) employee.isActive = isActive;

        await employee.save();

        res.status(200).json({
            success: true,
            message: 'Employee updated successfully',
            employee
        });
    } catch (error) {
        console.error('Update employee error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating employee'
        });
    }
};

// @desc    Deactivate employee (Admin/HR only)
// @route   DELETE /api/employees/:id
// @access  Private (Admin/HR)
exports.deactivateEmployee = async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        employee.isActive = false;
        await employee.save();

        res.status(200).json({
            success: true,
            message: 'Employee deactivated successfully'
        });
    } catch (error) {
        console.error('Deactivate employee error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deactivating employee'
        });
    }
};

// @desc    Reset employee password (Admin/HR only)
// @route   POST /api/employees/:id/reset-password
// @access  Private (Admin/HR)
exports.resetEmployeePassword = async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id).select('+password +passwordHistory');

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        // Generate new random password
        const newPassword = Employee.generateRandomPassword();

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
        employee.password = newPassword;
        employee.isFirstLogin = true;
        employee.lastPasswordChange = new Date();

        await employee.save();

        // Send email with new password
        try {
            await sendWelcomeEmail(employee.email, employee.loginId, newPassword, employee.fullName);
        } catch (emailError) {
            console.error('Failed to send password reset email:', emailError);
        }

        res.status(200).json({
            success: true,
            message: 'Password reset successfully. New credentials sent to employee email.',
            temporaryPassword: newPassword
        });
    } catch (error) {
        console.error('Reset employee password error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while resetting password'
        });
    }
};

// @desc    Get my profile (Self)
// @route   GET /api/employees/me
// @access  Private
exports.getMyProfile = async (req, res) => {
    try {
        const employeeId = req.user?.userId || req.employee?._id;

        const employee = await Employee.findById(employeeId)
            .select('-password -passwordHistory');

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        res.status(200).json({
            success: true,
            employee
        });
    } catch (error) {
        console.error('Get my profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching profile'
        });
    }
};

// @desc    Update my profile basic info (Self)
// @route   PUT /api/employees/me/profile
// @access  Private
exports.updateMyProfile = async (req, res) => {
    try {
        const employeeId = req.user?.userId || req.employee?._id;
        const { avatar, company, department, manager, location } = req.body;

        const employee = await Employee.findById(employeeId);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        // Update fields
        if (avatar !== undefined) employee.avatar = avatar;
        if (company !== undefined) employee.company = company;
        if (department !== undefined) employee.department = department;
        if (manager !== undefined) employee.manager = manager;
        if (location !== undefined) employee.location = location;

        await employee.save();

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            employee
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating profile'
        });
    }
};

// @desc    Update resume info (Self)
// @route   PUT /api/employees/me/resume
// @access  Private
exports.updateResume = async (req, res) => {
    try {
        const employeeId = req.user?.userId || req.employee?._id;
        const { skills, jobInterests, hobbies, certifications } = req.body;

        const employee = await Employee.findById(employeeId);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        // Update resume fields
        if (skills !== undefined) employee.resume.skills = skills;
        if (jobInterests !== undefined) employee.resume.jobInterests = jobInterests;
        if (hobbies !== undefined) employee.resume.hobbies = hobbies;
        if (certifications !== undefined) employee.resume.certifications = certifications;

        await employee.save();

        res.status(200).json({
            success: true,
            message: 'Resume updated successfully',
            resume: employee.resume
        });
    } catch (error) {
        console.error('Update resume error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating resume'
        });
    }
};

// @desc    Update private info (Self)
// @route   PUT /api/employees/me/private-info
// @access  Private
exports.updatePrivateInfo = async (req, res) => {
    try {
        const employeeId = req.user?.userId || req.employee?._id;
        const {
            dateOfBirth,
            address,
            nationality,
            personalEmail,
            gender,
            maritalStatus,
            dateOfJoining,
            bankDetails,
            panNumber,
            uanNumber,
            employeeCode
        } = req.body;

        const employee = await Employee.findById(employeeId);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        // Update private info fields
        if (dateOfBirth !== undefined) employee.privateInfo.dateOfBirth = dateOfBirth;
        if (address !== undefined) employee.privateInfo.address = address;
        if (nationality !== undefined) employee.privateInfo.nationality = nationality;
        if (personalEmail !== undefined) employee.privateInfo.personalEmail = personalEmail;
        if (gender !== undefined) employee.privateInfo.gender = gender;
        if (maritalStatus !== undefined) employee.privateInfo.maritalStatus = maritalStatus;
        if (dateOfJoining !== undefined) employee.privateInfo.dateOfJoining = dateOfJoining;
        if (bankDetails !== undefined) employee.privateInfo.bankDetails = bankDetails;
        if (panNumber !== undefined) employee.privateInfo.panNumber = panNumber;
        if (uanNumber !== undefined) employee.privateInfo.uanNumber = uanNumber;
        if (employeeCode !== undefined) employee.privateInfo.employeeCode = employeeCode;

        await employee.save();

        res.status(200).json({
            success: true,
            message: 'Private information updated successfully',
            privateInfo: employee.privateInfo
        });
    } catch (error) {
        console.error('Update private info error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating private information'
        });
    }
};

// @desc    Update salary info (Admin/HR only)
// @route   PUT /api/employees/:id/salary
// @access  Private (Admin/HR)
exports.updateSalaryInfo = async (req, res) => {
    try {
        const { fixedWage } = req.body;

        const employee = await Employee.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        // Update fixed wage (salary calculation will happen automatically via pre-save hook)
        if (fixedWage !== undefined) {
            employee.salaryInfo.fixedWage = fixedWage;
        }

        await employee.save();

        res.status(200).json({
            success: true,
            message: 'Salary information updated successfully',
            salaryInfo: employee.salaryInfo
        });
    } catch (error) {
        console.error('Update salary info error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating salary information'
        });
    }
};

