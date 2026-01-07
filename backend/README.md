# CI/CD Pipeline Failure Prediction Backend

A powerful FastAPI-based backend for AI-powered text classification with machine learning capabilities.

## Features

- 🤖 **Advanced Text Classification**: XGBoost-based machine learning model with preprocessing
- 🔐 **Authentication & Authorization**: JWT-based secure authentication system
- 📧 **Email Notifications**: SMTP integration for user notifications
- 📊 **Prediction History**: Complete tracking and analytics
- 🗄️ **MongoDB Integration**: Robust database with proper indexing
- 📁 **YAML Configuration**: Flexible configuration management
- 🚀 **Production Ready**: Comprehensive error handling and logging

## Tech Stack

- **Framework**: FastAPI 0.104+
- **Database**: MongoDB with Motor (async driver)
- **ML Libraries**: scikit-learn, XGBoost, imbalanced-learn, NLTK
- **Authentication**: JWT with PassLib
- **Email**: aiosmtplib
- **Configuration**: Pydantic Settings

## Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd ai-text-classifier/backend
```

2. **Create virtual environment**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install dependencies**
```bash
pip install -r requirements.txt
```

4. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env with your configurations
```

5. **Install MongoDB** (if not already installed)
- Download and install MongoDB Community Edition
- Start MongoDB service

## Configuration

### Environment Variables

Create a `.env` file with the following variables:

```env
# Application
APP_NAME=CI/CD Pipeline Predictor
DEBUG=True

# Security
SECRET_KEY=your-super-secret-key-here
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Database
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=ai_text_classifier

# Email (Optional - for notifications)
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=your-app-password
FROM_EMAIL=your-email@gmail.com
```

### MongoDB Setup

The application will automatically:
- Connect to MongoDB on startup
- Create necessary indexes
- Initialize collections

## Running the Application

### Development Mode
```bash
python main.py
# Or
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Production Mode
```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

The API will be available at:
- **API**: http://localhost:8000
- **Documentation**: http://localhost:8000/api/docs
- **ReDoc**: http://localhost:8000/api/redoc

## API Endpoints

### Authentication
- `POST /auth/signup` - Register new user
- `POST /auth/login` - User login
- `POST /auth/verify-email` - Email verification

### User Management
- `GET /user/me` - Get current user info
- `PUT /user/me` - Update user info
- `POST /user/change-password` - Change password
- `DELETE /user/me` - Delete user account

### Machine Learning
- `POST /ml/predict` - Make text prediction
- `POST /ml/upload-dataset` - Upload training dataset
- `GET /ml/model/status` - Get model status
- `GET /ml/history` - Get prediction history
- `GET /ml/training-logs` - Get training logs

### Notifications
- `GET /notifications/` - Get notifications (paginated)
- `POST /notifications/{id}/read` - Mark notification as read
- `POST /notifications/mark-all-read` - Mark all as read
- `DELETE /notifications/{id}` - Delete notification

## Machine Learning Pipeline

### Preprocessing
1. Text cleaning (lowercase, remove URLs, special characters)
2. Tokenization with NLTK
3. Stopword removal
4. TF-IDF vectorization (max 5000 features)

### Model Training
1. Class imbalance handling with SMOTEENN
2. XGBoost classifier with optimized parameters:
   - n_estimators: 200
   - max_depth: 6
   - learning_rate: 0.1
3. Cross-validation evaluation
4. Model persistence with joblib

### Supported File Formats
- CSV files with text and label columns
- Excel files (.xlsx)
- Minimum 10 samples required

## Database Schema

### Collections

#### users
- Basic user information
- Password hashing with bcrypt
- Email verification status

#### predictions
- User prediction history
- Confidence scores and processing times
- Indexed for efficient querying

#### training_logs
- Model training history
- Performance metrics
- Training status tracking

#### notifications
- User notifications
- Read/unread status
- Type categorization

#### yaml_configs
- User configuration files
- Model settings and preferences

## YAML Configuration

The system uses YAML files for flexible configuration:

- `model_config.yml` - ML model parameters
- `training_status.yml` - Training progress tracking  
- `user_settings.yml` - User preferences

## Email Notifications

Automated emails are sent for:
- Welcome messages on signup
- Login alerts for security
- Training completion with results
- Prediction notifications (optional)

## Security Features

- JWT token-based authentication
- Password hashing with bcrypt
- Input validation with Pydantic
- SQL injection protection with MongoDB
- Rate limiting ready (configurable)

## Error Handling

Comprehensive error handling with:
- Custom exception classes
- Detailed error messages
- Logging with different levels
- Graceful degradation

## Monitoring & Logging

- Structured logging with Python logging
- Request/response tracking
- Performance monitoring ready
- Health check endpoint

## Development

### Adding New Features

1. Create new API routes in `app/api/`
2. Add data models in `app/models/schemas.py`
3. Implement business logic in `app/services/`
4. Add tests in `tests/`

### Database Operations

```python
# Get database instance
db = await get_database()

# Insert document
result = await db.collection.insert_one(document)

# Find documents
cursor = db.collection.find(query)
documents = await cursor.to_list(length=100)
```

### Testing

```bash
# Install test dependencies
pip install pytest pytest-asyncio httpx

# Run tests
pytest tests/
```

## Production Deployment

### Docker (Recommended)

```dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .
EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Environment Setup

1. Set up production MongoDB instance
2. Configure SMTP for email notifications
3. Set strong SECRET_KEY
4. Configure CORS for your frontend domain
5. Set up reverse proxy (nginx recommended)
6. Enable HTTPS/SSL

### Performance Optimization

- Use multiple workers: `--workers 4`
- Enable connection pooling for MongoDB
- Implement Redis caching for predictions
- Set up monitoring with Prometheus/Grafana

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Check MongoDB service is running
   - Verify connection string in .env

2. **Email Sending Failed**
   - Verify SMTP credentials
   - Check firewall settings
   - Enable "Less secure app access" for Gmail

3. **Model Training Error**
   - Ensure sufficient memory for large datasets
   - Check dataset format and columns
   - Verify NLTK data is downloaded

4. **Import Errors**
   - Reinstall requirements: `pip install -r requirements.txt`
   - Check Python version compatibility (3.8+)

## Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue on GitHub
- Check the API documentation at `/api/docs`
- Review the troubleshooting section above