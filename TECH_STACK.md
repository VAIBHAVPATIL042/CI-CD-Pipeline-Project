# 🚀 CI/CD Pipeline Predictor - Complete Tech Stack Documentation

## 📋 Table of Contents
- [Project Overview](#project-overview)
- [Backend Tech Stack](#backend-tech-stack)
- [Frontend Tech Stack](#frontend-tech-stack)
- [Development Tools](#development-tools)
- [Running the Project](#running-the-project)

---

## 🎯 Project Overview

**Project Name:** CI/CD Pipeline Failure Prediction System  
**Purpose:** AI-powered application that predicts potential failures in CI/CD pipelines  
**Accuracy:** 95% prediction accuracy  
**Supported Platforms:** GitHub Actions, GitLab CI, Jenkins, CircleCI, Azure DevOps

---

## 🔧 BACKEND TECH STACK

### Core Framework
```
Python             3.13          Programming Language
FastAPI            0.104.1       Web Framework (Async)
Uvicorn            0.24.0        ASGI Server
```

### Authentication & Security
```
python-jose        3.3.0         JWT Token Management
passlib            1.7.4         Password Hashing (Bcrypt)
email-validator    2.1.0         Email Validation
```

### Database
```
Motor              3.3.2         Async MongoDB Driver
PyMongo            4.6.0         MongoDB Python Driver
MongoDB Atlas      Cloud         Production Database
```

### Machine Learning
```
scikit-learn       1.3.2         RandomForest Classifier
XGBoost            2.0.2         Gradient Boosting
pandas             2.1.4         Data Manipulation
numpy              1.24.4        Numerical Computing
imbalanced-learn   0.11.0        Handle Imbalanced Data
joblib             1.3.2         Model Serialization
nltk               3.8.1         Text Processing
```

### File Processing
```
PyYAML             6.0.1         YAML Parsing
python-multipart   0.0.6         File Upload Handling
aiofiles           23.2.1        Async File Operations
```

### Email & Notifications
```
aiosmtplib         3.0.1         Async Email Sending
Jinja2             3.1.2         Email Templates
```

### Configuration
```
pydantic           2.5.0         Data Validation
pydantic-settings  2.1.0         Settings Management
python-dotenv      1.0.0         Environment Variables
```

### Backend Features Powered By
```
✅ User Authentication       → FastAPI + JWT + Bcrypt
✅ ML Predictions            → scikit-learn + RandomForest
✅ YAML Analysis             → PyYAML + Custom Feature Extractor
✅ Database Operations       → Motor (Async MongoDB)
✅ Email Notifications       → aiosmtplib + Jinja2
✅ File Uploads              → python-multipart + aiofiles
✅ API Documentation         → FastAPI (Auto-generated Swagger)
✅ Data Validation           → Pydantic
```

### Backend API Endpoints
```
Authentication:
POST   /api/auth/signup              Create new user account
POST   /api/auth/login               Login and get JWT token

User Management:
GET    /api/user/profile             Get current user profile
PUT    /api/user/profile             Update user profile
GET    /api/user/predictions         Get user's prediction history

Predictions:
POST   /api/predictions/predict      Upload YAML and get prediction
GET    /api/predictions/history      Get prediction history

Notifications:
GET    /api/notifications            Get user notifications
PUT    /api/notifications/{id}/read  Mark notification as read

Health:
GET    /health                       Check server status
```

### Backend Project Structure
```
backend/
├── main.py                              # FastAPI Application Entry
├── requirements.txt                     # Python Dependencies
├── .env                                 # Environment Configuration
│
├── app/
│   ├── api/                             # API Routes
│   │   ├── auth.py                      # Authentication (Login/Signup)
│   │   ├── users.py                     # User Management
│   │   ├── predictions.py               # ML Predictions
│   │   └── notifications.py             # Notifications
│   │
│   ├── core/                            # Core Modules
│   │   ├── config.py                    # Settings & Config
│   │   ├── database.py                  # MongoDB Connection
│   │   ├── fallback_db.py               # In-Memory Fallback DB
│   │   └── security.py                  # JWT & Password Hashing
│   │
│   ├── models/                          # Data Models
│   │   └── schemas.py                   # Pydantic Schemas
│   │
│   ├── services/                        # Business Logic
│   │   ├── cicd_prediction_service.py   # ML Prediction Logic
│   │   ├── yaml_feature_extractor.py    # Feature Extraction (20+)
│   │   ├── email_service.py             # Email Sending
│   │   └── notification_service.py      # Notification Creation
│   │
│   └── utils/                           # Utilities
│       └── yaml_utils.py                # YAML Parsing
│
└── ml_models/                           # Trained ML Models
```

### Backend Environment Variables (.env)
```env
# Server Configuration
MONGODB_URL=mongodb+srv://username:password@cluster.mongodb.net/
SECRET_KEY=your-super-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Email Configuration (Optional)
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@yourapp.com

# Database
DATABASE_NAME=FailurePredictionInCICDPipelines

# ML Model
MODEL_PATH=ml_models
```

---

## 🎨 FRONTEND TECH STACK

### Core Framework
```
React              18.2.0        UI Component Library
TypeScript         5.9.3         Type-Safe JavaScript
Vite               7.2.2         Build Tool (Ultra-fast HMR)
Node.js            18+           JavaScript Runtime
```

### Styling
```
Tailwind CSS       3.3.6         Utility-First CSS Framework
PostCSS            8.4.32        CSS Processing
Autoprefixer       10.4.16       Browser Compatibility
```

### UI Components
```
Radix UI (Dialog)  1.1.15        Modal Dialogs
Radix UI (Progress) 1.1.8        Progress Bars
Radix UI (Tabs)    1.1.13        Tab Components
Radix UI (Toast)   1.2.15        Toast Notifications
Lucide React       0.294.0       Icon Library (500+ icons)
Framer Motion      10.18.0       Animations & Transitions
```

### Form Management
```
React Hook Form    7.48.2        Form State Management
@hookform/resolvers 3.3.2        Form Validation Integration
Zod                3.22.4        Schema Validation
```

### HTTP & Routing
```
Axios              1.6.2         HTTP Client (API Calls)
React Router DOM   6.20.1        Client-Side Routing
```

### Utilities
```
clsx               2.1.1         Conditional Class Names
tailwind-merge     2.6.0         Smart Class Merging
class-variance-authority 0.7.1   Component Variants
```

### Development Tools
```
ESLint             9.39.1        Code Linting
TypeScript ESLint  8.46.3        TypeScript Linting
eslint-plugin-react-hooks 7.0.1  React Hooks Rules
```

### Frontend Features Powered By
```
✅ User Interface            → React + TypeScript
✅ Styling & Themes          → Tailwind CSS + Custom Neon Theme
✅ Animations                → Framer Motion
✅ Form Validation           → React Hook Form + Zod
✅ API Communication         → Axios
✅ Routing & Navigation      → React Router DOM
✅ State Management          → React Context (AuthContext)
✅ File Upload UI            → Drag-and-drop + Progress Bars
✅ Notifications             → Radix Toast + Custom Alerts
✅ Icons                     → Lucide React
✅ Modals & Dialogs          → Radix Dialog
```

### Frontend Pages
```
/                              Home Page (Landing)
/login                         Login Page
/signup                        Signup/Registration
/prediction                    YAML Upload & Prediction
/history                       Prediction History
/profile                       User Profile & Statistics
/notifications                 Notification Center
/about                         About Page
```

### Frontend Project Structure
```
frontend/
├── index.html                           # Entry HTML
├── package.json                         # Dependencies & Scripts
├── vite.config.ts                       # Vite Configuration
├── tailwind.config.js                   # Tailwind Customization
├── tsconfig.json                        # TypeScript Config
├── .env                                 # Environment Variables
│
├── src/
│   ├── main.tsx                         # React Entry Point
│   ├── App.tsx                          # Root Component + Routing
│   ├── index.css                        # Global Styles
│   │
│   ├── pages/                           # Page Components
│   │   ├── Home.tsx                     # Landing Page
│   │   ├── Login.tsx                    # Login Form
│   │   ├── Signup.tsx                   # Registration Form
│   │   ├── NewPrediction.tsx            # YAML Upload & Prediction
│   │   ├── NewHistory.tsx               # Prediction History
│   │   ├── Profile.tsx                  # User Profile + Stats
│   │   ├── Notifications.tsx            # Notification Center
│   │   └── About.tsx                    # About Page
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.tsx               # Navigation Bar
│   │   │   └── Footer.tsx               # Footer (Dark Theme)
│   │   │
│   │   └── ui/                          # Reusable Components
│   │       ├── button.tsx               # Button Component
│   │       ├── card.tsx                 # Card Container
│   │       └── input.tsx                # Input Field
│   │
│   ├── context/
│   │   └── AuthContext.tsx              # Global Auth State
│   │
│   ├── lib/
│   │   ├── api.ts                       # Axios Instance + API Calls
│   │   └── utils.ts                     # Utility Functions
│   │
│   └── assets/                          # Images, Fonts, etc.
│
└── public/                              # Static Assets
```

### Frontend Environment Variables (.env)
```env
VITE_API_URL=http://localhost:8000
```

### Tailwind Custom Theme
```javascript
Custom Colors:
- Neon Cyan:    #00FFFF
- Neon Purple:  #8A2BE2
- Neon Pink:    #FF1493
- Neon Green:   #39FF14
- Neon Blue:    #1E90FF

Custom Animations:
- neon-glow       → Pulsing text glow effect
- pulse-glow      → Box shadow pulse
- accordion-down  → Smooth expand
- accordion-up    → Smooth collapse

Custom Shadows:
- shadow-neon         → Blue glow
- shadow-neon-purple  → Purple glow
- shadow-neon-cyan    → Cyan glow
- shadow-neon-pink    → Pink glow
```

---

## 🛠️ DEVELOPMENT TOOLS

### Version Control
```
Git                Version control system
GitHub             Repository hosting
```

### Code Quality
```
ESLint             JavaScript/TypeScript linting
TypeScript         Static type checking
Pydantic           Python data validation
```

### Testing (Recommended)
```
pytest             Python testing framework
Jest               JavaScript testing framework
React Testing Lib  React component testing
```

### API Documentation
```
Swagger UI         Auto-generated (FastAPI)
ReDoc              Alternative API docs
```

---

## 🚀 RUNNING THE PROJECT

### Prerequisites
```
✅ Python 3.11 or higher
✅ Node.js 18 or higher
✅ MongoDB Atlas account (optional - has fallback)
✅ Git
```

### Backend Setup & Run
```powershell
# Navigate to backend directory
cd "D:\CICD Project\cicd-pipeline-predictor\backend"

# Activate virtual environment (if needed)
& "D:/CICD Project/.venv/Scripts/Activate.ps1"

# Install dependencies
pip install -r requirements.txt

# Create .env file and configure MongoDB URL

# Run the server
uvicorn main:app --reload --host 127.0.0.1 --port 8000

# Backend will be available at:
# API:     http://localhost:8000
# Docs:    http://localhost:8000/api/docs
# ReDoc:   http://localhost:8000/api/redoc
```

### Frontend Setup & Run
```powershell
# Navigate to frontend directory
cd "D:\CICD Project\cicd-pipeline-predictor\frontend"

# Install dependencies
npm install

# Create .env file
# VITE_API_URL=http://localhost:8000

# Run development server
npm run dev

# Frontend will be available at:
# http://localhost:5173
```

### Build for Production
```powershell
# Frontend build
cd frontend
npm run build

# Backend (use production server)
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000
```

---

## 🔄 FULL STACK COMMUNICATION FLOW

```
User Browser (Port 5173)
        ↓
    Frontend (React)
        ↓
    Axios HTTP Request
        ↓
    Backend API (Port 8000)
        ↓
    FastAPI Routes
        ↓
    MongoDB Database
        ↓
    ML Model (scikit-learn)
        ↓
    JSON Response
        ↓
    Frontend Display
```

### Authentication Flow
```
1. User enters credentials
2. Frontend sends POST to /api/auth/login
3. Backend verifies with bcrypt
4. Backend creates JWT token
5. Frontend stores token in localStorage
6. All future requests include token in headers
7. Backend validates token on protected routes
```

### Prediction Flow
```
1. User uploads YAML file
2. Frontend creates FormData
3. POST to /api/predictions/predict
4. Backend parses YAML
5. Extracts 20+ features
6. Runs through RandomForest model
7. Stores prediction in MongoDB
8. Updates user statistics
9. Returns prediction + confidence + features
10. Frontend displays with animations
```

---

## 📊 FEATURE EXTRACTION (20+ Features)

```
From YAML Files:
✅ Number of stages/jobs
✅ Total steps count
✅ Testing presence (unit, integration, e2e)
✅ Docker/containerization usage
✅ Security scanning (SAST, dependency check)
✅ Deployment stages
✅ Caching strategies
✅ Parallel execution
✅ Error handling mechanisms
✅ Notification setup
✅ Environment variables count
✅ Timeout configurations
✅ Retry mechanisms
✅ Approval gates
✅ Artifact management
✅ Code coverage tools
✅ Linting/formatting
✅ Database migrations
✅ Infrastructure as Code
✅ Monitoring/logging setup
```

---

## 🎯 KEY TECHNOLOGIES BY FEATURE

| Feature | Backend | Frontend |
|---------|---------|----------|
| **Authentication** | FastAPI + JWT + Bcrypt | React Context + Axios |
| **File Upload** | python-multipart | FormData + Progress Bar |
| **ML Prediction** | scikit-learn + RandomForest | - |
| **YAML Parsing** | PyYAML | - |
| **Database** | Motor (Async MongoDB) | - |
| **UI/UX** | - | React + Tailwind + Framer Motion |
| **Form Validation** | Pydantic | React Hook Form + Zod |
| **Notifications** | Email Service + MongoDB | Radix Toast + Lucide Icons |
| **Routing** | FastAPI Router | React Router DOM |
| **State Management** | - | React Context API |
| **Animations** | - | Framer Motion |
| **Icons** | - | Lucide React |

---

## 📝 QUICK REFERENCE

### Port Configuration
```
Frontend:  http://localhost:5173
Backend:   http://localhost:8000
MongoDB:   Port 27017 (Cloud: Atlas)
```

### Important Files
```
Backend:
  main.py                    → FastAPI app entry
  requirements.txt           → Python dependencies
  .env                       → Environment config
  app/api/predictions.py     → ML prediction logic

Frontend:
  src/main.tsx              → React entry
  package.json              → Dependencies
  .env                      → API URL config
  src/pages/NewPrediction.tsx → Prediction page
```

### Environment Setup Checklist
```
Backend:
  ☐ Python 3.11+ installed
  ☐ Virtual environment created
  ☐ requirements.txt installed
  ☐ .env file configured
  ☐ MongoDB connection string added
  ☐ ML model trained

Frontend:
  ☐ Node.js 18+ installed
  ☐ npm install completed
  ☐ .env file created
  ☐ VITE_API_URL set to http://localhost:8000
```

---

## 🎓 LEARNING RESOURCES

### Backend Technologies
- **FastAPI:** https://fastapi.tiangolo.com/
- **MongoDB:** https://www.mongodb.com/docs/
- **scikit-learn:** https://scikit-learn.org/
- **JWT:** https://jwt.io/introduction

### Frontend Technologies
- **React:** https://react.dev/
- **TypeScript:** https://www.typescriptlang.org/docs/
- **Tailwind CSS:** https://tailwindcss.com/docs
- **Vite:** https://vitejs.dev/guide/

---

**Last Updated:** February 27, 2026  
**Project Version:** 2.0.0

---

**Created by:** Your Development Team  
**Purpose:** Complete technical reference for CI/CD Pipeline Predictor project
