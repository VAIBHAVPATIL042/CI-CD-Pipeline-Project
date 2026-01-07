import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Clock, 
  Eye, 
  CheckCircle,
  AlertCircle,
  FileText,
  Calendar,
  Filter,
  Search,
  Activity,
  TrendingUp
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

interface PredictionHistoryItem {
  id: string;
  filename: string;
  status: 'Success' | 'Failure';
  confidence: number;
  timestamp: string;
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
}

interface PredictionDetails extends PredictionHistoryItem {
  yaml_content: string;
  prediction_proba: {
    success: number;
    failure: number;
  };
  recommendations: string[];
  model_info: any;
}

const History = () => {
  const { token } = useAuth();
  const [history, setHistory] = useState<PredictionHistoryItem[]>([]);
  const [selectedPrediction, setSelectedPrediction] = useState<PredictionDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    if (!token) return;
    
    try {
      setLoading(true);
      const response = await api.get('/api/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(response.data);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPredictionDetails = async (predictionId: string) => {
    if (!token) return;
    
    try {
      const response = await api.get(`/api/history/${predictionId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSelectedPrediction(response.data);
      setShowDetails(true);
    } catch (error) {
      console.error('Failed to fetch prediction details:', error);
    }
  };

  const filteredHistory = history.filter(item => {
    const matchesSearch = item.filename.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || item.status.toLowerCase() === filterStatus.toLowerCase();
    return matchesSearch && matchesFilter;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusColor = (status: string) => {
    return status === 'Success' ? 'text-green-600' : 'text-red-600';
  };

  const getStatusIcon = (status: string) => {
    return status === 'Success' ? 
      <CheckCircle className="h-5 w-5 text-green-500" /> : 
      <AlertCircle className="h-5 w-5 text-red-500" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 pt-24 pb-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-300 text-lg">Loading prediction history...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 pt-24 pb-12 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-6">
              <div className="relative">
                <Activity className="h-16 w-16 text-cyan-400 animate-pulse" />
                <div className="absolute inset-0 bg-cyan-400/20 blur-xl rounded-full"></div>
              </div>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent leading-tight px-4">
              Prediction History
            </h1>
            <p className="text-lg sm:text-xl text-gray-300 max-w-2xl mx-auto px-4">
              Review your past CI/CD pipeline predictions and insights
            </p>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="bg-gray-800/60 backdrop-blur-xl rounded-3xl shadow-2xl p-6 mb-8 border border-gray-700/50">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  placeholder="Search by filename..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-700/50 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all"
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5 text-cyan-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all"
              >
                <option value="all">All Results</option>
                <option value="success">Success Only</option>
                <option value="failure">Failure Only</option>
              </select>
            </div>
          </div>
        </div>
        </motion.div>

        {/* History List */}
        <div className="space-y-4">
          {filteredHistory.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-gray-800/60 backdrop-blur-xl rounded-3xl shadow-2xl p-12 text-center border border-gray-700/50"
            >
              <FileText className="mx-auto h-16 w-16 text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">
                No predictions found
              </h3>
              <p className="text-gray-300 mb-6">
                {searchTerm || filterStatus !== 'all' 
                  ? 'Try adjusting your search or filter criteria.' 
                  : 'Start by uploading a YAML file for prediction.'}
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => window.location.href = '/prediction'}
                className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-purple-500 text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-cyan-500/50 transition-all"
              >
                Make First Prediction
              </motion.button>
            </motion.div>
          ) : (
            filteredHistory.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-gray-800/60 backdrop-blur-xl rounded-3xl shadow-2xl hover:shadow-cyan-500/20 transition-all duration-300 border border-gray-700/50 hover:border-cyan-500/30"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4 flex-wrap gap-4">
                    <div className="flex items-start space-x-3 flex-1 min-w-0">
                      <FileText className="h-6 w-6 text-cyan-400 flex-shrink-0 mt-1" />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-white break-all">
                          {item.filename}
                        </h3>
                        <div className="flex items-center space-x-2 text-sm text-gray-400 mt-1">
                          <Calendar className="h-4 w-4" />
                          <span>{formatDate(item.timestamp)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 flex-shrink-0">
                      <div className="text-right">
                        <div className={`flex items-center space-x-2 ${
                          item.status === 'Success' ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {item.status === 'Success' ? 
                            <CheckCircle className="h-5 w-5" /> : 
                            <AlertCircle className="h-5 w-5" />
                          }
                          <span className="font-semibold">{item.status}</span>
                        </div>
                        <div className="text-sm text-gray-400 mt-1">
                          {(item.confidence * 100).toFixed(1)}% confidence
                        </div>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => fetchPredictionDetails(item.id)}
                        className="px-4 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 rounded-lg font-semibold transition-all flex items-center space-x-2 border border-cyan-500/30"
                      >
                        <Eye className="h-4 w-4" />
                        <span>Details</span>
                      </motion.button>
                    </div>
                  </div>

                  {/* Features Preview */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-100">
                    <div className="text-center">
                      <div className="text-gray-400">Docker</div>
                      <div className="font-semibold text-white">
                        {item.extracted_features.has_docker ? '✓' : '✗'}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-gray-400">Testing</div>
                      <div className="font-semibold text-white">
                        {item.extracted_features.has_testing ? '✓' : '✗'}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-gray-400">Stages</div>
                      <div className="font-semibold text-white">
                        {item.extracted_features.num_stages}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-gray-400">Complexity</div>
                      <div className="font-semibold text-white">
                        {item.extracted_features.pipeline_complexity.toFixed(1)}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Details Modal */}
        {showDetails && selectedPrediction && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => setShowDetails(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-gray-800 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-gray-700"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-white">
                    Prediction Details
                  </h2>
                  <button
                    onClick={() => setShowDetails(false)}
                    className="text-gray-400 hover:text-white text-2xl w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-700 transition-all"
                  >
                    ✕
                  </button>
                </div>

                {/* Prediction Summary */}
                <div className={`p-4 rounded-xl mb-6 border ${
                  selectedPrediction.status === 'Success' 
                    ? 'bg-green-500/20 border-green-500/50' 
                    : 'bg-red-500/20 border-red-500/50'
                }`}>
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center space-x-3">
                      {selectedPrediction.status === 'Success' ? 
                        <CheckCircle className="h-6 w-6 text-green-400" /> : 
                        <AlertCircle className="h-6 w-6 text-red-400" />
                      }
                      <div>
                        <h3 className="font-semibold text-white break-all">
                          {selectedPrediction.filename}
                        </h3>
                        <p className="text-sm text-gray-300">
                          Predicted: {selectedPrediction.status} ({(selectedPrediction.confidence * 100).toFixed(1)}% confidence)
                        </p>
                      </div>
                    </div>
                    <div className="text-sm text-gray-300">
                      {formatDate(selectedPrediction.timestamp)}
                    </div>
                  </div>
                </div>

                {/* Probabilities */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Prediction Probabilities</h3>
                  <div className="space-y-2">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Success</span>
                        <span>{(selectedPrediction.prediction_proba.success * 100).toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full"
                          style={{ width: `${selectedPrediction.prediction_proba.success * 100}%` }}
                        ></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Failure</span>
                        <span>{(selectedPrediction.prediction_proba.failure * 100).toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-red-500 h-2 rounded-full"
                          style={{ width: `${selectedPrediction.prediction_proba.failure * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Important Features */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <Activity className="h-5 w-5 mr-2" />
                    Key Features
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedPrediction.important_features.map((feature, index) => (
                      <div key={index} className="bg-gray-50 rounded-lg p-4">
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
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommendations */}
                {selectedPrediction.recommendations.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-4">Recommendations</h3>
                    <div className="space-y-2">
                      {selectedPrediction.recommendations.map((rec, index) => (
                        <div key={index} className="bg-blue-50 border-l-4 border-blue-500 p-3 text-sm">
                          {rec}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default History;