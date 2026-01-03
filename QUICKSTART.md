# Quick Start Guide - DayFlow HRMS

## 🚀 Fast Setup (5 Minutes)

### Step 1: Install Dependencies

**Backend:**
```bash
npm install
```

**Frontend:**
```bash
cd client
npm install
cd ..
```

### Step 2: Set up Environment

Create `.env` file in root directory:

```env
MONGODB_URI=mongodb://localhost:27017/hrms_db
PORT=5000
JWT_SECRET=dayflow_secret_2026
JWT_EXPIRE=7d
COMPANY_CODE=OI
NODE_ENV=development

# Email (Optional - for welcome emails)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
EMAIL_FROM=noreply@dayflow.com
```

### Step 3: Start MongoDB

Make sure MongoDB is running:

```bash
# If MongoDB is installed locally:
mongod

# OR use MongoDB Atlas (cloud) - update MONGODB_URI in .env
```

### Step 4: Run the Application

**Easy Way** (Windows):
```bash
start.bat
```

**Manual Way:**

Terminal 1 - Backend:
```bash
npm run dev
```

Terminal 2 - Frontend:
```bash
cd client
npm run dev
```

### Step 5: Access the Application

🌐 Open browser: **http://localhost:3000**

---

## 📝 Create Your First User

1. Go to Sign Up page (Admin/HR only for first user)
2. Fill in the form:
   - Full Name: John Doe
   - Email: john.doe@example.com
   - Phone: 1234567890
   - Password: Test@123
   - Role: admin
   - Year of Joining: 2026

3. Login ID will be auto-generated (e.g., OIJODO20260001)

4. Sign in with the generated Login ID and password

---

## 🎯 Features to Try

### 1. Dashboard
- ✅ View personalized greeting
- ✅ Check-in for the day
- ✅ Check-out when leaving
- ✅ View quick info

### 2. My Profile
- ✅ **Resume Tab**: Add skills and certifications
- ✅ **Private Info Tab**: View personal details
- ✅ **Salary Info Tab**: View salary breakdown

### 3. Attendance
- ✅ Check-in/Check-out
- ✅ View attendance history
- ✅ See work hours

### 4. Employees
- ✅ View all employees
- ✅ See attendance status

---

## 🔧 Troubleshooting

**Issue: Port already in use**
```bash
# Backend (change PORT in .env to 5001)
# Frontend (change port in vite.config.js to 3001)
```

**Issue: MongoDB connection failed**
```bash
# Check MongoDB is running
# Verify MONGODB_URI in .env
# Or use MongoDB Atlas cloud database
```

**Issue: npm install fails**
```bash
# Clear cache
npm cache clean --force
# Remove node_modules
rmdir /s /q node_modules
# Try again
npm install
```

---

## 📱 Default Ports

- Frontend: **http://localhost:3000**
- Backend: **http://localhost:5000**
- MongoDB: **mongodb://localhost:27017**

---

## 🎨 Test Credentials

After creating your first admin user, you can:

1. Create more employees from the sign-up page
2. Each employee gets an auto-generated Login ID
3. Use Login ID + Password to sign in

---

## 📚 Useful Commands

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client && npm install

# Run backend in dev mode
npm run dev

# Run frontend in dev mode
cd client && npm run dev

# Build frontend for production
cd client && npm run build

# Preview production build
cd client && npm run preview
```

---

## 🌟 Next Steps

1. ✅ Sign up as Admin
2. ✅ Create employee accounts
3. ✅ Set salary information (Admin)
4. ✅ Explore all features
5. ✅ Customize as needed

---

## 📞 Need Help?

Check the full documentation in `README.md`

---

**Happy HRMS management! 🎉**
