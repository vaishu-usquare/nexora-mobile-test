import { useState } from 'react';
import { getUserData } from '@/utils/storage';
import { apiUrl } from '../config/api';

interface WalletCheckResponse {
  success: boolean;
  data: {
    walletAddress: string;
  };
  message: string;
}

export const useWalletCheck = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const updateWalletAddress = async (walletAddress: string) => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      // Get user data from localStorage to access the token
      const userData = getUserData();
      if (!userData || !userData.token) {
        throw new Error('No authentication token found. Please login again.');
      }

      const response = await fetch(apiUrl.subscriptions.wallet(), {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${userData.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ walletAddress }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data: WalletCheckResponse = await response.json();
      
      if (data.success) {
        setSuccess(true);
        console.log('Wallet address updated successfully:', data.data);
        return data.data;
      } else {
        throw new Error(data.message || 'Failed to update wallet address');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred while updating wallet address';
      setError(errorMessage);
      console.error('Error updating wallet address:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setLoading(false);
    setError(null);
    setSuccess(false);
  };

  return {
    updateWalletAddress,
    loading,
    error,
    success,
    reset,
  };
}; 