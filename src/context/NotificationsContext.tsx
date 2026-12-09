import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AppNotification, initialNotifications } from '../data/notifications';

type Ctx = {
  /** newest first */
  notifications: AppNotification[];
  unreadCount: number;
  markRead: (id: string) => void;
};

const NotificationsContext = createContext<Ctx | null>(null);

// In-app notifications, shared by Home (bell badge) and Notifications.
// TODO: fetch from the API and add push notifications.
export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    initialNotifications().sort((a, b) => b.at.getTime() - a.at.getTime()),
  );

  const markRead = useCallback(
    (id: string) => setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n))),
    [],
  );

  const value = useMemo<Ctx>(
    () => ({ notifications, unreadCount: notifications.filter(n => !n.read).length, markRead }),
    [notifications, markRead],
  );

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) {
    throw new Error('useNotifications must be used inside NotificationsProvider');
  }
  return ctx;
}
