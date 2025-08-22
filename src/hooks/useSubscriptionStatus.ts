import { useState, useEffect } from 'react';
import { getUserData } from '@/utils/storage';
import { apiUrl } from '../config/api';

interface CurrentSubscription {
  totalDaysRemaining: number;
  expirationDate: string;
  isActive: boolean;
  totalPurchases: number;
}

interface SubscriptionHistory {
  packageType: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  transactionHash: string;
  amountPaid: string;
  paymentToken: string;
}

interface SubscriptionStatusResponse {
  success: boolean;
  data: {
    uniqueUserId: string;
    hasActiveSubscription: boolean;
    walletAddress: string;
    totalSubscriptionDays: number;
    subscriptionExpiration: string;
    currentSubscription: CurrentSubscription;
    subscriptionHistory: SubscriptionHistory[];
  };
  message: string;
}

export const useSubscriptionStatus = () => {
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatusResponse['data'] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSubscriptionStatus = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get user data from localStorage to access the token
      const userData = getUserData();
      if (!userData || !userData.token) {
        throw new Error('No authentication token found. Please login again.');
      }

      const response = await fetch(apiUrl.subscriptions.status(), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${userData.token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data: SubscriptionStatusResponse = await response.json();
      
      if (data.success) {
        setSubscriptionStatus(data.data);
        console.log('Subscription status fetched successfully:', data.data);
      } else {
        throw new Error(data.message || 'Failed to fetch subscription status');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred while fetching subscription status';
      setError(errorMessage);
      console.error('Error fetching subscription status:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptionStatus();
  }, []);

  return {
    subscriptionStatus,
    loading,
    error,
    refetch: fetchSubscriptionStatus,
  };
}; 