"use client";
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { 
  fetchNotifications, 
  markAllRead, 
  markRead, 
  NotificationItem,
  markNotificationAsRead,
  markAllNotificationsAsRead
} from '@/features/notifications/notificationSlice';
import { useNotificationContext } from '@/components/providers/NotificationProvider';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const typeStyles: Record<string, string> = {
  info: 'bg-blue-500/15 text-blue-400 border-blue-400/30',
  success: 'bg-green-500/15 text-green-400 border-green-400/30',
  warning: 'bg-yellow-500/15 text-yellow-400 border-yellow-400/30',
  error: 'bg-red-500/15 text-red-400 border-red-400/30',
  DIRECT_REFERRAL: 'bg-[rgba(197,193,204,0.325)] shadow-[0px_4px_10px_0px_#00000066] border border-white/40 backdrop-blur-[22.8px] text-white',
  BINARY_PLACEMENT: 'bg-teal-500/15 text-teal-300 border-teal-400/30'
};

export default function NotificationDrawer({ isOpen, onClose }: NotificationDrawerProps) {
  const dispatch = useDispatch<AppDispatch>();
  const { items, loading, unreadCount } = useSelector((s: RootState) => s.notifications);
  const { user } = useSelector((s: RootState) => s.auth);

  // Keep both DIRECT_REFERRAL and BINARY_PLACEMENT notifications for rendering
  const filteredItems = items.filter(n => n.type === 'DIRECT_REFERRAL' || n.type === 'BINARY_PLACEMENT');

  // Fetch when opens or when user changes and we have none
  useEffect(() => {
    if (isOpen && items.length === 0 && !loading) {
      dispatch(fetchNotifications());
    }
  }, [isOpen, items.length, loading, dispatch]);

  // Auto open logic after login: if user just logged in and first time
  useEffect(() => {
    if (user) {
      const key = 'notificationsSeenOnce';
      if (!localStorage.getItem(key)) {
        // Mark key but opening logic should be handled by parent
        localStorage.setItem(key, 'true');
      }
    }
  }, [user]);

  const handleMarkAllRead = async () => {
    try {
      // Call API first
      await dispatch(markAllNotificationsAsRead()).unwrap();
      // If successful, the Redux state will be updated automatically via extraReducers
    } catch (error) {
      // If API fails, fall back to local state update
      console.warn('API call failed, updating local state only:', error);
      dispatch(markAllRead());
    }
  };

  const handleMarkRead = async (notificationId: string) => {
    try {
      // Call API first
      await dispatch(markNotificationAsRead(notificationId)).unwrap();
      // If successful, the Redux state will be updated automatically via extraReducers
    } catch (error) {
      // If API fails, fall back to local state update
      console.warn('API call failed, updating local state only:', error);
      dispatch(markRead(notificationId));
    }
  };

  const relativeTime = (iso: string) => {
    const diff = Date.now() - new Date(iso).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return m + 'm ago';
    const h = Math.floor(m / 60);
    if (h < 24) return h + 'h ago';
    const d = Math.floor(h / 24);
    return d + 'd ago';
  };

  return (
    <div className={`fixed inset-y-0 left-0 z-[60] w-80 sm:w-96 min-h-screen transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'} bg-[#2f4c93] backdrop-blur-xl border-r border-white/10 flex flex-col`}>
      <div className="px-5 py-4 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="relative">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M12 3C8.68629 3 6 5.68629 6 9V12.5858L4.29289 14.2929C3.90237 14.6834 4.09763 15.3166 4.58579 15.4142L6 15.5858V16C6 18.2091 7.79086 20 10 20H14C16.2091 20 18 18.2091 18 16V15.5858L19.4142 15.4142C19.9024 15.3166 20.0976 14.6834 19.7071 14.2929L18 12.5858V9C18 5.68629 15.3137 3 12 3Z" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            {unreadCount > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-full">{unreadCount}</span>}
          </div>
          <h2 className="text-white font-semibold text-lg">Notifications</h2>
        </div>
        <div className="flex items-center gap-3">
          {unreadCount > 0 && (
            <button onClick={handleMarkAllRead} className="text-xs text-blue-300 hover:text-blue-200">Mark all read</button>
          )}
          <button onClick={onClose} className="text-white/70 hover:text-white">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M6 18L18 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar px-4 py-3 space-y-3">
        {loading && (
          <div className="text-center py-6 text-white/60 text-sm">Loading notifications...</div>
        )}
        {!loading && filteredItems.length === 0 && (
          <div className="text-center py-10 text-white/50 text-sm">No notifications yet.</div>
        )}
        {filteredItems.map(n => (
          <div
            key={n.id}
            className={`p-4 rounded-xl border relative group ${typeStyles[n.type || 'info']} ${!n.read ? 'ring-1 ring-white/20' : ''}`}
            onMouseEnter={() => !n.read && handleMarkRead(n.id)}
          >
            {!n.read && <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full" />}
            <div className="flex items-start gap-3">
              {/* <div className="mt-0.5">
                {n.type === 'DIRECT_REFERRAL' && <span className="text-purple-300">🎉</span>}
                {n.type === 'BINARY_PLACEMENT' && <span className="text-teal-300">🌳</span>}
                {n.type === 'success' && <span className="text-green-400">✓</span>}
                {n.type === 'info' && <span className="text-blue-400">ℹ</span>}
                {n.type === 'warning' && <span className="text-yellow-400">!</span>}
                {n.type === 'error' && <span className="text-red-400">×</span>}
              </div> */}
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium leading-snug">{n.title}</p>
                  <span className="text-[10px] uppercase tracking-wide text-white/40 ml-2">{relativeTime(n.createdAt)}</span>
                </div>
                <p className="text-xs mt-1 leading-relaxed text-white/70 whitespace-pre-line">{n.message}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="px-4 py-3 border-t border-white/10 bg-white/5 flex items-center justify-between text-[11px] text-white/40">
        <span>{filteredItems.length} total</span>
        <button onClick={() => dispatch(fetchNotifications())} className="text-white hover:text-blue-200">Refresh</button>
      </div>
    </div>
  );
}
