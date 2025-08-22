'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import SettingsSidebar from './SettingsSidebar';
import AccountSettings from './AccountSettings';
import SecuritySettings from './SecuritySettings';
import WalletSettings from './WalletSettings';
import BackOfficeSettings from './BackOfficeSettings';
import NotificationSettings from './NotificationSettings';
import TeamSettings from './TeamSettings';
import BinaryTreeSettings from '../Team/BinaryTreeSettings';
import useCheckUsername from '../../hooks/useCheckUsername';
import useUpdateUsername from '../../hooks/useUpdateUsername';
import useUpdateEmail from '../../hooks/useUpdateEmail';
import useUpdatePassword from '../../hooks/useUpdatePassword';
import { useToast } from '../common/ToastContainer';

export type SettingsTab = 'account' | 'security' | 'wallets' | 'back-office' | 'notifications' | 'team-settings';

const Settings: React.FC = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<SettingsTab>('account');
  const [showUsernameModal, setShowUsernameModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailModalStep, setEmailModalStep] = useState<'warning' | 'form'>('warning');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [updatedUsername, setUpdatedUsername] = useState<string | null>(null);

  // Email form state
  const [newEmail, setNewEmail] = useState('');
  const [confirmNewEmail, setConfirmNewEmail] = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [updatedEmail, setUpdatedEmail] = useState<string | null>(null);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Hooks for username operations
  const { checkUsername, loading: checkLoading } = useCheckUsername();
  const { updateUsername, loading: updateLoading } = useUpdateUsername();
  const { updateEmail, loading: emailLoading } = useUpdateEmail();
  const { updatePassword, loading: passwordUpdateLoading } = useUpdatePassword();
  const { showSuccess, showError } = useToast();

  // Reset updatedUsername and updatedEmail after profile refresh
  const handleProfileRefreshed = () => {
    setUpdatedUsername(null);
    setUpdatedEmail(null);
  };

  // Handle email change flow
  const handleEmailUpdate = async () => {
    if (!newEmail.trim() || !confirmNewEmail.trim() || !emailPassword.trim()) {
      showError('Please fill in all fields');
      return;
    }

    if (newEmail.trim() !== confirmNewEmail.trim()) {
      showError('Email addresses do not match');
      return;
    }

    try {
      const response = await updateEmail({
        newEmail: newEmail.trim(),
        confirmNewEmail: confirmNewEmail.trim(),
        password: emailPassword.trim(),
      });

      if (response.success) {
        showSuccess(response.message || 'Email updated successfully!');
        setUpdatedEmail(response.data?.newEmail || newEmail.trim());
        setShowEmailModal(false);
        setEmailModalStep('warning');
        // Reset form fields
        setNewEmail('');
        setConfirmNewEmail('');
        setEmailPassword('');
        setShowPassword(false);
      } else {
        showError(response.message || 'Failed to update email');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      showError(errorMessage);
    }
  };

  // Handle password change flow
  const handlePasswordUpdate = async () => {
    if (!currentPassword.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      showError('Please fill in all fields');
      return;
    }

    if (newPassword.trim() !== confirmPassword.trim()) {
      showError('New passwords do not match');
      return;
    }

    if (newPassword.trim().length < 6) {
      showError('New password must be at least 6 characters long');
      return;
    }

    try {
      const response = await updatePassword({
        currentPassword: currentPassword.trim(),
        newPassword: newPassword.trim(),
        confirmNewPassword: confirmPassword.trim(),
      });

      if (response.success) {
        showSuccess(response.message || 'Password updated successfully!');
        setShowPasswordModal(false);

        // Reset form fields
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setShowCurrentPassword(false);
        setShowNewPassword(false);
        setShowConfirmPassword(false);

        // Logout user after successful password change
        // Clear auth state and redirect to login
        setTimeout(() => {
          // Clear any stored auth data
          localStorage.removeItem('auth');
          sessionStorage.removeItem('auth');
          localStorage.removeItem('user');
          sessionStorage.removeItem('user');

          // Redirect to login page using Next.js router
          router.push('/signin');
        }, 2000); // Give user 2 seconds to see success message

      } else {
        const errorMessage = response.error || response.message || 'Failed to update password';
        showError(errorMessage);
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      showError(errorMessage);
    }
  };

  // Handle username change flow
  const handleSaveChanges = async () => {
    if (!newUsername.trim()) {
      showError('Please enter a username');
      return;
    }

    try {
      // First check username availability
      const checkResponse = await checkUsername(newUsername.trim());

      if (checkResponse.isCurrent) {
        // Username is current user's username
        showError(checkResponse.message || 'This is already your current username');
        return;
      }

      if (checkResponse.available) {
        // Username is available, show success message and proceed to update
        showSuccess(checkResponse.message || 'Username is available');

        // Proceed to update username
        const updateResponse = await updateUsername(newUsername.trim());

        if (updateResponse.success) {
          showSuccess(updateResponse.message || 'Username updated successfully!');
          setUpdatedUsername(newUsername.trim());
          setShowUsernameModal(false);
          setNewUsername('');
        } else {
          showError(updateResponse.message || 'Failed to update username');
        }
      } else {
        // Username is not available
        showError(checkResponse.message || 'Username is not available');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      showError(errorMessage);
    }
  };

  // this is for security open close drawer
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const openDrawer = () => setIsDrawerOpen(true);
  const closeDrawer = () => setIsDrawerOpen(false);
  // this is for security open close drawer



  const renderContent = () => {
    switch (activeTab) {
      case 'account':
        return <AccountSettings onShowUsernameModal={setShowUsernameModal} onShowEmailModal={setShowEmailModal} onShowPasswordModal={setShowPasswordModal} updatedUsername={updatedUsername} updatedEmail={updatedEmail} onProfileRefreshed={handleProfileRefreshed} />;
      case 'security':
        return <SecuritySettings isDrawerOpen={isDrawerOpen} openDrawer={openDrawer} closeDrawer={closeDrawer} />;
      case 'wallets':
        return <WalletSettings />;
      case 'back-office':
        return <BackOfficeSettings />;
      case 'notifications':
        return <NotificationSettings />;
      case 'team-settings':
        // return <TeamSettings />;
        return <BinaryTreeSettings />;
      default:
        return <AccountSettings onShowUsernameModal={setShowUsernameModal} onShowEmailModal={setShowEmailModal} onShowPasswordModal={setShowPasswordModal} updatedUsername={updatedUsername} updatedEmail={updatedEmail} onProfileRefreshed={handleProfileRefreshed} />;
    }
  };




  return (
    <>
      <div className="container mx-auto flex min-h-screen bg-white/60 rounded-2xl shadow-md border border-white/30 backdrop-blur-[22.8px]">
        {/* Left Sidebar */}
        <SettingsSidebar activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Right Content Area */}
        <div className="flex-1 p-8">
          {renderContent()}
        </div>
      </div>

      {/* Username Change Drawer Modal Overlay - Positioned at viewport level */}
      {showUsernameModal && (
        <div className="fixed inset-0 bg-white/40 bg-opacity-50 flex items-center justify-end z-[9999]">
          <div
            className={`bg-white/30 h-full w-full max-w-md shadow-2xl transition-all duration-300 ease-in-out ${showUsernameModal ? 'transform translate-x-0' : 'transform translate-x-full'
              }`}
            style={{
              backdropFilter: 'blur(22.799999237060547px)'
            }}
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-[#315591]">Change Your Username</h2>
                <button
                  onClick={() => {
                    setShowUsernameModal(false);
                    setNewUsername('');
                  }}
                  className="text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              <p className="text-[#6FA8C4] mb-6">
                It Will Be Used To Present You Across The Ecosystem
              </p>

              <div className="mb-6">
                <label className="block text-sm font-medium text-[#315591] mb-2">
                  Enter New Username
                </label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="New Username"
                  className="w-full px-4 py-3 text-[#315591] border border-[#6FA8C4] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#315591] focus:border-transparent bg-white/80 backdrop-blur-sm"
                  disabled={checkLoading || updateLoading}
                />
              </div>

              <button
                onClick={handleSaveChanges}
                disabled={!newUsername.trim() || checkLoading || updateLoading}
                className={`w-full py-3 px-6 rounded-full font-semibold text-lg transition-all duration-200 ${newUsername.trim() && !checkLoading && !updateLoading
                    ? 'bg-[#315591] text-white hover:bg-[#2a4a7a] transform hover:scale-105'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
              >
                {checkLoading || updateLoading ? 'Processing...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Email Change Drawer Modal Overlay - Positioned at viewport level */}
      {showEmailModal && (
        <div className="fixed inset-0 bg-white/40 bg-opacity-50 flex items-center justify-end z-[9999]">
          <div
            className={`bg-white/30 h-full w-full max-w-md shadow-2xl transition-all duration-300 ease-in-out ${showEmailModal ? 'transform translate-x-0' : 'transform translate-x-full'
              }`}
            style={{
              backdropFilter: 'blur(22.799999237060547px)'
            }}
          >
            <div className="p-6">
              {/* Step 1: Warning Modal */}
              {emailModalStep === 'warning' && (
                <>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-[#315591]">Subscription Plan</h2>
                    <button
                      onClick={() => {
                        setShowEmailModal(false);
                        setEmailModalStep('warning');
                        // Reset form fields
                        setNewEmail('');
                        setConfirmNewEmail('');
                        setEmailPassword('');
                        setShowPassword(false);
                      }}
                      className="text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
                    >
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>

                  <div className="mb-6">
                    <p className="text-[#315591] mb-4">
                      Are You Sure You Want To Change Email Verification?
                    </p>
                    <p className="text-[#6FA8C4] mb-4">
                      Withdrawals Will Be Disabled For 24 Hours After You Make This Change To Protect Your Account.
                    </p>
                    <p className="text-[#6FA8C4] mb-6">
                      You Cannot Register For A New Account With The Old Email Address And Link The Email Address To Another Account Within 30 Days After Removing It From This Current Account.
                    </p>
                  </div>

                  <button
                    onClick={() => setEmailModalStep('form')}
                    className="w-full py-3 px-6 rounded-full font-semibold text-lg transition-all duration-200 bg-[#315591] text-white hover:bg-[#2a4a7a] transform hover:scale-105"
                  >
                    Continue
                  </button>
                </>
              )}

              {/* Step 2: Email Change Form */}
              {emailModalStep === 'form' && (
                <>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-[#315591]">Change Your Email</h2>
                    <button
                      onClick={() => {
                        setShowEmailModal(false);
                        setEmailModalStep('warning');
                        // Reset form fields
                        setNewEmail('');
                        setConfirmNewEmail('');
                        setEmailPassword('');
                        setShowPassword(false);
                      }}
                      className="text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
                    >
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>

                  <p className="text-[#6FA8C4] mb-6">
                    Withdrawals Will Be Disabled For 24 Hours After You Make This Change To Protect Your Account.
                  </p>

                  <div className="space-y-6">
                    {/* New Email Verification */}
                    <div>
                      <label className="block text-sm font-medium text-[#315591] mb-2">
                        New Email Verification
                      </label>
                      <input
                        type="email"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        placeholder="Enter New Email"
                        className="w-full px-4 py-3 text-[#315591] border border-[#6FA8C4] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#315591] focus:border-transparent bg-white/80 backdrop-blur-sm"
                        disabled={emailLoading}
                      />
                    </div>

                    {/* Confirm New Email */}
                    <div>
                      <label className="block text-sm font-medium text-[#315591] mb-2">
                        Confirm New Email
                      </label>
                      <input
                        type="email"
                        value={confirmNewEmail}
                        onChange={(e) => setConfirmNewEmail(e.target.value)}
                        placeholder="Confirm New Email"
                        className="w-full px-4 py-3 text-[#315591] border border-[#6FA8C4] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#315591] focus:border-transparent bg-white/80 backdrop-blur-sm"
                        disabled={emailLoading}
                      />
                    </div>

                    {/* Password */}
                    <div>
                      <label className="block text-sm font-medium text-[#315591] mb-2">
                        Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          value={emailPassword}
                          onChange={(e) => setEmailPassword(e.target.value)}
                          placeholder="Enter Your Password"
                          className="w-full px-4 py-3 pr-12 text-[#315591] border border-[#6FA8C4] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#315591] focus:border-transparent bg-white/80 backdrop-blur-sm"
                          disabled={emailLoading}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#6FA8C4] hover:text-[#315591] transition-colors"
                        >
                          {showPassword ? (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          ) : (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              <line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={handleEmailUpdate}
                      disabled={!newEmail.trim() || !confirmNewEmail.trim() || !emailPassword.trim() || emailLoading}
                      className={`w-full py-3 px-6 rounded-full font-semibold text-lg transition-all duration-200 ${newEmail.trim() && confirmNewEmail.trim() && emailPassword.trim() && !emailLoading
                          ? 'bg-[#315591] text-white hover:bg-[#2a4a7a] transform hover:scale-105'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                    >
                      {emailLoading ? 'Processing...' : 'Confirm'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Password Change Drawer Modal Overlay - Positioned at viewport level */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-white/40 bg-opacity-50 flex items-center justify-end z-[9999]">
          <div
            className={`bg-white/30 h-full w-full max-w-md shadow-2xl transition-all duration-300 ease-in-out ${showPasswordModal ? 'transform translate-x-0' : 'transform translate-x-full'
              }`}
            style={{
              backdropFilter: 'blur(22.799999237060547px)'
            }}
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-[#315591]">Change Your Password</h2>
                <button
                  onClick={() => {
                    setShowPasswordModal(false);
                    // Reset form fields
                    setCurrentPassword('');
                    setNewPassword('');
                    setConfirmPassword('');
                    setShowCurrentPassword(false);
                    setShowNewPassword(false);
                    setShowConfirmPassword(false);
                  }}
                  className="text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              <p className="text-[#6FA8C4] mb-6">
                Please enter your current password and choose a new password
              </p>

              <div className="space-y-6">
                {/* Current Password */}
                <div>
                  <label className="block text-sm font-medium text-[#315591] mb-2">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter Current Password"
                      className="w-full px-4 py-3 pr-12 text-[#315591] border border-[#6FA8C4] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#315591] focus:border-transparent bg-white/80 backdrop-blur-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#6FA8C4] hover:text-[#315591] transition-colors"
                    >
                      {showCurrentPassword ? (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.45 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          <line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-sm font-medium text-[#315591] mb-2">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter New Password"
                      className="w-full px-4 py-3 pr-12 text-[#315591] border border-[#6FA8C4] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#315591] focus:border-transparent bg-white/80 backdrop-blur-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#6FA8C4] hover:text-[#315591] transition-colors"
                    >
                      {showNewPassword ? (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.45 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          <line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-medium text-[#315591] mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm New Password"
                      className="w-full px-4 py-3 pr-12 text-[#315591] border border-[#6FA8C4] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#315591] focus:border-transparent bg-white/80 backdrop-blur-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#315591] hover:text-[#315591] transition-colors"
                    >
                      {showConfirmPassword ? (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.45 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          <line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                <button
                  onClick={handlePasswordUpdate}
                  disabled={!currentPassword.trim() || !newPassword.trim() || !confirmPassword.trim() || passwordUpdateLoading}
                  className={`w-full py-3 px-6 rounded-full font-semibold text-lg transition-all duration-200 ${currentPassword.trim() && newPassword.trim() && confirmPassword.trim() && !passwordUpdateLoading
                      ? 'bg-[#315591] text-white hover:bg-[#2a4a7a] transform hover:scale-105'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                >
                  {passwordUpdateLoading ? 'Processing...' : 'Confirm'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}


      {/*   // this is for security open close drawer */}
      {/* Right Side Drawer */}

      <div className={`fixed top-0 right-0 h-full w-96 shadow-2xl z-50 transform transition-all duration-300 ease-in-out ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{
          background: 'rgba(255, 255, 255, 0.3)',
          backdropFilter: 'blur(22.799999237060547px)'
        }}>
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-semibold text-[#315591]">Email Verification Setup</h2>
            <button
              onClick={closeDrawer}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100/50 hover:bg-gray-200/50 transition-colors backdrop-blur-sm"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18 6L6 18M6 6L18 18" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-[#315591] mb-3">
                Email Verification Code
              </label>
              <div className="flex space-x-2 mb-4">
                <input className="w-12 h-12 text-center border border-[#6FA8C4] rounded-lg text-lg font-medium focus:border-[#315591] focus:ring-1 focus:ring-[#315591] focus:outline-none bg-white/80 backdrop-blur-sm text-[#315591]" maxLength={1} />
                <input className="w-12 h-12 text-center border border-[#6FA8C4] rounded-lg text-lg font-medium focus:border-[#315591] focus:ring-1 focus:ring-[#315591] focus:outline-none bg-white/80 backdrop-blur-sm text-[#315591]" maxLength={1} />
                <input className="w-12 h-12 text-center border border-[#6FA8C4] rounded-lg text-lg font-medium focus:border-[#315591] focus:ring-1 focus:ring-[#315591] focus:outline-none bg-white/80 backdrop-blur-sm text-[#315591]" maxLength={1} />
                <input className="w-12 h-12 text-center border border-[#6FA8C4] rounded-lg text-lg font-medium focus:border-[#315591] focus:ring-1 focus:ring-[#315591] focus:outline-none bg-white/80 backdrop-blur-sm text-[#315591]" maxLength={1} />
                <input className="w-12 h-12 text-center border border-[#6FA8C4] rounded-lg text-lg font-medium focus:border-[#315591] focus:ring-1 focus:ring-[#315591] focus:outline-none bg-white/80 backdrop-blur-sm text-[#315591]" maxLength={1} />
                <input className="w-12 h-12 text-center border border-[#6FA8C4] rounded-lg text-lg font-medium focus:border-[#315591] focus:ring-1 focus:ring-[#315591] focus:outline-none bg-white/80 backdrop-blur-sm text-[#315591]" maxLength={1} />
              </div>
              <button className="text-[#6FA8C4] text-sm hover:text-[#315591] transition-colors">
                Send Code
              </button>
            </div>

            <div className="pt-8">
              <button
                className="w-full py-3 bg-[#315591] text-white rounded-lg font-medium hover:bg-[#264670] transition-colors"
              >
                Enable
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Settings;
