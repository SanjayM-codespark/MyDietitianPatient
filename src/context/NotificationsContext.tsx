import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { toNotification } from '../api/mappers';
import { listNotifications, markAllNotificationsRead, markNotificationRead } from '../api/patient';
import { AppNotification } from '../data/notifications';
import { useSignedInUserId } from './SessionContext';

type Ctx = {
  /** newest first */
  notifications: AppNotification[];
  unreadCount: number;
  loading: boolean;
  refresh: () => Promise<void>;
  markRead: (id: string) => void;
  markAllRead: () => void;
};

const NotificationsContext = createContext<Ctx | null>(null);

// In-app notifications, shared by Home (bell badge) and Notifications.
// TODO: push notifications (no device-token endpoint in the API yet).
export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const userId = useSignedInUserId();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await listNotifications();
      setNotifications(data.map(toNotification).sort((a, b) => b.at.getTime() - a.at.getTime()));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (userId) {
      refresh().catch(() => {});
    } else {
      setNotifications([]);
    }
  }, [userId, refresh]);

  const markRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
    markNotificationRead(id).catch(() => {});
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    markAllNotificationsRead().catch(() => {});
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      notifications,
      unreadCount: notifications.filter(n => !n.read).length,
      loading,
      refresh,
      markRead,
      markAllRead,
    }),
    [notifications, loading, refresh, markRead, markAllRead],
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
