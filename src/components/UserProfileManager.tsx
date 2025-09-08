import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { logoutUser } from '../services/authService';

interface UserProfileManagerProps {
  user: User;
  onLogout: () => void;
  onUpdateProfile: (updatedUser: User) => void;
}

const UserProfileManager: React.FC<UserProfileManagerProps> = ({ user, onLogout, onUpdateProfile }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [error, setError] = useState('');

  const handleSave = async () => {
    // In a real implementation, this would make an API call to update the user
    try {
      const updatedUser = { ...user, name, email };
      onUpdateProfile(updatedUser);
      setIsEditing(false);
      setError('');
    } catch (err) {
      setError('Failed to update profile. Please try again.');
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    onLogout();
  };

  const getRoleDisplayName = (role: UserRole): string => {
    switch (role) {
      case UserRole.PATIENT: return 'Patient';
      case UserRole.CLINIC: return 'Clinic';
      case UserRole.LAB: return 'Laboratory';
      case UserRole.PHARMACY: return 'Pharmacy';
      case UserRole.ADMIN: return 'Administrator';
      default: return role;
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">User Profile</h2>
        <button
          onClick={handleLogout}
          className="flex items-center text-sm text-red-600 hover:text-red-800"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 mr-1">
            <path fillRule="evenodd" d="M7.5 3.75A1.5 1.5 0 006 5.25v13.5a1.5 1.5 0 001.5 1.5h6a1.5 1.5 0 001.5-1.5V15a.75.75 0 011.5 0v3.75a3 3 0 01-3 3h-6a3 3 0 01-3-3V5.25a3 3 0 013-3h6a3 3 0 013 3V9A.75.75 0 0115 9V5.25a1.5 1.5 0 00-1.5-1.5h-6zm10.72 4.72a.75.75 0 011.06 0l3 3a.75.75 0 010 1.06l-3 3a.75.75 0 11-1.06-1.06l1.72-1.72H9a.75.75 0 010-1.5h10.94l-1.72-1.72a.75.75 0 010-1.06z" clipRule="evenodd" />
          </svg>
          Logout
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">User ID</label>
          <div className="px-4 py-2 bg-slate-50 rounded-lg text-slate-600">
            {user.id}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
          <div className="px-4 py-2 bg-blue-50 rounded-lg text-blue-700 font-medium">
            {getRoleDisplayName(user.role as UserRole)}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Name
          </label>
          {isEditing ? (
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          ) : (
            <div className="px-4 py-2 bg-slate-50 rounded-lg">
              {user.name}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Email
          </label>
          {isEditing ? (
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          ) : (
            <div className="px-4 py-2 bg-slate-50 rounded-lg">
              {user.email}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Member Since</label>
          <div className="px-4 py-2 bg-slate-50 rounded-lg">
            {new Date(user.createdAt).toLocaleDateString()}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Last Login</label>
          <div className="px-4 py-2 bg-slate-50 rounded-lg">
            {user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never'}
          </div>
        </div>
      </div>

      <div className="mt-6 flex space-x-3">
        {isEditing ? (
          <>
            <button
              onClick={handleSave}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              Save Changes
            </button>
            <button
              onClick={() => {
                setIsEditing(false);
                setName(user.name);
                setEmail(user.email);
              }}
              className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium py-2 px-4 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            onClick={() => setIsEditing(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Edit Profile
          </button>
        )}
      </div>
    </div>
  );
};

export default UserProfileManager;