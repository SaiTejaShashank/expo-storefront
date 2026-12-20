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
      'sizes',
      'colors',
      'addToBag',
      'description',
      'similar',
    ]);
  });

  it('reorders sections by priority and keeps missing default keys', () => {
    const config = parseRemoteConfig({
      ...remoteConfigDefaults,
      screens: {
        ...remoteConfigDefaults.screens,
        account: {
          profileId: 1,
          sections: [
            { id: 'appInfo', type: 'account.appInfo', priority: 2 },
            { id: 'profile', type: 'account.profile', priority: 1 },
          ],
        },
        pdp: {
          sections: [
            { id: 'similar', type: 'pdp.similar', priority: 1 },
            { id: 'gallery', type: 'pdp.gallery', priority: 2 },
          ],
        },
      },
    });

    expect(config.screens.account.sections.map((section) => section.id)).toEqual([
      'profile',
      'appInfo',
      'details',
      'preferences',
    ]);
    expect(config.screens.pdp.sections.map((section) => section.id)).toEqual([
      'similar',
      'gallery',
      'summary',
      'sizes',
      'colors',
      'addToBag',
      'description',
    ]);
  });

  it('keeps a fully specified remote category and section order', () => {
    const config = parseRemoteConfig({
      ...remoteConfigDefaults,
      navigation: {
        categories: {
          order: ['accessories', 'men', 'women', 'kids', 'ftw'],
          hidden: [],
        },
      },
      screens: {
        ...remoteConfigDefaults.screens,
        pdp: {
          sections: [
            { id: 'gallery', type: 'pdp.gallery' },
            { id: 'summary', type: 'pdp.summary' },
            { id: 'similar', type: 'pdp.similar', props: { pageSize: 4 } },
            { id: 'sizes', type: 'pdp.sizes' },
            { id: 'colors', type: 'pdp.colors' },
            { id: 'addToBag', type: 'pdp.addToBag', experimentKey: 'pdp_add_to_bag_cta' },
            { id: 'description', type: 'pdp.description', props: { collapsedLines: 6 } },
          ],
        },
      },
    });

    expect(config.navigation.categories.order).toEqual([
      'accessories',
      'men',
      'women',
      'kids',
      'ftw',
    ]);
    expect(config.screens.pdp.sections.map((section) => section.id)).toEqual([
      'gallery',
      'summary',
      'similar',
      'sizes',
      'colors',
      'addToBag',
      'description',
    ]);
  });

  it('keeps remote category order and appends missing default ids', () => {
    const config = parseRemoteConfig({
      ...remoteConfigDefaults,
      navigation: {
        categories: {
          order: ['women', 'men'],
          hidden: [],
        },
      },
    });

    expect(config.navigation.categories.order).toEqual([
      'women',
      'men',
      'kids',
      'ftw',
      'accessories',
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
