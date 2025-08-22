import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import { clearAllAuthData, setUserData, getUserData } from '../../utils/storage';
import { apiUrl } from '../../config/api';

interface User {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  gender: string;
  city: string;
  country: string;
  isEmailVerified: boolean;
  token: string;
  uniqueUserId?: string;
  createdAt?: string; // registration timestamp for 7-day trial tracking
  // Add optional fields that might come from API
  _id?: string;
  name?: string;
  user_id?: string;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  isInitialized: boolean;
}

const initialState: AuthState = {
  user: null,
  loading: false,
  error: null,
  isInitialized: false,
};

export const login = createAsyncThunk(
  'auth/login',
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        apiUrl.auth.login(),
        credentials,
        {
          timeout: 15000, // 15 second timeout
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      console.log('Login API Response:', response.data); // Debug log
      let userData;
      if (response.data.user && response.data.token) {
        userData = { ...response.data.user, token: response.data.token };
      } else if (response.data.token) {
        userData = { ...response.data };
      } else {
        userData = { ...response.data, token: response.data.token || null };
      }
      // Normalize IDs / names
      if (userData._id && !userData.id) userData.id = userData._id;
      if (userData.user_id && !userData.id) userData.id = userData.user_id;
      if (userData.name && !userData.username) userData.username = userData.name;
      // Determine createdAt (server -> existing stored -> registrationCreatedAt -> now)
      try {
        const existingRaw = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
        const regCreatedAt = typeof window !== 'undefined' ? localStorage.getItem('registrationCreatedAt') : null;
        const serverCreatedAt = (response.data.user && response.data.user.createdAt) || response.data.createdAt || userData.createdAt;
        if (!serverCreatedAt) {
          let preserved: string | undefined;
          if (existingRaw) {
            try { preserved = JSON.parse(existingRaw)?.createdAt; } catch { /* ignore */ }
          }
          userData.createdAt = preserved || regCreatedAt || new Date().toISOString();
        } else {
          userData.createdAt = serverCreatedAt;
          // Store registrationCreatedAt if missing
          if (typeof window !== 'undefined' && !regCreatedAt) {
            localStorage.setItem('registrationCreatedAt', serverCreatedAt);
          }
        }
      } catch (e) {
        console.warn('CreatedAt handling failed', e);
      }
      if (!userData.id || !userData.username) {
        return rejectWithValue('Invalid user data received from server');
      }
      setUserData(userData); // persist including createdAt
      return userData;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNABORTED') return rejectWithValue('Request timeout. Please try again.');
        if (error.code === 'ERR_CANCELED') return rejectWithValue('Request was canceled. Please try again.');
        const status = error.response?.status;
        if (status === 401) return rejectWithValue('Invalid email or password');
        if (status === 429) return rejectWithValue('Too many login attempts. Please try again later.');
        if (status && status >= 500) return rejectWithValue('Server error. Please try again later.');
        return rejectWithValue(error.response?.data?.message || 'Login failed');
      }
      return rejectWithValue('Login failed');
    }
  }
);

export const verifySponsorId = createAsyncThunk(
  'auth/verifySponsorId',
  async (sponsorId: string, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        apiUrl.auth.verifySponsorId(),
        { sponsorId },
        {
          timeout: 15000,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNABORTED') {
          console.error('Sponsor ID verification timeout error:', error);
          return rejectWithValue('Request timeout. Please try again.');
        }
        if (error.code === 'ERR_CANCELED') {
          console.error('Sponsor ID verification request canceled:', error);
          return rejectWithValue('Request was canceled. Please try again.');
        }
        
        console.error('Sponsor ID verification API Error:', error.response?.data);
        console.error('Sponsor ID verification API Status:', error.response?.status);
        
        // Handle specific error cases
        const status = error.response?.status;
        if (status === 404) {
          return rejectWithValue('Sponsor ID not found');
        }
        if (status === 400) {
          return rejectWithValue('Invalid sponsor ID format');
        }
        if (status && status >= 500) {
          return rejectWithValue('Server error. Please try again later.');
        }
        
        return rejectWithValue(error.response?.data?.message || 'Sponsor ID verification failed');
      }
      console.error('Non-Axios sponsor ID verification error:', error);
      return rejectWithValue('Sponsor ID verification failed');
    }
  }
);

