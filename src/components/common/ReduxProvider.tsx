'use client';

import { Provider } from 'react-redux';
import { store } from '../../store';
import { ToastProvider } from './ToastContainer';

export default function ReduxProvider({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <ToastProvider>
        {children}
      </ToastProvider>
    </Provider>
  );
}