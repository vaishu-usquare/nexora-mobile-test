import { useState, useRef } from 'react';
import { getUserData } from '@/utils/storage';
import { apiUrl } from '@/config/api';

interface OrderCancelResponse {
  success: boolean;
  message: string;
}

export interface OrderCancelResult {
  success: boolean;
  message: string;
  orderId?: string;
  attempt: number;
}

interface CancelOptions {
  signal?: AbortSignal;
  retries?: number;        // number of retry attempts (default 0)
  retryDelayMs?: number;   // base delay for retries
}

export const useOrderCancel = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  // track last in-flight promise to prevent duplicate concurrent calls
  const inFlightRef = useRef<Promise<OrderCancelResult> | null>(null);

  const buildAuthHeaders = (token: string) => ({
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json'
  });

  const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

  const cancelOrder = async (orderId: string, options: CancelOptions = {}): Promise<OrderCancelResult> => {
    if (!orderId) {
      const errMsg = 'Order ID is required';
      setError(errMsg);
      return { success: false, message: errMsg, orderId, attempt: 0 };
    }

    // Prevent duplicate concurrent cancellation requests
    if (loading && inFlightRef.current) {
      return inFlightRef.current;
    }

    const exec = async (): Promise<OrderCancelResult> => {
      try {
        setLoading(true);
        setError(null);
        setSuccess(false);

        const { signal, retries = 0, retryDelayMs = 600 } = options;
        const userData = getUserData();
        if (!userData?.token) {
          throw new Error('No authentication token found. Please login again.');
        }

        let attempt = 0;
        let lastError: unknown = null;

        while (attempt <= retries) {
          try {
            if (attempt > 0) {
              // incremental backoff
              const backoff = retryDelayMs * Math.pow(2, attempt - 1);
              await delay(backoff);
            }
            attempt += 1;

            const response = await fetch(apiUrl.orders.cancel(orderId), {
              method: 'PUT',
              headers: buildAuthHeaders(userData.token),
              signal
            });

            let payload: OrderCancelResponse | null = null;
            try {
              payload = await response.json();
            } catch {
              // ignore JSON parse error; handle via status code
            }

            if (!response.ok) {
              throw new Error(payload?.message || `Cancel failed (${response.status})`);
            }

            if (payload?.success) {
              setSuccess(true);
              return { success: true, message: payload.message, orderId, attempt };
            }
            throw new Error(payload?.message || 'Failed to cancel order');
          } catch (err) {
            lastError = err;
            const aborted = err instanceof DOMException && err.name === 'AbortError';
            if (aborted) {
              const msg = 'Cancellation aborted';
              setError(msg);
              return { success: false, message: msg, orderId, attempt };
            }
            if (attempt > retries) break; // exhausted retries
          }
        }

        const finalMsg = lastError instanceof Error ? lastError.message : 'Unknown error cancelling order';
        setError(finalMsg);
        return { success: false, message: finalMsg, orderId, attempt: (options.retries || 0) + 1 };
      } finally {
        setLoading(false);
        inFlightRef.current = null;
      }
    };

    const promise = exec();
    inFlightRef.current = promise;
    return promise;
  };

  const reset = () => {
    setLoading(false);
    setError(null);
    setSuccess(false);
    inFlightRef.current = null;
  };

  return { cancelOrder, loading, error, success, reset };
};
