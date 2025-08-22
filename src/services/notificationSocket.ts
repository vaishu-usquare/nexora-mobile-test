import { io, Socket } from 'socket.io-client';
import { getUserData } from '@/utils/storage';

export interface SocketNotification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  type?: string;
}

class NotificationSocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  // Callback registration methods - always available
  private notificationCallback?: (notification: SocketNotification) => void;
  private unreadCountCallback?: (count: number) => void;
  private connectionStatusCallback?: (connected: boolean) => void;

  constructor() {
    // Constructor should not auto-connect, let the hook control when to connect
  }

  private getSocketUrl(): string | null {
    // Production-level environment handling
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL;
    
    if (!socketUrl) {
      console.warn('NEXT_PUBLIC_SOCKET_URL not configured. WebSocket notifications disabled.');
      return null;
    }

    return socketUrl;
  }

  private getUserToken(): string | null {
    try {
      const userData = getUserData();
      return userData?.token || null;
    } catch (error) {
      console.error('Failed to get user token:', error);
      return null;
    }
  }

  connect(): boolean {
    const socketUrl = this.getSocketUrl();
    const token = this.getUserToken();

    if (!socketUrl) {
      return false;
    }

    if (!token) {
      console.warn('No authentication token available. Cannot connect to notifications socket.');
      return false;
    }

    if (this.socket?.connected) {
      return true;
    }

    try {
      // Use the exact pattern provided by your backend developer
      this.socket = io(socketUrl, {
        transports: ['websocket'],
        auth: { token },
        timeout: 10000,
        reconnection: true,
        reconnectionAttempts: this.maxReconnectAttempts,
        reconnectionDelay: this.reconnectDelay,
        reconnectionDelayMax: 5000
      });

      this.setupEventHandlers();
      return true;
    } catch (error) {
      console.error('Failed to initialize socket connection:', error);
      return false;
    }
  }

  private setupEventHandlers() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('🔗 Notification socket connected');
      this.reconnectAttempts = 0;
      this.connectionStatusCallback?.(true);
      
      // Request initial unread count
      this.requestUnreadCount();
    });

    this.socket.on('disconnect', (reason) => {
      console.log('🔌 Notification socket disconnected:', reason);
      this.connectionStatusCallback?.(false);
      
      // Auto-reconnect for certain disconnect reasons
      if (reason === 'io server disconnect') {
        this.socket?.connect();
      }
    });

    this.socket.on('connect_error', (error) => {
      this.reconnectAttempts++;
      
      if (this.reconnectAttempts <= this.maxReconnectAttempts) {
        console.warn(`Socket connection attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts} failed:`, error.message);
      } else {
        console.error('Socket connection failed after maximum attempts:', error.message);
      }
      
      this.connectionStatusCallback?.(false);
    });

    // Notification event handlers
    const handleIncoming = (data: SocketNotification) => {
      console.log('📱 New notification received:', data);
      this.notificationCallback?.(data);
      
      // Show browser notification if permission granted
      this.showBrowserNotification(data);
    };

    // Support both legacy and new event names from backend
    this.socket.on('notification', handleIncoming);
    this.socket.on('new_notification', handleIncoming);

    this.socket.on('unread_count', (count: number) => {
      console.log('🔢 Unread count update:', count);
      this.unreadCountCallback?.(count);
    });

    this.socket.on('notification_read', (notificationId: string) => {
      console.log('✅ Notification marked as read:', notificationId);
      // This will be handled by the API response, but we can use it for instant UI updates
    });

    this.socket.on('all_notifications_read', () => {
      console.log('✅ All notifications marked as read');
      this.unreadCountCallback?.(0);
    });

    // Error handling
    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  }

  private showBrowserNotification(notification: SocketNotification) {
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(notification.title, {
          body: notification.message,
          icon: '/favicon.ico',
          tag: notification.id,
          requireInteraction: false,
          silent: false
        });
      } catch (error) {
        console.warn('Failed to show browser notification:', error);
      }
    }
  }

  disconnect() {
    if (this.socket) {
      console.log('🔌 Disconnecting notification socket...');
      this.socket.disconnect();
      this.socket = null;
      this.connectionStatusCallback?.(false);
    }
  }

  reconnect() {
    this.disconnect();
    setTimeout(() => {
      this.connect();
    }, this.reconnectDelay);
  }

  requestUnreadCount() {
    if (this.socket?.connected) {
      this.socket.emit('get_unread_count');
    }
  }

  isSocketConnected(): boolean {
    return this.socket?.connected || false;
  }

  onNotification(callback: (notification: SocketNotification) => void) {
    this.notificationCallback = callback;
  }

  onUnreadCountUpdate(callback: (count: number) => void) {
    this.unreadCountCallback = callback;
  }

  onConnectionStatus(callback: (connected: boolean) => void) {
    this.connectionStatusCallback = callback;
  }

  // Cleanup method for component unmounting
  cleanup() {
    this.notificationCallback = undefined;
    this.unreadCountCallback = undefined;
    this.connectionStatusCallback = undefined;
    this.disconnect();
  }
}

// Export singleton instance
export const notificationSocket = new NotificationSocketService();
