// DebugIQ — Toast Component — Global notification system
'use client';

import { AnimatePresence, motion } from 'framer-motion';
import type { Toast as ToastType } from '@/lib/types';
import { TOAST_ICONS, TOAST_COLORS } from '@/lib/constants';

interface ToastProps {
  toast: ToastType;
  onDismiss: (id: string) => void;
}

function ToastItem({ toast, onDismiss }: ToastProps) {
  const icon = TOAST_ICONS[toast.type];
  const borderColor = TOAST_COLORS[toast.type];

  return (
    <motion.div
      initial={{ x: '120%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '120%', opacity: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="flex items-center gap-3 px-4 py-3 rounded-lg border bg-bg-surface shadow-lg min-w-[280px] max-w-[360px]"
      style={{
        borderColor: 'var(--border-subtle)',
        borderLeftWidth: '3px',
        borderLeftColor: borderColor,
      }}
      role="alert"
      aria-live="polite"
    >
      <span
        className="flex items-center justify-center w-6 h-6 rounded-full text-sm font-bold"
        style={{ color: borderColor }}
        aria-hidden="true"
      >
        {icon}
      </span>
      <p className="flex-1 font-mono text-sm text-text-primary">
        {toast.message}
      </p>
      <button
        onClick={() => onDismiss(toast.id)}
        className="text-text-muted hover:text-text-primary transition-colors p-1 focus-ring rounded"
        aria-label="Dismiss notification"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M1 1L13 13M1 13L13 1"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </motion.div>
  );
}

interface ToastContainerProps {
  toasts: ToastType[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  return (
    <div
      className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3"
      aria-label="Notifications"
    >
      <AnimatePresence mode="sync">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
        ))}
      </AnimatePresence>
    </div>
  );
}

export default ToastContainer;
