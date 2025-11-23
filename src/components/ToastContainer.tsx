import { useCallback } from 'react';
import { Toast } from './Toast';
import type { ToastType } from './Toast';

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onRemoveToast: (id: string) => void;
}

export function ToastContainer({ toasts, onRemoveToast }: ToastContainerProps) {
  if (toasts.length === 0) {
    return null;
  }

  return (
    <div 
      className="fixed top-4 right-4 z-50 space-y-2" 
      aria-label="Notifications"
      role="region"
    >
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          toast={toast}
          onRemoveToast={onRemoveToast}
        />
      ))}
    </div>
  );
}

// Separate component to optimize callback creation
interface ToastItemProps {
  toast: ToastMessage;
  onRemoveToast: (id: string) => void;
}

function ToastItem({ toast, onRemoveToast }: ToastItemProps) {
  const handleClose = useCallback(() => {
    onRemoveToast(toast.id);
  }, [toast.id, onRemoveToast]);

  return (
    <Toast
      message={toast.message}
      type={toast.type}
      onClose={handleClose}
    />
  );
}
