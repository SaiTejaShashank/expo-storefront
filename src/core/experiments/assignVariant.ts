import { fnv1a } from './fnv1a';

export type ExperimentVariantWeight = {
  id: string;
  weight: number;
};

export function assignVariant(
  key: string,
  salt: string,
  variants: readonly ExperimentVariantWeight[],
  installId: string,
): string {
  const first = variants[0];

  if (!first) {
    throw new Error(`Experiment ${key} has no variants`);
  }

  const bucket = fnv1a(`${key}:${salt}:${installId}`) % 100;
  const total = variants.reduce((sum, variant) => sum + variant.weight, 0);
  const target = total === 100 ? bucket : Math.floor((bucket / 100) * total);
  let cumulative = 0;

  for (const variant of variants) {
    cumulative += variant.weight;

    if (target < cumulative) {
      return variant.id;
    }
  }

  const last = variants[variants.length - 1];
  return last ? last.id : first.id;
}
