For Backend
PS D:\CICD Project> cd "d:\CICD Project\cicd-pipeline-predictor\backend" ; uvicorn main:app --reload --host 127.0.0.1 --port 8000 & "D:/CICD Project/.venv/Scripts/Activate.ps1"


For Frontend

PS D:\CICD Project> & "D:/CICD Project/.venv/Scripts/Activate.ps1"
(.venv) PS D:\CICD Project> cd "D:\CICD Project\cicd-pipeline-predictor\frontend" ; npm run dev


python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload


# CI/CD Pipeline Failure Prediction System

An AI-powered full-stack application that predicts potential failures in CI/CD pipelines before they occur. Upload your YAML configuration files and get instant predictions with 95% accuracy, helping DevOps teams prevent pipeline failures proactively.

## 🚀 Features

- **Intelligent YAML Analysis**: Analyzes CI/CD configurations from GitHub Actions, GitLab CI, Jenkins, CircleCI, and Azure DevOps
- **Machine Learning Predictions**: Uses RandomForest algorithms to predict pipeline success/failure with confidence scoring
- **20+ Feature Extraction**: Analyzes pipeline complexity, testing coverage, Docker usage, security scanning, deployment patterns, and more
- **Real-time Predictions**: Instant analysis with detailed feature breakdown and risk assessment
- **User Authentication**: Secure JWT-based authentication with user-specific prediction history
- **Responsive Dashboard**: Beautiful UI with drag-and-drop file uploads, smooth animations, and comprehensive analytics
- **Prediction History**: Track all your past predictions with detailed analysis and recommendations
- **Actionable Recommendations**: Get specific suggestions to improve your pipeline reliability
- **Modern UI**: React + TypeScript frontend with beautiful animations
- **Secure Authentication**: JWT-based user authentication
- **RESTful API**: FastAPI backend with comprehensive documentation
- **Multi-Platform Support**: Docker, Kubernetes, Jenkins, GitHub Actions, Azure DevOps

## 🛠️ Technology Stack

### Backend
- **FastAPI** - High-performance async web framework
- **Python 3.13** - Latest Python runtime
- **Scikit-learn** - RandomForest classifier for ML predictions
- **PyYAML** - YAML configuration parsing
- **MongoDB Atlas** - Cloud database (with in-memory fallback)
- **JWT** - Secure authentication
- **Uvicorn** - ASGI server

### Frontend
- **React 18** - Component-based UI framework
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Smooth animations
- **Vite** - Lightning-fast build tool
- **Lucide React** - Modern icon library

### Machine Learning Pipeline
- **RandomForest Classifier** - Primary prediction model
- **Custom Feature Extraction** - 20+ pipeline metrics
- **NumPy** - Numerical computing
- **95% Prediction Accuracy** - Trained on CI/CD patterns

## 📦 Installation

### Prerequisites
- Python 3.11+
- Node.js 18+
- MongoDB Atlas account (optional - uses fallback database)
- Git

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create environment file:
```bash
cp .env.example .env
```

5. Update `.env` with your MongoDB connection string:
```env
MONGODB_URL=your_mongodb_connection_string
SECRET_KEY=your_secret_key
```

6. Create the ML model:
```bash
python create_cicd_model.py
```

7. Start the backend server:
```bash
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

## 🚀 Usage

1. **Access the Application**: Open http://localhost:5174 in your browser
2. **Create Account**: Sign up with your email and password
3. **Login**: Access the prediction dashboard
4. **Classify Code**: Enter your CI/CD pipeline code snippet
5. **Get Results**: View the predicted category with confidence score

### Example Code Snippets to Test

```bash
# Build
docker build -t myapp:latest .

# Test
npm test -- --coverage

# Deploy
kubectl apply -f deployment.yaml

# Security
trivy image myapp:latest

# Quality
eslint . --ext .js,.ts

# Infrastructure
terraform apply -auto-approve

# Monitoring
prometheus --config.file=prometheus.yml

# Notification
slack-notify 'Build completed'
```

## 📊 API Documentation

Access the interactive API documentation at:
- **Swagger UI**: http://127.0.0.1:8000/api/docs
- **ReDoc**: http://127.0.0.1:8000/api/redoc

### Key Endpoints

- `POST /auth/signup` - User registration
- `POST /auth/login` - User authentication
- `POST /ml/predict` - Classify pipeline code
- `GET /ml/model/status` - Get model information
- `GET /health` - Health check

## 🏗️ Project Structure

```
ai-text-classifier/
├── backend/
│   ├── app/
│   │   ├── api/          # API endpoints
│   │   ├── core/         # Core functionality
│   │   ├── models/       # Data models
│   │   └── services/     # Business logic
│   ├── ml_models/        # Trained ML models
│   ├── requirements.txt  # Python dependencies
│   └── main.py          # FastAPI application
├── frontend/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── context/      # React context
│   │   └── lib/          # Utilities
│   ├── package.json      # Node dependencies
│   └── index.html        # Entry point
└── README.md
```

## 🔧 Development

### Adding New Pipeline Categories

1. Update the training data in `create_cicd_model.py`
2. Retrain the model: `python create_cicd_model.py`
3. Update the frontend categories in the About page
4. Test the new predictions

### Running Tests

```bash
# Backend tests
cd backend
python -m pytest

# Frontend tests
cd frontend
npm test
```

## 🌐 Deployment

### Using Docker

1. Build the images:
```bash
docker build -t cicd-predictor-backend ./backend
docker build -t cicd-predictor-frontend ./frontend
```

2. Run with Docker Compose:
```bash
docker-compose up -d
```

### Manual Deployment

1. Deploy backend to your preferred cloud platform
2. Build frontend: `npm run build`
3. Deploy frontend static files to CDN/static hosting
4. Update CORS settings and API URLs

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Make your changes and commit: `git commit -m 'Add new feature'`
4. Push to the branch: `git push origin feature/new-feature`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- FastAPI team for the excellent framework
- React team for the powerful UI library
- Scikit-learn contributors for machine learning tools
- DevOps community for pipeline best practices

## 📞 Contact

- **GitHub**: [@VAIBHAVPATIL042](https://github.com/VAIBHAVPATIL042)
- **Project Link**: [CI-CD-Pipeline-Project](https://github.com/VAIBHAVPATIL042/CI-CD-Pipeline-Project)

---

⭐ If you found this project helpful, please give it a star!