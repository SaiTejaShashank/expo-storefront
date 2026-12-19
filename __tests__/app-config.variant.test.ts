import { execFileSync } from 'node:child_process';

function readExpoConfig(variant: string) {
  const output = execFileSync('npx', ['expo', 'config', '--json'], {
    encoding: 'utf8',
    env: { ...process.env, APP_VARIANT: variant },
  });

  return JSON.parse(output) as {
    name: string;
    scheme: string;
    ios?: { bundleIdentifier?: string };
    android?: { package?: string };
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
});
