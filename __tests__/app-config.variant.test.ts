import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';

function readExpoConfig(overrides: Record<string, string | undefined>) {
  const env = { ...process.env, ...overrides };

  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined) {
      delete env[key];
    }
  }

  const output = execFileSync('npx', ['expo', 'config', '--json'], {
    encoding: 'utf8',
    env,
  });

  return JSON.parse(output) as {
    name: string;
    scheme: string;
    version?: string;
    runtimeVersion?: { policy?: string };
    ios?: { bundleIdentifier?: string; googleServicesFile?: string };
    android?: { package?: string; googleServicesFile?: string };
    plugins?: (string | [string, unknown])[];
  };
}

describe('APP_VARIANT config', () => {
  it.each([
    ['development', 'Storefront (Dev)', 'com.storefront.app.dev', 'storefront-dev'],
    ['preview', 'Storefront (Preview)', 'com.storefront.app.preview', 'storefront-preview'],
    ['production', 'Storefront', 'com.storefront.app', 'storefront'],
  ] as const)(
    'maps %s to a fallback name, identifier, and scheme',
    (variant, name, identifier, scheme) => {
      const config = readExpoConfig({
        APP_VARIANT: variant,
        APP_NAME: undefined,
        APP_BUNDLE_ID: undefined,
      });

      expect(config.name).toBe(name);
      expect(config.scheme).toBe(scheme);
      expect(config.ios?.bundleIdentifier).toBe(identifier);
      expect(config.android?.package).toBe(identifier);
    },
  );

  it('reads app name and bundle id from environment variables', () => {
    const config = readExpoConfig({
      APP_VARIANT: 'preview',
      APP_NAME: 'Storefront QA',
      APP_BUNDLE_ID: 'com.storefront.app.dev',
    });

    expect(config.name).toBe('Storefront QA');
    expect(config.ios?.bundleIdentifier).toBe('com.storefront.app.dev');
    expect(config.android?.package).toBe('com.storefront.app.dev');
    expect(config.scheme).toBe('storefront-preview');
  });

  it('uses nativeVersion so a version bump isolates previously published updates', () => {
    const config = readExpoConfig({
      APP_VARIANT: 'preview',
      APP_NAME: undefined,
      APP_BUNDLE_ID: undefined,
    });

    expect(config.version).toBe('1.0.2');
    expect(config.runtimeVersion?.policy).toBe('nativeVersion');
  });

  it('attaches Firebase files when they match APP_BUNDLE_ID', () => {
    const preview = readExpoConfig({
      APP_VARIANT: 'preview',
      APP_NAME: undefined,
      APP_BUNDLE_ID: 'com.storefront.app.dev',
    });
    const unmatched = readExpoConfig({
      APP_VARIANT: 'preview',
      APP_NAME: undefined,
      APP_BUNDLE_ID: 'com.storefront.app.preview',
    });
    const hasLocalFiles =
      existsSync('google-services.json') && existsSync('GoogleService-Info.plist');

    if (!hasLocalFiles) {
      expect(preview.android?.googleServicesFile).toBeUndefined();
      expect(preview.ios?.googleServicesFile).toBeUndefined();
      return;
    }

    expect(preview.android?.googleServicesFile).toBe('./google-services.json');
    expect(preview.ios?.googleServicesFile).toBe('./GoogleService-Info.plist');
    expect(preview.plugins).toContain('./plugins/withCrashlyticsGoogleServicesPlist');
    expect(unmatched.android?.googleServicesFile).toBeUndefined();
    expect(unmatched.ios?.googleServicesFile).toBeUndefined();
  });
});
