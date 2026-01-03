# DayFlow - Human Resource Management System

A comprehensive HRMS built with **React.js** (Frontend) and **Node.js + Express** (Backend).

## 🚀 Features

### Authentication Module
- ✅ Secure Sign-In page
- ✅ Forgot Password functionality
- ✅ Sign-Up page (Admin/HR only)
- ✅ Automatic Login ID generation
- ✅ Forced password change on first-time login
- ✅ Strong password security rules
- ✅ Role-based access control (Admin, HR, Employee)

### Employee Dashboard
- ✅ Personalized greeting message based on time of day
- ✅ Today's attendance overview
- ✅ Quick check-in/check-out functionality
- ✅ Quick info cards with employee details

### My Profile Page
Comprehensive profile management with 4 tabs:

**1. General Tab**
- Avatar, Name, Login ID, Email, Mobile No.
- Company, Department, Manager, Location

**2. Resume Tab** (Editable)
- Skills management (add/remove)
- Job interests
- Hobbies
- Certifications with issuer and date

**3. Private Info Tab** (View-Only)
- Date of Birth, Address, Nationality
- Personal Email, Gender, Marital Status
- Date of Joining
- Bank Details (Account, Bank, IFSC, Branch)
- PAN, UAN, Employee Code

**4. Salary Info Tab** (View-Only)
- Fixed Wage display
- **Auto-calculated salary components**:
  - Basic (50% of wage)
  - HRA (50% of Basic)
  - Standard Allowance ₹4,167
  - Performance Bonus (8.33%)
  - LTA (8.333%)
  - Fixed Allowance (remaining amount)
- **Deductions**:
  - PF (12% of Basic)
  - Professional Tax ₹200
- Net Salary display

### Attendance Module
- ✅ Check-In / Check-Out with timestamp
- ✅ Status indicator:
  - 🔴 Red → Not checked in
  - 🟢 Green → Checked in
  - ⚫ Gray → Checked out
- ✅ Work hours calculation
- ✅ Attendance history (last 10 records)

### Employees Page
- ✅ View-only employee cards
- ✅ Profile picture & basic info
- ✅ Status icons:
  - 🟢 Present
  - ✈️ On Leave
  - 🟡 Absent

### Navigation
- ✅ Top Navigation Bar
  - Profile picture (clickable dropdown)
  - Attendance quick-action icon
  - Employees menu
  - Attendance menu
  - Company logo
- ✅ Profile dropdown:
  - My Profile
  - Logout

## 🛠️ Tech Stack

### Frontend
- **React.js** 18.2
- **React Router DOM** 6.20
- **Context API** for state management
- **Tailwind CSS** 3.3 for styling
- **Vite** as build tool
- **Inter font** from Google Fonts

### Backend
- **Node.js**
- **Express.js** 4.18
- **MongoDB** with Mongoose 8.0
- **JWT** for authentication
- **Bcrypt** for password hashing
- **Nodemailer** for email notifications
- **Express Validator** for input validation

## 📁 Project Structure

```
Dayflow/
├── client/                    # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   └── NavBar.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── SignIn.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── MyProfile.jsx
│   │   │   ├── Employees.jsx
│   │   │   └── Attendance.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── controllers/               # Backend Controllers
│   ├── authController.js
│   ├── employeeController.js
│   └── attendanceController.js
│
├── models/                    # MongoDB Models
│   ├── Employee.js
│   ├── OTP.js
│   └── Attendance.js
│
├── routes/                    # API Routes
│   ├── authRoutes.js
│   ├── employeeRoutes.js
│   └── attendanceRoutes.js
│
├── middleware/                # Custom Middleware
│   ├── authMiddleware.js
│   ├── auth.js
│   └── validators.js
│
├── utils/                     # Utility Functions
│   └── emailService.js
│
├── public/                    # Static files
├── server.js                  # Express server
├── package.json
└── .env.example
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   cd Dayflow
   ```

