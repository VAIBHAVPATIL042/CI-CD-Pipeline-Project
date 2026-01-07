import { useState, useEffect } from 'react';
import { 
  Bell, 
  Mail, 
  Settings, 
  Check,
  X,
  Eye,
  Trash2,
  Filter,
  MoreVertical,
  AlertCircle,
  CheckCircle,
  Info,
  Zap,
  Brain,
  Upload,
  Clock
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import api from '../lib/api';

interface Notification {
  id: string;
  type: 'training_complete' | 'training_failed' | 'prediction_ready' | 'system_update' | 'email_sent' | 'warning';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  priority: 'low' | 'medium' | 'high';
  metadata?: Record<string, any>;
}

interface NotificationSettings {
  email_enabled: boolean;
  push_enabled: boolean;
  training_updates: boolean;
  prediction_alerts: boolean;
  system_notifications: boolean;
  email_frequency: 'immediate' | 'daily' | 'weekly';
}

const Notifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [settings, setSettings] = useState<NotificationSettings>({
    email_enabled: true,
    push_enabled: true,
    training_updates: true,
    prediction_alerts: false,
    system_notifications: true,
    email_frequency: 'immediate'
  });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread' | 'important'>('all');
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    fetchNotifications();
    fetchSettings();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/api/notifications');
      setNotifications(response.data.notifications || [
        // Mock data for demonstration
        {
          id: '1',
          type: 'training_complete',
          title: 'Model Training Completed',
          message: 'Your XGBoost model has been successfully trained with 95.2% accuracy using the latest dataset.',
          timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
          read: false,
          priority: 'high',
          metadata: { accuracy: 0.952, duration: 1847 }
        },
        {
          id: '2',
          type: 'prediction_ready',
          title: 'Prediction Analysis Ready',
          message: 'Your batch prediction job for 150 text samples has been completed.',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
          read: true,
          priority: 'medium',
          metadata: { samples: 150 }
        },
        {
          id: '3',
          type: 'email_sent',
          title: 'Weekly Report Sent',
          message: 'Your weekly analytics report has been sent to your email address.',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
          read: true,
          priority: 'low'
        },
        {
          id: '4',
          type: 'system_update',
          title: 'System Update Available',
          message: 'A new version of the CI/CD Pipeline Predictor is available with improved accuracy and performance.',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
          read: false,
          priority: 'medium'
        },
        {
          id: '5',
          type: 'warning',
          title: 'High API Usage Detected',
          message: 'You have used 85% of your monthly prediction quota. Consider upgrading your plan.',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
          read: false,
          priority: 'high'
        }
      ]);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const response = await api.get('/api/notifications/settings');
      setSettings(response.data || settings);
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    }
  };

  const updateSettings = async (newSettings: NotificationSettings) => {
    try {
      await api.put('/api/notifications/settings', newSettings);
      setSettings(newSettings);
    } catch (error) {
      console.error('Failed to update settings:', error);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await api.put(`/api/notifications/${id}/read`);
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, read: true } : n)
      );
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/api/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await api.delete(`/api/notifications/${id}`);
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  const filteredNotifications = notifications.filter(notification => {
    switch (filter) {
      case 'unread':
        return !notification.read;
      case 'important':
        return notification.priority === 'high';
      default:
        return true;
    }
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 1000 * 60 * 60) {
      return `${Math.floor(diff / (1000 * 60))} minutes ago`;
    } else if (diff < 1000 * 60 * 60 * 24) {
      return `${Math.floor(diff / (1000 * 60 * 60))} hours ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'training_complete':
        return <CheckCircle className="h-5 w-5 text-green-400" />;
      case 'training_failed':
        return <X className="h-5 w-5 text-red-400" />;
      case 'prediction_ready':
        return <Zap className="h-5 w-5 text-cyan-400" />;
      case 'system_update':
        return <Info className="h-5 w-5 text-blue-400" />;
      case 'email_sent':
        return <Mail className="h-5 w-5 text-purple-400" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-purple-400" />;
      default:
        return <Bell className="h-5 w-5 text-gray-400" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-red-400/30 bg-red-400/5';
      case 'medium': return 'border-purple-400/30 bg-purple-400/5';
      case 'low': return 'border-gray-400/30 bg-gray-400/5';
      default: return 'border-gray-600/30';
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 pt-24 pb-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="relative">
              <Bell className="h-16 w-16 text-cyan-400 animate-pulse" />
              {unreadCount > 0 && (
                <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center animate-bounce">
                  {unreadCount}
                </div>
              )}
              <div className="absolute inset-0 bg-cyan-400/20 blur-xl rounded-full"></div>
            </div>
          </div>
          
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent leading-tight px-4">
            Notifications Center
          </h1>
          <p className="text-lg sm:text-xl text-gray-300 max-w-2xl mx-auto px-4">
            Stay updated with your AI system's activities, training progress, and important alerts.
            {unreadCount > 0 && (
              <span className="block mt-2 text-cyan-400 font-semibold">
                You have {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
              </span>
            )}
          </p>
        </div>

        <div className="max-w-5xl mx-auto">
          {/* Controls */}
          <div className="bg-gray-800/60 backdrop-blur-xl rounded-3xl shadow-2xl p-6 mb-8 border border-gray-700/50">
            <div className="p-6">
              <div className="flex flex-wrap gap-4 items-center justify-between">
                <div className="flex flex-wrap gap-4 items-center">
                  <div className="flex space-x-2">
                    <Button
                      onClick={() => setFilter('all')}
                      variant={filter === 'all' ? 'neon' : 'ghost'}
                      size="sm"
                    >
                      All ({notifications.length})
                    </Button>
                    <Button
                      onClick={() => setFilter('unread')}
                      variant={filter === 'unread' ? 'neon' : 'ghost'}
                      size="sm"
                    >
                      Unread ({unreadCount})
                    </Button>
                    <Button
                      onClick={() => setFilter('important')}
                      variant={filter === 'important' ? 'neon' : 'ghost'}
                      size="sm"
                    >
                      Important ({notifications.filter(n => n.priority === 'high').length})
                    </Button>
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  {unreadCount > 0 && (
                    <Button
                      onClick={markAllAsRead}
                      variant="outline"
                      size="sm"
                      className="flex items-center space-x-2"
                    >
                      <Check className="h-4 w-4" />
                      <span>Mark All Read</span>
                    </Button>
                  )}
                  
                  <Button
                    onClick={() => setShowSettings(!showSettings)}
                    variant="outline"
                    size="sm"
                    className="flex items-center space-x-2"
                  >
                    <Settings className="h-4 w-4" />
                    <span>Settings</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Settings Panel */}
          {showSettings && (
            <Card className="glass-card mb-8">
              <CardContent className="p-6">
                <div className="border-b border-gray-700 pb-4 mb-6">
                  <h3 className="text-xl font-bold text-white flex items-center">
                    <Settings className="h-5 w-5 text-cyan-400 mr-2" />
                    Notification Settings
                  </h3>
                  <p className="text-gray-400 mt-2">
                    Configure how and when you receive notifications
                  </p>
                </div>
                
                <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-semibold text-gray-300">Delivery Methods</h3>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-white font-medium">Email Notifications</label>
                        <p className="text-gray-400 text-sm">Receive notifications via email</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.email_enabled}
                          onChange={(e) => updateSettings({ ...settings, email_enabled: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-cyan-300/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-400"></div>
                      </label>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-white font-medium">Push Notifications</label>
                        <p className="text-gray-400 text-sm">Browser push notifications</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.push_enabled}
                          onChange={(e) => updateSettings({ ...settings, push_enabled: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-cyan-300/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-400"></div>
                      </label>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h3 className="font-semibold text-gray-300">Notification Types</h3>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-white font-medium">Training Updates</label>
                        <p className="text-gray-400 text-sm">Model training progress and completion</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.training_updates}
                          onChange={(e) => updateSettings({ ...settings, training_updates: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-cyan-300/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-400"></div>
                      </label>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-white font-medium">Prediction Alerts</label>
                        <p className="text-gray-400 text-sm">Individual prediction completions</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.prediction_alerts}
                          onChange={(e) => updateSettings({ ...settings, prediction_alerts: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-cyan-300/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-400"></div>
                      </label>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-white font-medium">System Notifications</label>
                        <p className="text-gray-400 text-sm">Updates and system messages</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.system_notifications}
                          onChange={(e) => updateSettings({ ...settings, system_notifications: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-cyan-300/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-400"></div>
                      </label>
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="block text-white font-medium mb-2">Email Frequency</label>
                  <select
                    value={settings.email_frequency}
                    onChange={(e) => updateSettings({ ...settings, email_frequency: e.target.value as any })}
                    className="w-full px-3 py-2 bg-transparent border border-gray-600 rounded-lg text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="immediate">Immediate</option>
                    <option value="daily">Daily Digest</option>
                    <option value="weekly">Weekly Summary</option>
                  </select>
                </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Notifications List */}
          {loading ? (
            <Card className="glass-card">
              <CardContent className="p-8 text-center">
                <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-400">Loading notifications...</p>
              </CardContent>
            </Card>
          ) : filteredNotifications.length > 0 ? (
            <div className="space-y-4">
              {filteredNotifications.map((notification) => (
                <Card 
                  key={notification.id} 
                  className={`glass-card-hover cursor-pointer transition-all duration-300 ${getPriorityColor(notification.priority)} ${
                    !notification.read ? 'border-l-4 border-l-cyan-400' : ''
                  }`}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4 flex-1 min-w-0">
                        <div className="flex-shrink-0 mt-1">
                          {getNotificationIcon(notification.type)}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className={`font-semibold ${!notification.read ? 'text-white' : 'text-gray-300'}`}>
                              {notification.title}
                            </h3>
                            {!notification.read && (
                              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
                            )}
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              notification.priority === 'high' 
                                ? 'bg-red-400/20 text-red-400' 
                                : notification.priority === 'medium'
                                  ? 'bg-purple-400/20 text-purple-400'
                                  : 'bg-gray-400/20 text-gray-400'
                            }`}>
                              {notification.priority}
                            </span>
                          </div>
                          
                          <p className="text-gray-300 mb-3">
                            {notification.message}
                          </p>
                          
                          <div className="flex items-center space-x-4 text-sm text-gray-400">
                            <span className="flex items-center space-x-1">
                              <Clock className="h-3 w-3" />
                              <span>{formatDate(notification.timestamp)}</span>
                            </span>
                            
                            {notification.metadata && (
                              <div className="flex space-x-2">
                                {notification.metadata.accuracy && (
                                  <span className="text-green-400">
                                    Accuracy: {(notification.metadata.accuracy * 100).toFixed(1)}%
                                  </span>
                                )}
                                {notification.metadata.samples && (
                                  <span className="text-cyan-400">
                                    Samples: {notification.metadata.samples}
                                  </span>
                                )}
                                {notification.metadata.duration && (
                                  <span className="text-purple-400">
                                    Duration: {Math.floor(notification.metadata.duration / 60)}m {notification.metadata.duration % 60}s
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2 ml-4">
                        {!notification.read && (
                          <Button
                            onClick={() => markAsRead(notification.id)}
                            variant="ghost"
                            size="sm"
                            className="text-gray-400 hover:text-cyan-400"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        )}
                        
                        <Button
                          onClick={() => deleteNotification(notification.id)}
                          variant="ghost"
                          size="sm"
                          className="text-gray-400 hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="glass-card">
              <CardContent className="p-8 text-center">
                <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-300 mb-2">
                  No notifications found
                </h3>
                <p className="text-gray-400">
                  {filter === 'unread' 
                    ? "All notifications have been read" 
                    : filter === 'important'
                      ? "No important notifications"
                      : "You don't have any notifications yet"
                  }
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notifications;