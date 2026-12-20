import { existsSync } from 'node:fs';
import { join } from 'node:path';

import type { ConfigContext, ExpoConfig } from 'expo/config';

type AppVariant = 'development' | 'preview' | 'production';

const VARIANTS: Record<AppVariant, { name: string; bundleIdentifier: string; scheme: string }> = {
  development: {
    name: 'Storefront (Dev)',
    bundleIdentifier: 'com.storefront.app.dev',
    scheme: 'storefront-dev',
  },
  preview: {
    name: 'Storefront (Preview)',
    bundleIdentifier: 'com.storefront.app.preview',
    scheme: 'storefront-preview',
  },
  production: {
    name: 'Storefront',
    bundleIdentifier: 'com.storefront.app',
    scheme: 'storefront',
  },
};

function resolveVariant(value: string | undefined): AppVariant {
  if (value === 'preview' || value === 'production' || value === 'development') {
    return value;
  }

  return 'development';
}

function firebaseNativeConfig(
  config: Partial<ExpoConfig>,
): Pick<ExpoConfig, 'ios' | 'android' | 'plugins'> {
  const androidServices = './google-services.json';
  const iosServices = './GoogleService-Info.plist';
  const hasAndroid = existsSync(join(process.cwd(), 'google-services.json'));
  const hasIos = existsSync(join(process.cwd(), 'GoogleService-Info.plist'));

  if (!hasAndroid && !hasIos) {
    return {
      ios: config.ios,
      android: config.android,
      plugins: config.plugins,
    };
  }

  const plugins = [...(config.plugins ?? [])];
  plugins.push('@react-native-firebase/app');
  plugins.push('@react-native-firebase/analytics');
  plugins.push('@react-native-firebase/crashlytics');

  const buildPropertiesIndex = plugins.findIndex(
    (plugin) => Array.isArray(plugin) && plugin[0] === 'expo-build-properties',
  );

  if (buildPropertiesIndex >= 0) {
    const current = plugins[buildPropertiesIndex];
    if (Array.isArray(current)) {
      plugins[buildPropertiesIndex] = [
        'expo-build-properties',
        {
          ...(typeof current[1] === 'object' && current[1] ? current[1] : {}),
          ios: {
            ...((typeof current[1] === 'object' && current[1] && 'ios' in current[1]
              ? (current[1] as { ios?: Record<string, unknown> }).ios
              : {}) ?? {}),
            useFrameworks: 'dynamic',
          },
        },
      ];
    }
  }

  return {
    ios: {
      ...config.ios,
      ...(hasIos ? { googleServicesFile: iosServices } : {}),
    },
    android: {
      ...config.android,
      ...(hasAndroid ? { googleServicesFile: androidServices } : {}),
    },
    plugins,
  };
}

export default ({ config }: ConfigContext): ExpoConfig => {
  const appVariant = resolveVariant(process.env.APP_VARIANT);
  const variant = VARIANTS[appVariant];
  const firebase = firebaseNativeConfig(config);

  return {
    ...config,
    name: variant.name,
    slug: config.slug ?? 'expo-storefront',
    scheme: variant.scheme,
    ios: {
      ...firebase.ios,
      bundleIdentifier: variant.bundleIdentifier,
    },
    android: {
      ...firebase.android,
      package: variant.bundleIdentifier,
    },
    plugins: firebase.plugins,
    extra: {
      ...config.extra,
      appVariant,
    },
  };
};
