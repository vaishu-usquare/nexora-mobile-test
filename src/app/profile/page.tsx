"use client"
import React from 'react';
import useProfile from '../../hooks/useProfile';
import { useAuthRedirect } from '../../hooks/useAuthRedirect';

const Profile: React.FC = () => {
  // Redirect to signin if not authenticated
  useAuthRedirect({ redirectUnauthenticated: true, redirectTo: '/signin' });
  
  const { profileData, loading, error, refetch } = useProfile();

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
      <div className="min-h-screen px-4 py-8">
        <div className="container mx-auto">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-lg">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-300 rounded w-1/4 mb-8"></div>
              <div className="flex items-center mb-8">
                <div className="w-16 h-16 bg-gray-300 rounded-full mr-4"></div>
                <div>
                  <div className="h-6 bg-gray-300 rounded w-32 mb-2"></div>
                  <div className="h-4 bg-gray-300 rounded w-20"></div>
                </div>
              </div>
              <div className="space-y-6">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="space-y-2">
                    <div className="h-4 bg-gray-300 rounded w-20"></div>
                    <div className="h-5 bg-gray-300 rounded w-48"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen px-4 py-8">
        <div className="container mx-auto">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-lg">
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
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen px-4 py-8">
        <div className="container mx-auto">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-lg">
            <div className="text-center">
              <p className="text-gray-600">No profile data available</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="container mx-auto">
        {/* Header */}
        <h1 className="text-3xl font-bold text-[#315591] mb-8">Profile</h1>
        
        {/* Account Card */}
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 shadow-lg">
          <h2 className="text-xl font-bold text-[#315591] mb-8">Account Information</h2>
          
          {/* Profile Avatar and Name */}
          <div className="flex items-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-[#315591] to-[#2a4a7a] rounded-full flex items-center justify-center mr-6 shadow-lg">
              <span className="text-white text-3xl font-bold">
                {getUserInitials(profileData.firstName, profileData.lastName)}
              </span>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-[#315591] mb-1">
                {getFullName(profileData.firstName, profileData.lastName)}
              </h3>
              <p className="text-slate-500 text-sm font-medium">ID: {profileData.uniqueUserId}</p>
              <div className="flex items-center mt-2">
                <span className={`inline-block w-3 h-3 rounded-full mr-2 ${
                  profileData.isActive ? 'bg-green-500' : 'bg-red-500'
                }`}></span>
                <span className={`text-sm font-medium ${
                  profileData.isActive ? 'text-green-600' : 'text-red-600'
                }`}>
                  {profileData.isActive ? 'Active Account' : 'Inactive Account'}
                </span>
              </div>
            </div>
          </div>
          
          {/* Profile Information Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Username */}
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-slate-500 text-sm font-medium mb-1">Username</p>
              <p className="text-slate-800 font-semibold text-lg">{profileData.username}</p>
            </div>
            
            {/* Email */}
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-slate-500 text-sm font-medium mb-1">Email Address</p>
              <div className="flex items-center justify-between">
                <p className="text-slate-800 font-semibold text-lg">{profileData.email}</p>
                {/* {profileData.isEmailVerified ? (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    ✓ Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    ✗ Unverified
                  </span>
                )} */}
              </div>
            </div>
            
            {/* First Name */}
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-slate-500 text-sm font-medium mb-1">First Name</p>
              <p className="text-slate-800 font-semibold text-lg">{profileData.firstName}</p>
            </div>
            
            {/* Last Name */}
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-slate-500 text-sm font-medium mb-1">Last Name</p>
              <p className="text-slate-800 font-semibold text-lg">{profileData.lastName}</p>
            </div>
            
            {/* City */}
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-slate-500 text-sm font-medium mb-1">City</p>
              <p className="text-slate-800 font-semibold text-lg">{profileData.city}</p>
            </div>
            
            {/* Country */}
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-slate-500 text-sm font-medium mb-1">Country</p>
              <p className="text-slate-800 font-semibold text-lg">{profileData.country}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;