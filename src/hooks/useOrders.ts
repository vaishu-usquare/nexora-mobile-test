import { useState, useEffect } from 'react';
import { getUserData } from '@/utils/storage';
import { apiUrl } from '../config/api';

interface Order {
  _id: string;
  orderId: string;
  uniqueUserId: string;
  packageType: string;
  packageName: string;
  amount: number;
  currency: string;
  status: string;
  paymentMethod: string;
  walletAddress: string;
  description: string;
  subscriptionDuration: number;
  orderDate: string;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

interface OrdersResponse {
  success: boolean;
  data: {
    orders: Order[];
  };
  message: string;
}

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get user data from localStorage to access the token
      const userData = getUserData();
      if (!userData || !userData.token) {
        throw new Error('No authentication token found. Please login again.');
      }

      const response = await fetch(apiUrl.orders.myOrders(), {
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

      const data: OrdersResponse = await response.json();
      
      if (data.success) {
        setOrders(data.data.orders);
        console.log('Orders fetched successfully:', data.data.orders);
      } else {
        throw new Error(data.message || 'Failed to fetch orders');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred while fetching orders';
      setError(errorMessage);
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return {
    orders,
    loading,
    error,
    refetch: fetchOrders,
  };
}; 