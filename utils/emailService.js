const nodemailer = require('nodemailer');

// Create reusable transporter
const createTransporter = () => {
    return nodemailer.createTransporter({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        secure: false, // true for 465, false for other ports
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD
        }
    });
};

// Send OTP email
exports.sendOTPEmail = async (email, otp, fullName = 'User') => {
    try {
        const transporter = createTransporter();

        const mailOptions = {
            from: `"${process.env.COMPANY_NAME} HRMS" <${process.env.EMAIL_FROM}>`,
            to: email,
            subject: 'Password Reset OTP - HRMS',
            html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .otp-box { background: white; border: 2px dashed #667eea; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; }
            .otp-code { font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 5px; }
            .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
            .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 12px; margin: 15px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Password Reset Request</h1>
            </div>
            <div class="content">
              <p>Hello <strong>${fullName}</strong>,</p>
              <p>We received a request to reset your password for your HRMS account. Use the OTP below to proceed with password reset:</p>
              
              <div class="otp-box">
                <p style="margin: 0; font-size: 14px; color: #666;">Your OTP Code</p>
                <div class="otp-code">${otp}</div>
              </div>
              
              <div class="warning">
                <strong>⚠️ Security Notice:</strong>
                <ul style="margin: 5px 0; padding-left: 20px;">
                  <li>This OTP is valid for <strong>10 minutes</strong></li>
                  <li>Do not share this OTP with anyone</li>
                  <li>If you didn't request this, please ignore this email</li>
                </ul>
              </div>
              
              <p>If you have any questions, please contact your HR department.</p>
              
              <p>Best regards,<br><strong>${process.env.COMPANY_NAME} HRMS Team</strong></p>
            </div>
            <div class="footer">
              <p>This is an automated email. Please do not reply to this message.</p>
              <p>&copy; ${new Date().getFullYear()} ${process.env.COMPANY_NAME}. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `
        };

        await transporter.sendMail(mailOptions);
        return { success: true, message: 'OTP sent successfully' };
    } catch (error) {
        console.error('Email send error:', error);
        return { success: false, message: 'Failed to send email' };
    }
};

// Send welcome email with credentials
exports.sendWelcomeEmail = async (email, loginId, temporaryPassword, fullName) => {
    try {
        const transporter = createTransporter();

        const mailOptions = {
            from: `"${process.env.COMPANY_NAME} HRMS" <${process.env.EMAIL_FROM}>`,
            to: email,
            subject: `Welcome to ${process.env.COMPANY_NAME} - Your HRMS Credentials`,
            html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .credentials-box { background: white; border: 2px solid #667eea; padding: 20px; margin: 20px 0; border-radius: 8px; }
            .credential-item { margin: 15px 0; padding: 10px; background: #f0f4ff; border-radius: 5px; }
            .credential-label { font-weight: bold; color: #666; font-size: 12px; text-transform: uppercase; }
            .credential-value { font-size: 18px; color: #333; font-weight: bold; margin-top: 5px; }
            .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
            .important { background: #fff3cd; border-left: 4px solid #ffc107; padding: 12px; margin: 15px 0; }
            .btn { display: inline-block; padding: 12px 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Welcome to ${process.env.COMPANY_NAME}!</h1>
            </div>
            <div class="content">
              <p>Dear <strong>${fullName}</strong>,</p>
              <p>Welcome to the ${process.env.COMPANY_NAME} family! Your HRMS account has been created successfully.</p>
              
              <div class="credentials-box">
                <h3 style="margin-top: 0; color: #667eea;">Your Login Credentials</h3>
                
                <div class="credential-item">
                  <div class="credential-label">Login ID</div>
                  <div class="credential-value">${loginId}</div>
                </div>
                
                <div class="credential-item">
                  <div class="credential-label">Temporary Password</div>
                  <div class="credential-value">${temporaryPassword}</div>
                </div>
              </div>
              
              <div class="important">
                <strong>🔐 Important Security Information:</strong>
                <ul style="margin: 5px 0; padding-left: 20px;">
                  <li><strong>Change your password immediately</strong> upon first login</li>
                  <li>Your old password cannot be reused</li>
                  <li>Never share your credentials with anyone</li>
                  <li>Use a strong, unique password</li>
                </ul>
              </div>
              
              <div style="text-align: center;">
                <a href="http://localhost:5000" class="btn">Login to HRMS</a>
              </div>
              
              <p>If you have any questions or need assistance, please contact your HR department.</p>
              
              <p>Best regards,<br><strong>${process.env.COMPANY_NAME} HRMS Team</strong></p>
            </div>
            <div class="footer">
              <p>This is an automated email. Please do not reply to this message.</p>
              <p>&copy; ${new Date().getFullYear()} ${process.env.COMPANY_NAME}. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `
        };

        await transporter.sendMail(mailOptions);
        return { success: true, message: 'Welcome email sent successfully' };
    } catch (error) {
        console.error('Email send error:', error);
        return { success: false, message: 'Failed to send email' };
    }
};
