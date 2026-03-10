from pydantic import BaseModel, EmailStr, Field, ConfigDict
from pydantic.functional_validators import BeforeValidator
from typing import Optional, List, Annotated
from datetime import datetime
from bson import ObjectId


def validate_object_id(v: str) -> ObjectId:
    """Validate and convert string to ObjectId"""
    if isinstance(v, ObjectId):
        return v
    if ObjectId.is_valid(v):
        return ObjectId(v)
    raise ValueError("Invalid ObjectId")


# Custom ObjectId type for Pydantic v2
PyObjectId = Annotated[ObjectId, BeforeValidator(validate_object_id)]


class MongoBaseModel(BaseModel):
    """Base model for MongoDB documents with Pydantic v2 compatibility"""
    id: Optional[PyObjectId] = Field(default=None, alias="_id")

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_encoders={ObjectId: str}
    )


# User Models
class UserCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=100)
    email: Optional[EmailStr] = None
    job_title: Optional[str] = Field(None, max_length=100)
    company: Optional[str] = Field(None, max_length=100)
    bio: Optional[str] = Field(None, max_length=500)
    github_username: Optional[str] = Field(None, max_length=100)
    linkedin_url: Optional[str] = Field(None, max_length=200)


class UserResponse(MongoBaseModel):
    name: str
    email: EmailStr
    verified: bool = False
    created_at: datetime
    updated_at: datetime
    job_title: Optional[str] = None
    company: Optional[str] = None
    bio: Optional[str] = None
    github_username: Optional[str] = None
    linkedin_url: Optional[str] = None
    total_predictions: int = 0
    successful_predictions: int = 0
    failed_predictions: int = 0
    last_prediction: Optional[datetime] = None
    api_calls_today: int = 0
    total_api_calls: int = 0


class User(MongoBaseModel):
    name: str
    email: EmailStr
    password_hash: str
    verified: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    job_title: Optional[str] = None
    company: Optional[str] = None
    bio: Optional[str] = None
    github_username: Optional[str] = None
    linkedin_url: Optional[str] = None
    total_predictions: int = 0
    successful_predictions: int = 0
    failed_predictions: int = 0
    last_prediction: Optional[datetime] = None
    api_calls_today: int = 0
    total_api_calls: int = 0


# Prediction Models
class PredictionRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=10000)


class PredictionResponse(BaseModel):
    prediction: str
    confidence: float
    processing_time: float
    timestamp: datetime


class Prediction(MongoBaseModel):
    user_id: PyObjectId
    text: str
    prediction: str
    confidence: float
    processing_time: float
    timestamp: datetime = Field(default_factory=datetime.utcnow)


# CI/CD Prediction Models
class CICDPrediction(MongoBaseModel):
    user_id: PyObjectId
    filename: str
    yaml_content: str
    status: str  # "Success" or "Failure"
    confidence: float
    important_features: List[dict]
    extracted_features: dict
    prediction_proba: dict
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    model_info: Optional[dict] = None


class PredictionHistory(BaseModel):
    id: str
    filename: str
    status: str
    confidence: float
    timestamp: datetime
    important_features: List[dict]


# Dataset Models
class DatasetUpload(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = Field(None, max_length=500)


# Training Models
class TrainingRequest(BaseModel):
    dataset_name: str
    training_params: Optional[dict] = None


class TrainingLog(MongoBaseModel):
    user_id: PyObjectId
    dataset_name: str
    accuracy: Optional[float] = None
    precision: Optional[float] = None
    recall: Optional[float] = None
    f1_score: Optional[float] = None
    status: str = "pending"  # pending, training, completed, failed
    error_message: Optional[str] = None
    date: datetime = Field(default_factory=datetime.utcnow)


# Notification Models
class NotificationCreate(BaseModel):
    title: str = Field(..., max_length=200)
    message: str = Field(..., max_length=1000)
    type: str = Field(..., pattern="^(info|success|warning|error)$")


class Notification(MongoBaseModel):
    user_id: PyObjectId
    title: str
    message: str
    type: str
    read: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)


class NotificationResponse(MongoBaseModel):
    title: str
    message: str
    type: str
    read: bool
    created_at: datetime


# YAML Config Models
class YamlConfig(MongoBaseModel):
    user_id: PyObjectId
    filename: str
    content: str  # YAML content as string
    created_at: datetime = Field(default_factory=datetime.utcnow)


# Token Models
class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    email: Optional[str] = None


# Response Models
class MessageResponse(BaseModel):
    message: str


class PaginatedResponse(BaseModel):
    items: List[dict]
    total: int
    page: int
    size: int
    pages: int