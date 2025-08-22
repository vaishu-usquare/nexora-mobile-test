import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { notificationSocket, SocketNotification } from '@/services/notificationSocket';
import { 
  addWebSocketNotification, 
  updateUnreadCount, 
  setConnectionStatus,
  fetchNotifications
} from '@/features/notifications/notificationSlice';
import { useToast } from '../components/common/ToastContainer';

export const useNotificationSocket = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { socketConnected } = useSelector((state: RootState) => state.notifications);
  const isInitialized = useRef(false);
  const { showSuccess } = useToast();

  // console.log('🔌 useNotificationSocket hook called:', {
  //   userExists: !!user,
  //   token: user?.token ? 'Available' : 'Missing',
  //   socketConnected,
  //   isInitialized: isInitialized.current,
  //   socketUrl: process.env.NEXT_PUBLIC_SOCKET_URL ? 'Configured' : 'Missing'
  // });

  useEffect(() => {
    // Check localStorage directly
    const storedUserData = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
    let parsedUser = null;
    try {
      parsedUser = storedUserData ? JSON.parse(storedUserData) : null;
    } catch (e) {
      console.error('Error parsing stored user data:', e);
    }

    // console.log('🔄 useNotificationSocket useEffect triggered:', {
    //   userExists: !!user,
    //   token: user?.token ? 'Available' : 'Missing',
    //   socketUrl: process.env.NEXT_PUBLIC_SOCKET_URL,
    //   localStorageUser: parsedUser ? 'Found' : 'Not found',
    //   localStorageToken: parsedUser?.token ? 'Available' : 'Missing'
    // });

    // Always initialize the callback methods, regardless of URL configuration
    if (!isInitialized.current) {
      isInitialized.current = true;
      // console.log('✅ Initializing notification socket callbacks...');

      // Setup WebSocket event listeners (these are always safe to call)
      notificationSocket.onNotification((notification: SocketNotification) => {
        // console.log('📨 WebSocket notification received:', notification);
        // Transform and add new notification to Redux store
        const notificationItem = {
          id: notification.id,
          title: notification.title,
          message: notification.message,
          createdAt: notification.createdAt,
          read: notification.read,
          type: (notification.type as 'info' | 'success' | 'warning' | 'error') || 'info'
        };
        dispatch(addWebSocketNotification(notificationItem));

        // ✅ toast for new registrations using existing Toast system
        if (notification.type === 'NEW_REGISTRATION') {
          const who = (notification as any)?.data?.newMemberName || (notification as any)?.data?.newMemberUsername || '';
          showSuccess(`New registration${who ? `: ${who}` : ''}`);
        }
      });

      notificationSocket.onUnreadCountUpdate((count: number) => {
        // console.log('📊 WebSocket unread count update:', count);
        dispatch(updateUnreadCount(count));
      });

      notificationSocket.onConnectionStatus((connected: boolean) => {
        // console.log('🔗 WebSocket connection status changed:', connected);
        dispatch(setConnectionStatus(connected));
        
        // If just connected, fetch latest notifications and request unread count
        if (connected) {
          dispatch(fetchNotifications());
          notificationSocket.requestUnreadCount();
        }
      });

      // Request browser notification permission
      if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().then((permission) => {
          // console.log('🔔 Notification permission:', permission);
        });
      }
    }

    // Only try to connect if we have both user token and socket URL
    if (user?.token && process.env.NEXT_PUBLIC_SOCKET_URL) {
      // console.log('🚀 Attempting WebSocket connection...');
      if (!notificationSocket.isSocketConnected()) {
        const connected = notificationSocket.connect();
        // console.log('🔌 WebSocket connection attempt result:', connected);
      } else {
        // console.log('✅ WebSocket already connected');
      }
    } else {
      // Disconnect if user logged out or no socket URL
      if (notificationSocket.isSocketConnected()) {
        // console.log('❌ Disconnecting WebSocket (user logged out or no URL)');
        notificationSocket.disconnect();
        dispatch(setConnectionStatus(false));
      }
      
      if (!process.env.NEXT_PUBLIC_SOCKET_URL) {
        // console.warn('⚠️ WebSocket notifications disabled (NEXT_PUBLIC_SOCKET_URL not set)');
      }
      if (!user?.token) {
        // console.log('⚠️ WebSocket requires user authentication');
      }
    }

    return () => {
      if (isInitialized.current) {
        // console.log('🧹 Cleaning up notification socket...');
        notificationSocket.cleanup();
        dispatch(setConnectionStatus(false));
        isInitialized.current = false;
      }
    };
  }, [user, dispatch, showSuccess]);

  return {
    isConnected: socketConnected,
  };
};
