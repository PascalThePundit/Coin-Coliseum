import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { motion } from 'framer-motion';

const EditProfile: React.FC = () => {
  const { publicKey } = useWallet();
  const navigate = useNavigate();
  const [username, setUsername] = useState('Ares4927');
  const [email, setEmail] = useState('ares@example.com');
  const [avatar, setAvatar] = useState('🥷');
  const [bio, setBio] = useState('Professional coin gladiator. BONK holder since day one!');
  const [notificationPreferences, setNotificationPreferences] = useState({
    email: true,
    push: true,
    discord: false
  });
  const [privacySettings, setPrivacySettings] = useState({
    showEmail: false,
    showActivity: true,
    showStats: true
  });

  const avatars = ['🥷', '⚡', '👑', '☀️', '🏹', '🌊', '🦉', '🦅', '🍇', '🌾', '🔥', '❄️', '🌟', '💎', '🛡️'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real implementation, you would save these settings to the blockchain or backend
    alert('Profile updated successfully!');
    navigate('/home');
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6 border border-green-700">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-yellow-400">✏️ Edit Profile</h1>
            <Link 
              to="/home"
              className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Preview */}
          <div className="lg:col-span-1">
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 sticky top-6">
              <h2 className="text-xl font-bold text-white mb-4">Profile Preview</h2>
              <div className="text-center">
                <div className="text-8xl mb-4">{avatar}</div>
                <h3 className="text-2xl font-bold text-white">{username}</h3>
                <p className="text-gray-400 mb-4">{publicKey?.toBase58().substring(0, 6)}...{publicKey?.toBase58().substring(publicKey.toBase58().length - 4)}</p>
                <p className="text-gray-300 text-sm">{bio}</p>
              </div>
            </div>
          </div>

          {/* Edit Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit}>
              <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 mb-6">
                <h2 className="text-2xl font-bold text-white mb-4">Basic Information</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-gray-300 font-medium mb-2">
                      Username
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      required
                    />
                    <p className="text-gray-400 text-sm mt-1">
                      This is your public display name. It can be changed once every 30 days.
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-gray-300 font-medium mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      required
                    />
                    <p className="text-gray-400 text-sm mt-1">
                      Used for account recovery and notifications.
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-gray-300 font-medium mb-2">
                      Bio
                    </label>
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      rows={4}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      maxLength={160}
                    />
                    <p className="text-gray-400 text-sm mt-1">
                      {bio.length}/160 characters
                    </p>
                  </div>
                </div>
              </div>

              {/* Avatar Selection */}
              <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 mb-6">
                <h2 className="text-2xl font-bold text-white mb-4">Avatar</h2>
                <p className="text-gray-400 mb-4">
                  Choose an emoji that represents you. This will be displayed alongside your username.
                </p>
                
                <div className="grid grid-cols-5 sm:grid-cols-8 gap-3">
                  {avatars.map((emoji, index) => (
                    <motion.button
                      key={index}
                      type="button"
                      onClick={() => setAvatar(emoji)}
                      className={`text-3xl p-3 rounded-lg flex items-center justify-center ${
                        avatar === emoji
                          ? 'bg-yellow-600 border-2 border-yellow-400'
                          : 'bg-gray-700 hover:bg-gray-600 border-2 border-gray-600'
                      }`}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      {emoji}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Notification Preferences */}
              <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 mb-6">
                <h2 className="text-2xl font-bold text-white mb-4">Notifications</h2>
                <p className="text-gray-400 mb-4">
                  Choose how you want to be notified about important events.
                </p>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">Email Notifications</p>
                      <p className="text-gray-400 text-sm">Receive emails about your battles and tournaments</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notificationPreferences.email}
                        onChange={(e) => setNotificationPreferences({
                          ...notificationPreferences,
                          email: e.target.checked
                        })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">Push Notifications</p>
                      <p className="text-gray-400 text-sm">Receive browser notifications for real-time updates</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notificationPreferences.push}
                        onChange={(e) => setNotificationPreferences({
                          ...notificationPreferences,
                          push: e.target.checked
                        })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">Discord Notifications</p>
                      <p className="text-gray-400 text-sm">Connect to Discord for community updates</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notificationPreferences.discord}
                        onChange={(e) => setNotificationPreferences({
                          ...notificationPreferences,
                          discord: e.target.checked
                        })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                  </div>
                </div>
              </div>

              {/* Privacy Settings */}
              <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 mb-6">
                <h2 className="text-2xl font-bold text-white mb-4">Privacy</h2>
                <p className="text-gray-400 mb-4">
                  Control who can see your information and activity.
                </p>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">Show Email Publicly</p>
                      <p className="text-gray-400 text-sm">Allow others to see your email address</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={privacySettings.showEmail}
                        onChange={(e) => setPrivacySettings({
                          ...privacySettings,
                          showEmail: e.target.checked
                        })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">Show Activity Feed</p>
                      <p className="text-gray-400 text-sm">Display your recent battles and achievements</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={privacySettings.showActivity}
                        onChange={(e) => setPrivacySettings({
                          ...privacySettings,
                          showActivity: e.target.checked
                        })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">Show Statistics</p>
                      <p className="text-gray-400 text-sm">Display your win/loss records and stats publicly</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={privacySettings.showStats}
                        onChange={(e) => setPrivacySettings({
                          ...privacySettings,
                          showStats: e.target.checked
                        })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                  </div>
                </div>
              </div>

              {/* Save Button */}
              <div className="flex justify-end space-x-4">
                <Link
                  to="/home"
                  className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="bg-green-700 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditProfile;