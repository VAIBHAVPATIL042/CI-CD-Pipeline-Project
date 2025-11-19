"""
YAML Feature Extraction Service for CI/CD Pipeline Prediction
Extracts numeric features from CI/CD YAML files for ML model prediction
"""

import yaml
import re
from typing import Dict, List, Any, Tuple
import numpy as np
from dataclasses import dataclass


@dataclass
class YAMLFeatures:
    """Data class to hold extracted YAML features"""
    has_docker: int = 0
    has_testing: int = 0
    has_deployment: int = 0
    num_stages: int = 0
    num_jobs: int = 0
    has_caching: int = 0
    has_artifacts: int = 0
    has_dependencies: int = 0
    has_environment_vars: int = 0
    has_secrets: int = 0
    has_notifications: int = 0
    has_manual_approval: int = 0
    pipeline_complexity: float = 0.0
    has_parallel_jobs: int = 0
    has_matrix_builds: int = 0
    has_conditional_steps: int = 0
    total_steps: int = 0
    has_timeout: int = 0
    has_retry: int = 0
    has_security_scan: int = 0

    def to_array(self) -> np.ndarray:
        """Convert features to numpy array for model prediction"""
        return np.array([
            self.has_docker,
            self.has_testing,
            self.has_deployment,
            self.num_stages,
            self.num_jobs,
            self.has_caching,
            self.has_artifacts,
            self.has_dependencies,
            self.has_environment_vars,
            self.has_secrets,
            self.has_notifications,
            self.has_manual_approval,
            self.pipeline_complexity,
            self.has_parallel_jobs,
            self.has_matrix_builds,
            self.has_conditional_steps,
            self.total_steps,
            self.has_timeout,
            self.has_retry,
            self.has_security_scan
        ]).reshape(1, -1)