2. **Install Backend Dependencies**
   ```bash
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Set up Environment Variables**
   
   Create a `.env` file in the root directory:
   
   ```env
   MONGODB_URI=mongodb://localhost:27017/hrms_db
   PORT=5000
   JWT_SECRET=your_jwt_secret_key_here
   JWT_EXPIRE=7d
   COMPANY_CODE=OI
   
   # Email Configuration (for Nodemailer)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASSWORD=your_app_password
   EMAIL_FROM=noreply@dayflow.com
   ```

5. **Start MongoDB**
   
   Make sure MongoDB is running:
   ```bash
   mongod
   ```

### Running the Application

1. **Start Backend Server**
   ```bash
   npm run dev
   ```
   Server will run on `http://localhost:5000`

2. **Start Frontend Development Server**
   
   In a new terminal:
   ```bash
   cd client
   npm run dev
   ```
   Frontend will run on `http://localhost:3000`

3. **Access the Application**
   
   Open your browser and navigate to `http://localhost:3000`

## 📊 Default Test Credentials

After setting up, you can create an admin user using the signup page:

- **Login ID**: Auto-generated (e.g., OIJODO20260001)
- **Password**: Set during registration

## 🎨 Design Features

- ✨ Modern gradient backgrounds
- 🎨 Smooth animations and transitions
- 📱 Fully responsive design
- 🌈 Premium color palette (Indigo/Primary)
- ⚡ Fast page loads with Vite
- 🎯 Intuitive user interface
- 📐 Grid-based layouts
- 🔄 Loading states and spinners
- ✅ Form validation
- 🎭 Hover effects and micro-interactions

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Password history tracking (last 5 passwords)
- Role-based access control
- Input validation and sanitization
- Secure session management
- Protected routes
- CORS enabled

## 🛣️ API Endpoints

### Authentication
- `POST /api/auth/signin` - Sign in
- `POST /api/auth/signup` - Sign up (Admin/HR)
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with OTP
- `POST /api/auth/change-password` - Change password (first login)

### Employees
- `GET /api/employees` - Get all employees (Admin/HR)
- `GET /api/employees/me` - Get my profile
- `GET /api/employees/:id` - Get employee by ID (Admin/HR)
- `POST /api/employees` - Create employee (Admin/HR)
- `PUT /api/employees/:id` - Update employee (Admin/HR)
- `PUT /api/employees/me/profile` - Update my profile
- `PUT /api/employees/me/resume` - Update my resume
- `PUT /api/employees/me/private-info` - Update my private info
- `PUT /api/employees/:id/salary` - Update salary (Admin/HR)
- `DELETE /api/employees/:id` - Deactivate employee (Admin/HR)

### Attendance
- `POST /api/attendance/check-in` - Check in
- `POST /api/attendance/check-out` - Check out
- `GET /api/attendance/today` - Get today's attendance
- `GET /api/attendance/history` - Get attendance history
- `GET /api/attendance/all/today` - Get all employees attendance (Admin/HR)

## 🎯 Salary Calculation Logic

The system automatically calculates salary components when a fixed wage is set:

```javascript
Basic = 50% of Fixed Wage
HRA = 50% of Basic
Standard Allowance = ₹4,167 (fixed)
Performance Bonus = 8.33% of Fixed Wage
LTA = 8.333% of Fixed Wage
Fixed Allowance = Remaining amount to balance the wage

Deductions:
PF = 12% of Basic
Professional Tax = ₹200 (fixed)

Net Salary = Fixed Wage - PF - Professional Tax
```

**Example**: For a Fixed Wage of ₹50,000:
- Basic: ₹25,000
- HRA: ₹12,500
- Standard Allowance: ₹4,167
- Performance Bonus: ₹4,165
- LTA: ₹4,166.50
- Fixed Allowance: ₹1.50
- PF: ₹3,000
- Professional Tax: ₹200
- **Net Salary: ₹46,800**

## 📝 License

ISC

## 👨‍💻 Author

DayFlow HRMS Development Team

---

© 2026 DayFlow HRMS. All rights reserved.
