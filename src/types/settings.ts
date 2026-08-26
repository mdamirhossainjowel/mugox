/**
 * Settings System — shape only (Milestone 1). Persistence lands with the
 * database layer in Milestone 2.
 */

export interface UserSettings {
  locale: string;
  theme: string;
  emailNotifications: boolean;
  productUpdates: boolean;
}

export const defaultUserSettings: UserSettings = {
  locale: "en",
  theme: "system",
  emailNotifications: true,
  productUpdates: true,
};
