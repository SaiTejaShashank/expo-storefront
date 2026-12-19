import { remoteConfigDefaults } from './defaults';
import { parseRemoteConfig } from './parse';
import { LocalDefaultsProvider } from './provider';
import { resolvePdpSections } from './sectionRegistry';

describe('remote config', () => {
  it('returns the bundled defaults from LocalDefaultsProvider', () => {
    const config = new LocalDefaultsProvider().getConfig();

    expect(config.schemaVersion).toBe(1);
    expect(config.navigation.categories.order).toEqual([
      'men',
      'women',
      'kids',
      'ftw',
      'accessories',
    ]);
    expect(config.screens.pdp.sections.map((section) => section.type)).toEqual([
      'pdp.gallery',
      'pdp.summary',
      'pdp.sizes',
      'pdp.colors',
      'pdp.addToBag',
      'pdp.description',
      'pdp.similar',
    ]);
  });

  it('drops a malformed section and keeps the rest', () => {
    const config = parseRemoteConfig({
      ...remoteConfigDefaults,
      screens: {
        ...remoteConfigDefaults.screens,
        pdp: {
          sections: [
            { id: 'gallery', type: 'pdp.gallery' },
            { id: 12, type: 'pdp.summary' },
            { id: 'summary', type: 'pdp.summary' },
          ],
        },
      },
    });

    expect(config.screens.pdp.sections.map((section) => section.id)).toEqual([
      'gallery',
      'summary',
    ]);
  });

  it('falls back to defaults when the schema version is unknown', () => {
    expect(parseRemoteConfig({ ...remoteConfigDefaults, schemaVersion: 99 })).toEqual(
      new LocalDefaultsProvider().getConfig(),
    );
  });

  it('skips unknown and disabled section types', () => {
    const resolved = resolvePdpSections([
      { id: 'gallery', type: 'pdp.gallery' },
      { id: 'promo', type: 'pdp.promo' },
      { id: 'sizes', type: 'pdp.sizes', enabled: false },
      { id: 'summary', type: 'pdp.summary' },
    ]);

    expect(resolved.map((section) => section.id)).toEqual(['gallery', 'summary']);
  });
});
