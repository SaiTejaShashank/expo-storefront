import Constants from 'expo-constants';
import * as Updates from 'expo-updates';

export type AppInfoValues = {
  appVersion: string;
  buildVariant: string;
  configVersion: string;
  updateId: string | null;
  channel: string | null;
  embedded: boolean;
};

function extraVariant(extra: unknown): string {
  if (typeof extra !== 'object' || extra === null || !('appVariant' in extra)) {
    return 'unknown';
  }

  const value = (extra as { appVariant?: unknown }).appVariant;
  return typeof value === 'string' && value.trim().length > 0 ? value : 'unknown';
}

export function readAppInfo(configVersion: number): AppInfoValues {
  const embedded =
    (typeof __DEV__ !== 'undefined' && __DEV__) || !Updates.isEnabled || Updates.isEmbeddedLaunch;

  return {
    appVersion: Constants.expoConfig?.version ?? 'unknown',
    buildVariant: extraVariant(Constants.expoConfig?.extra),
    configVersion: String(configVersion),
    updateId: Updates.updateId,
    channel: Updates.channel,
    embedded,
  };
}
