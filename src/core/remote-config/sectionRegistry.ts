import type { SectionConfig } from './schema';

export const PDP_SECTION_TYPES = [
  'pdp.gallery',
  'pdp.summary',
  'pdp.sizes',
  'pdp.colors',
  'pdp.addToBag',
  'pdp.description',
  'pdp.similar',
] as const;

export type PdpSectionType = (typeof PDP_SECTION_TYPES)[number];

export type SectionRegistry<T> = Partial<Record<PdpSectionType, T>>;

const knownTypes = new Set<string>(PDP_SECTION_TYPES);

export function isPdpSectionType(type: string): type is PdpSectionType {
  return knownTypes.has(type);
}

export function resolvePdpSections(sections: readonly SectionConfig[]): SectionConfig[] {
  return sections.filter((section) => section.enabled !== false && isPdpSectionType(section.type));
}
