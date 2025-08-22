import { useState, useEffect } from 'react';
import { profileApi, ProfileApiError } from '../lib/profileApi';
import { useRouter } from 'next/navigation';
import { useToast } from '../components/common/ToastContainer';

export interface UserData {
  id: string;
  uniqueUserId: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  gender: string;
  streetAndHouseNumber: string;
  postalCode: string;
  city: string;
  country: string;
  sponsorId: string;
  isEmailVerified: boolean;
  isActive: boolean;
  walletAddress?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProfileResponse {
  success: boolean;
  data: {
    user: UserData;
  };
  message?: string;
}

interface UseProfileReturn {
  profileData: UserData | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  updateProfile: (data: Partial<UserData>) => Promise<void>;
}

const useProfile = (): UseProfileReturn => {
  const [profileData, setProfileData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { showError } = useToast();

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await profileApi.getProfile();
      setProfileData(data);
    } catch (err) {
      if (err instanceof ProfileApiError) {
        // Handle specific authentication errors
        if (err.code === 'NO_TOKEN' || err.status === 401) {
          setError('Authentication required. Please login again.');
          showError('Session expired. Please login again.');
          // Redirect to login after a short delay
          setTimeout(() => {
            router.push('/signin');
          }, 2000);
          return;
        }
        
        // Handle other specific errors
        if (err.status === 403) {
          setError('Access forbidden. You do not have permission to view this profile.');
        } else if (err.status === 404) {
          setError('Profile not found.');
        } else if (err.status && err.status >= 500) {
          setError('Server error. Please try again later.');
        } else {
          setError(err.message);
        }
      } else {
        setError('An unexpected error occurred while fetching profile data.');
      }
      console.error('Profile fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (data: Partial<UserData>) => {
    try {
      setLoading(true);
      setError(null);
      
      const updatedData = await profileApi.updateProfile(data);
      setProfileData(updatedData);
    } catch (err) {
      if (err instanceof ProfileApiError) {
        // Handle specific authentication errors
        if (err.code === 'NO_TOKEN' || err.status === 401) {
          setError('Authentication required. Please login again.');
          showError('Session expired. Please login again.');
          // Redirect to login after a short delay
          setTimeout(() => {
            router.push('/signin');
          }, 2000);
          return;
        }
        
        // Handle other specific errors
        if (err.status === 403) {
          setError('Access forbidden. You do not have permission to update this profile.');
        } else if (err.status === 404) {
          setError('Profile not found.');
        } else if (err.status && err.status >= 500) {
          setError('Server error. Please try again later.');
        } else {
          setError(err.message);
        }
      } else {
        setError('An unexpected error occurred while updating profile data.');
      }
      console.error('Profile update error:', err);
      throw err; // Re-throw to allow component to handle
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  return {
    profileData,
    loading,
    error,
    refetch: fetchProfile,
    updateProfile,
  };
};

export default useProfile; 