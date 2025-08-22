export interface ApiEndpoints {
  auth: string;
  referrals: string;
  orders: string;
  subscriptions: string;
  notifications: string; // added
  settings: string; // added
}

export interface ApiConfig {
  baseUrl: string;
  endpoints: ApiEndpoints;
}

// Environment type
export type Environment = 'live' | 'testing';

// Get current environment from environment variables
const getCurrentEnvironment = (): Environment => {
  const raw = process.env.NEXT_PUBLIC_ENVIRONMENT || '';
  const env = raw.trim() as Environment;
  
  // Default to 'live' if not specified or invalid
  if (!env || !['live', 'testing'].includes(env)) {
    // console.warn('NEXT_PUBLIC_ENVIRONMENT not set or invalid, defaulting to "live"');
    return 'live';
  }
  
  return env;
};

// Base URLs for different environments
const BASE_URLS: Record<Environment, string> = {
  live: process.env.NEXT_PUBLIC_API_BASE_URL_LIVE || 'https://nexora-be.onrender.com/api',
  testing: process.env.NEXT_PUBLIC_API_BASE_URL_TESTING || 'https://nexora-nt6g.onrender.com/api'
};

// Current environment
export const CURRENT_ENVIRONMENT = getCurrentEnvironment();

// Current base URL
export const API_BASE_URL = BASE_URLS[CURRENT_ENVIRONMENT];

// API endpoints configuration
export const API_ENDPOINTS: ApiEndpoints = {
  auth: `${API_BASE_URL}/auth`,
  referrals: `${API_BASE_URL}/referrals`,
  orders: `${API_BASE_URL}/orders`,
  subscriptions: `${API_BASE_URL}/subscriptions`,
  notifications: `${API_BASE_URL}/notifications`, // added
  settings: `${API_BASE_URL}/settings`, // added
};

// Full API configuration
export const API_CONFIG: ApiConfig = {
  baseUrl: API_BASE_URL,
  endpoints: API_ENDPOINTS
};

// Utility functions for building API URLs
export const apiUrl = {
  // Auth endpoints
  auth: {
    login: () => `${API_ENDPOINTS.auth}/login`,
    register: () => `${API_ENDPOINTS.auth}/register`,
    profile: () => `${API_ENDPOINTS.auth}/profile`,
    verifySponsorId: () => `${API_ENDPOINTS.auth}/verify-sponsor-id`,
    checkUsername: (username: string) => `${API_ENDPOINTS.auth}/check-username?username=${username}`,
    sendResetLink: () => `${API_ENDPOINTS.auth}/send-reset-link`,
    resetPassword: () => `${API_ENDPOINTS.auth}/reset-password`
  },
  
  // Referral endpoints
  referrals: {
    stats: () => `${API_ENDPOINTS.referrals}/stats`,
    validateReferrer: (uniqueUserId: string) => `${API_ENDPOINTS.referrals}/validate-referrer/${uniqueUserId}`
  },
  
  // Order endpoints
  orders: {
    create: () => `${API_ENDPOINTS.orders}/create`,
    myOrders: () => `${API_ENDPOINTS.orders}/my-orders`,
    cancel: (orderId: string) => `${API_ENDPOINTS.orders}/${orderId}/cancel` // added
  },
  
  // Subscription endpoints
  subscriptions: {
    status: () => `${API_ENDPOINTS.subscriptions}/status`,
    wallet: () => `${API_ENDPOINTS.subscriptions}/wallet`
  },
  // Notification endpoints
  notifications: {
    getNotifications: () => {
      const url = `${API_ENDPOINTS.notifications}`;
      // console.log('🌐 Notifications GET URL:', url);
      return url;
    },
    markAsRead: (notificationId: string) => `${API_ENDPOINTS.notifications}/${notificationId}/read`,
    markAsAllRead: () => `${API_ENDPOINTS.notifications}/read-all`
  },

  // Settings endpoints
  settings: {
    username: () => `${API_ENDPOINTS.settings}/username`,
    password: () => `${API_ENDPOINTS.settings}/password`,
    email: () => `${API_ENDPOINTS.settings}/email`,
    checkUsername: (username: string) => `${API_ENDPOINTS.settings}/check-username/${username}`
  }


};

// Environment info for debugging
export const getEnvironmentInfo = () => ({
  current: CURRENT_ENVIRONMENT,
  baseUrl: API_BASE_URL,
  availableEnvironments: Object.keys(BASE_URLS) as Environment[]
});

// Log current environment on import (only in development)
if (process.env.NODE_ENV === 'development') {
  // console.log(`🌍 API Environment: ${CURRENT_ENVIRONMENT.toUpperCase()}`);
  // console.log(`🔗 Base URL: ${API_BASE_URL}`);
  // console.log(`🔔 Notifications endpoint: ${API_ENDPOINTS.notifications}`);
}
