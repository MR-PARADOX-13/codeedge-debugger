// DebugIQ — useToastQueue Hook — Global toast notification management
'use client';

import { useState, useCallback, useRef } from 'react';
import type { Toast, ToastType } from '@/lib/types';

const MAX_TOASTS = 3;
const AUTO_DISMISS_MS = 2500;

let toastCounter = 0;

export interface UseToastQueueReturn {
  toasts: Toast[];
  addToast: (type: ToastType, message: string) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

export function useToastQueue(): UseToastQueueReturn {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timersRef = useRef<Map<string, NodeJS.Timeout>>(new Map());

  const removeToast = useCallback((id: string) => {
    // Clear the timer if it exists
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback((type: ToastType, message: string) => {
    const id = `toast-${++toastCounter}-${Date.now()}`;
    const newToast: Toast = { id, type, message };

    setToasts((prev) => {
      // If at max capacity, remove the oldest toast
      const updated = prev.length >= MAX_TOASTS ? prev.slice(1) : prev;
      return [...updated, newToast];
    });

    // Set auto-dismiss timer
    const timer = setTimeout(() => {
      removeToast(id);
    }, AUTO_DISMISS_MS);
    
    timersRef.current.set(id, timer);
  }, [removeToast]);

  const clearToasts = useCallback(() => {
    // Clear all timers
    timersRef.current.forEach((timer) => clearTimeout(timer));
    timersRef.current.clear();
    setToasts([]);
  }, []);

  return { toasts, addToast, removeToast, clearToasts };
}

export default useToastQueue;
