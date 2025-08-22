'use client';

import React, { useEffect } from 'react';
import useProfile from '../../hooks/useProfile';
import { useAuthRedirect } from '../../hooks/useAuthRedirect';

interface AccountSettingsProps {
  onShowUsernameModal: (show: boolean) => void;
  onShowEmailModal: (show: boolean) => void;
  onShowPasswordModal: (show: boolean) => void;
  updatedUsername?: string | null;
  updatedEmail?: string | null;
  onProfileRefreshed?: () => void;
}

const AccountSettings: React.FC<AccountSettingsProps> = ({ onShowUsernameModal, onShowEmailModal, onShowPasswordModal, updatedUsername, updatedEmail, onProfileRefreshed }) => {
  // Redirect to signin if not authenticated
  useAuthRedirect({ redirectUnauthenticated: true, redirectTo: '/signin' });

  const { profileData, loading, error, refetch } = useProfile();

  // Refresh profile data when username or email is updated
  useEffect(() => {
    if (updatedUsername || updatedEmail) {
      refetch().then(() => {
        // Call the callback to reset updatedUsername and updatedEmail after successful refetch
        if (onProfileRefreshed) {
          onProfileRefreshed();
        }
      });
    }
  }, [updatedUsername, updatedEmail, refetch, onProfileRefreshed]);

  // Helper function to get user initials from first and last name
  const getUserInitials = (firstName: string, lastName: string): string => {
    const firstInitial = firstName?.charAt(0)?.toUpperCase() || '';
    const lastInitial = lastName?.charAt(0)?.toUpperCase() || '';
    return firstInitial + lastInitial || 'U';
  };

  // Helper function to format full name
  const getFullName = (firstName: string, lastName: string): string => {
    return `${firstName || ''} ${lastName || ''}`.trim() || 'User';
  };

  if (loading) {
    return (
      <div className="max-w-4xl">
        <h1 className="text-2xl font-bold text-[#315591] mb-8">Account</h1>

        {/* Loading Profile Section */}
        <div className="flex items-center space-x-6 mb-8">
          <div className="relative">
            <div className="w-20 h-20 bg-gray-300 rounded-full animate-pulse"></div>
          </div>
          <div>
            <div className="h-6 bg-gray-300 rounded w-32 mb-2 animate-pulse"></div>
            <div className="h-4 bg-gray-300 rounded w-20 animate-pulse"></div>
          </div>
        </div>

        {/* Loading Account Information Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <div>
                  <div className="h-4 bg-gray-300 rounded w-16 mb-2 animate-pulse"></div>
                  <div className="h-5 bg-gray-300 rounded w-32 animate-pulse"></div>
                </div>
                <div className="w-[150px] h-10 bg-gray-300 rounded-lg animate-pulse"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl">
        <h1 className="text-2xl font-bold text-[#315591] mb-8">Account</h1>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-center">
            <div className="text-red-500 text-xl mb-4">⚠️</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Profile</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={refetch}
              className="bg-[#315591] text-white px-4 py-2 rounded-lg hover:bg-[#2a4a7a] transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="max-w-4xl">
        <h1 className="text-2xl font-bold text-[#315591] mb-8">Account</h1>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-center">
            <p className="text-gray-600">No profile data available</p>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen px-4 py-8">
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold text-[#315591] mb-8">Account</h1>

      {/* Profile Section */}
      <div className="flex items-center space-x-6 mb-8">
        <div className="relative">
          <div className="w-20 h-20 bg-[#315591] rounded-full flex items-center justify-center text-white text-2xl font-bold">
            {getUserInitials(profileData.firstName, profileData.lastName)}
          </div>
          {/* <button className="absolute -top-1 -right-1 w-6 h-6 bg-white rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-[#315591] transition-colors">
            <svg className="w-3 h-3 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
            </svg>
          </button> */}
        </div>

        <div>
          <h2 className="text-xl font-bold text-gray-800">{getFullName(profileData.firstName, profileData.lastName)}</h2>
          <p className="text-gray-600">ID: {profileData.uniqueUserId}</p>
        </div>
      </div>

      {/* Account Information Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="space-y-6">
          {/* Username */}
          <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <p className="text-gray-900">{profileData.username}</p>
            </div>
            <button
              onClick={() => onShowUsernameModal(true)}
              style={{ width: '150px' }}
              className="px-4 py-2 border border-[#315591] text-[#315591] rounded-lg hover:bg-[#315591] hover:text-white transition-colors"
            >
              Change
            </button>
          </div>

          {/* Email */}
          <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <p className="text-gray-900">{profileData.email}</p>
            </div>
            <button 
              onClick={() => onShowEmailModal(true)}
              style={{ width: '150px' }} 
              className="px-4 py-2 border border-[#315591] text-[#315591] rounded-lg hover:bg-[#315591] hover:text-white transition-colors"
            >
              Change
            </button>
          </div>

          {/* Change Password */}
          <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Change Password</label>
              {/* <p className="text-gray-900">{profileData.city}</p> */}
            </div>
            <button 
              onClick={() => onShowPasswordModal(true)}
              style={{ width: '150px' }} 
              className="px-4 py-2 border border-[#315591] text-[#315591] rounded-lg hover:bg-[#315591] hover:text-white transition-colors"
            >
              Change
            </button>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
};

export default AccountSettings;
