import { remoteConfigDefaults } from './defaults';
import { mergeCategoryOrder, mergeSections } from './merge';
import { remoteConfigSchema, sectionSchema, type RemoteConfig, type SectionConfig } from './schema';

const SUPPORTED_SCHEMA_VERSION = 1;

function parseSections(raw: unknown[]): SectionConfig[] {
  return raw.flatMap((section) => {
    const parsed = sectionSchema.safeParse(section);
    return parsed.success ? [parsed.data] : [];
  });
}

export function parseRemoteConfig(input: unknown): RemoteConfig {
  const parsed = remoteConfigSchema.safeParse(input);

  if (!parsed.success || parsed.data.schemaVersion !== SUPPORTED_SCHEMA_VERSION) {
    return remoteConfigDefaults;
  }

  return {
    ...parsed.data,
    navigation: {
      categories: {
        order: mergeCategoryOrder(
          remoteConfigDefaults.navigation.categories.order,
          parsed.data.navigation.categories.order,
        ),
        hidden: parsed.data.navigation.categories.hidden,
      },
    },
    screens: {
      pdp: {
        sections: mergeSections(
          remoteConfigDefaults.screens.pdp.sections,
          parseSections(parsed.data.screens.pdp.sections),
        ),
      },
      account: {
        profileId: parsed.data.screens.account.profileId,
        sections: mergeSections(
          remoteConfigDefaults.screens.account.sections,
          parseSections(parsed.data.screens.account.sections),
        ),
      },
    },
  };
}
