import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Notification {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  autoDismiss?: boolean;
}

interface ToastNotificationProps {
  notification: Notification;
  onDismiss: (id: string) => void;
}

const ToastNotification: React.FC<ToastNotificationProps> = ({ 
  notification, 
  onDismiss 
}) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (notification.autoDismiss !== false) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => onDismiss(notification.id), 300);
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [notification.id, notification.autoDismiss, onDismiss]);

  const getIcon = () => {
    switch (notification.type) {
      case 'success': return '✅';
      case 'warning': return '⚠️';
      case 'error': return '❌';
      case 'info': return 'ℹ️';
      default: return 'ℹ️';
    }
  };

  const getColorClasses = () => {
    switch (notification.type) {
      case 'success': return 'bg-green-900 border-green-700';
      case 'warning': return 'bg-yellow-900 border-yellow-700';
      case 'error': return 'bg-red-900 border-red-700';
      case 'info': return 'bg-blue-900 border-blue-700';
      default: return 'bg-gray-900 border-gray-700';
    }
  };

  if (!isVisible) return null;

  return (
    <motion.div
      className={`rounded-lg p-4 border shadow-lg ${getColorClasses()}`}
      initial={{ opacity: 0, x: 300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 300 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-start">
        <div className="text-2xl mr-3">{getIcon()}</div>
        <div className="flex-1">
          <h4 className="font-bold text-white">{notification.title}</h4>
          <p className="text-gray-300 text-sm">{notification.message}</p>
          {notification.action && (
            <button
              onClick={notification.action.onClick}
              className="mt-2 text-sm font-bold text-yellow-400 hover:text-yellow-300"
            >
              {notification.action.label}
            </button>
          )}
        </div>
        <button
          onClick={() => {
            setIsVisible(false);
            setTimeout(() => onDismiss(notification.id), 300);
          }}
          className="text-gray-400 hover:text-white ml-2"
        >
          ✕
        </button>
      </div>
    </motion.div>
  );
};

interface NotificationContainerProps {
  notifications: Notification[];
  onDismiss: (id: string) => void;
}

const NotificationContainer: React.FC<NotificationContainerProps> = ({ 
  notifications, 
  onDismiss 
}) => {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-3 w-80">
      <AnimatePresence>
        {notifications.map((notification) => (
          <ToastNotification
            key={notification.id}
            notification={notification}
            onDismiss={onDismiss}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

export default NotificationContainer;
export type { Notification };