export const checkUsername = createAsyncThunk(
  'auth/checkUsername',
  async (username: string, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        apiUrl.auth.checkUsername(username),
        {
          timeout: 15000,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNABORTED') {
          console.error('Username check timeout error:', error);
          return rejectWithValue('Request timeout. Please try again.');
        }
        if (error.code === 'ERR_CANCELED') {
          console.error('Username check request canceled:', error);
          return rejectWithValue('Request was canceled. Please try again.');
        }
        console.error('Username check API Error:', error.response?.data);
        console.error('Username check API Status:', error.response?.status);
        
        // Handle specific error cases
        const status = error.response?.status;
        if (status === 400) {
          return rejectWithValue('Invalid username format');
        }
        if (status && status >= 500) {
          return rejectWithValue('Server error. Please try again later.');
        }
        
        return rejectWithValue(error.response?.data?.message || 'Username check failed');
      }
      console.error('Non-Axios username check error:', error);
      return rejectWithValue('Username check failed');
    }
  }
);

export const validateReferrer = createAsyncThunk(
  'auth/validateReferrer',
  async (uniqueUserId: string, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        apiUrl.referrals.validateReferrer(uniqueUserId),
        {
          timeout: 15000,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNABORTED') {
          console.error('Referrer validation timeout error:', error);
          return rejectWithValue('Request timeout. Please try again.');
        }
        if (error.code === 'ERR_CANCELED') {
          console.error('Referrer validation request canceled:', error);
          return rejectWithValue('Request was canceled. Please try again.');
        }
        
        console.error('Referrer validation API Error:', error.response?.data);
        console.error('Referrer validation API Status:', error.response?.status);
        
        // Handle specific error cases
        const status = error.response?.status;
        if (status === 404) {
          return rejectWithValue('Referrer not found');
        }
        if (status === 400) {
          return rejectWithValue('Invalid referrer ID format');
        }
        if (status && status >= 500) {
          return rejectWithValue('Server error. Please try again later.');
        }
        
        return rejectWithValue(error.response?.data?.message || 'Referrer validation failed');
      }
      console.error('Non-Axios referrer validation error:', error);
      return rejectWithValue('Referrer validation failed');
    }
  }
);

export interface RegisterData {
  referredBy?: string;
  email: string;
  confirmEmail: string;
  password: string;
  confirmPassword: string;
  gender: string;
  username: string;
  firstName: string;
  lastName: string;
  streetAndHouseNumber: string;
  postalCode: string;
  city: string;
  country: string;
}

export const register = createAsyncThunk(
  'auth/register',
  async (userData: RegisterData, { rejectWithValue }) => {
    try {
      console.log('AuthSlice - Registration request data:', userData);
      console.log('AuthSlice - Registration request body:', JSON.stringify(userData, null, 2));
      
      const response = await axios.post(
        apiUrl.auth.register(),
        userData,
        {
          timeout: 20000, // 20 second timeout for registration
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNABORTED') {
          console.error('Registration timeout error:', error);
          return rejectWithValue('Request timeout. Please try again.');
        }
        if (error.code === 'ERR_CANCELED') {
          console.error('Registration request canceled:', error);
          return rejectWithValue('Request was canceled. Please try again.');
        }
        console.error('Registration API Error:', error.response?.data);
        console.error('Registration API Status:', error.response?.status);
        
        // Handle specific error cases
        const status = error.response?.status;
        if (status === 400) {
          return rejectWithValue(error.response?.data?.message || 'Invalid registration data');
        }
        if (status === 409) {
          return rejectWithValue('User already exists with this email or username');
        }
        if (status === 429) {
          return rejectWithValue('Too many registration attempts. Please try again later.');
        }
        if (status && status >= 500) {
          return rejectWithValue('Server error. Please try again later.');
        }
        
        return rejectWithValue(error.response?.data?.message || 'Registration failed');
      }
      console.error('Non-Axios registration error:', error);
      return rejectWithValue('Registration failed');
    }
  }
);

export const logout = createAsyncThunk('auth/logout', async () => {
  // Clear all authentication-related data from localStorage
  clearAllAuthData();
  return null;
});

