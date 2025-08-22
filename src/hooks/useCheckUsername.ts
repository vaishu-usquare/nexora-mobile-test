import { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { apiUrl } from '../config/api';

export interface CheckUsernameResponse {
  success: boolean;
  available: boolean;
  isCurrent: boolean;
  message: string;
}

interface UseCheckUsernameReturn {
  checkUsername: (username: string) => Promise<CheckUsernameResponse>;
  loading: boolean;
  error: string | null;
}

const useCheckUsername = (): UseCheckUsernameReturn => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useSelector((state: RootState) => state.auth);

  const checkUsername = async (username: string): Promise<CheckUsernameResponse> => {
    if (!user?.token) {
      throw new Error('Authentication required');
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(apiUrl.settings.checkUsername(username), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`,
        },
      });

      const data: CheckUsernameResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to check username availability');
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
    checkUsername,
    loading,
    error,
  };
};

export default useCheckUsername;
