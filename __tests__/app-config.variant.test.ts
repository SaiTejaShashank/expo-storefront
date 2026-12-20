import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';

function readExpoConfig(variant: string) {
  const output = execFileSync('npx', ['expo', 'config', '--json'], {
    encoding: 'utf8',
    env: { ...process.env, APP_VARIANT: variant },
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
    'maps %s to a unique name, identifier, and scheme',
    (variant, name, identifier, scheme) => {
      const config = readExpoConfig(variant);

      expect(config.name).toBe(name);
      expect(config.scheme).toBe(scheme);
      expect(config.ios?.bundleIdentifier).toBe(identifier);
      expect(config.android?.package).toBe(identifier);
    },
  );

  it('uses nativeVersion so a version bump isolates previously published updates', () => {
    const config = readExpoConfig('preview');

    expect(config.version).toBe('1.0.1');
    expect(config.runtimeVersion?.policy).toBe('nativeVersion');
  });

  it('attaches Firebase files only when they match the variant identifier', () => {
    const development = readExpoConfig('development');
    const preview = readExpoConfig('preview');
    const hasLocalFiles =
      existsSync('google-services.json') && existsSync('GoogleService-Info.plist');

    if (!hasLocalFiles) {
      expect(development.android?.googleServicesFile).toBeUndefined();
      expect(development.ios?.googleServicesFile).toBeUndefined();
      return;
    }

    expect(development.android?.googleServicesFile).toBe('./google-services.json');
    expect(development.ios?.googleServicesFile).toBe('./GoogleService-Info.plist');
    expect(development.plugins).toContain('./plugins/withCrashlyticsGoogleServicesPlist');
    expect(preview.android?.googleServicesFile).toBeUndefined();
    expect(preview.ios?.googleServicesFile).toBeUndefined();
  });
});
