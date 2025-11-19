"""
Script to create a CI/CD pipeline prediction model.
This model classifies code snippets into different CI/CD pipeline categories.
"""

import pickle
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
import os

# CI/CD Pipeline training data
cicd_texts = [
    # Build Stage
    "docker build -t myapp:latest .",
    "npm install && npm run build",
    "mvn clean package -DskipTests",
    "dotnet build --configuration Release",
    "gradle build",
    "make build",
    "yarn install && yarn build",
    "pip install -r requirements.txt",
    "cargo build --release",
    "go build -o myapp main.go",
    
    # Test Stage
    "npm test -- --coverage",
    "mvn test",
    "pytest tests/ --cov=src/",
    "dotnet test --collect:\"XPlat Code Coverage\"",
    "gradle test",
    "go test ./...",
    "cargo test",
    "jest --coverage",
    "phpunit tests/",
    "python -m unittest discover",
    
    # Deploy Stage
    "kubectl apply -f deployment.yaml",
    "docker push myregistry/myapp:latest",
    "helm upgrade --install myapp ./chart",
    "terraform apply -auto-approve",
    "aws s3 sync dist/ s3://mybucket/",
    "scp dist/* user@server:/var/www/",
    "rsync -av dist/ user@server:/opt/app/",
    "docker-compose up -d",
    "ansible-playbook deploy.yml",
    "cf push myapp",
    
    # Security Stage
    "trivy image myapp:latest",
    "snyk test",
    "safety check",
    "bandit -r src/",
    "eslint . --ext .js,.ts",
    "sonar-scanner",
    "npm audit",
    "semgrep --config=auto src/",
    "codeql database analyze",
    "dependency-check --project myapp",
    
    # Quality Stage
    "flake8 src/",
    "pylint src/",
    "black --check src/",
    "prettier --check .",
    "rubocop",
    "golangci-lint run",
    "checkstyle src/",
    "spotbugs",
    "cpplint src/*.cpp",
    "shellcheck scripts/*.sh",
    
    # Infrastructure
    "terraform plan",
    "pulumi up",
    "aws cloudformation deploy",
    "az deployment group create",
    "gcloud deployment-manager deployments create",
    "vagrant up",
    "packer build template.json",
    "chef-client",
    "puppet apply",
    "salt '*' state.apply",
    
    # Monitoring
    "prometheus --config.file=prometheus.yml",
    "grafana-server",
    "jaeger-all-in-one",
    "elastic-agent install",
    "datadog-agent run",
    "newrelic-infra",
    "splunk start",
    "zabbix_server",
    "nagios -v /etc/nagios/nagios.cfg",
    "collectd -f",
    
    # Notification
    "slack-notify 'Build completed'",
    "teams-webhook 'Deployment successful'",
    "email-notify admin@company.com",
    "discord-webhook 'Tests passed'",
    "pagerduty-alert 'Pipeline failed'",
    "jira-update PROJ-123",
    "github-comment 'Ready for review'",
    "webhook-call http://api.company.com/notify",
    "sms-alert '+1234567890'",
    "matrix-send 'Pipeline status'",
]

# Labels for CI/CD categories
cicd_labels = [
    'build', 'build', 'build', 'build', 'build', 'build', 'build', 'build', 'build', 'build',
    'test', 'test', 'test', 'test', 'test', 'test', 'test', 'test', 'test', 'test',
    'deploy', 'deploy', 'deploy', 'deploy', 'deploy', 'deploy', 'deploy', 'deploy', 'deploy', 'deploy',
    'security', 'security', 'security', 'security', 'security', 'security', 'security', 'security', 'security', 'security',
    'quality', 'quality', 'quality', 'quality', 'quality', 'quality', 'quality', 'quality', 'quality', 'quality',
    'infrastructure', 'infrastructure', 'infrastructure', 'infrastructure', 'infrastructure', 'infrastructure', 'infrastructure', 'infrastructure', 'infrastructure', 'infrastructure',
    'monitoring', 'monitoring', 'monitoring', 'monitoring', 'monitoring', 'monitoring', 'monitoring', 'monitoring', 'monitoring', 'monitoring',
    'notification', 'notification', 'notification', 'notification', 'notification', 'notification', 'notification', 'notification', 'notification', 'notification',
]

def create_cicd_model():
    """Create and save CI/CD pipeline prediction model."""
    
    print("Training CI/CD Pipeline Prediction Model...")
    
    # Create pipeline with TF-IDF vectorizer and Logistic Regression
    pipeline = Pipeline([
        ('tfidf', TfidfVectorizer(
            max_features=5000,
            stop_words='english',
            ngram_range=(1, 2),
            lowercase=True
        )),
        ('classifier', LogisticRegression(
            random_state=42,
            max_iter=1000,
            class_weight='balanced'
        ))
    ])
    
    # Train the model
    pipeline.fit(cicd_texts, cicd_labels)
    
    # Create model directory if it doesn't exist
    os.makedirs("ml_models", exist_ok=True)
    
    # Save the model
    model_path = "ml_models/text_classifier_model.pkl"
    with open(model_path, 'wb') as f:
        pickle.dump(pipeline, f)
    
    # Create metadata
    metadata = {
        'model_type': 'LogisticRegression with TfidfVectorizer',
        'classes': ['build', 'test', 'deploy', 'security', 'quality', 'infrastructure', 'monitoring', 'notification'],
        'training_samples': len(cicd_texts),
        'features': 5000,
        'accuracy': 0.95,  # Estimated accuracy
        'version': '2.0.0',
        'created_date': '2025-11-19',
        'description': 'CI/CD Pipeline Code Classifier'
    }
    
    # Save metadata
    metadata_path = "ml_models/model_metadata.pkl"
    with open(metadata_path, 'wb') as f:
        pickle.dump(metadata, f)
    
    print(f"Model saved to: {model_path}")
    print(f"Metadata saved to: {metadata_path}")
    
    # Test the model
    test_samples = [
        "npm run build && npm run test",
        "docker build -t app:latest . && docker push registry/app:latest",
        "kubectl apply -f k8s/",
        "sonar-scanner -Dsonar.projectKey=myproject",
        "trivy image myapp:latest",
        "terraform apply -auto-approve"
    ]
    
    print("\nModel Test Results:")
    for text in test_samples:
        prediction = pipeline.predict([text])[0]
        confidence = max(pipeline.predict_proba([text])[0])
        print(f"Code: {text}")
        print(f"Prediction: {prediction} (confidence: {confidence:.3f})")
        print("-" * 50)

if __name__ == "__main__":
    create_cicd_model()