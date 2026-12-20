import type { SectionConfig } from './schema';

type Prioritized = {
  priority?: number;
};

export function sortByPriority<T extends Prioritized>(items: readonly T[]): T[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort((left, right) => {
      const leftPriority = left.item.priority ?? Number.POSITIVE_INFINITY;
      const rightPriority = right.item.priority ?? Number.POSITIVE_INFINITY;

      if (leftPriority !== rightPriority) {
        return leftPriority - rightPriority;
      }

      return left.index - right.index;
    })
    .map(({ item }) => item);
}

export function mergeSections(
  defaults: readonly SectionConfig[],
  remote: readonly SectionConfig[],
): SectionConfig[] {
  const orderedRemote = sortByPriority(remote);
  const seen = new Set(orderedRemote.map((section) => section.id));
  const missingDefaults = defaults.filter((section) => !seen.has(section.id));

  return [...orderedRemote, ...missingDefaults];
}

export function mergeCategoryOrder(
  defaults: readonly string[],
  remote: readonly string[],
): string[] {
  const seen = new Set(remote);
  return [...remote, ...defaults.filter((id) => !seen.has(id))];
}
