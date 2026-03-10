import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  User, Mail, Calendar, Shield, Activity, Bell, Save, LogOut, 
  Briefcase, Building2, FileText, Github, Linkedin, TrendingUp,
  Clock, CheckCircle, XCircle, BarChart3, Edit2, RefreshCw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';

interface UserProfile {
  name: string;
  email: string;
  created_at: string;
  verified: boolean;
  job_title?: string;
  company?: string;
  bio?: string;
  github_username?: string;
  linkedin_url?: string;
  total_predictions?: number;
  successful_predictions?: number;
  failed_predictions?: number;
  last_prediction?: string;
  api_calls_today?: number;
  total_api_calls?: number;
}

const Profile: React.FC = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  // Form fields
  const [name, setName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [bio, setBio] = useState('');
  const [githubUsername, setGithubUsername] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  
  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  // Refresh profile when page becomes visible (user returns from another page)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchProfile();
      }
    };

    const handleFocus = () => {
      fetchProfile();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const fetchProfile = async () => {
    try {
      setIsRefreshing(true);
      console.log('Fetching profile...');
      const response = await api.get('/api/user/profile');
      console.log('Profile response:', response.data);
      setProfile(response.data);
      setName(response.data.name || '');
      setJobTitle(response.data.job_title || '');
      setCompany(response.data.company || '');
      setBio(response.data.bio || '');
      setGithubUsername(response.data.github_username || '');
      setLinkedinUrl(response.data.linkedin_url || '');
    } catch (error) {
      console.error('Error fetching profile:', error);
      setMessage({ type: 'error', text: 'Failed to load profile. Please try refreshing.' });
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);
    try {
      await api.put('/api/user/profile', { 
        name,
        job_title: jobTitle,
        company,
        bio,
        github_username: githubUsername,
        linkedin_url: linkedinUrl
      });
      await fetchProfile();
      setIsEditing(false);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error: any) {
      setMessage({ type: 'error', text: error.response?.data?.detail || 'Failed to update profile' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setName(profile?.name || '');
    setJobTitle(profile?.job_title || '');
    setCompany(profile?.company || '');
    setBio(profile?.bio || '');
    setGithubUsername(profile?.github_username || '');
    setLinkedinUrl(profile?.linkedin_url || '');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 flex items-center justify-center pt-20">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-blue-600 text-lg font-semibold">Loading profile...</div>
        </div>
      </div>
    );
  }

  const successRate = profile.total_predictions && profile.total_predictions > 0
    ? ((profile.successful_predictions || 0) / profile.total_predictions * 100).toFixed(1)
    : '0';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 py-12 px-4 pt-24">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-block p-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mb-4 shadow-lg">
            <User className="h-16 w-16 text-white" />
          </div>
          <div className="flex items-center justify-center gap-4 mb-2">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Developer Profile
            </h1>
            <button
              onClick={fetchProfile}
              disabled={isRefreshing}
              className="p-2 bg-white rounded-lg border border-gray-200 text-blue-600 hover:bg-blue-50 hover:border-blue-400 transition-all duration-300 hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
              title="Refresh profile data"
            >
              <RefreshCw className={`h-5 w-5 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
          <p className="text-gray-600">Manage your CI/CD analytics and professional information</p>
        </motion.div>

        {/* Success Message */}
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-6 p-4 rounded-lg ${
              message.type === 'success' 
                ? 'bg-green-100 border border-green-300 text-green-800' 
                : 'bg-red-100 border border-red-300 text-red-800'
            }`}
          >
            {message.text}
          </motion.div>
        )}

        {/* Stats Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
        >
          <div className="bg-white rounded-xl shadow-lg p-6 border border-blue-200">
            <div className="flex items-center justify-between mb-2">
              <BarChart3 className="h-8 w-8 text-blue-600" />
              <span className="text-2xl font-bold text-blue-600">{profile.total_predictions || 0}</span>
            </div>
            <p className="text-gray-600 text-sm font-medium">Total Predictions</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-green-200">
            <div className="flex items-center justify-between mb-2">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <span className="text-2xl font-bold text-green-600">{profile.successful_predictions || 0}</span>
            </div>
            <p className="text-gray-600 text-sm font-medium">Successful</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-red-200">
            <div className="flex items-center justify-between mb-2">
              <XCircle className="h-8 w-8 text-red-600" />
              <span className="text-2xl font-bold text-red-600">{profile.failed_predictions || 0}</span>
            </div>
            <p className="text-gray-600 text-sm font-medium">Failed</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-purple-200">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="h-8 w-8 text-purple-600" />
              <span className="text-2xl font-bold text-purple-600">{successRate}%</span>
            </div>
            <p className="text-gray-600 text-sm font-medium">Success Rate</p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Profile Information */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2 space-y-6"
          >
            {/* Personal Information */}
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                  <Shield className="h-6 w-6 mr-2 text-blue-600" />
                  Personal Information
                </h2>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all flex items-center"
                  >
                    <Edit2 className="h-4 w-4 mr-2" />
                    Edit Profile
                  </button>
                )}
              </div>

              <div className="space-y-6">
                {/* Name Field */}
                <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <User className="h-4 w-4 mr-2 text-blue-600" />
                  Full Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-all"
                    placeholder="Enter your name"
                  />
                ) : (
                  <p className="text-gray-900 text-lg px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg">{profile.name}</p>
                )}
              </div>

              {/* Email Field */}
              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <Mail className="h-4 w-4 mr-2 text-blue-600" />
                  Email Address
                </label>
                <p className="text-gray-900 text-lg px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg break-all">{profile.email}</p>
                <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
              </div>

              {/* Member Since */}
              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <Calendar className="h-4 w-4 mr-2 text-blue-600" />
                  Member Since
                </label>
                <p className="text-gray-900 text-lg px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg">
                  {new Date(profile.created_at).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              </div>

              {/* Verification Status */}
              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <Shield className="h-4 w-4 mr-2 text-blue-600" />
                  Account Status
                </label>
                <div className="flex items-center space-x-2 px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg">
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    profile.verified 
                      ? 'bg-green-100 text-green-700 border border-green-300' 
                      : 'bg-yellow-100 text-yellow-700 border border-yellow-300'
                  }`}>
                    {profile.verified ? 'Verified' : 'Unverified'}
                  </span>
                </div>
              </div>

              {/* Job Title */}
              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <Briefcase className="h-4 w-4 mr-2 text-blue-600" />
                  Job Title
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-all"
                    placeholder="e.g., Senior DevOps Engineer"
                  />
                ) : (
                  <p className="text-gray-900 text-lg px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg">
                    {profile.job_title || 'Not specified'}
                  </p>
                )}
              </div>

              {/* Company */}
              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <Building2 className="h-4 w-4 mr-2 text-blue-600" />
                  Company
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-all"
                    placeholder="e.g., Tech Corp"
                  />
                ) : (
                  <p className="text-gray-900 text-lg px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg">
                    {profile.company || 'Not specified'}
                  </p>
                )}
              </div>

              {/* Bio */}
              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <FileText className="h-4 w-4 mr-2 text-blue-600" />
                  Professional Bio
                </label>
                {isEditing ? (
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-all resize-none"
                    placeholder="Tell us about your DevOps experience..."
                  />
                ) : (
                  <p className="text-gray-900 px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg min-h-[100px]">
                    {profile.bio || 'No bio added yet'}
                  </p>
                )}
              </div>

              {/* GitHub */}
              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <Github className="h-4 w-4 mr-2 text-blue-600" />
                  GitHub Username
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={githubUsername}
                    onChange={(e) => setGithubUsername(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-all"
                    placeholder="e.g., johndoe"
                  />
                ) : (
                  <p className="text-gray-900 text-lg px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg">
                    {profile.github_username ? (
                      <a 
                        href={`https://github.com/${profile.github_username}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        @{profile.github_username}
                      </a>
                    ) : 'Not specified'}
                  </p>
                )}
              </div>

              {/* LinkedIn */}
              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <Linkedin className="h-4 w-4 mr-2 text-blue-600" />
                  LinkedIn Profile URL
                </label>
                {isEditing ? (
                  <input
                    type="url"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-all"
                    placeholder="https://linkedin.com/in/yourprofile"
                  />
                ) : (
                  <p className="text-gray-900 text-lg px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg break-all">
                    {profile.linkedin_url ? (
                      <a 
                        href={profile.linkedin_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        View LinkedIn Profile
                      </a>
                    ) : 'Not specified'}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-4">
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg hover:from-blue-700 hover:to-purple-700 transition-all flex items-center justify-center"
                  >
                    <Edit2 className="h-5 w-5 mr-2" />
                    Edit Profile
                  </button>
                ) : (
                  <>
                    <button
                      onClick={handleSave}
                      disabled={isSaving}
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-semibold hover:shadow-lg hover:from-green-700 hover:to-emerald-700 transition-all flex items-center justify-center disabled:opacity-50"
                    >
                      <Save className="h-5 w-5 mr-2" />
                      {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                      onClick={handleCancel}
                      className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-all"
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
            </div>
          </motion.div>

          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            {/* Account Details */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <Activity className="h-5 w-5 mr-2 text-purple-600" />
                Account Details
              </h2>

              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center text-sm text-gray-700 mb-1">
                    <Calendar className="h-4 w-4 mr-2 text-blue-600" />
                    Member Since
                  </div>
                  <div className="text-gray-900 font-semibold">
                    {new Date(profile.created_at).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </div>
                </div>

                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="flex items-center text-sm text-gray-700 mb-1">
                    <Shield className="h-4 w-4 mr-2 text-purple-600" />
                    Account Status
                  </div>
                  <div>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${
                      profile.verified 
                        ? 'bg-green-100 text-green-700 border border-green-300' 
                        : 'bg-yellow-100 text-yellow-700 border border-yellow-300'
                    }`}>
                      {profile.verified ? '✓ Verified' : 'Unverified'}
                    </span>
                  </div>
                </div>

                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center text-sm text-gray-700 mb-1">
                    <Clock className="h-4 w-4 mr-2 text-green-600" />
                    Last Prediction
                  </div>
                  <div className="text-gray-900 font-semibold">
                    {profile.last_prediction 
                      ? new Date(profile.last_prediction).toLocaleString()
                      : 'No predictions yet'}
                  </div>
                </div>

                <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="flex items-center text-sm text-gray-700 mb-1">
                    <Activity className="h-4 w-4 mr-2 text-orange-600" />
                    API Calls Today
                  </div>
                  <div className="text-2xl text-gray-900 font-bold">
                    {profile.api_calls_today || 0}
                  </div>
                </div>
              </div>
            </div>

            {/* Notifications Settings */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <Bell className="h-5 w-5 mr-2 text-yellow-600" />
                Notifications
              </h2>

              <button
                onClick={() => navigate('/notifications')}
                className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg hover:from-purple-700 hover:to-pink-700 transition-all"
              >
                View All Notifications
              </button>
            </div>

            {/* Logout */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-red-200">
              <button
                onClick={handleLogout}
                className="w-full px-6 py-3 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-lg font-semibold hover:shadow-lg hover:from-red-600 hover:to-rose-700 transition-all flex items-center justify-center"
              >
                <LogOut className="h-5 w-5 mr-2" />
                Logout
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
