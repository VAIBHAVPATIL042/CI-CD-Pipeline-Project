# CI/CD Pipeline Failure Predictor - Setup Guide

## 🎯 Required External Resources

### 1. **MongoDB Atlas** (REQUIRED) ✅
**Purpose:** Store users, predictions, and history

**Setup Steps:**
1. Go to https://www.mongodb.com/cloud/atlas/register
2. Create a free account
3. Create a cluster (Free M0 tier is enough)
4. Database Access:
   - Username: `admin-main`
   - Password: `admin1875`
   - Role: "Read and write to any database"
5. Network Access:
   - Click "Add IP Address"
   - Select "Allow Access from Anywhere" (0.0.0.0/0)
6. Get connection string:
   - Click "Connect" → "Drivers" → "Python"
   - Copy the connection string
   - Replace `<password>` with your password
   - Add database name: `/cicd_pipeline_predictor` before the `?`

**Your Configuration (Already Done):**
```env
MONGODB_URL=mongodb+srv://admin-main:admin1875@cluster0.a2yuffh.mongodb.net/cicd_pipeline_predictor?retryWrites=true&w=majority&appName=Cluster0
DATABASE_NAME=cicd_pipeline_predictor
```

---

## 📧 Optional External Resources

### 2. **Gmail SMTP** (OPTIONAL)
**Purpose:** Send welcome emails and notifications

**Setup Steps (if you want email notifications):**
1. Go to Google Account settings
2. Enable 2-Factor Authentication
3. Generate App Password:
   - Go to Security → 2-Step Verification → App passwords
   - Create password for "Mail"
   - Copy the 16-character password
4. Update `.env`:
```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-16-char-app-password
EMAIL_FROM=your-email@gmail.com
```

**Current Status:** Email is OPTIONAL and disabled - app works without it!

---

## 🔌 Project APIs (Internal - No Setup Needed)

### Authentication APIs
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - User login

### User Management APIs
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile

### Prediction APIs
- `POST /api/predict` - Upload YAML and predict CI/CD success/failure
- `GET /api/history` - Get prediction history

### Notification APIs
- `GET /api/notifications` - Get all notifications
- `PUT /api/notifications/{id}/read` - Mark as read
- `DELETE /api/notifications/{id}` - Delete notification

---

## ✅ What You MUST Have

### 1. MongoDB Atlas (FREE)
- **Status:** ✅ Already configured
- **Action Needed:** 
  - Go to MongoDB Atlas
  - Network Access → Add IP Address → Allow 0.0.0.0/0
  - Database Access → Verify user `admin-main` exists

### 2. Python 3.8+ 
- **Status:** ✅ Already installed (Python 3.13)
- **No action needed**

### 3. Node.js 16+
- **Status:** ✅ Already installed
- **No action needed**

---

## 🚫 What You DON'T Need

❌ No payment required - MongoDB Free tier is enough
❌ No AWS account needed
❌ No Azure account needed
❌ No external AI APIs (uses local ML model)
❌ No email service required (optional feature)
❌ No domain name needed (runs on localhost)

---

## 🚀 Quick Start (After MongoDB Setup)

1. **Start Backend:**
```bash
cd "d:\CICD Project\cicd-pipeline-predictor\backend"
python -m uvicorn main:app --reload --port 8001
```

2. **Start Frontend:**
```bash
cd "d:\CICD Project\cicd-pipeline-predictor\frontend"
npm run dev
```

3. **Access Application:**
- Frontend: http://localhost:5174
- Backend API: http://127.0.0.1:8001
- API Docs: http://127.0.0.1:8001/api/docs

---

## 🔧 Troubleshooting Signup

If signup fails, check:

1. **MongoDB Network Access:**
   - Go to MongoDB Atlas → Network Access
   - Make sure 0.0.0.0/0 is added (Allow from anywhere)

2. **Database User Permissions:**
   - Go to Database Access
   - User `admin-main` should have "Read and write to any database"

3. **Connection String:**
   - Must include database name: `/cicd_pipeline_predictor`
   - Check password is correct: `admin1875`

4. **Backend Running:**
   - Terminal should show: "INFO: Application startup complete."
   - No error messages

---

## 📝 Environment Variables (.env file)

### Required Variables:
```env
MONGODB_URL=mongodb+srv://admin-main:admin1875@cluster0.a2yuffh.mongodb.net/cicd_pipeline_predictor?retryWrites=true&w=majority&appName=Cluster0
DATABASE_NAME=cicd_pipeline_predictor
SECRET_KEY=your-super-secret-key-change-this-in-production-123456789
```

### Optional Variables (for email):
```env
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=your-email@gmail.com
```

---

## ✅ Current Project Status

✅ Backend API configured
✅ Frontend configured
✅ MongoDB connection string set
✅ ML model loaded (cicd_model.pkl)
✅ All routes configured correctly
⚠️ MongoDB Network Access needs verification
⚠️ Email is optional and can be skipped

---

## 🎯 Next Steps

1. **Verify MongoDB Atlas Network Access** (Most Important!)
   - Login to MongoDB Atlas
   - Click "Network Access" in left menu
   - Add IP Address: 0.0.0.0/0

2. **Test Signup:**
   - Go to http://localhost:5174/signup
   - Create account with any email/password
   - Should work after MongoDB network access is configured

3. **Start Using:**
   - Upload YAML files
   - Get CI/CD failure predictions
   - View history
   - Manage profile

---

## 💡 Summary

**YOU ONLY NEED:**
1. ✅ MongoDB Atlas (Free) - Already have account
2. ✅ Python 3.13 - Already installed
3. ✅ Node.js - Already installed
4. ⚠️ Configure Network Access in MongoDB Atlas

**YOU DON'T NEED:**
- ❌ Credit card
- ❌ Paid services
- ❌ External APIs
- ❌ Email service (optional)

The project is 95% ready! Just enable MongoDB network access and you're done! 🚀
