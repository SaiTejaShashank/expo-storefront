import { remoteConfigDefaults } from './defaults';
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
    screens: {
      pdp: { sections: parseSections(parsed.data.screens.pdp.sections) },
      account: {
        profileId: parsed.data.screens.account.profileId,
        sections: parseSections(parsed.data.screens.account.sections),
      },
    },
  };
}
