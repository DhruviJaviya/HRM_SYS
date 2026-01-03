const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
    employeeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee',
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    checkInTime: {
        type: Date
    },
    checkOutTime: {
        type: Date
    },
    status: {
        type: String,
        enum: ['Present', 'Absent', 'On Leave', 'Not Checked In'],
        default: 'Not Checked In'
    },
    workHours: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Create compound index for efficient queries
attendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });

// Method to calculate work hours
attendanceSchema.methods.calculateWorkHours = function () {
    if (this.checkInTime && this.checkOutTime) {
        const diff = this.checkOutTime - this.checkInTime;
        this.workHours = Math.round((diff / (1000 * 60 * 60)) * 100) / 100; // Hours with 2 decimal places
    }
};

// Pre-save hook
attendanceSchema.pre('save', function (next) {
    if (this.isModified('checkOutTime') && this.checkOutTime) {
        this.calculateWorkHours();
    }
    next();
});

module.exports = mongoose.model('Attendance', attendanceSchema);
