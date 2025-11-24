import React, { useState, useEffect, createContext, useContext } from 'react';
import NotificationContainer, { Notification } from './components/notifications/NotificationContainer';
import useNotifications from './hooks/useNotifications';

interface NotificationContextType {
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotificationContext = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotificationContext must be used within a NotificationProvider');
  }
  return context;
};

interface AppWithNotificationsProps {
  children: React.ReactNode;
}

const AppWithNotifications: React.FC<AppWithNotificationsProps> = ({ children }) => {
  const { notifications, addNotification, removeNotification } = useNotifications();

  // Simulate tournament notifications for demo
  useEffect(() => {
    // Tournament filling up notification
    const timer1 = setTimeout(() => {
      addNotification({
        type: 'info',
        title: 'Tournament Filling Up',
        message: 'Your tournament "Weekend Warriors" is almost full!',
        action: {
          label: 'View Tournament',
          onClick: () => console.log('View tournament clicked')
        }
      });
    }, 5000);

    // New public tournament notification
    const timer2 = setTimeout(() => {
      addNotification({
        type: 'success',
        title: 'New Tournament Available',
        message: 'A new public tournament with 0.5 SOL entry fee is available to join',
        action: {
          label: 'Join Now',
          onClick: () => console.log('Join tournament clicked')
        }
      });
    }, 10000);

    // Match scheduled notification
    const timer3 = setTimeout(() => {
      addNotification({
        type: 'warning',
        title: 'Match Scheduled',
        message: 'Your next match in "Snake Masters" is scheduled to start in 5 minutes',
        action: {
          label: 'View Match',
          onClick: () => console.log('View match clicked')
        }
      });
    }, 15000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [addNotification]);

  return (
    <NotificationContext.Provider value={{ addNotification, removeNotification }}>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900">
        {children}
        <NotificationContainer 
          notifications={notifications} 
          onDismiss={removeNotification} 
        />
      </div>
    </NotificationContext.Provider>
  );
};

export default AppWithNotifications;