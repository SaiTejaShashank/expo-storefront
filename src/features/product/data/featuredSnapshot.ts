import { getJSON, setJSON } from '@/core/storage/kv';
import type { DataSource } from '@/core/config/env';

import type { Product } from '../domain/models';

export type FeaturedSnapshotStore = {
  read(): Product | undefined;
  write(product: Product): void;
};

function isProduct(value: unknown): value is Product {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const product = value as Product;
  return (
    typeof product.id === 'string' &&
    typeof product.title === 'string' &&
    typeof product.updatedAt === 'string' &&
    Array.isArray(product.sizes) &&
    typeof product.price?.amount === 'number' &&
    typeof product.image?.base === 'string'
  );
}

export function featuredSnapshotKey(dataSource: DataSource): string {
  return `product:featured-snapshot:${dataSource}`;
}

export function createFeaturedSnapshotStore(dataSource: DataSource): FeaturedSnapshotStore {
  const key = featuredSnapshotKey(dataSource);

  return {
    read() {
      const stored = getJSON<unknown>(key);
      return isProduct(stored) ? stored : undefined;
    },
    write(product) {
      setJSON(key, product);
    },
  };
}
