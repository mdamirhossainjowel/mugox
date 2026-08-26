/**
 * Notification System — shape only (Milestone 1). Real delivery (email,
 * in-app persistence) lands with the database + background jobs layer.
 */

export type NotificationKind = "info" | "success" | "warning" | "error";

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  description?: string;
  read: boolean;
  createdAt: string;
}
