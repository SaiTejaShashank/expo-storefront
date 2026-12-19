import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { embeddedFonts } from './fonts';
import { fontFamilies, typography } from './tokens';

const projectRoot = join(__dirname, '../..');

type FontPlugin = [
  'expo-font',
  {
    fonts: string[];
  },
];

function isFontPlugin(plugin: unknown): plugin is FontPlugin {
  return Array.isArray(plugin) && plugin[0] === 'expo-font';
}

describe('embedded fonts', () => {
  it('ships Roboto Light, Regular, and Medium next to the app', () => {
    for (const font of embeddedFonts) {
      expect(existsSync(join(projectRoot, font.path))).toBe(true);
    }
  });

  it('registers those files with the expo-font config plugin', () => {
    const config = JSON.parse(readFileSync(join(projectRoot, 'app.json'), 'utf8')) as {
      expo: { plugins: unknown[] };
    };
    const plugin = config.expo.plugins.find(isFontPlugin);

    expect(plugin?.[1].fonts).toEqual(embeddedFonts.map((font) => font.path));
  });

  it('exposes the plugin through the resolved Expo config', () => {
    const output = execFileSync('npx', ['expo', 'config', '--json'], {
      encoding: 'utf8',
      cwd: projectRoot,
    });
    const config = JSON.parse(output) as { plugins?: unknown[] };
    const plugin = config.plugins?.find(isFontPlugin);

    expect(plugin?.[1].fonts).toEqual(embeddedFonts.map((font) => font.path));
  });

  it('maps typography roles onto the embedded family names', () => {
    const families = new Set(Object.values(fontFamilies));

    expect(embeddedFonts.map((font) => font.family)).toEqual([
      fontFamilies.light,
      fontFamilies.regular,
      fontFamilies.medium,
    ]);

    for (const role of Object.values(typography)) {
      expect(families.has(role.fontFamily)).toBe(true);
      expect(role).not.toHaveProperty('fontWeight');
    }
  });
});
