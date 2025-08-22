'use client';

import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { logout } from '@/features/auth/authSlice';
import { useRouter } from 'next/navigation';
import { clearAllAuthData, verifyStorageCleared } from '@/utils/storage';
import { useToast } from '@/components/common/ToastContainer';

export default function DashboardPage() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);
  const { showSuccess, showError, showInfo } = useToast();
  
  // Redirect to signin if not authenticated
  useAuthRedirect({ redirectUnauthenticated: true, redirectTo: '/signin' });

  const handleLogout = async () => {
    console.log('Dashboard - Logout initiated');
    
    // Clear all auth data as a backup
    clearAllAuthData();
    
    await dispatch(logout());
    
    // Verify localStorage is cleared
    const isCleared = verifyStorageCleared();
    if (!isCleared) {
      console.warn('Dashboard - Some authentication data still exists after logout');
    }
    
    showSuccess('Logged out successfully!');
    router.push('/signin');
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Loading...</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">Welcome to Nexora Dashboard</h1>
          <div className="flex gap-2">
            <button
              onClick={() => showSuccess('This is a success message!')}
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg"
            >
              Test Success
            </button>
            <button
              onClick={() => showError('This is an error message!')}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
            >
              Test Error
            </button>
            <button
              onClick={() => showInfo('This is an info message!')}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg"
            >
              Test Info
            </button>
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
            >
              Logout
            </button>
          </div>
        </div>
        
        <div className="bg-white/10 backdrop-blur-md p-6 rounded-xl shadow-lg text-white">
          <h2 className="text-xl font-semibold mb-4">User Information</h2>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Username:</strong> {user.username || user.name || 'Not available'}</p>
          <p><strong>Unique User ID:</strong> {user.uniqueUserId || 'Not available'}</p>
          <p><strong>User ID:</strong> {user.id || user._id || user.user_id || 'Not available'}</p>
          <p><strong>First Name:</strong> {user.firstName || 'Not available'}</p>
          <p><strong>Last Name:</strong> {user.lastName || 'Not available'}</p>
          <p><strong>Gender:</strong> {user.gender || 'Not available'}</p>
          <p><strong>City:</strong> {user.city || 'Not available'}</p>
          <p><strong>Country:</strong> {user.country || 'Not available'}</p>
          <p><strong>Email Verified:</strong> {user.isEmailVerified ? 'Yes' : 'No'}</p>
          <p><strong>Status:</strong> Authenticated</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          <div className="bg-white/10 backdrop-blur-md p-6 rounded-xl shadow-lg text-white">
            <h3 className="text-lg font-semibold mb-2">Shield</h3>
            <p>Manage your shield settings</p>
            <button className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg">
              Go to Shield
            </button>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md p-6 rounded-xl shadow-lg text-white">
            <h3 className="text-lg font-semibold mb-2">Team</h3>
            <p>View your team structure</p>
            <button className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg">
              Go to Team
            </button>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md p-6 rounded-xl shadow-lg text-white">
            <h3 className="text-lg font-semibold mb-2">Orders</h3>
            <p>Check your orders</p>
            <button className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg">
              Go to Orders
            </button>
          </div>
        </div>
      </div>
    </div>
  );
} 