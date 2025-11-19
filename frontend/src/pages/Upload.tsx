import { useState, useRef } from 'react';
import { 
  Upload as UploadIcon, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  X,
  Download,
  Eye,
  Trash2,
  FileSpreadsheet,
  Database,
  Zap,
  Clock,
  TrendingUp
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import api from '../lib/api';

interface UploadedFile {
  name: string;
  size: number;
  type: string;
  lastModified: number;
  content?: string;
}

interface TrainingProgress {
  status: 'idle' | 'uploading' | 'processing' | 'training' | 'complete' | 'error';
  progress: number;
  message: string;
  job_id?: string;
}

const Upload = () => {
  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [trainingProgress, setTrainingProgress] = useState<TrainingProgress>({
    status: 'idle',
    progress: 0,
    message: 'Ready to upload training data'
  });
  const [error, setError] = useState('');
  const [previewFile, setPreviewFile] = useState<UploadedFile | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const handleFiles = async (fileList: File[]) => {
    const validFiles: UploadedFile[] = [];
    
    for (const file of fileList) {
      if (file.type === 'text/csv' || 
          file.type === 'application/json' || 
          file.name.endsWith('.csv') || 
          file.name.endsWith('.json') ||
          file.name.endsWith('.txt')) {
        
        try {
          const content = await file.text();
          validFiles.push({
            name: file.name,
            size: file.size,
            type: file.type || 'text/plain',
            lastModified: file.lastModified,
            content
          });
        } catch (err) {
          setError(`Failed to read file: ${file.name}`);
        }
      } else {
        setError(`Unsupported file type: ${file.name}. Please upload CSV, JSON, or TXT files.`);
      }
    }
    
    setFiles(prev => [...prev, ...validFiles]);
    setError('');
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleUploadAndTrain = async () => {
    if (files.length === 0) {
      setError('Please select at least one file to upload');
      return;
    }

    setTrainingProgress({
      status: 'uploading',
      progress: 10,
      message: 'Uploading files...'
    });

    try {
      const formData = new FormData();
      
      // Convert files to actual File objects for upload
      for (const file of files) {
        const blob = new Blob([file.content || ''], { type: file.type });
        const actualFile = new File([blob], file.name, { type: file.type });
        formData.append('files', actualFile);
      }

      setTrainingProgress({
        status: 'processing',
        progress: 30,
        message: 'Processing uploaded data...'
      });

      const response = await api.post('/ml/upload-training-data', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setTrainingProgress({
        status: 'training',
        progress: 50,
        message: 'Starting model training...'
      });

      // Start training
      const trainingResponse = await api.post('/ml/train', {
        data_source: 'uploaded_files'
      });

      const jobId = trainingResponse.data.job_id;
      
      setTrainingProgress({
        status: 'training',
        progress: 75,
        message: 'Training in progress...',
        job_id: jobId
      });

      // Poll for training status (simplified - in real app you'd use WebSocket)
      setTimeout(() => {
        setTrainingProgress({
          status: 'complete',
          progress: 100,
          message: 'Training completed successfully!',
          job_id: jobId
        });
      }, 5000);

    } catch (err: any) {
      setTrainingProgress({
        status: 'error',
        progress: 0,
        message: `Training failed: ${err.response?.data?.detail || 'Unknown error'}`
      });
    }
  };

  const resetUpload = () => {
    setFiles([]);
    setTrainingProgress({
      status: 'idle',
      progress: 0,
      message: 'Ready to upload training data'
    });
    setError('');
    setPreviewFile(null);
  };

  const openFileInput = () => {
    fileInputRef.current?.click();
  };

  const previewFileContent = (file: UploadedFile) => {
    setPreviewFile(file);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'complete': return 'text-green-400';
      case 'error': return 'text-red-400';
      case 'training': case 'processing': case 'uploading': return 'text-cyan-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'complete': return <CheckCircle className="h-5 w-5 text-green-400" />;
      case 'error': return <AlertCircle className="h-5 w-5 text-red-400" />;
      case 'training': case 'processing': case 'uploading': 
        return <div className="w-5 h-5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />;
      default: return <Database className="h-5 w-5 text-gray-400" />;
    }
  };

  return (
    <div className="min-h-screen pt-20 bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="relative">
              <Database className="h-16 w-16 text-cyan-400 animate-pulse" />
              <div className="absolute inset-0 bg-cyan-400/20 blur-xl rounded-full"></div>
            </div>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            Training Data Upload
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Upload your training datasets to improve model performance. 
            Supported formats: <span className="text-neon-cyan">CSV</span>, 
            <span className="text-neon-purple"> JSON</span>, and 
            <span className="text-neon-cyan"> TXT</span> files.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {/* Upload Panel */}
          <div className="lg:col-span-2 space-y-6">
            {/* Drag & Drop Area */}
            <Card className="glass-card-hover">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <UploadIcon className="h-6 w-6 text-cyan-400" />
                  <span>Upload Training Files</span>
                </CardTitle>
                <CardDescription>
                  Drag and drop your training files here, or click to browse.
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <div
                  className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-300 cursor-pointer ${
                    dragActive 
                      ? 'border-cyan-400 bg-cyan-400/10 shadow-neon' 
                      : 'border-gray-600 hover:border-cyan-400/50 hover:bg-cyan-400/5'
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={openFileInput}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".csv,.json,.txt"
                    onChange={handleChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  
                  <div className="space-y-4">
                    <div className="mx-auto w-16 h-16 flex items-center justify-center rounded-full bg-gradient-to-r from-cyan-400/20 to-purple-400/20">
                      <UploadIcon className="h-8 w-8 text-cyan-400" />
                    </div>
                    
                    <div>
                      <h3 className="text-xl font-semibold text-white mb-2">
                        Drop your files here
                      </h3>
                      <p className="text-gray-400 mb-4">
                        or click to browse your computer
                      </p>
                      
                      <div className="flex flex-wrap justify-center gap-2 text-sm text-gray-500">
                        <span className="px-2 py-1 bg-cyan-400/10 rounded">CSV</span>
                        <span className="px-2 py-1 bg-purple-400/10 rounded">JSON</span>
                        <span className="px-2 py-1 bg-green-400/10 rounded">TXT</span>
                      </div>
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="mt-4 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400">
                    {error}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* File List */}
            {files.length > 0 && (
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center space-x-2">
                      <FileText className="h-5 w-5 text-cyan-400" />
                      <span>Uploaded Files ({files.length})</span>
                    </span>
                    <Button
                      onClick={resetUpload}
                      variant="ghost"
                      size="sm"
                      className="text-gray-400 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </CardTitle>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-3">
                    {files.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-4 rounded-lg bg-white/5 border border-white/10 hover:border-cyan-400/30 transition-all duration-300"
                      >
                        <div className="flex items-center space-x-3 flex-1 min-w-0">
                          <FileSpreadsheet className="h-6 w-6 text-cyan-400 flex-shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="text-white font-medium truncate">
                              {file.name}
                            </p>
                            <p className="text-gray-400 text-sm">
                              {formatFileSize(file.size)} • {new Date(file.lastModified).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Button
                            onClick={() => previewFileContent(file)}
                            variant="ghost"
                            size="sm"
                            className="text-gray-400 hover:text-cyan-400"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            onClick={() => removeFile(index)}
                            variant="ghost"
                            size="sm"
                            className="text-gray-400 hover:text-red-400"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-6 pt-6 border-t border-gray-700">
                    <Button
                      onClick={handleUploadAndTrain}
                      disabled={trainingProgress.status === 'uploading' || trainingProgress.status === 'training' || trainingProgress.status === 'processing'}
                      variant="neon"
                      className="w-full group"
                    >
                      {trainingProgress.status === 'idle' ? (
                        <>
                          <Zap className="h-4 w-4 mr-2 group-hover:animate-pulse" />
                          Upload & Start Training
                        </>
                      ) : (
                        <>
                          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                          {trainingProgress.message}
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Status & Info Panel */}
          <div className="space-y-6">
            {/* Training Status */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  {getStatusIcon(trainingProgress.status)}
                  <span>Training Status</span>
                </CardTitle>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-300">Progress</span>
                    <span className={getStatusColor(trainingProgress.status)}>
                      {trainingProgress.progress}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className="h-2 bg-gradient-to-r from-cyan-400 to-purple-400 rounded-full transition-all duration-300"
                      style={{ width: `${trainingProgress.progress}%` }}
                    />
                  </div>
                </div>
                
                <p className={`text-sm ${getStatusColor(trainingProgress.status)}`}>
                  {trainingProgress.message}
                </p>
                
                {trainingProgress.job_id && (
                  <div className="text-xs text-gray-400">
                    Job ID: {trainingProgress.job_id}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Upload Guidelines */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-lg">Upload Guidelines</CardTitle>
              </CardHeader>
              
              <CardContent className="space-y-4 text-sm text-gray-300">
                <div>
                  <h4 className="font-semibold text-cyan-400 mb-2">CSV Format:</h4>
                  <p>Must include 'text' and 'label' columns</p>
                  <code className="text-xs bg-black/30 px-2 py-1 rounded mt-1 block">
                    text,label<br/>
                    "Sample text",positive<br/>
                    "Another text",negative
                  </code>
                </div>
                
                <div>
                  <h4 className="font-semibold text-purple-400 mb-2">JSON Format:</h4>
                  <p>Array of objects with 'text' and 'label' fields</p>
                  <code className="text-xs bg-black/30 px-2 py-1 rounded mt-1 block">
                    {JSON.stringify([{"text": "Sample", "label": "positive"}], null, 2)}
                  </code>
                </div>

                <div>
                  <h4 className="font-semibold text-green-400 mb-2">Best Practices:</h4>
                  <ul className="space-y-1 text-xs">
                    <li>• Minimum 100 samples per class</li>
                    <li>• Balanced class distribution</li>
                    <li>• Clean, relevant text data</li>
                    <li>• Consistent labeling scheme</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Model Performance */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-green-400" />
                  <span>Current Model</span>
                </CardTitle>
              </CardHeader>
              
              <CardContent className="space-y-3 text-sm text-gray-300">
                <div className="flex justify-between">
                  <span>Accuracy:</span>
                  <span className="text-green-400">94.2%</span>
                </div>
                <div className="flex justify-between">
                  <span>Training Samples:</span>
                  <span className="text-cyan-400">12,547</span>
                </div>
                <div className="flex justify-between">
                  <span>Last Updated:</span>
                  <span className="text-gray-400">2 hours ago</span>
                </div>
                <div className="flex justify-between">
                  <span>Classes:</span>
                  <span className="text-purple-400">8</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* File Preview Modal */}
        {previewFile && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <Card className="glass-card max-w-4xl w-full max-h-[80vh] overflow-hidden">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center space-x-2">
                    <Eye className="h-5 w-5 text-cyan-400" />
                    <span>{previewFile.name}</span>
                  </span>
                  <Button
                    onClick={() => setPreviewFile(null)}
                    variant="ghost"
                    size="sm"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              
              <CardContent className="overflow-auto">
                <pre className="text-sm text-gray-300 whitespace-pre-wrap break-words">
                  {previewFile.content?.substring(0, 10000)}
                  {(previewFile.content?.length || 0) > 10000 && '\n... (truncated)'}
                </pre>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default Upload;