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

export default ({ config }: ConfigContext): ExpoConfig => {
  const appVariant = resolveVariant(process.env.APP_VARIANT);
  const variant = VARIANTS[appVariant];

  return {
    ...config,
    name: variant.name,
    slug: config.slug ?? 'expo-storefront',
    scheme: variant.scheme,
    ios: {
      ...config.ios,
      bundleIdentifier: variant.bundleIdentifier,
    },
    android: {
      ...config.android,
      package: variant.bundleIdentifier,
    },
    extra: {
      ...config.extra,
      appVariant,
    },
  };
};
