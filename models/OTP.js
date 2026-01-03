const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },
    otp: {
        type: String,
        required: true
    },
    purpose: {
        type: String,
        enum: ['password-reset', 'email-verification'],
        default: 'password-reset'
    },
    expiresAt: {
        type: Date,
        required: true,
        index: { expires: 0 }  // TTL index - MongoDB will auto-delete expired documents
    },
    verified: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Static method to generate OTP
otpSchema.statics.generateOTP = function () {
    return Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
};

// Static method to create and save OTP
otpSchema.statics.createOTP = async function (email, purpose = 'password-reset', expiryMinutes = 10) {
    try {
        // Delete any existing OTPs for this email
        await this.deleteMany({ email, purpose });

        // Generate new OTP
        const otpCode = this.generateOTP();

        // Calculate expiry time
        const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

        // Create and save OTP
        const otp = await this.create({
            email,
            otp: otpCode,
            purpose,
            expiresAt
        });

        return otpCode;
    } catch (error) {
        throw new Error('OTP creation failed');
    }
};

// Static method to verify OTP
otpSchema.statics.verifyOTP = async function (email, otpCode, purpose = 'password-reset') {
    try {
        const otp = await this.findOne({
            email,
            otp: otpCode,
            purpose,
            verified: false,
            expiresAt: { $gt: new Date() }
        });

        if (!otp) {
            return { valid: false, message: 'Invalid or expired OTP' };
        }

        // Mark as verified
        otp.verified = true;
        await otp.save();

        return { valid: true, message: 'OTP verified successfully' };
    } catch (error) {
        throw new Error('OTP verification failed');
    }
};

module.exports = mongoose.model('OTP', otpSchema);
