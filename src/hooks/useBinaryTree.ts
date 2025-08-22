import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import axios from 'axios';
import { API_BASE_URL } from '@/config/api';

export interface BinaryTreeUser {
  id: number;
  username: string;
  profileImageUrl: string | null;
  level: number;
  treeId: number;
  country?: string; // new field from API
  referrerId?: string; // new field from API
  isRootUser: boolean;
  isDirectUser: boolean;
  registrationStatus: number;
  teamAdditionStatus: number;
  leftLegTotalVolume: number;
  rightLegTotalVolume: number;
  leftChildUser: BinaryTreeUser | null;
  rightChildUser: BinaryTreeUser | null;
  // Optional flattened stats (legacy / future usage)
  leftLegTotalDirects?: number;
  rightLegTotalDirects?: number;
  leftLegTotalDownline?: number;
  rightLegTotalDownline?: number;
  totalDirects?: number;
  totalDownline?: number;
  // New structured stats from API
  leftLegStats?: { totalDirects: number; totalDownline: number };
  rightLegStats?: { totalDirects: number; totalDownline: number };
}

export interface BinaryTreeResponse {
  success: boolean;
  data: BinaryTreeUser;
  message: string;
}

export type PlacementPreference = 'LEFT_BOTTOM' | 'RIGHT_BOTTOM' | 'WEAKER_TEAM';

export const useBinaryTree = () => {
  const [binaryTree, setBinaryTree] = useState<BinaryTreeUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [placementPreference, setPlacementPreference] = useState<PlacementPreference>('RIGHT_BOTTOM');
  const DEFAULT_PREFERENCE: PlacementPreference = 'RIGHT_BOTTOM';
  
  const auth = useSelector((state: RootState) => state.auth);
  const token = auth?.user?.token;

  const fetchBinaryTree = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.get<BinaryTreeResponse>(`${API_BASE_URL}/binary-tree/my-tree`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (response.data.success) {
        setBinaryTree(response.data.data);
      } else {
        setError(response.data.message || 'Failed to fetch binary tree data');
      }
    } catch (err) {
      setError('Error fetching binary tree data');
      console.error('Binary tree fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPlacementPreference = async () => {
    try {
      const response = await axios.get<{success: boolean; data: {preference: PlacementPreference}; message: string}>(
        `${API_BASE_URL}/binary-tree/placement-preference`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      if (response.data.success) {
        const pref = response.data.data.preference;
        if (pref !== DEFAULT_PREFERENCE) {
          // enforce default on login
            try {
              await axios.put(
                `${API_BASE_URL}/binary-tree/placement-preference`,
                { preference: DEFAULT_PREFERENCE },
                { headers: { Authorization: `Bearer ${token}` } }
              );
            } catch (e) {
              console.warn('Failed to enforce default preference, using local default', e);
            }
            setPlacementPreference(DEFAULT_PREFERENCE);
        } else {
          setPlacementPreference(pref);
        }
      } else {
        setPlacementPreference(DEFAULT_PREFERENCE);
      }
    } catch (err) {
      console.error('Failed to fetch placement preference:', err);
      setPlacementPreference(DEFAULT_PREFERENCE);
    }
  };

  const updatePlacementPreference = async (preference: PlacementPreference) => {
    try {
      const response = await axios.put(
        `${API_BASE_URL}/binary-tree/placement-preference`,
        { preference },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      
      if (response.data.success) {
        setPlacementPreference(preference);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to update placement preference:', err);
      return false;
    }
  };

  useEffect(() => {
    if (token) {
      fetchBinaryTree();
      fetchPlacementPreference();
    }
  }, [token]);

  return {
    binaryTree,
    loading,
    error,
    placementPreference,
    updatePlacementPreference,
    refreshBinaryTree: fetchBinaryTree,
  };
};
