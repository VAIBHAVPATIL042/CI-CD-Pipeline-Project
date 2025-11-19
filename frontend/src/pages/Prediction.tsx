import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, AlertCircle, CheckCircle, Clock, TrendingUp, Activity, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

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
  const [error, setError] = useState('');
  const [predictionHistory, setPredictionHistory] = useState<PredictionResult[]>([]);

  const handlePredict = async () => {
    if (!inputText.trim()) {
      setError('Please enter some text to classify');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await api.post('/ml/predict', {
        text: inputText
      });

      const newResult = response.data as PredictionResult;
      setResult(newResult);
      
      // Add to history
      setPredictionHistory(prev => [newResult, ...prev.slice(0, 4)]);
      
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Prediction failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyResult = () => {
    if (result) {
      navigator.clipboard.writeText(
        `Text: "${inputText}"\nPrediction: ${result.prediction}\nConfidence: ${(result.confidence * 100).toFixed(1)}%`
      );
    }
  };

  const handleClearInput = () => {
    setInputText('');
    setResult(null);
    setError('');
  };

  const exampleTexts = [
    "I love this product! It's amazing and works perfectly.",
    "This movie was terrible. I want my money back.",
    "The weather is nice today. Perfect for a walk in the park.",
    "Breaking: Stock market reaches new all-time high today.",
    "How to bake the perfect chocolate chip cookies at home."
  ];

  return (
    <div className="min-h-screen pt-20 bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center mb-6">
            <div className="relative">
              <Brain className="h-16 w-16 text-cyan-400 animate-pulse" />
              <div className="absolute inset-0 bg-cyan-400/20 blur-xl rounded-full"></div>
            </div>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            AI Text Classification
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Experience the power of advanced machine learning. 
            Enter any text and watch our AI classify it with 
            <span className="text-neon-cyan font-semibold"> lightning speed</span> and 
            <span className="text-neon-purple font-semibold"> incredible accuracy</span>.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {/* Main Prediction Panel */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2"
          >
            <Card className="glass-card-hover">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Sparkles className="h-6 w-6 text-cyan-400" />
                  <span>Text Input</span>
                </CardTitle>
                <CardDescription>
                  Enter the text you want to classify. Our AI model will analyze it and provide predictions.
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-6">
                {/* Input Area */}
                <div className="space-y-4">
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Enter your text here... (e.g., 'This movie is absolutely fantastic! The storyline was engaging and the acting was superb.')"
                    className="w-full h-32 px-4 py-3 bg-transparent border border-gray-600 rounded-lg text-white placeholder-gray-400 resize-none focus:border-cyan-400 focus:outline-none focus:shadow-neon transition-all duration-300"
                    maxLength={10000}
                  />
                  
                  <div className="flex justify-between items-center text-sm text-gray-400">
                    <span>{inputText.length}/10,000 characters</span>
                    <span>Examples below ↓</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3">
                  <Button
                    onClick={handlePredict}
                    disabled={loading || !inputText.trim()}
                    variant="neon"
                    className="group"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                        Classifying...
                      </>
                    ) : (
                      <>
                        <Zap className="h-4 w-4 mr-2 group-hover:animate-pulse" />
                        Classify Text
                      </>
                    )}
                  </Button>
                  
                  <Button
                    onClick={handleClearInput}
                    variant="outline"
                    className="group"
                  >
                    <RefreshCw className="h-4 w-4 mr-2 group-hover:rotate-180 transition-transform duration-300" />
                    Clear
                  </Button>
                </div>

                {/* Error Display */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400"
                  >
                    {error}
                  </motion.div>
                )}

                {/* Example Texts */}
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-gray-300">Try these examples:</h3>
                  <div className="grid gap-2">
                    {exampleTexts.map((example, index) => (
                      <motion.button
                        key={index}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setInputText(example)}
                        className="text-left p-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-cyan-400/30 transition-all duration-300 text-gray-300 hover:text-cyan-400"
                      >
                        "{example}"
                      </motion.button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Results Panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {/* Current Result */}
            {result && (
              <Card className="glass-card border-cyan-500/30 shadow-neon">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center space-x-2">
                      <BarChart3 className="h-5 w-5 text-cyan-400" />
                      <span>Prediction Result</span>
                    </span>
                    <Button
                      onClick={handleCopyResult}
                      variant="ghost"
                      size="sm"
                      className="text-gray-400 hover:text-cyan-400"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </CardTitle>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {/* Main Prediction */}
                  <div className="text-center">
                    <div className="text-2xl font-bold text-neon-cyan mb-2">
                      {result.prediction}
                    </div>
                    <div className="text-lg text-gray-300">
                      Confidence: <span className="text-neon-purple font-semibold">
                        {(result.confidence * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  {/* Processing Time */}
                  <div className="flex items-center justify-center space-x-2 text-sm text-gray-400">
                    <Clock className="h-4 w-4" />
                    <span>Processed in {(result.processing_time * 1000).toFixed(1)}ms</span>
                  </div>

                  {/* Confidence Distribution */}
                  {result.all_probabilities && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-gray-300">All Predictions:</h4>
                      {Object.entries(result.all_probabilities)
                        .sort(([,a], [,b]) => b - a)
                        .map(([label, confidence]) => (
                        <div key={label} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-300">{label}</span>
                            <span className="text-cyan-400">{(confidence * 100).toFixed(1)}%</span>
                          </div>
                          <div className="w-full bg-gray-700 rounded-full h-2">
                            <motion.div
                              className="h-2 bg-gradient-to-r from-cyan-400 to-purple-400 rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${confidence * 100}%` }}
                              transition={{ duration: 0.8, delay: 0.2 }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Recent History */}
            {predictionHistory.length > 0 && (
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="text-lg">Recent Predictions</CardTitle>
                  <CardDescription>Your last few classifications</CardDescription>
                </CardHeader>
                
                <CardContent className="space-y-3">
                  {predictionHistory.map((prediction, index) => (
                    <motion.div
                      key={prediction.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-3 rounded-lg bg-white/5 border border-white/10 hover:border-cyan-400/30 transition-all duration-300 cursor-pointer"
                      onClick={() => setResult(prediction)}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-cyan-400 font-medium text-sm">
                          {prediction.prediction}
                        </span>
                        <span className="text-gray-400 text-xs">
                          {(prediction.confidence * 100).toFixed(1)}%
                        </span>
                      </div>
                      <p className="text-gray-300 text-xs line-clamp-2">
                        {inputText.length > 60 ? `${inputText.substring(0, 60)}...` : inputText}
                      </p>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Model Info */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-lg flex items-center space-x-2">
                  <Brain className="h-5 w-5 text-purple-400" />
                  <span>Model Info</span>
                </CardTitle>
              </CardHeader>
              
              <CardContent className="space-y-3 text-sm text-gray-300">
                <div className="flex justify-between">
                  <span>Algorithm:</span>
                  <span className="text-purple-400">XGBoost</span>
                </div>
                <div className="flex justify-between">
                  <span>Features:</span>
                  <span className="text-cyan-400">5,000 TF-IDF</span>
                </div>
                <div className="flex justify-between">
                  <span>Preprocessing:</span>
                  <span className="text-green-400">Advanced NLP</span>
                </div>
                <div className="flex justify-between">
                  <span>Status:</span>
                  <span className="text-green-400 flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span>Ready</span>
                  </span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Prediction;