class YAMLFeatureExtractor:
    """Extract features from CI/CD YAML files"""
    
    def __init__(self):
        # Keywords for different CI/CD concepts
        self.docker_keywords = ['docker', 'dockerfile', 'container', 'image', 'registry']
        self.testing_keywords = ['test', 'spec', 'jest', 'pytest', 'junit', 'mocha', 'karma', 'coverage']
        self.deployment_keywords = ['deploy', 'deployment', 'publish', 'release', 'production', 'staging']
        self.caching_keywords = ['cache', 'cached', 'restore-cache', 'save-cache']
        self.artifact_keywords = ['artifacts', 'artifact', 'upload', 'download', 'store_artifacts']
        self.security_keywords = ['security', 'scan', 'vulnerability', 'sonar', 'trivy', 'snyk']
        
    def parse_yaml_content(self, yaml_content: str) -> Dict[str, Any]:
        """Parse YAML content and return structured data"""
        try:
            return yaml.safe_load(yaml_content)
        except yaml.YAMLError as e:
            raise ValueError(f"Invalid YAML format: {str(e)}")
    
    def flatten_yaml(self, data: Dict[str, Any], parent_key: str = '', sep: str = '_') -> Dict[str, Any]:
        """Flatten nested YAML structure"""
        items = []
        if isinstance(data, dict):
            for k, v in data.items():
                new_key = f"{parent_key}{sep}{k}" if parent_key else k
                if isinstance(v, dict):
                    items.extend(self.flatten_yaml(v, new_key, sep=sep).items())
                elif isinstance(v, list):
                    for i, item in enumerate(v):
                        if isinstance(item, dict):
                            items.extend(self.flatten_yaml(item, f"{new_key}_{i}", sep=sep).items())
                        else:
                            items.append((f"{new_key}_{i}", item))
                else:
                    items.append((new_key, v))
        return dict(items)
    
    def search_keywords(self, text: str, keywords: List[str]) -> bool:
        """Search for keywords in text (case-insensitive)"""
        if not text:
            return False
        text_lower = str(text).lower()
        return any(keyword.lower() in text_lower for keyword in keywords)
    
    def count_stages_and_jobs(self, yaml_data: Dict[str, Any]) -> Tuple[int, int]:
        """Count stages and jobs in CI/CD pipeline"""
        stages = 0
        jobs = 0
        
        # Common CI/CD platforms
        if 'stages' in yaml_data:
            stages = len(yaml_data['stages']) if isinstance(yaml_data['stages'], list) else 1
            
        if 'jobs' in yaml_data:
            if isinstance(yaml_data['jobs'], dict):
                jobs = len(yaml_data['jobs'])
            elif isinstance(yaml_data['jobs'], list):
                jobs = len(yaml_data['jobs'])
                
        # GitLab CI
        if 'include' in yaml_data:
            stages += 1
            
        # GitHub Actions
        if 'on' in yaml_data:
            if 'jobs' in yaml_data:
                jobs = len(yaml_data['jobs']) if isinstance(yaml_data['jobs'], dict) else 1
                
        # Jenkins Pipeline
        if 'pipeline' in yaml_data:
            stages += 1
            
        return stages, jobs
    
    def calculate_complexity(self, flattened_data: Dict[str, Any]) -> float:
        """Calculate pipeline complexity score"""
        complexity = 0.0
        total_keys = len(flattened_data)
        
        # Base complexity on number of configuration keys
        complexity += min(total_keys * 0.1, 10.0)
        
        # Add complexity for nested structures
        nested_count = sum(1 for key in flattened_data.keys() if '_' in key)
        complexity += min(nested_count * 0.05, 5.0)
        
        # Add complexity for conditional logic
        conditional_keywords = ['if', 'when', 'condition', 'only', 'except']
        conditional_count = sum(
            1 for value in flattened_data.values() 
            if any(keyword in str(value).lower() for keyword in conditional_keywords)
        )
        complexity += min(conditional_count * 0.2, 3.0)
        
        return min(complexity, 20.0)  # Cap at 20.0
    
    def extract_features(self, yaml_content: str) -> YAMLFeatures:
        """Extract all features from YAML content"""
        
        # Parse YAML
        yaml_data = self.parse_yaml_content(yaml_content)
        flattened_data = self.flatten_yaml(yaml_data)
        
        # Initialize features
        features = YAMLFeatures()
        
        # Convert all values to searchable text
        all_text = ' '.join(str(value) for value in flattened_data.values() if value is not None)
        all_keys = ' '.join(flattened_data.keys())
        combined_text = f"{all_text} {all_keys}".lower()
        
        # Extract binary features
        features.has_docker = int(self.search_keywords(combined_text, self.docker_keywords))
        features.has_testing = int(self.search_keywords(combined_text, self.testing_keywords))
        features.has_deployment = int(self.search_keywords(combined_text, self.deployment_keywords))
        features.has_caching = int(self.search_keywords(combined_text, self.caching_keywords))
        features.has_artifacts = int(self.search_keywords(combined_text, self.artifact_keywords))
        features.has_security_scan = int(self.search_keywords(combined_text, self.security_keywords))
        
        # Count stages and jobs
        features.num_stages, features.num_jobs = self.count_stages_and_jobs(yaml_data)
        
        # Environment variables and secrets
        env_keywords = ['env', 'environment', 'variables']
        secret_keywords = ['secret', 'password', 'token', 'key', 'credential']
        features.has_environment_vars = int(self.search_keywords(combined_text, env_keywords))
        features.has_secrets = int(self.search_keywords(combined_text, secret_keywords))
        
        # Advanced features
        notification_keywords = ['notify', 'notification', 'slack', 'email', 'webhook']
        features.has_notifications = int(self.search_keywords(combined_text, notification_keywords))
        
        manual_keywords = ['manual', 'approval', 'confirm', 'when: manual']
        features.has_manual_approval = int(self.search_keywords(combined_text, manual_keywords))
        
        parallel_keywords = ['parallel', 'matrix', 'concurrent']
        features.has_parallel_jobs = int(self.search_keywords(combined_text, parallel_keywords))
        
        matrix_keywords = ['matrix', 'strategy']
        features.has_matrix_builds = int(self.search_keywords(combined_text, matrix_keywords))
        
        conditional_keywords = ['if', 'when', 'condition', 'only', 'except']
        features.has_conditional_steps = int(self.search_keywords(combined_text, conditional_keywords))
        
        timeout_keywords = ['timeout', 'deadline']
        features.has_timeout = int(self.search_keywords(combined_text, timeout_keywords))
        
        retry_keywords = ['retry', 'retries', 'attempts']
        features.has_retry = int(self.search_keywords(combined_text, retry_keywords))
        
        # Calculate numeric features
        features.total_steps = len([k for k in flattened_data.keys() if 'step' in k.lower() or 'run' in k.lower()])
        features.pipeline_complexity = self.calculate_complexity(flattened_data)
        
        return features
    
    def get_important_features(self, features: YAMLFeatures) -> List[Dict[str, Any]]:
        """Get list of important features for explanation"""
        feature_list = []
        
        if features.has_docker:
            feature_list.append({"name": "Docker Integration", "value": "Present", "impact": "Positive"})
        if features.has_testing:
            feature_list.append({"name": "Testing Suite", "value": "Present", "impact": "Positive"})
        if features.has_deployment:
            feature_list.append({"name": "Deployment Stage", "value": "Present", "impact": "Neutral"})
        if features.has_caching:
            feature_list.append({"name": "Caching Strategy", "value": "Present", "impact": "Positive"})
        if features.has_retry:
            feature_list.append({"name": "Retry Logic", "value": "Present", "impact": "Positive"})
        if features.has_security_scan:
            feature_list.append({"name": "Security Scanning", "value": "Present", "impact": "Positive"})
        
        feature_list.append({
            "name": "Pipeline Complexity", 
            "value": f"{features.pipeline_complexity:.1f}/20.0", 
            "impact": "High" if features.pipeline_complexity > 10 else "Medium" if features.pipeline_complexity > 5 else "Low"
        })
        
        feature_list.append({
            "name": "Total Stages", 
            "value": str(features.num_stages), 
            "impact": "High" if features.num_stages > 5 else "Medium" if features.num_stages > 2 else "Low"
        })
        
        return feature_list