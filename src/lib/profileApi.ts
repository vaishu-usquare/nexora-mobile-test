import { UserData, ProfileResponse } from '../hooks/useProfile';
import { getAuthToken } from '../utils/storage';
import { apiUrl } from '../config/api';

class ProfileApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public code?: string
  ) {
    super(message);
    this.name = 'ProfileApiError';
  }
}

const getAuthTokenFromStorage = (): string => {
  const token = getAuthToken();
  if (!token) {
    throw new ProfileApiError('No authentication token found. Please login again.', 401, 'NO_TOKEN');
  }
  return token;
};

const handleApiResponse = async (response: Response): Promise<any> => {
  if (!response.ok) {
    let errorMessage = `HTTP error! status: ${response.status}`;
    
    try {
      const errorData = await response.json();
      errorMessage = errorData.message || errorData.error || errorMessage;
    } catch {
      // If we can't parse the error response, use the default message
    }

    switch (response.status) {
      case 401:
        throw new ProfileApiError('Authentication failed. Please login again.', 401, 'UNAUTHORIZED');
      case 403:
        throw new ProfileApiError('Access forbidden.', 403, 'FORBIDDEN');
      case 404:
        throw new ProfileApiError('Profile not found.', 404, 'NOT_FOUND');
      case 500:
        throw new ProfileApiError('Server error. Please try again later.', 500, 'SERVER_ERROR');
      default:
        throw new ProfileApiError(errorMessage, response.status, 'API_ERROR');
    }
  }

  return response.json();
};

export const profileApi = {
  /**
   * Fetch user profile data
   * @returns Promise<UserData>
   * @throws ProfileApiError
   */
  getProfile: async (): Promise<UserData> => {
    try {
      const token = getAuthTokenFromStorage();
      
      const response = await fetch(apiUrl.auth.profile(), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data: ProfileResponse = await handleApiResponse(response);
      
      if (!data.success) {
        throw new ProfileApiError('Failed to fetch profile data', 400, 'INVALID_RESPONSE');
      }

      return data.data.user;
    } catch (error) {
      if (error instanceof ProfileApiError) {
        throw error;
      }
      throw new ProfileApiError(
        error instanceof Error ? error.message : 'An unknown error occurred',
        500,
        'UNKNOWN_ERROR'
      );
    }
  },

  /**
   * Update user profile data
   * @param profileData - Partial user data to update
   * @returns Promise<UserData>
   * @throws ProfileApiError
   */
  updateProfile: async (profileData: Partial<UserData>): Promise<UserData> => {
    try {
      const token = getAuthTokenFromStorage();
      
      const response = await fetch(apiUrl.auth.profile(), {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData),
      });

      const data: ProfileResponse = await handleApiResponse(response);
      
      if (!data.success) {
        throw new ProfileApiError('Failed to update profile data', 400, 'INVALID_RESPONSE');
      }

      return data.data.user;
    } catch (error) {
      if (error instanceof ProfileApiError) {
        throw error;
      }
      throw new ProfileApiError(
        error instanceof Error ? error.message : 'An unknown error occurred',
        500,
        'UNKNOWN_ERROR'
      );
    }
  },
};

export { ProfileApiError }; 