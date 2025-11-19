import { useState, useEffect } from 'react';
import { 
  History as HistoryIcon, 
  Brain, 
  Clock, 
  Filter,
  Search,
  Download,
  Eye,
  Trash2,
  TrendingUp,
  Calendar,
  BarChart3,
  FileText,
  Zap,
  CheckCircle,
  AlertCircle,
  XCircle
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import api from '../lib/api';

interface PredictionHistory {
  id: string;
  text: string;
  prediction: string;
  confidence: number;
  processing_time: number;
  timestamp: string;
  user_id: string;
}

interface TrainingLog {
  id: string;
  status: 'training' | 'completed' | 'failed' | 'pending';
  accuracy?: number;
  start_time: string;
  end_time?: string;
  data_source: string;
  model_params?: Record<string, any>;
  error_message?: string;
}

type TabType = 'predictions' | 'training';

const History = () => {
  const [activeTab, setActiveTab] = useState<TabType>('predictions');
  const [predictions, setPredictions] = useState<PredictionHistory[]>([]);
  const [trainingLogs, setTrainingLogs] = useState<TrainingLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterConfidence, setFilterConfidence] = useState('all');
  const [selectedPrediction, setSelectedPrediction] = useState<PredictionHistory | null>(null);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'predictions') {
        const response = await api.get('/predictions/history');
        setPredictions(response.data.predictions || []);
      } else {
        const response = await api.get('/ml/training-logs');
        setTrainingLogs(response.data.logs || []);
      }
    } catch (error) {
      console.error('Failed to fetch history:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPredictions = predictions.filter(prediction => {
    const matchesSearch = prediction.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         prediction.prediction.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesConfidence = filterConfidence === 'all' ||
                             (filterConfidence === 'high' && prediction.confidence >= 0.8) ||
                             (filterConfidence === 'medium' && prediction.confidence >= 0.5 && prediction.confidence < 0.8) ||
                             (filterConfidence === 'low' && prediction.confidence < 0.5);
    
    return matchesSearch && matchesConfidence;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const formatDuration = (startTime: string, endTime?: string) => {
    if (!endTime) return 'In progress...';
    
    const start = new Date(startTime);
    const end = new Date(endTime);
    const duration = (end.getTime() - start.getTime()) / 1000;
    
    if (duration < 60) return `${duration.toFixed(1)}s`;
    if (duration < 3600) return `${(duration / 60).toFixed(1)}m`;
    return `${(duration / 3600).toFixed(1)}h`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-400';
      case 'failed': return 'text-red-400';
      case 'training': return 'text-cyan-400';
      case 'pending': return 'text-yellow-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-400" />;
      case 'failed': return <XCircle className="h-4 w-4 text-red-400" />;
      case 'training': return <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />;
      case 'pending': return <Clock className="h-4 w-4 text-yellow-400" />;
      default: return <AlertCircle className="h-4 w-4 text-gray-400" />;
    }
  };

  const exportData = () => {
    if (activeTab === 'predictions') {
      const csv = [
        'ID,Text,Prediction,Confidence,Processing Time,Timestamp',
        ...filteredPredictions.map(p => 
          `"${p.id}","${p.text.replace(/"/g, '""')}","${p.prediction}",${p.confidence},${p.processing_time},"${p.timestamp}"`
        )
      ].join('\n');
      
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `predictions_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
    } else {
      const csv = [
        'ID,Status,Accuracy,Start Time,End Time,Duration,Data Source',
        ...trainingLogs.map(log => 
          `"${log.id}","${log.status}","${log.accuracy || 'N/A'}","${log.start_time}","${log.end_time || 'N/A'}","${formatDuration(log.start_time, log.end_time)}","${log.data_source}"`
        )
      ].join('\n');
      
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `training_logs_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
    }
  };

  const deletePrediction = async (id: string) => {
    try {
      await api.delete(`/predictions/${id}`);
      setPredictions(prev => prev.filter(p => p.id !== id));
    } catch (error) {
      console.error('Failed to delete prediction:', error);
    }
  };

  return (
    <div className="min-h-screen pt-20 bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="relative">
              <HistoryIcon className="h-16 w-16 text-cyan-400 animate-pulse" />
              <div className="absolute inset-0 bg-cyan-400/20 blur-xl rounded-full"></div>
            </div>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            History & Analytics
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            View your prediction history, training logs, and model performance analytics.
            Track your AI journey with <span className="text-neon-cyan">detailed insights</span> and 
            <span className="text-neon-purple"> comprehensive reports</span>.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center mb-8">
          <div className="flex space-x-2 p-1 bg-black/30 rounded-lg">
            <button
              onClick={() => setActiveTab('predictions')}
              className={`px-6 py-2 rounded-md transition-all duration-300 flex items-center space-x-2 ${
                activeTab === 'predictions'
                  ? 'bg-cyan-400/20 text-cyan-400 shadow-neon'
                  : 'text-gray-400 hover:text-cyan-400'
              }`}
            >
              <Zap className="h-4 w-4" />
              <span>Predictions</span>
            </button>
            <button
              onClick={() => setActiveTab('training')}
              className={`px-6 py-2 rounded-md transition-all duration-300 flex items-center space-x-2 ${
                activeTab === 'training'
                  ? 'bg-purple-400/20 text-purple-400 shadow-neon'
                  : 'text-gray-400 hover:text-purple-400'
              }`}
            >
              <Brain className="h-4 w-4" />
              <span>Training Logs</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-7xl mx-auto">
          {activeTab === 'predictions' ? (
            <div className="grid lg:grid-cols-4 gap-6">
              {/* Predictions List */}
              <div className="lg:col-span-3 space-y-6">
                {/* Controls */}
                <Card className="glass-card">
                  <CardContent className="p-6">
                    <div className="flex flex-wrap gap-4 items-center justify-between">
                      <div className="flex flex-wrap gap-4 items-center flex-1">
                        <div className="relative flex-1 min-w-64">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <Input
                            placeholder="Search predictions..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                          />
                        </div>
                        
                        <select
                          value={filterConfidence}
                          onChange={(e) => setFilterConfidence(e.target.value)}
                          className="px-3 py-2 bg-transparent border border-gray-600 rounded-lg text-white focus:border-cyan-400 focus:outline-none"
                        >
                          <option value="all">All Confidence</option>
                          <option value="high">High (80%+)</option>
                          <option value="medium">Medium (50-80%)</option>
                          <option value="low">Low (<50%)</option>
                        </select>
                      </div>
                      
                      <Button
                        onClick={exportData}
                        variant="outline"
                        className="flex items-center space-x-2"
                      >
                        <Download className="h-4 w-4" />
                        <span>Export</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Predictions */}
                {loading ? (
                  <Card className="glass-card">
                    <CardContent className="p-8 text-center">
                      <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                      <p className="text-gray-400">Loading predictions...</p>
                    </CardContent>
                  </Card>
                ) : filteredPredictions.length > 0 ? (
                  <div className="space-y-4">
                    {filteredPredictions.map((prediction) => (
                      <Card key={prediction.id} className="glass-card-hover cursor-pointer">
                        <CardContent className="p-6">
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex-1 min-w-0 mr-4">
                              <div className="flex items-center space-x-2 mb-2">
                                <span className="text-cyan-400 font-semibold">
                                  {prediction.prediction}
                                </span>
                                <span className="text-gray-400 text-sm">
                                  {(prediction.confidence * 100).toFixed(1)}% confidence
                                </span>
                              </div>
                              
                              <p className="text-gray-300 line-clamp-2 mb-2">
                                {prediction.text}
                              </p>
                              
                              <div className="flex items-center space-x-4 text-sm text-gray-400">
                                <span className="flex items-center space-x-1">
                                  <Clock className="h-3 w-3" />
                                  <span>{formatDate(prediction.timestamp)}</span>
                                </span>
                                <span>
                                  Processed in {(prediction.processing_time * 1000).toFixed(1)}ms
                                </span>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              <Button
                                onClick={() => setSelectedPrediction(prediction)}
                                variant="ghost"
                                size="sm"
                                className="text-gray-400 hover:text-cyan-400"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                onClick={() => deletePrediction(prediction.id)}
                                variant="ghost"
                                size="sm"
                                className="text-gray-400 hover:text-red-400"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          
                          <div className="w-full bg-gray-700 rounded-full h-1">
                            <div
                              className="h-1 bg-gradient-to-r from-cyan-400 to-purple-400 rounded-full"
                              style={{ width: `${prediction.confidence * 100}%` }}
                            />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="glass-card">
                    <CardContent className="p-8 text-center">
                      <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-400">No predictions found</p>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Stats Panel */}
              <div className="space-y-6">
                <Card className="glass-card">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <BarChart3 className="h-5 w-5 text-cyan-400" />
                      <span>Quick Stats</span>
                    </CardTitle>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-cyan-400">
                        {predictions.length}
                      </div>
                      <div className="text-gray-400 text-sm">Total Predictions</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-400">
                        {predictions.length > 0 ? 
                          (predictions.reduce((sum, p) => sum + p.confidence, 0) / predictions.length * 100).toFixed(1) 
                          : '0'
                        }%
                      </div>
                      <div className="text-gray-400 text-sm">Avg Confidence</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-400">
                        {predictions.length > 0 ? 
                          (predictions.reduce((sum, p) => sum + p.processing_time, 0) / predictions.length * 1000).toFixed(0)
                          : '0'
                        }ms
                      </div>
                      <div className="text-gray-400 text-sm">Avg Processing</div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-card">
                  <CardHeader>
                    <CardTitle className="text-lg">Recent Activity</CardTitle>
                  </CardHeader>
                  
                  <CardContent className="space-y-3">
                    {predictions.slice(0, 5).map((prediction) => (
                      <div key={prediction.id} className="text-sm">
                        <div className="flex justify-between items-center">
                          <span className="text-cyan-400 font-medium">
                            {prediction.prediction}
                          </span>
                          <span className="text-gray-400 text-xs">
                            {new Date(prediction.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          ) : (
            /* Training Logs */
            <div className="space-y-6">
              {/* Controls */}
              <Card className="glass-card">
                <CardContent className="p-6">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="h-5 w-5 text-purple-400" />
                      <h3 className="text-lg font-semibold text-white">Training History</h3>
                    </div>
                    
                    <Button
                      onClick={exportData}
                      variant="outline"
                      className="flex items-center space-x-2"
                    >
                      <Download className="h-4 w-4" />
                      <span>Export Logs</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Training Logs */}
              {loading ? (
                <Card className="glass-card">
                  <CardContent className="p-8 text-center">
                    <div className="w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-400">Loading training logs...</p>
                  </CardContent>
                </Card>
              ) : trainingLogs.length > 0 ? (
                <div className="space-y-4">
                  {trainingLogs.map((log) => (
                    <Card key={log.id} className="glass-card-hover">
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              {getStatusIcon(log.status)}
                              <span className={`font-semibold ${getStatusColor(log.status)}`}>
                                {log.status.charAt(0).toUpperCase() + log.status.slice(1)}
                              </span>
                              {log.accuracy && (
                                <span className="text-green-400 text-sm">
                                  {(log.accuracy * 100).toFixed(1)}% accuracy
                                </span>
                              )}
                            </div>
                            
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-300">
                              <div>
                                <span className="text-gray-400">Started:</span>
                                <br />
                                {formatDate(log.start_time)}
                              </div>
                              
                              <div>
                                <span className="text-gray-400">Duration:</span>
                                <br />
                                {formatDuration(log.start_time, log.end_time)}
                              </div>
                              
                              <div>
                                <span className="text-gray-400">Data Source:</span>
                                <br />
                                {log.data_source}
                              </div>
                              
                              <div>
                                <span className="text-gray-400">Model:</span>
                                <br />
                                XGBoost
                              </div>
                            </div>
                            
                            {log.error_message && (
                              <div className="mt-3 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                                {log.error_message}
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {log.accuracy && (
                          <div className="w-full bg-gray-700 rounded-full h-2">
                            <div
                              className="h-2 bg-gradient-to-r from-purple-400 to-green-400 rounded-full"
                              style={{ width: `${log.accuracy * 100}%` }}
                            />
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="glass-card">
                  <CardContent className="p-8 text-center">
                    <Brain className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-400">No training logs found</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>

        {/* Prediction Detail Modal */}
        {selectedPrediction && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <Card className="glass-card max-w-2xl w-full">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Prediction Details</span>
                  <Button
                    onClick={() => setSelectedPrediction(null)}
                    variant="ghost"
                    size="sm"
                  >
                    <XCircle className="h-4 w-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold text-cyan-400 mb-2">Prediction Result</h3>
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl font-bold text-white">
                      {selectedPrediction.prediction}
                    </span>
                    <span className="text-purple-400">
                      ({(selectedPrediction.confidence * 100).toFixed(1)}% confidence)
                    </span>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold text-cyan-400 mb-2">Input Text</h3>
                  <p className="text-gray-300 p-4 bg-black/30 rounded-lg">
                    {selectedPrediction.text}
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-400">Processing Time:</span>
                    <br />
                    <span className="text-white">
                      {(selectedPrediction.processing_time * 1000).toFixed(1)}ms
                    </span>
                  </div>
                  
                  <div>
                    <span className="text-gray-400">Timestamp:</span>
                    <br />
                    <span className="text-white">
                      {formatDate(selectedPrediction.timestamp)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default History;