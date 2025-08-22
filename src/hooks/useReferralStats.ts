import { useState, useEffect } from 'react';
import { getUserData } from '../utils/storage';
import { apiUrl } from '../config/api';

interface ReferralUser {
  uniqueUserId: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: string;
  level?: number;
  referredBy?: string;
}

interface DirectReferrals {
  users: ReferralUser[];
  count: number;
}

interface Downline {
  users: ReferralUser[];
  count: number;
  totalLevels: number;
}

interface ReferralStats {
  directReferrals: DirectReferrals;
  downline: Downline;
  totalNetwork: number;
}

interface ApiResponse {
  success: boolean;
  data: ReferralStats;
  message: string;
}

export const useReferralStats = (options?: { auto?: boolean }) => {
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const auto = options?.auto !== false;

  const fetchReferralStats = async () => {
    // Prevent duplicate calls while loading
    if (loading) return;
    try {
      setLoading(true);
      setError(null);
      const userData = getUserData();
      if (!userData || !userData.token) {
        setError('Authentication required');
        return; // silent fail; caller can decide what to do
      }
      const response = await fetch(apiUrl.referrals.stats(), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${userData.token}`,
          'Content-Type': 'application/json',
        },
      });
      if (response.status === 401) {
        setError('Session expired');
        return;
      }
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data: ApiResponse = await response.json();
      if (data.success) {
        setStats(data.data);
      } else {
        setError(data.message || 'Failed to fetch referral statistics');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch referral statistics';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (auto) fetchReferralStats();
  }, [auto]);

  return { stats, loading, error, refetch: fetchReferralStats };
};