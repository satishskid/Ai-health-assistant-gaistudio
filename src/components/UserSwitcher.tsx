import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { logoutUser } from '../services/authService';

interface UserSwitcherProps {
  currentUser: User;
  onUserSwitch: (newRole: UserRole) => void;
  onLogout: () => void;
}

const UserSwitcher: React.FC<UserSwitcherProps> = ({ currentUser, onUserSwitch, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);

  // In a real implementation, this would fetch available roles for the user
  // For now, we'll simulate with a fixed set
  const availableRoles = [
    UserRole.PATIENT,
    UserRole.CLINIC,
    UserRole.LAB,
    UserRole.PHARMACY,
    UserRole.ADMIN
  ];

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

  const handleSwitchRole = (role: UserRole) => {
    // In a real implementation, this would make an API call to switch roles
    // For now, we'll just call the onUserSwitch callback
    onUserSwitch(role);
    setIsOpen(false);
  };

  const handleLogout = async () => {
    await logoutUser();
    onLogout();
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 bg-white px-4 py-2 rounded-lg shadow-md hover:shadow-lg transition-shadow"
      >
        <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium">
          {currentUser.name.charAt(0).toUpperCase()}
        </div>
        <div className="text-left">
          <div className="text-sm font-medium text-slate-800">{currentUser.name}</div>
          <div className="text-xs text-slate-500">{getRoleDisplayName(currentUser.role as UserRole)}</div>
        </div>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={`w-5 h-5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}>
          <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl z-10 border border-slate-200">
          <div className="p-4 border-b border-slate-100">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="font-medium text-slate-800">{currentUser.name}</div>
                <div className="text-sm text-slate-500">{currentUser.email}</div>
              </div>
            </div>
          </div>

          <div className="p-2">
            <div className="px-3 py-2 text-xs font-medium text-slate-500 uppercase tracking-wider">
              Switch to role
            </div>
            {availableRoles.map((role) => (
              <button
                key={role}
                onClick={() => handleSwitchRole(role)}
                className={`w-full text-left px-3 py-2 rounded-md text-sm ${
                  currentUser.role === role
                    ? 'bg-blue-50 text-blue-700 font-medium'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
                disabled={currentUser.role === role}
              >
                {getRoleDisplayName(role)}
              </button>
            ))}
          </div>

          <div className="p-2 border-t border-slate-100">
            <button
              onClick={handleLogout}
              className="w-full text-left px-3 py-2 rounded-md text-sm text-red-600 hover:bg-red-50 flex items-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 mr-2">
                <path fillRule="evenodd" d="M3 4.25A2.25 2.25 0 015.25 2h5.5A2.25 2.25 0 0113 4.25v2a.75.75 0 01-1.5 0v-2a.75.75 0 00-.75-.75h-5.5a.75.75 0 00-.75.75v11.5c0 .414.336.75.75.75h5.5a.75.75 0 00.75-.75v-2a.75.75 0 011.5 0v2A2.25 2.25 0 0110.75 18h-5.5A2.25 2.25 0 013 15.75V4.25z" clipRule="evenodd" />
                <path fillRule="evenodd" d="M19 10a.75.75 0 00-.75-.75H8.704l1.048-.948a.75.75 0 10-1.004-1.104l-2.5 2.25a.75.75 0 000 1.104l2.5 2.25a.75.75 0 101.004-1.104L8.704 10.75h9.546A.75.75 0 0019 10z" clipRule="evenodd" />
              </svg>
              Logout
            </button>
          </div>
        </div>
      )}

      {isOpen && (
        <div 
          className="fixed inset-0 z-0" 
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};

export default UserSwitcher;