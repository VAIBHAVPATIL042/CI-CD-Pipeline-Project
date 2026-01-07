import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, AlertCircle, CheckCircle, Clock, TrendingUp, Activity, Zap } from 'lucide-react';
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
        setError('Please upload a valid YAML file (.yml or .yaml)');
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
        setError('Please upload a valid YAML file (.yml or .yaml)');
      }
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await api.post<PredictionResult>('/api/predict', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });

      setPrediction(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to predict. Please try again.');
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
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 pt-24 pb-12 px-4">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="text-center mb-12">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent leading-tight px-4">
              CI/CD Pipeline Predictor
            </h1>
            <p className="text-lg sm:text-xl text-gray-300 max-w-2xl mx-auto px-4">
              Upload your YAML configuration to predict pipeline success
            </p>
          </div>
        </motion.div>

        {!prediction ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="bg-gray-800/60 backdrop-blur-xl rounded-3xl shadow-2xl p-6 sm:p-8 md:p-10 mb-8 border border-gray-700/50 hover:border-cyan-500/30 transition-all duration-300">
              <div
                className={`relative border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center transition-all duration-300 ${
                  dragActive
                    ? 'border-cyan-400 bg-cyan-400/10 scale-105'
                    : selectedFile
                    ? 'border-green-400 bg-green-400/10'
                    : 'border-gray-600/50 hover:border-gray-500 hover:bg-gray-700/20'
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
                  >
                    <div className="space-y-4">
                      <CheckCircle className="mx-auto h-16 w-16 text-green-400" />
                      <div>
                        <h3 className="text-lg font-semibold text-white">
                          File Selected
                        </h3>
                        <p className="text-gray-300">{selectedFile.name}</p>
                        <p className="text-sm text-gray-400">
                          {(selectedFile.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <div className="space-y-4">
                    <Upload className="mx-auto h-16 w-16 text-gray-400" />
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        Upload YAML File
                      </h3>
                      <p className="text-gray-300">
                        Drag and drop your CI/CD configuration file here, or click to browse
                      </p>
                      <p className="text-sm text-gray-400 mt-2">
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
                >
                  <div className="mt-4 p-4 bg-red-500/20 border border-red-500/50 rounded-lg flex items-center space-x-2">
                    <AlertCircle className="h-5 w-5 text-red-400" />
                    <span className="text-red-300">{error}</span>
                  </div>
                </motion.div>
              )}

              <div className="mt-8 flex justify-center space-x-4 flex-wrap gap-4">
                {selectedFile && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleUpload}
                    disabled={isUploading}
                    className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-purple-500 text-white rounded-lg font-semibold flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-cyan-500/50 transition-all"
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
                    className="px-6 py-3 bg-gray-700 text-white rounded-lg font-semibold hover:bg-gray-600 transition-all"
                  >
                    Reset
                  </motion.button>
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="space-y-6">
              {/* Prediction Result Card */}
              <div className="bg-gray-800/50 backdrop-blur-lg rounded-2xl shadow-2xl overflow-hidden border border-gray-700">
                <div className={`p-6 ${
                  prediction.status === 'Success' 
                    ? 'bg-gradient-to-r from-green-500 to-emerald-600' 
                    : 'bg-gradient-to-r from-red-500 to-rose-600'
                }`}>
                  <div className="flex items-center justify-between text-white flex-wrap gap-4">
                    <div className="flex items-center space-x-3">
                      {prediction.status === 'Success' ? (
                        <CheckCircle className="h-10 w-10" />
                      ) : (
                        <AlertCircle className="h-10 w-10" />
                      )}
                      <div>
                        <h2 className="text-2xl font-bold">
                          {prediction.status === 'Success' ? 'Pipeline Will Succeed' : 'Pipeline May Fail'}
                        </h2>
                        <p className="text-sm opacity-90">{prediction.filename}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-bold">
                        {(prediction.confidence * 100).toFixed(1)}%
                      </p>
                      <p className="text-sm opacity-90">Confidence</p>
                    </div>
                  </div>
                </div>

                {/* Probability Bars */}
                <div className="p-6 space-y-4 bg-gray-800/30">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-green-400 font-semibold">Success Probability</span>
                      <span className="text-white">{(prediction.prediction_proba.success * 100).toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${prediction.prediction_proba.success * 100}%` }}
                        transition={{ duration: 1, delay: 0.2 }}
                        className="bg-gradient-to-r from-green-400 to-green-600 h-full rounded-full"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-red-400 font-semibold">Failure Probability</span>
                      <span className="text-white">{(prediction.prediction_proba.failure * 100).toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${prediction.prediction_proba.failure * 100}%` }}
                        transition={{ duration: 1, delay: 0.2 }}
                        className="bg-gradient-to-r from-red-400 to-red-600 h-full rounded-full"
                      />
                    </div>
                  </div>
                </div>

                {/* Important Features */}
                <div className="p-6 bg-gray-800/50">
                  <div className="flex items-center space-x-2 mb-4">
                    <Activity className="h-6 w-6 text-purple-400" />
                    <h3 className="text-xl font-bold text-white">Key Factors</h3>
                  </div>
                  <div className="grid gap-3">
                    {prediction.important_features.slice(0, 5).map((feature, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-gray-700/50 rounded-lg p-4"
                      >
                        <div className="flex justify-between items-start flex-wrap gap-2">
                          <div className="flex-1 min-w-[200px]">
                            <h4 className="font-semibold text-cyan-400 text-sm">{feature.name}</h4>
                            <p className="text-gray-300 text-sm mt-1">{feature.value}</p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            feature.impact.toLowerCase().includes('positive') || feature.impact.toLowerCase().includes('high')
                              ? 'bg-green-500/20 text-green-400'
                              : feature.impact.toLowerCase().includes('negative') || feature.impact.toLowerCase().includes('low')
                              ? 'bg-red-500/20 text-red-400'
                              : 'bg-yellow-500/20 text-yellow-400'
                          }`}>
                            {feature.impact}
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Recommendations */}
                {prediction.recommendations && prediction.recommendations.length > 0 && (
                  <div className="p-6 bg-gray-800/30">
                    <div className="flex items-center space-x-2 mb-4">
                      <Zap className="h-6 w-6 text-yellow-400" />
                      <h3 className="text-xl font-bold text-white">Recommendations</h3>
                    </div>
                    <div className="space-y-2">
                      {prediction.recommendations.map((rec, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="bg-cyan-500/10 border-l-4 border-cyan-400 p-3 text-sm text-gray-200 rounded"
                        >
                          {rec}
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-center space-x-4 flex-wrap gap-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={resetForm}
                  className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-purple-500 text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-cyan-500/50 transition-all"
                >
                  New Prediction
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => window.location.href = '/history'}
                  className="px-6 py-3 bg-gray-700 text-white rounded-lg font-semibold hover:bg-gray-600 transition-all"
                >
                  View History
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Prediction;
