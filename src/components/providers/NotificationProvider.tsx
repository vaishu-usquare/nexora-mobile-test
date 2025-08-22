'use client';

import { createContext, useContext, ReactNode, useEffect } from 'react';
import { useNotificationSocket } from '@/hooks/useNotificationSocket';
import { useDispatch } from 'react-redux';
import { hydrateFromStorage, setInitialized } from '@/features/auth/authSlice';
import { AppDispatch } from '@/store';

type NotificationContextType = Record<string, never>;

const NotificationContext = createContext<NotificationContextType>({});

export const useNotificationContext = () => {
  return useContext(NotificationContext);
};

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const dispatch = useDispatch<AppDispatch>();

  // Hydrate auth state from localStorage on mount
  useEffect(() => {
    console.log('🚀 NotificationProvider - Hydrating auth state from localStorage...');
    
    // Debug localStorage directly
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('user');
      const storedToken = localStorage.getItem('token');
      const storedAuth = localStorage.getItem('auth');
      
      console.log('🔍 LocalStorage Debug:', {
        user: storedUser ? 'Found' : 'Not found',
        token: storedToken ? 'Found' : 'Not found', 
        auth: storedAuth ? 'Found' : 'Not found'
      });
      
      if (storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          console.log('👤 Parsed user from localStorage:', {
            id: parsedUser.id,
            email: parsedUser.email,
            token: parsedUser.token ? 'Available' : 'Missing',
            username: parsedUser.username
          });
        } catch (e) {
          console.error('❌ Error parsing user from localStorage:', e);
        }
      }
    }
    
    // Hydrate then explicitly mark initialized to avoid race conditions
    dispatch(hydrateFromStorage());
    // Small microtask delay ensures hydrate reducer ran before flag
    const id = setTimeout(() => dispatch(setInitialized()), 0);
    return () => clearTimeout(id);
  }, [dispatch]);

  // Initialize WebSocket connection
  useNotificationSocket();

  return (
    <NotificationContext.Provider value={{}}>
      {children}
    </NotificationContext.Provider>
  );
};
