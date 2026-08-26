/**
 * Feature Flag System
 * Static defaults for now (env-driven), structured so a remote flag
 * provider (Edge Config, LaunchDarkly, etc.) can replace `getFlags()`
 * internals later without touching any call site.
 */

export interface FeatureFlags {
  premiumEnabled: boolean;
  authProvidersGoogle: boolean;
  adsEnabled: boolean;
  i18nEnabled: boolean;
  notificationsEnabled: boolean;
}

const defaultFlags: FeatureFlags = {
  premiumEnabled: true,
  authProvidersGoogle: true,
  adsEnabled: false,
  i18nEnabled: true,
  notificationsEnabled: true,
};

export function getFeatureFlags(): FeatureFlags {
  // Milestone 2+: merge in remote / per-user overrides here.
  return defaultFlags;
}
