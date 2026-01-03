const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const employeeSchema = new mongoose.Schema({
    loginId: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },
    fullName: {
        type: String,
        required: [true, 'Full name is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
    },
    phoneNumber: {
        type: String,
        required: [true, 'Phone number is required'],
        trim: true,
        match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit phone number']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: 8,
        select: false  // Don't return password by default
    },
    role: {
        type: String,
        enum: ['admin', 'employee'],
        default: 'employee'
    },
    yearOfJoining: {
        type: Number,
        required: true
    },
    serialNumber: {
        type: Number,
        required: true
    },
    isFirstLogin: {
        type: Boolean,
        default: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    passwordHistory: [{
        type: String,
        select: false
    }],
    lastPasswordChange: {
        type: Date,
        default: Date.now
    },
    // Profile Information
    avatar: {
        type: String,
        default: 'https://ui-avatars.com/api/?name=User&background=4F46E5&color=fff'
    },
    company: {
        type: String,
        default: ''
    },
    department: {
        type: String,
        default: ''
    },
    manager: {
        type: String,
        default: ''
    },
    location: {
        type: String,
        default: ''
    },

    // Resume Tab - Skills & Certifications
    resume: {
        skills: [{
            type: String
        }],
        jobInterests: {
            type: String,
            default: ''
        },
        hobbies: {
            type: String,
            default: ''
        },
        certifications: [{
            name: String,
            issuer: String,
            dateObtained: Date
        }]
    },

    // Private Information Tab
    privateInfo: {
        dateOfBirth: {
            type: Date
        },
        address: {
            type: String,
            default: ''
        },
        nationality: {
            type: String,
            default: ''
        },
        personalEmail: {
            type: String,
            default: ''
        },
        gender: {
            type: String,
            enum: ['Male', 'Female', 'Other', ''],
            default: ''
        },
        maritalStatus: {
            type: String,
            enum: ['Single', 'Married', 'Divorced', 'Widowed', ''],
            default: ''
        },
        dateOfJoining: {
            type: Date
        },
        bankDetails: {
            accountNumber: String,
            bankName: String,
            ifscCode: String,
            branch: String
        },
        panNumber: {
            type: String,
            default: ''
        },
        uanNumber: {
            type: String,
            default: ''
        },
        employeeCode: {
            type: String,
            default: ''
        }
    },

    // Salary Information Tab
    salaryInfo: {
        fixedWage: {
            type: Number,
            default: 0
        },
        components: {
            basic: {
                type: Number,
                default: 0
            },
            hra: {
                type: Number,
                default: 0
            },
            standardAllowance: {
                type: Number,
                default: 4167
            },
            performanceBonus: {
                type: Number,
                default: 0
            },
            lta: {
                type: Number,
                default: 0
            },
            fixedAllowance: {
                type: Number,
                default: 0
            }
        },
        deductions: {
            pf: {
                type: Number,
                default: 0
            },
            professionalTax: {
                type: Number,
                default: 200
            }
        },
        netSalary: {
            type: Number,
            default: 0
        }
    },

    // Attendance Status
    attendanceStatus: {
        type: String,
        enum: ['Present', 'Absent', 'On Leave'],
        default: 'Absent'
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee'
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Pre-save middleware to hash password
employeeSchema.pre('save', async function (next) {
    // Only hash the password if it has been modified
    if (!this.isModified('password')) {
        return next();
    }

    try {
        // Generate salt and hash password
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Method to compare password
employeeSchema.methods.comparePassword = async function (candidatePassword) {
    try {
        return await bcrypt.compare(candidatePassword, this.password);
    } catch (error) {
        throw new Error('Password comparison failed');
    }
};

// Method to check if password was used before
employeeSchema.methods.isPasswordUsedBefore = async function (candidatePassword) {
    try {
        if (!this.passwordHistory || this.passwordHistory.length === 0) {
            return false;
        }

        for (const oldPasswordHash of this.passwordHistory) {
            const isMatch = await bcrypt.compare(candidatePassword, oldPasswordHash);
            if (isMatch) {
                return true;
            }
        }
        return false;
    } catch (error) {
        throw new Error('Password history check failed');
    }
};

// Static method to generate Login ID
employeeSchema.statics.generateLoginId = async function (fullName, yearOfJoining, companyCode = 'OI') {
    try {
        // Extract first and last name
        const nameParts = fullName.trim().split(' ');
        const firstName = nameParts[0] || '';
        const lastName = nameParts[nameParts.length - 1] || '';

        // Get first 2 letters of first and last name
        const firstNameCode = firstName.substring(0, 2).toUpperCase();
        const lastNameCode = lastName.substring(0, 2).toUpperCase();

        // Find the latest serial number for this year
        const lastEmployee = await this.findOne({
            yearOfJoining: yearOfJoining
        }).sort({ serialNumber: -1 });

        const serialNumber = lastEmployee ? lastEmployee.serialNumber + 1 : 1;

        // Format: OIJODO20220001
        const loginId = `${companyCode}${firstNameCode}${lastNameCode}${yearOfJoining}${String(serialNumber).padStart(4, '0')}`;

        return { loginId, serialNumber };
    } catch (error) {
        throw new Error('Login ID generation failed');
    }
};

// Static method to generate random password
employeeSchema.statics.generateRandomPassword = function () {
    const length = 12;
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const special = '@#$%&*!';

    let password = '';
    password += uppercase[Math.floor(Math.random() * uppercase.length)];
    password += lowercase[Math.floor(Math.random() * lowercase.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += special[Math.floor(Math.random() * special.length)];

    const allChars = uppercase + lowercase + numbers + special;
    for (let i = password.length; i < length; i++) {
        password += allChars[Math.floor(Math.random() * allChars.length)];
    }

    // Shuffle password
    return password.split('').sort(() => Math.random() - 0.5).join('');
};

// Method to calculate salary components
employeeSchema.methods.calculateSalary = function () {
    const wage = this.salaryInfo.fixedWage;

    if (wage <= 0) {
        this.salaryInfo.components.basic = 0;
        this.salaryInfo.components.hra = 0;
        this.salaryInfo.components.performanceBonus = 0;
        this.salaryInfo.components.lta = 0;
        this.salaryInfo.components.fixedAllowance = 0;
        this.salaryInfo.deductions.pf = 0;
        this.salaryInfo.netSalary = 0;
        return;
    }

    // Calculate components
    const basic = Math.round(wage * 0.50); // 50% of wage
    const hra = Math.round(basic * 0.50); // 50% of basic
    const standardAllowance = 4167;
    const performanceBonus = Math.round(wage * 0.0833); // 8.33%
    const lta = Math.round(wage * 0.08333); // 8.333%

    // Calculate total of known components
    const knownComponents = basic + hra + standardAllowance + performanceBonus + lta;

    // Fixed allowance is the remaining amount
    const fixedAllowance = Math.max(0, wage - knownComponents);

    // Calculate deductions
    const pf = Math.round(basic * 0.12); // 12% of basic
    const professionalTax = 200;

    // Calculate net salary
    const totalEarnings = wage;
    const totalDeductions = pf + professionalTax;
    const netSalary = totalEarnings - totalDeductions;

    // Update salary info
    this.salaryInfo.components.basic = basic;
    this.salaryInfo.components.hra = hra;
    this.salaryInfo.components.standardAllowance = standardAllowance;
    this.salaryInfo.components.performanceBonus = performanceBonus;
    this.salaryInfo.components.lta = lta;
    this.salaryInfo.components.fixedAllowance = fixedAllowance;
    this.salaryInfo.deductions.pf = pf;
    this.salaryInfo.deductions.professionalTax = professionalTax;
    this.salaryInfo.netSalary = netSalary;
};

// Pre-save hook to calculate salary
employeeSchema.pre('save', function (next) {
    if (this.isModified('salaryInfo.fixedWage')) {
        this.calculateSalary();
    }
    next();
});


module.exports = mongoose.model('Employee', employeeSchema);