export const sendResetLink = createAsyncThunk(
  'auth/sendResetLink',
  async (email: string, { rejectWithValue }) => {
    try {
      console.log('Sending reset link request for email:', email);
      console.log('API endpoint:', apiUrl.auth.sendResetLink());
      
      const response = await axios.post(
        apiUrl.auth.sendResetLink(),
        { email },
        {
          timeout: 30000, // Increased to 30 seconds for Render.com
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      console.log('Reset link API response:', response.data);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNABORTED') {
          console.error('Send reset link timeout error:', error);
          return rejectWithValue('Request timeout. Please try again.');
        }
        if (error.code === 'ERR_CANCELED') {
          console.error('Send reset link request canceled:', error);
          return rejectWithValue('Request was canceled. Please try again.');
        }
        console.error('Send reset link API Error:', error.response?.data);
        console.error('Send reset link API Status:', error.response?.status);
        
        // Handle specific error cases
        const status = error.response?.status;
        if (status === 404) {
          return rejectWithValue('Email not found');
        }
        if (status === 400) {
          return rejectWithValue('Invalid email format');
        }
        if (status === 429) {
          return rejectWithValue('Too many requests. Please try again later.');
        }
        if (status && status >= 500) {
          return rejectWithValue('Server error. Please try again later.');
        }
        
        return rejectWithValue(error.response?.data?.message || 'Failed to send reset link');
      }
      console.error('Non-Axios send reset link error:', error);
      return rejectWithValue('Failed to send reset link');
    }
  }
);

export const resetPassword = createAsyncThunk(
  'auth/resetPassword',
  async ({ token, newPassword }: { token: string; newPassword: string }, { rejectWithValue }) => {
    try {
      console.log('Sending reset password request with token:', token ? '***' : 'missing');
      console.log('API endpoint:', apiUrl.auth.resetPassword());
      
      const response = await axios.post(
        apiUrl.auth.resetPassword(),
        { token, newPassword },
        {
          timeout: 30000, // Increased to 30 seconds for Render.com
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      console.log('Reset password API response:', response.data);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNABORTED') {
          console.error('Reset password timeout error:', error);
          return rejectWithValue('Request timeout. Please try again.');
        }
        if (error.code === 'ERR_CANCELED') {
          console.error('Reset password request canceled:', error);
          return rejectWithValue('Request was canceled. Please try again.');
        }
        console.error('Reset password API Error:', error.response?.data);
        console.error('Reset password API Status:', error.response?.status);
        
        // Handle specific error cases
        const status = error.response?.status;
        if (status === 400) {
          return rejectWithValue(error.response?.data?.message || 'Invalid reset data');
        }
        if (status === 401) {
          return rejectWithValue('Invalid or expired reset token');
        }
        if (status === 404) {
          return rejectWithValue('Reset token not found');
        }
        if (status && status >= 500) {
          return rejectWithValue('Server error. Please try again later.');
        }
        
        return rejectWithValue(error.response?.data?.message || 'Failed to reset password');
      }
      console.error('Non-Axios reset password error:', error);
      return rejectWithValue('Failed to reset password');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setInitialized: (state) => {
      state.isInitialized = true;
    },
    hydrateFromStorage: (state) => {
      if (typeof window !== 'undefined') {
        const storedUser = getUserData();
        console.log('🔄 AuthSlice - Hydrating from localStorage:', storedUser ? 'User found' : 'No user');
        if (storedUser && storedUser.token) {
          console.log('✅ AuthSlice - User authenticated via localStorage');
          state.user = storedUser;
        } else {
          console.log('❌ AuthSlice - No valid user in localStorage');
          state.user = null;
        }
        state.isInitialized = true;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Login cases
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action: PayloadAction<User>) => {
        state.loading = false;
        // Preserve existing createdAt if missing in response
        try {
          const existingRaw = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
          let preservedCreatedAt: string | undefined;
          if (existingRaw) {
            const existing = JSON.parse(existingRaw);
            preservedCreatedAt = existing?.createdAt;
          }
          const regCreatedAt = typeof window !== 'undefined' ? localStorage.getItem('registrationCreatedAt') || undefined : undefined;
          if (!action.payload.createdAt) {
            action.payload.createdAt = preservedCreatedAt || regCreatedAt;
          }
        } catch (e) {
          console.warn('Login createdAt preserve failed', e);
        }
        state.user = action.payload;
        state.error = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Verify Sponsor ID cases
      .addCase(verifySponsorId.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifySponsorId.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(verifySponsorId.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Check Username cases
      .addCase(checkUsername.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(checkUsername.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(checkUsername.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Validate Referrer cases
      .addCase(validateReferrer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(validateReferrer.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(validateReferrer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Register cases
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Logout case
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
      })
      // Send Reset Link cases
      .addCase(sendResetLink.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendResetLink.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(sendResetLink.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Reset Password cases
      .addCase(resetPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setInitialized, hydrateFromStorage } = authSlice.actions;
export default authSlice.reducer;