import { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { apiUrl } from '../config/api';

export interface UpdateEmailRequest {
  newEmail: string;
  confirmNewEmail: string;
  password: string;
}

export interface UpdateEmailResponse {
  success: boolean;
  message?: string;
  error?: string;
  data?: {
    newEmail: string;
  };
}

interface UseUpdateEmailReturn {
  updateEmail: (request: UpdateEmailRequest) => Promise<UpdateEmailResponse>;
  loading: boolean;
  error: string | null;
}

const useUpdateEmail = (): UseUpdateEmailReturn => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useSelector((state: RootState) => state.auth);

  const updateEmail = async (request: UpdateEmailRequest): Promise<UpdateEmailResponse> => {
    if (!user?.token) {
      throw new Error('Authentication required');
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(apiUrl.settings.email(), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`,
        },
        body: JSON.stringify(request),
      });

      const data: UpdateEmailResponse = await response.json();

      if (!response.ok || !data.success) {
        const errorMessage = data.error || data.message || 'Failed to update email';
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
    updateEmail,
    loading,
    error,
  };
};

export default useUpdateEmail;
