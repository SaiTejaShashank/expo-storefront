import { createTtlLruCache } from './ttlLruCache';

describe('createTtlLruCache', () => {
  it('returns a stored value before the TTL expires', () => {
    let now = 1_000;
    const cache = createTtlLruCache<string>({ maxSize: 2, ttlMs: 300, now: () => now });

    cache.set('a', 'one');
    expect(cache.get('a')).toBe('one');

    now = 1_299;
    expect(cache.get('a')).toBe('one');
  });

  it('drops a value after the TTL expires', () => {
    let now = 1_000;
    const cache = createTtlLruCache<string>({ maxSize: 2, ttlMs: 300, now: () => now });

    cache.set('a', 'one');
    now = 1_300;

    expect(cache.get('a')).toBeUndefined();
  });

  it('evicts the least recently used key when full', () => {
    const cache = createTtlLruCache<string>({ maxSize: 2, ttlMs: 1_000 });

    cache.set('a', 'one');
    cache.set('b', 'two');
    expect(cache.get('a')).toBe('one');
    cache.set('c', 'three');

    expect(cache.get('b')).toBeUndefined();
    expect(cache.get('a')).toBe('one');
    expect(cache.get('c')).toBe('three');
  });
});
