const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Employee = require('./models/Employee');
const Attendance = require('./models/Attendance');

// Load environment variables
dotenv.config();

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hrms_db';

// Dummy employee data
const dummyEmployees = [
    {
        loginId: 'OIJODO20260001',
        fullName: 'John Doe',
        email: 'john.doe@odooindia.com',
        phoneNumber: '9876543210',
        password: 'Admin@123',
        role: 'admin',
        yearOfJoining: 2026,
        serialNumber: 1,
        isFirstLogin: false,
        isActive: true,
        // Profile data
        company: 'Odoo India',
        department: 'IT Department',
        manager: 'CEO',
        location: 'Mumbai, India',
        // Resume data
        skills: ['Leadership', 'Project Management', 'Strategic Planning'],
        jobInterest: 'Leading teams and driving organizational growth',
        hobbies: ['Reading', 'Chess', 'Traveling'],
        certifications: [
            { name: 'PMP Certification', issuer: 'PMI', date: new Date('2024-06-15') },
            { name: 'AWS Solutions Architect', issuer: 'Amazon', date: new Date('2023-09-20') }
        ],
        // Private info
        dateOfBirth: new Date('1990-05-15'),
        address: '123 Marine Drive, Mumbai, Maharashtra 400001',
        nationality: 'Indian',
        personalEmail: 'john.personal@gmail.com',
        gender: 'Male',
        maritalStatus: 'Married',
        dateOfJoining: new Date('2026-01-01'),
        // Bank details
        bankDetails: {
            accountNumber: '1234567890',
            bankName: 'HDFC Bank',
            ifscCode: 'HDFC0001234',
            branch: 'Mumbai Main Branch'
        },
        panNumber: 'ABCDE1234F',
        uanNumber: 'UAN123456789',
        employeeCode: 'EMP001',
        // Salary info
        fixedWage: 100000,
        salaryComponents: {
            basic: 50000,
            hra: 25000,
            standardAllowance: 4167,
            performanceBonus: 8330,
            lta: 8333,
            fixedAllowance: 4170
        },
        deductions: {
            pf: 6000,
            professionalTax: 200
        },
        netSalary: 93800
    },
    {
        loginId: 'OIBOJO20260002',
        fullName: 'Bob Johnson',
        email: 'bob.johnson@odooindia.com',
        phoneNumber: '9876543212',
        password: 'Employee@123',
        role: 'employee',
        yearOfJoining: 2026,
        serialNumber: 2,
        isFirstLogin: false,
        isActive: true,
        // Profile data
        company: 'Odoo India',
        department: 'IT Department',
        manager: 'John Doe',
        location: 'Mumbai, India',
        // Resume data
        skills: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
        jobInterest: 'Full-stack development and building scalable applications',
        hobbies: ['Gaming', 'Music', 'Cycling'],
        certifications: [
            { name: 'React Developer Certification', issuer: 'Meta', date: new Date('2024-07-18') },
            { name: 'Node.js Certification', issuer: 'The Linux Foundation', date: new Date('2024-09-25') }
        ],
        // Private info
        dateOfBirth: new Date('1995-03-10'),
        address: '789 Andheri East, Mumbai, Maharashtra 400069',
        nationality: 'Indian',
        personalEmail: 'bob.personal@gmail.com',
        gender: 'Male',
        maritalStatus: 'Single',
        dateOfJoining: new Date('2026-01-03'),
        // Bank details
        bankDetails: {
            accountNumber: '3456789012',
            bankName: 'SBI',
            ifscCode: 'SBIN0003456',
            branch: 'Andheri Branch'
        },
        panNumber: 'CDEFG3456H',
        uanNumber: 'UAN345678901',
        employeeCode: 'EMP003',
        // Salary info
        fixedWage: 50000,
        salaryComponents: {
            basic: 25000,
            hra: 12500,
            standardAllowance: 4167,
            performanceBonus: 4165,
            lta: 4166,
            fixedAllowance: 2
        },
        deductions: {
            pf: 3000,
            professionalTax: 200
        },
        netSalary: 46800
    },
    {
        loginId: 'OIEMDA20260003',
        fullName: 'Emma Davis',
        email: 'emma.davis@odooindia.com',
        phoneNumber: '9876543213',
        password: 'Welcome@2026',
        role: 'employee',
        yearOfJoining: 2026,
        serialNumber: 3,
        isFirstLogin: false,
        isActive: true,
        // Profile data
        company: 'Odoo India',
        department: 'Marketing',
        manager: 'Alice Smith',
        location: 'Mumbai, India',
        // Resume data
        skills: ['Digital Marketing', 'SEO', 'Content Strategy', 'Social Media'],
        jobInterest: 'Creating compelling marketing campaigns and brand strategies',
        hobbies: ['Writing', 'Painting', 'Traveling'],
        certifications: [
            { name: 'Google Ads Certification', issuer: 'Google', date: new Date('2024-04-12') },
            { name: 'Content Marketing', issuer: 'HubSpot', date: new Date('2024-08-30') }
        ],
        // Private info
        dateOfBirth: new Date('1994-11-28'),
        address: '321 Powai, Mumbai, Maharashtra 400076',
        nationality: 'Indian',
        personalEmail: 'emma.personal@gmail.com',
        gender: 'Female',
        maritalStatus: 'Married',
        dateOfJoining: new Date('2026-01-03'),
        // Bank details
        bankDetails: {
            accountNumber: '4567890123',
            bankName: 'Axis Bank',
            ifscCode: 'UTIB0004567',
            branch: 'Powai Branch'
        },
        panNumber: 'DEFGH4567I',
        uanNumber: 'UAN456789012',
        employeeCode: 'EMP004',
        // Salary info
        fixedWage: 60000,
        salaryComponents: {
            basic: 30000,
            hra: 15000,
            standardAllowance: 4167,
            performanceBonus: 4998,
            lta: 4999,
            fixedAllowance: 836
        },
        deductions: {
            pf: 3600,
            professionalTax: 200
        },
        netSalary: 56200
    },
    {
        loginId: 'OIMIWI20260004',
        fullName: 'Michael Wilson',
        email: 'michael.wilson@odooindia.com',
        phoneNumber: '9876543214',
        password: 'Test@1234',
        role: 'employee',
        yearOfJoining: 2026,
        serialNumber: 4,
        isFirstLogin: true, // This user needs to change password on first login
        isActive: true,
        // Profile data
        company: 'Odoo India',
        department: 'Sales',
        manager: 'John Doe',
        location: 'Delhi, India',
        // Resume data
        skills: ['Sales Strategy', 'Client Relations', 'Negotiation'],
        jobInterest: 'Building client relationships and driving revenue growth',
        hobbies: ['Cricket', 'Running', 'Reading'],
        certifications: [
            { name: 'Sales Excellence', issuer: 'Salesforce', date: new Date('2024-05-20') }
        ],
        // Private info
        dateOfBirth: new Date('1993-07-14'),
        address: '555 Connaught Place, New Delhi 110001',
        nationality: 'Indian',
        personalEmail: 'michael.personal@gmail.com',
        gender: 'Male',
        maritalStatus: 'Single',
        dateOfJoining: new Date('2026-01-03'),
        // Bank details
        bankDetails: {
            accountNumber: '5678901234',
            bankName: 'HDFC Bank',
            ifscCode: 'HDFC0005678',
            branch: 'Delhi Main Branch'
        },
        panNumber: 'EFGHI5678J',
        uanNumber: 'UAN567890123',
        employeeCode: 'EMP005',
        // Salary info
        fixedWage: 55000,
        salaryComponents: {
            basic: 27500,
            hra: 13750,
            standardAllowance: 4167,
            performanceBonus: 4581,
            lta: 4582,
            fixedAllowance: 420
        },
        deductions: {
            pf: 3300,
            professionalTax: 200
        },
        netSalary: 51500
    }
];

