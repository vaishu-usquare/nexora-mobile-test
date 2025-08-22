import { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { apiUrl } from '../config/api';

export interface UpdateUsernameResponse {
  success: boolean;
  message: string;
  data?: {
    username: string;
    updatedAt: string;
  };
}

interface UseUpdateUsernameReturn {
  updateUsername: (newUsername: string) => Promise<UpdateUsernameResponse>;
  loading: boolean;
  error: string | null;
}

const useUpdateUsername = (): UseUpdateUsernameReturn => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useSelector((state: RootState) => state.auth);

  const updateUsername = async (newUsername: string): Promise<UpdateUsernameResponse> => {
    if (!user?.token) {
      throw new Error('Authentication required');
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(apiUrl.settings.username(), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`,
        },
        body: JSON.stringify({ newUsername }),
      });

      const data: UpdateUsernameResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update username');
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
    updateUsername,
    loading,
    error,
  };
};

export default useUpdateUsername;
