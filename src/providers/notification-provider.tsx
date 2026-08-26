"use client";

import * as React from "react";
import type { AppNotification } from "@/types/notification";

/**
 * Notification System — foundation
 * In-memory store for Milestone 1. Milestone 2 swaps the persistence
 * (server-pushed / DB-backed) without changing the context contract below.
 */
interface NotificationContextValue {
  notifications: AppNotification[];
  push: (notification: Omit<AppNotification, "id" | "read" | "createdAt">) => void;
  markRead: (id: string) => void;
  dismiss: (id: string) => void;
}

const NotificationContext = React.createContext<NotificationContextValue | null>(null);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = React.useState<AppNotification[]>([]);

  const push = React.useCallback<NotificationContextValue["push"]>((notification) => {
    setNotifications((prev) => [
      {
        ...notification,
        id: crypto.randomUUID(),
        read: false,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  }, []);

  const markRead = React.useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const dismiss = React.useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const value = React.useMemo(
    () => ({ notifications, push, markRead, dismiss }),
    [notifications, push, markRead, dismiss],
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
  const ctx = React.useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationProvider");
  return ctx;
}
