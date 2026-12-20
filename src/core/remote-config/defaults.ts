import type { RemoteConfig } from './schema';

export const remoteConfigDefaults: RemoteConfig = {
  schemaVersion: 1,
  navigation: {
    categories: {
      order: ['men', 'women', 'kids', 'ftw', 'accessories'],
      hidden: [],
    },
  },
  screens: {
    pdp: {
      sections: [
        { id: 'gallery', type: 'pdp.gallery' },
        { id: 'summary', type: 'pdp.summary' },
        { id: 'sizes', type: 'pdp.sizes' },
        { id: 'colors', type: 'pdp.colors' },
        { id: 'addToBag', type: 'pdp.addToBag', experimentKey: 'pdp_add_to_bag_cta' },
        { id: 'description', type: 'pdp.description', props: { collapsedLines: 6 } },
        { id: 'similar', type: 'pdp.similar', props: { pageSize: 4 } },
      ],
    },
    account: {
      profileId: 1,
      sections: [
        { id: 'profile', type: 'account.profile' },
        { id: 'details', type: 'account.details' },
        { id: 'preferences', type: 'account.preferences' },
        { id: 'appInfo', type: 'account.appInfo' },
      ],
    },
  },
  features: {
    search: { enabled: true, debounceMs: 300, minChars: 2, pageSize: 20 },
  },
  experiments: {
    pdp_add_to_bag_cta: {
      enabled: true,
      salt: 'v1',
      variants: [
        { id: 'inline', weight: 50 },
        { id: 'sticky', weight: 50 },
      ],
      fallbackVariant: 'inline',
    },
  },
};
