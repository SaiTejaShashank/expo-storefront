import { z } from 'zod';

export const sectionSchema = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  enabled: z.boolean().optional(),
  priority: z.number().optional(),
  props: z.record(z.string(), z.unknown()).optional(),
  experimentKey: z.string().optional(),
});

export const remoteConfigSchema = z.object({
  schemaVersion: z.number().int().positive(),
  navigation: z.object({
    categories: z.object({
      order: z.array(z.string()),
      hidden: z.array(z.string()),
    }),
  }),
  screens: z.object({
    pdp: z.object({
      sections: z.array(z.unknown()),
    }),
    account: z.object({
      profileId: z.number(),
      sections: z.array(z.unknown()),
    }),
  }),
  features: z.object({
    search: z.object({
      enabled: z.boolean(),
      debounceMs: z.number(),
      minChars: z.number(),
      pageSize: z.number(),
    }),
  }),
  experiments: z.record(
    z.string(),
    z.object({
      enabled: z.boolean(),
      salt: z.string(),
      variants: z.array(
        z.object({
          id: z.string(),
          weight: z.number(),
        }),
      ),
      fallbackVariant: z.string(),
    }),
  ),
});

export type SectionConfig = z.infer<typeof sectionSchema>;

type ParsedRemoteConfig = z.infer<typeof remoteConfigSchema>;

export type RemoteConfig = Omit<ParsedRemoteConfig, 'screens'> & {
  screens: {
    pdp: { sections: SectionConfig[] };
    account: { profileId: number; sections: SectionConfig[] };
  };
};
