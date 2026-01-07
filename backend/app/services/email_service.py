import asyncio
import aiosmtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Optional
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)


async def send_email(
    to_email: str,
    subject: str,
    content: str,
    html_content: Optional[str] = None
):
    """Send email using SMTP"""
    try:
        # Skip if email settings not configured
        if not settings.SMTP_USERNAME or not settings.FROM_EMAIL:
            logger.warning("Email settings not configured, skipping email send")
            return True
        
        # Create message
        message = MIMEMultipart("alternative")
        message["From"] = settings.FROM_EMAIL
        message["To"] = to_email
        message["Subject"] = subject
        
        # Create text part
        text_part = MIMEText(content, "plain")
        message.attach(text_part)
        
        # Create HTML part if provided
        if html_content:
            html_part = MIMEText(html_content, "html")
            message.attach(html_part)
        
        # Send email
        await aiosmtplib.send(
            message,
            hostname=settings.SMTP_SERVER,
            port=settings.SMTP_PORT,
            start_tls=True,
            username=settings.SMTP_USERNAME,
            password=settings.SMTP_PASSWORD,
        )
        
        logger.info(f"Email sent successfully to {to_email}")
        return True
        
    except Exception as e:
        logger.error(f"Failed to send email to {to_email}: {str(e)}")
        return False


def create_welcome_email_html(name: str) -> str:
    """Create HTML content for welcome email"""
    return f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
            .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }}
            .button {{ display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }}
            .footer {{ text-align: center; margin-top: 20px; color: #666; font-size: 12px; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🎉 Welcome to CI/CD Pipeline Predictor!</h1>
            </div>
            <div class="content">
                <h2>Hello {name}!</h2>
                <p>Welcome to the future of text classification! Your account has been created successfully.</p>
                
                <p><strong>What you can do now:</strong></p>
                <ul>
                    <li>🤖 Make instant text predictions with our AI model</li>
                    <li>📊 Upload your datasets for custom training</li>
                    <li>📈 View detailed prediction history and analytics</li>
                    <li>🔔 Get real-time notifications about your activities</li>
                </ul>
                
                <p>Ready to get started? Click the button below to access your dashboard:</p>
                <a href="http://localhost:3000/prediction" class="button">Start Predicting Pipelines</a>
                
                <p>If you have any questions, feel free to reach out to our support team.</p>
                
                <p>Happy predicting!<br>The CI/CD Pipeline Predictor Team</p>
            </div>
            <div class="footer">
                <p>© 2025 CI/CD Pipeline Predictor. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    """


def create_login_notification_html(name: str, login_time: str) -> str:
    """Create HTML content for login notification email"""
    return f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }}
            .content {{ background: #f9f9f9; padding: 20px; border-radius: 0 0 10px 10px; }}
            .alert-box {{ background: #e8f4fd; border-left: 4px solid #2196F3; padding: 15px; margin: 15px 0; }}
            .footer {{ text-align: center; margin-top: 20px; color: #666; font-size: 12px; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🔐 Login Alert</h1>
            </div>
            <div class="content">
                <h2>Hello {name}!</h2>
                
                <div class="alert-box">
                    <p><strong>New login detected:</strong></p>
                    <p>📅 Time: {login_time}</p>
                    <p>🌐 Service: CI/CD Pipeline Predictor</p>
                </div>
                
                <p>If this was you, you can safely ignore this email. If you didn't sign in, please contact our support team immediately.</p>
                
                <p>Stay secure!<br>The CI/CD Pipeline Predictor Team</p>
            </div>
            <div class="footer">
                <p>© 2025 CI/CD Pipeline Predictor. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    """


def create_training_complete_html(name: str, dataset_name: str, accuracy: float) -> str:
    """Create HTML content for training completion email"""
    return f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }}
            .content {{ background: #f9f9f9; padding: 20px; border-radius: 0 0 10px 10px; }}
            .success-box {{ background: #e8f5e8; border-left: 4px solid #4caf50; padding: 15px; margin: 15px 0; }}
            .stats {{ background: white; padding: 15px; border-radius: 5px; margin: 15px 0; }}
            .footer {{ text-align: center; margin-top: 20px; color: #666; font-size: 12px; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🎯 Model Training Complete!</h1>
            </div>
            <div class="content">
                <h2>Great news, {name}!</h2>
                
                <div class="success-box">
                    <p><strong>Your model training has completed successfully!</strong></p>
                </div>
                
                <div class="stats">
                    <h3>Training Results:</h3>
                    <p>📊 Dataset: {dataset_name}</p>
                    <p>🎯 Accuracy: {accuracy:.2%}</p>
                    <p>✅ Status: Ready for predictions</p>
                </div>
                
                <p>Your model is now ready to make predictions. You can start using it in the prediction dashboard.</p>
                
                <p>Happy predicting!<br>The CI/CD Pipeline Predictor Team</p>
            </div>
            <div class="footer">
                <p>© 2025 CI/CD Pipeline Predictor. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    """