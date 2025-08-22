import { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { apiUrl } from '../config/api';

export interface UpdatePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface UpdatePasswordResponse {
  success: boolean;
  message?: string;
  error?: string;
}

interface UseUpdatePasswordReturn {
  updatePassword: (request: UpdatePasswordRequest) => Promise<UpdatePasswordResponse>;
  loading: boolean;
  error: string | null;
}

const useUpdatePassword = (): UseUpdatePasswordReturn => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useSelector((state: RootState) => state.auth);

  const updatePassword = async (request: UpdatePasswordRequest): Promise<UpdatePasswordResponse> => {
    if (!user?.token) {
      throw new Error('Authentication required');
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(apiUrl.settings.password(), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`,
        },
        body: JSON.stringify(request),
      });

      const data: UpdatePasswordResponse = await response.json();

      if (!response.ok || !data.success) {
        const errorMessage = data.error || data.message || 'Failed to update password';
        throw new Error(errorMessage);
      }

      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    updatePassword,
    loading,
    error,
  };
};

export default useUpdatePassword;
