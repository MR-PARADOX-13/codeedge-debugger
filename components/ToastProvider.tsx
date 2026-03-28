// DebugIQ — ToastProvider — Global toast context for the application
'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { useToastQueue, type UseToastQueueReturn } from '@/hooks/useToastQueue';
import { ToastContainer } from './Toast';

const ToastContext = createContext<UseToastQueueReturn | null>(null);

export function useToast(): UseToastQueueReturn {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const toastQueue = useToastQueue();

  return (
    <ToastContext.Provider value={toastQueue}>
      {children}
      <ToastContainer toasts={toastQueue.toasts} onDismiss={toastQueue.removeToast} />
    </ToastContext.Provider>
  );
}

export default ToastProvider;
