import { existsSync, readFileSync } from 'node:fs';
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

function resolveOverride(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

function resolveGoogleServicesFile(localName: string, envName: string): string | null {
  const localPath = join(process.cwd(), localName);
  if (existsSync(localPath)) {
    return `./${localName}`;
  }

  const envValue = process.env[envName]?.trim();
  if (envValue && existsSync(envValue)) {
    return envValue;
  }

  return null;
}

function androidConfigMatchesPackage(filePath: string, packageName: string): boolean {
  try {
    const parsed = JSON.parse(readFileSync(filePath, 'utf8')) as {
      client?: { client_info?: { android_client_info?: { package_name?: string } } }[];
    };

    return (
      parsed.client?.some(
        (client) => client.client_info?.android_client_info?.package_name === packageName,
      ) ?? false
    );
  } catch {
    return false;
  }
}

function iosConfigMatchesBundleId(filePath: string, bundleIdentifier: string): boolean {
  try {
    const plist = readFileSync(filePath, 'utf8');
    const match = plist.match(/<key>BUNDLE_ID<\/key>\s*<string>([^<]+)<\/string>/);
    return match?.[1] === bundleIdentifier;
  } catch {
    return false;
  }
}

function firebaseNativeConfig(
  config: Partial<ExpoConfig>,
  identifier: string,
): Pick<ExpoConfig, 'ios' | 'android' | 'plugins'> {
  const androidServices = resolveGoogleServicesFile('google-services.json', 'GOOGLE_SERVICES_JSON');
  const iosServices = resolveGoogleServicesFile(
    'GoogleService-Info.plist',
    'GOOGLE_SERVICE_INFO_PLIST',
  );
  const androidPath = androidServices
    ? androidServices.startsWith('./')
      ? join(process.cwd(), androidServices)
      : androidServices
    : null;
  const iosPath = iosServices
    ? iosServices.startsWith('./')
      ? join(process.cwd(), iosServices)
      : iosServices
    : null;
  const hasAndroid = Boolean(androidPath && androidConfigMatchesPackage(androidPath, identifier));
  const hasIos = Boolean(iosPath && iosConfigMatchesBundleId(iosPath, identifier));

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
  plugins.push('./plugins/withCrashlyticsGoogleServicesPlist');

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
      ...(hasIos && iosServices ? { googleServicesFile: iosServices } : {}),
    },
    android: {
      ...config.android,
      ...(hasAndroid && androidServices ? { googleServicesFile: androidServices } : {}),
    },
    plugins,
  };
}

export default ({ config }: ConfigContext): ExpoConfig => {
  const appVariant = resolveVariant(process.env.APP_VARIANT);
  const variant = VARIANTS[appVariant];
  const appName = resolveOverride(process.env.APP_NAME, variant.name);
  const bundleIdentifier = resolveOverride(process.env.APP_BUNDLE_ID, variant.bundleIdentifier);
  const firebase = firebaseNativeConfig(config, bundleIdentifier);

  return {
    ...config,
    name: appName,
    slug: config.slug ?? 'expo-storefront',
    scheme: variant.scheme,
    ios: {
      ...firebase.ios,
      bundleIdentifier,
    },
    android: {
      ...firebase.android,
      package: bundleIdentifier,
    },
    plugins: firebase.plugins,
    extra: {
      ...config.extra,
      appVariant,
    },
  };
};
