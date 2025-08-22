import { useState } from 'react';
import { getUserData } from '@/utils/storage';
import { apiUrl } from '../config/api';

export type PackageType = 'ONE_YEAR' | 'THREE_YEAR' | 'FIVE_YEAR';
export type PaymentMethod = 'USDT' | 'CRYPTO';

interface OrderCreateRequest {
  packageType: PackageType;
  paymentMethod: PaymentMethod;
  walletAddress: string;
}

interface OrderCreateResponse {
  success: boolean;
  data: {
    orderId: string;
    packageType: PackageType;
    packageName: string;
    amount: number;
    currency: string;
    paymentMethod: PaymentMethod;
    status: string;
    orderDate: string;
    description: string;
  };
  message: string;
}

export const useOrderCreate = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [orderData, setOrderData] = useState<OrderCreateResponse['data'] | null>(null);

  const createOrder = async (orderData: OrderCreateRequest) => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);
      setOrderData(null);

      // Get user data from localStorage to access the token
      const userData = getUserData();
      if (!userData || !userData.token) {
        throw new Error('No authentication token found. Please login again.');
      }

      const response = await fetch(apiUrl.orders.create(), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${userData.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data: OrderCreateResponse = await response.json();
      
      if (data.success) {
        setSuccess(true);
        setOrderData(data.data);
        console.log('Order created successfully:', data.data);
        return data.data;
      } else {
        throw new Error(data.message || 'Failed to create order');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred while creating order';
      setError(errorMessage);
      console.error('Error creating order:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setLoading(false);
    setError(null);
    setSuccess(false);
    setOrderData(null);
  };

  return {
    createOrder,
    loading,
    error,
    success,
    orderData,
    reset,
  };
}; 