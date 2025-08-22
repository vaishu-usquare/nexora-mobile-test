import { createSlice, createAsyncThunk, PayloadAction, nanoid } from '@reduxjs/toolkit';
import { apiUrl } from '@/config/api';
import { getUserData } from '@/utils/storage';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  createdAt: string; // ISO string
  read: boolean;
  type?: 'info' | 'success' | 'warning' | 'error' | 'DIRECT_REFERRAL' | 'BINARY_PLACEMENT';
}

interface NotificationState {
  items: NotificationItem[];
  loading: boolean;
  error: string | null;
  lastFetched: string | null;
  unreadCount: number;
  socketConnected: boolean;
}

const initialState: NotificationState = {
  items: [],
  loading: false,
  error: null,
  lastFetched: null,
  unreadCount: 0,
  socketConnected: false,
};

// Real API fetch for notifications
export const fetchNotifications = createAsyncThunk<{notifications: NotificationItem[], unreadCount?: number}>(
  'notifications/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const userData = getUserData();
      console.log('🔐 User data for notifications:', userData ? 'Found' : 'Not found');
      console.log('🔐 Token exists:', userData?.token ? 'Yes' : 'No');
      
      if (!userData || !userData.token) {
        console.error('❌ No authentication token available');
        return rejectWithValue('No authentication token available') as any;
      }

      const url = apiUrl.notifications.getNotifications();
      console.log('📡 Fetching notifications from:', url);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userData.token}`,
        },
      });

      console.log('📡 Response status:', response.status);
      console.log('📡 Response ok:', response.ok);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Failed to fetch notifications' }));
        console.error('❌ API Error:', errorData);
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('🔍 Notification API Response:', result);
      
      // Handle different response structures with production-level error handling
      let notifications = [];
      let unreadCount: number | undefined;
      
      if (result.success === false) {
        console.error('❌ API returned error:', result.message);
        throw new Error(result.message || 'API returned error response');
      }
      
      // Check for the actual API structure: { success: true, data: { notifications: [...] } }
      if (result.success === true && result.data && result.data.notifications && Array.isArray(result.data.notifications)) {
        console.log('✅ Using result.data.notifications array:', result.data.notifications.length, 'items');
        notifications = result.data.notifications;
        
        // Also extract unread count if available
        if (typeof result.data.unreadCount === 'number') {
          unreadCount = result.data.unreadCount;
          console.log('✅ Found unread count from API:', unreadCount);
        }
      } else if (result.data && Array.isArray(result.data)) {
        console.log('✅ Using result.data array:', result.data.length, 'items');
        notifications = result.data;
      } else if (result.notifications && Array.isArray(result.notifications)) {
        console.log('✅ Using result.notifications array:', result.notifications.length, 'items');
        notifications = result.notifications;
      } else if (result.results && Array.isArray(result.results)) {
        console.log('✅ Using result.results array:', result.results.length, 'items');
        notifications = result.results;
      } else if (Array.isArray(result)) {
        console.log('✅ Using direct array result:', result.length, 'items');
        notifications = result;
      } else {
        console.warn('⚠️ Unexpected API response structure:', result);
        // If we can't parse the response, return empty array instead of throwing
        return { notifications: [], unreadCount: 0 };
      }
      
      // Transform API response to match our NotificationItem interface
      const transformed = notifications.map((notification: any) => ({
        id: notification.id || notification._id || String(Math.random()),
        title: notification.title || 'Notification',
        message: notification.message || '',
        createdAt: notification.createdAt || notification.created_at || new Date().toISOString(),
        read: Boolean(notification.read || notification.isRead),
        type: notification.type || 'info'
      }));
      
      console.log('🚀 Returning', transformed.length, 'transformed notifications');
      return { notifications: transformed, unreadCount };

    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch notifications') as any;
    }
  }
);

// Mark a specific notification as read via API
export const markNotificationAsRead = createAsyncThunk<string, string>(
  'notifications/markAsRead',
  async (notificationId: string, { rejectWithValue }) => {
    try {
      const userData = getUserData();
      if (!userData || !userData.token) {
        throw new Error('No authentication token found. Please login again.');
      }

      const response = await fetch(apiUrl.notifications.markAsRead(notificationId), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userData.token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Failed to mark notification as read' }));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      return notificationId;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to mark notification as read';
      console.error('Error marking notification as read:', error);
      return rejectWithValue(errorMessage);
    }
  }
);

// Mark all notifications as read via API
export const markAllNotificationsAsRead = createAsyncThunk<void, void>(
  'notifications/markAllAsRead',
  async (_, { rejectWithValue }) => {
    try {
      const userData = getUserData();
      if (!userData || !userData.token) {
        throw new Error('No authentication token found. Please login again.');
      }

      const response = await fetch(apiUrl.notifications.markAsAllRead(), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userData.token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Failed to mark all notifications as read' }));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      return;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to mark all notifications as read';
      console.error('Error marking all notifications as read:', error);
      return rejectWithValue(errorMessage);
    }
  }
);

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    // payload excludes id/createdAt (they are auto generated)
    addNotification: (state, action: PayloadAction<Omit<NotificationItem, 'id' | 'createdAt'>>) => {
      const item: NotificationItem = {
        id: nanoid(),
        createdAt: new Date().toISOString(),
        // spread first so provided read (if any) can be overridden to false intentionally
        ...action.payload,
        read: false,
      };
      state.items.unshift(item);
      state.unreadCount = state.items.filter(i => !i.read).length;
    },
    // Add notification from WebSocket (with existing ID)
    addWebSocketNotification: (state, action: PayloadAction<NotificationItem>) => {
      // Check if notification already exists (prevent duplicates)
      const exists = state.items.find(item => item.id === action.payload.id);
      if (!exists) {
        state.items.unshift(action.payload);
        state.unreadCount = state.items.filter(i => !i.read).length;
      }
    },
    // Update unread count from WebSocket
    updateUnreadCount: (state, action: PayloadAction<number>) => {
      state.unreadCount = action.payload;
    },
    markAllRead: (state) => {
      state.items.forEach(i => { i.read = true; });
      state.unreadCount = 0;
    },
    markRead: (state, action: PayloadAction<string>) => {
      const target = state.items.find(i => i.id === action.payload);
      if (target && !target.read) target.read = true;
      state.unreadCount = state.items.filter(i => !i.read).length;
    },
    clearNotifications: (state) => {
      state.items = [];
      state.unreadCount = 0;
    },
    // Set WebSocket connection status
    setConnectionStatus: (state, action: PayloadAction<boolean>) => {
      state.socketConnected = action.payload;
    }
  },
  extraReducers: builder => {
    builder
      // Fetch notifications
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.notifications.sort((a: NotificationItem, b: NotificationItem) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        state.lastFetched = new Date().toISOString();
        
        // Use API-provided unread count if available, otherwise calculate from items
        if (typeof action.payload.unreadCount === 'number') {
          state.unreadCount = action.payload.unreadCount;
        } else {
          state.unreadCount = state.items.filter(i => !i.read).length;
        }
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to load notifications';
      })
      // Mark notification as read
      .addCase(markNotificationAsRead.pending, (state) => {
        state.error = null;
      })
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        const notificationId = action.payload;
        const target = state.items.find(i => i.id === notificationId);
        if (target && !target.read) {
          target.read = true;
          state.unreadCount = state.items.filter(i => !i.read).length;
        }
      })
      .addCase(markNotificationAsRead.rejected, (state, action) => {
        state.error = action.payload as string || 'Failed to mark notification as read';
      })
      // Mark all notifications as read
      .addCase(markAllNotificationsAsRead.pending, (state) => {
        state.error = null;
      })
      .addCase(markAllNotificationsAsRead.fulfilled, (state) => {
        state.items.forEach(i => { i.read = true; });
        state.unreadCount = 0;
      })
      .addCase(markAllNotificationsAsRead.rejected, (state, action) => {
        state.error = action.payload as string || 'Failed to mark all notifications as read';
      });
  }
});

export const { 
  addNotification, 
  addWebSocketNotification, 
  updateUnreadCount, 
  markAllRead, 
  markRead, 
  clearNotifications, 
  setConnectionStatus 
} = notificationSlice.actions;
export default notificationSlice.reducer;
