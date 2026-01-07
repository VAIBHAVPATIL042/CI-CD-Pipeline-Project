import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Calendar, Shield, Activity, Bell, Save, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';

interface UserProfile {
  name: string;
  email: string;
  created_at: string;
  verified: boolean;
  total_predictions?: number;
  last_prediction?: string;
}

const Profile: React.FC = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      console.log('Fetching profile...');
      const response = await api.get('/api/user/profile');
      console.log('Profile response:', response.data);
      setProfile(response.data);
      setName(response.data.name);
    } catch (error) {
      console.error('Error fetching profile:', error);
      setMessage({ type: 'error', text: 'Failed to load profile. Please try refreshing.' });
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);
    try {
      await api.put('/api/user/profile', { name });
      await fetchProfile();
      setIsEditing(false);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.response?.data?.detail || 'Failed to update profile' });
    } finally {
      setIsSaving(false);
    }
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="text-center mb-8">
            <div className="inline-block p-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mb-4">
              <User className="h-16 w-16 text-white" />
            </div>
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              My Profile
            </h1>
            <p className="text-gray-600">Manage your account settings and preferences</p>
          </div>
        </motion.div>

        {message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-6 p-4 rounded-lg ${
              message.type === 'success' 
                ? 'bg-green-500/20 border border-green-500/50 text-green-300' 
                : 'bg-red-500/20 border border-red-500/50 text-red-300'
            }`}
          >
            {message.text}
          </motion.div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          {/* Profile Information */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200"
          >
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
              <Shield className="h-6 w-6 mr-2 text-blue-600" />
              Account Information
            </h2>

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

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-4">
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg hover:from-blue-700 hover:to-purple-700 transition-all flex items-center justify-center"
                  >
                    <User className="h-5 w-5 mr-2" />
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
                      {isSaving ? 'Saving...' : 'Save'}
                    </button>
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        setName(profile.name);
                      }}
                      className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-all"
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>

          {/* Activity Statistics */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            {/* Statistics Card */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                <Activity className="h-6 w-6 mr-2 text-purple-600" />
                Activity Stats
              </h2>

              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Total Predictions</span>
                    <span className="text-3xl font-bold text-blue-600">
                      {profile.total_predictions || 0}
                    </span>
                  </div>
                </div>

                {profile.last_prediction && (
                  <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                    <div className="text-gray-700 text-sm mb-1">Last Prediction</div>
                    <div className="text-gray-900 font-semibold">
                      {new Date(profile.last_prediction).toLocaleString()}
                    </div>
                  </div>
                )}

                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Account Age</span>
                    <span className="text-xl font-bold text-green-600">
                      {Math.floor((Date.now() - new Date(profile.created_at).getTime()) / (1000 * 60 * 60 * 24))} days
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Notifications Settings */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                <Bell className="h-6 w-6 mr-2 text-yellow-600" />
                Preferences
              </h2>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 border border-gray-200 rounded-lg">
                  <div>
                    <div className="text-gray-900 font-semibold">Email Notifications</div>
                    <div className="text-gray-600 text-sm">Receive prediction updates via email</div>
                  </div>
                  <div className="relative inline-block w-12 h-6 transition duration-200 ease-in-out bg-gray-300 rounded-full">
                    <span className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform duration-200 shadow-sm"></span>
                  </div>
                </div>

                <button
                  onClick={() => navigate('/notifications')}
                  className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg hover:from-purple-700 hover:to-pink-700 transition-all"
                >
                  View All Notifications
                </button>
              </div>
            </div>

            {/* Logout Button */}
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
