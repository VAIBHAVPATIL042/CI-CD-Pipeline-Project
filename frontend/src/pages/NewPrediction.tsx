import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, AlertCircle, CheckCircle, Clock, TrendingUp, Activity, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

interface PredictionResult {
  prediction_id: string;
  filename: string;
  status: 'Success' | 'Failure';
  confidence: number;
  prediction_proba: {
    success: number;
    failure: number;
  };
  important_features: Array<{
    name: string;
    value: string;
    impact: string;
  }>;
  extracted_features: {
    has_docker: number;
    has_testing: number;
    has_deployment: number;
    num_stages: number;
    num_jobs: number;
    pipeline_complexity: number;
    total_steps: number;
  };
  recommendations: string[];
  timestamp: string;
}

const Prediction: React.FC = () => {
  const { token } = useAuth();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith('.yml') || file.name.endsWith('.yaml')) {
        setSelectedFile(file);
        setError(null);
      } else {
        setError('Please select a YAML file (.yml or .yaml)');
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.name.endsWith('.yml') || file.name.endsWith('.yaml')) {
        setSelectedFile(file);
        setError(null);
      } else {
        setError('Please select a YAML file (.yml or .yaml)');
      }
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !token) return;

    setIsUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await api.post('/api/predict', formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      setPrediction(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to process YAML file');
      console.error('Prediction error:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const resetForm = () => {
    setSelectedFile(null);
    setPrediction(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            CI/CD Pipeline Predictor
          </h1>
          <p className="text-xl text-gray-600">
            Upload your YAML configuration to predict pipeline success
          </p>
        </motion.div>

        {!prediction ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl p-8 mb-8"
          >
            <div
              className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-all duration-300 ${
                dragActive
                  ? 'border-blue-500 bg-blue-50'
                  : selectedFile
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                type="file"
                accept=".yml,.yaml"
                onChange={handleFileSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />

              {selectedFile ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-4"
                >
                  <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      File Selected
                    </h3>
                    <p className="text-gray-600">{selectedFile.name}</p>
                    <p className="text-sm text-gray-500">
                      {(selectedFile.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </motion.div>
              ) : (
                <div className="space-y-4">
                  <Upload className="mx-auto h-16 w-16 text-gray-400" />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Upload YAML File
                    </h3>
                    <p className="text-gray-600">
                      Drag and drop your CI/CD configuration file here, or click to browse
                    </p>
                    <p className="text-sm text-gray-500 mt-2">
                      Supports .yml and .yaml files
                    </p>
                  </div>
                </div>
              )}
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2"
              >
                <AlertCircle className="h-5 w-5 text-red-500" />
                <span className="text-red-700">{error}</span>
              </motion.div>
            )}

            <div className="mt-8 flex justify-center space-x-4">
              {selectedFile && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleUpload}
                  disabled={isUploading}
                  className="btn-primary flex items-center space-x-2 disabled:opacity-50"
                >
                  {isUploading ? (
                    <>
                      <Clock className="h-5 w-5 animate-spin" />
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <TrendingUp className="h-5 w-5" />
                      <span>Predict Success</span>
                    </>
                  )}
                </motion.button>
              )}
              
              {selectedFile && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={resetForm}
                  className="btn-secondary"
                >
                  Reset
                </motion.button>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Prediction Result Card */}
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className={`p-6 ${
                prediction.status === 'Success' 
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600' 
                  : 'bg-gradient-to-r from-red-500 to-rose-600'
              }`}>
                <div className="flex items-center justify-between text-white">
                  <div className="flex items-center space-x-3">
                    {prediction.status === 'Success' ? (
                      <CheckCircle className="h-8 w-8" />
                    ) : (
                      <AlertCircle className="h-8 w-8" />
                    )}
                    <div>
                      <h2 className="text-2xl font-bold">
                        Pipeline Prediction: {prediction.status}
                      </h2>
                      <p className="opacity-90">
                        Confidence: {(prediction.confidence * 100).toFixed(1)}%
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm opacity-90">File</div>
                    <div className="font-semibold">{prediction.filename}</div>
                  </div>
                </div>
              </div>

              <div className="p-6">
                {/* Probability Bars */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-4">Prediction Probabilities</h3>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Success</span>
                        <span>{(prediction.prediction_proba.success * 100).toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${prediction.prediction_proba.success * 100}%` }}
                          transition={{ duration: 1, delay: 0.5 }}
                          className="bg-green-500 h-2 rounded-full"
                        ></motion.div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Failure</span>
                        <span>{(prediction.prediction_proba.failure * 100).toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${prediction.prediction_proba.failure * 100}%` }}
                          transition={{ duration: 1, delay: 0.7 }}
                          className="bg-red-500 h-2 rounded-full"
                        ></motion.div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Important Features */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <Activity className="h-5 w-5 mr-2" />
                    Key Features Analyzed
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {prediction.important_features.map((feature, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-gray-50 rounded-lg p-4"
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-medium">{feature.name}</span>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            feature.impact === 'Positive' 
                              ? 'bg-green-100 text-green-800'
                              : feature.impact === 'Negative'
                              ? 'bg-red-100 text-red-800'  
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {feature.impact}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          {feature.value}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Recommendations */}
                {prediction.recommendations.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                      <Zap className="h-5 w-5 mr-2" />
                      Recommendations
                    </h3>
                    <div className="space-y-2">
                      {prediction.recommendations.map((rec, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="bg-blue-50 border-l-4 border-blue-500 p-3 text-sm"
                        >
                          {rec}
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex justify-center space-x-4">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={resetForm}
                    className="btn-primary"
                  >
                    Analyze Another File
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => window.location.href = '/history'}
                    className="btn-secondary"
                  >
                    View History
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Prediction;