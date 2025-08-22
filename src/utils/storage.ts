// Utility functions for localStorage management

export const clearAllAuthData = () => {
  // Clear all authentication-related data from localStorage
  const authKeys = [
    'user',
    'token',
    'auth',
    'authToken',
    'userToken',
    'loginData',
    'session',
    'sessionData',
    'userData',
    'userInfo',
    'profile',
    'settings',
    'preferences'
  ];

  // Remove specific auth keys
  authKeys.forEach(key => {
    localStorage.removeItem(key);
  });

  // Also clear any other potential auth-related keys
  const keysToRemove = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && (
      key.includes('auth') || 
      key.includes('user') || 
      key.includes('token') || 
      key.includes('login') || 
      key.includes('session')
    )) {
      keysToRemove.push(key);
    }
  }

  keysToRemove.forEach(key => {
    localStorage.removeItem(key);
  });

  console.log('Storage - All authentication data cleared from localStorage');
};

export const verifyStorageCleared = () => {
  const userData = localStorage.getItem('user');
  const tokenData = localStorage.getItem('token');
  const authData = localStorage.getItem('auth');

  if (userData || tokenData || authData) {
    console.warn('Storage - Authentication data still exists after logout');
    return false;
  }

  console.log('Storage - localStorage successfully cleared');
  return true;
};

export const getUserData = () => {
  try {
    const userData = localStorage.getItem('user');
    if (userData) {
      return JSON.parse(userData);
    }
    return null;
  } catch (error) {
    console.error('Storage - Error parsing user data:', error);
    localStorage.removeItem('user');
    return null;
  }
};

export const setUserData = (userData: Record<string, unknown>) => {
  try {
    localStorage.setItem('user', JSON.stringify(userData));
    console.log('Storage - User data saved to localStorage');
  } catch (error) {
    console.error('Storage - Error saving user data:', error);
  }
};

// New utility functions for token management
export const getAuthToken = (): string | null => {
  try {
    // First try to get token from user object in localStorage (how login stores it)
    const userData = localStorage.getItem('user');
    if (userData) {
      const user = JSON.parse(userData);
      if (user && user.token) {
        return user.token;
      }
    }
  } catch (error) {
    console.error('Storage - Error parsing user data from localStorage:', error);
  }

  // Fallback to direct token keys
  const authToken = localStorage.getItem('authToken');
  const token = localStorage.getItem('token');
  return authToken || token;
};

export const isAuthenticated = (): boolean => {
  const token = getAuthToken();
  return Boolean(token);
};

export const validateToken = (token: string): boolean => {
  // Basic token validation - check if it's not empty and has a reasonable length
  return Boolean(token && token.length > 10);
}; 