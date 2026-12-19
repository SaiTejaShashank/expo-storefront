export type TtlLruCacheOptions = {
  maxSize: number;
  ttlMs: number;
  now?: () => number;
};

type CacheEntry<T> = {
  value: T;
  expiresAt: number;
};

export type TtlLruCache<T> = {
  get(key: string): T | undefined;
  set(key: string, value: T): void;
  delete(key: string): void;
  clear(): void;
};

export function createTtlLruCache<T>({
  maxSize,
  ttlMs,
  now = Date.now,
}: TtlLruCacheOptions): TtlLruCache<T> {
  const entries = new Map<string, CacheEntry<T>>();

  function isExpired(entry: CacheEntry<T>): boolean {
    return now() >= entry.expiresAt;
  }

  return {
    get(key) {
      const entry = entries.get(key);

      if (!entry) {
        return undefined;
      }

      if (isExpired(entry)) {
        entries.delete(key);
        return undefined;
      }

      entries.delete(key);
      entries.set(key, entry);
      return entry.value;
    },
    set(key, value) {
      if (entries.has(key)) {
        entries.delete(key);
      }

      entries.set(key, { value, expiresAt: now() + ttlMs });

      while (entries.size > maxSize) {
        const oldest = entries.keys().next().value;
        if (oldest === undefined) {
          break;
        }
        entries.delete(oldest);
      }
    },
    delete(key) {
      entries.delete(key);
    },
    clear() {
      entries.clear();
    },
  };
}