// Seed function
async function seedDatabase() {
    try {
        console.log('🌱 Starting database seeding...');

        // Connect to MongoDB
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Clear existing data
        console.log('🗑️  Clearing existing employees...');
        await Employee.deleteMany({});
        await Attendance.deleteMany({});
        console.log('✅ Existing data cleared');

        // Insert dummy employees
        console.log('📝 Creating dummy employees...');
        const employees = await Employee.create(dummyEmployees);
        console.log(`✅ Created ${employees.length} employees`);

        // Create some attendance records for today
        console.log('📅 Creating attendance records...');
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const attendanceRecords = [
            {
                employeeId: employees[0]._id,
                date: today,
                checkInTime: new Date(today.getTime() + 9 * 60 * 60 * 1000), // 9:00 AM
                checkOutTime: new Date(today.getTime() + 18 * 60 * 60 * 1000), // 6:00 PM
                status: 'Present',
                workHours: 9
            },
            {
                employeeId: employees[1]._id,
                date: today,
                checkInTime: new Date(today.getTime() + 9.5 * 60 * 60 * 1000), // 9:30 AM
                checkOutTime: new Date(today.getTime() + 17.5 * 60 * 60 * 1000), // 5:30 PM
                status: 'Present',
                workHours: 8
            },
            {
                employeeId: employees[2]._id,
                date: today,
                checkInTime: new Date(today.getTime() + 10 * 60 * 60 * 1000), // 10:00 AM
                status: 'Present',
                workHours: 0
            }
        ];

        await Attendance.create(attendanceRecords);
        console.log('✅ Created attendance records');


        console.log('\n🎉 Database seeded successfully!\n');
        console.log('═══════════════════════════════════════════════════════');
        console.log('📋 DUMMY LOGIN CREDENTIALS');
        console.log('═══════════════════════════════════════════════════════\n');

        console.log('👨‍💼 ADMIN ACCOUNT:');
        console.log('   Login ID: OIJODO20260001');
        console.log('   Email: john.doe@odooindia.com');
        console.log('   Password: Admin@123');
        console.log('   Role: Admin\n');

        console.log('👨‍💻 EMPLOYEE ACCOUNTS:');
        console.log('   1. Bob Johnson');
        console.log('      Login ID: OIBOJO20260002');
        console.log('      Email: bob.johnson@odooindia.com');
        console.log('      Password: Employee@123');
        console.log('      Role: Employee\n');

        console.log('   2. Emma Davis');
        console.log('      Login ID: OIEMDA20260003');
        console.log('      Email: emma.davis@odooindia.com');
        console.log('      Password: Welcome@2026');
        console.log('      Role: Employee\n');

        console.log('   3. Michael Wilson (First Login)');
        console.log('      Login ID: OIMIWI20260004');
        console.log('      Email: michael.wilson@odooindia.com');
        console.log('      Password: Test@1234');
        console.log('      Role: Employee');
        console.log('      Note: Will be forced to change password on first login\n');

        console.log('═══════════════════════════════════════════════════════');
        console.log('\n💡 TIP: You can login with either Login ID or Email');
        console.log('🚀 Start the server: node server.js');
        console.log('🌐 Access app: http://localhost:5000\n');

        // Close connection
        await mongoose.connection.close();
        console.log('✅ Database connection closed');
        process.exit(0);

    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
}

// Run seed function
seedDatabase();
