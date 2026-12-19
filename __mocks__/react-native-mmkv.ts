const stores = new Map<string, Map<string, string>>();

function getStore(id: string): Map<string, string> {
  const existing = stores.get(id);

  if (existing) {
    return existing;
  }

  const created = new Map<string, string>();
  stores.set(id, created);
  return created;
}

export class MMKV {
  private readonly store: Map<string, string>;

  constructor(options?: { id?: string }) {
    this.store = getStore(options?.id ?? 'mmkv.default');
  }

  set(key: string, value: string | number | boolean): void {
    this.store.set(key, String(value));
  }

  getString(key: string): string | undefined {
    return this.store.get(key);
  }

  delete(key: string): void {
    this.store.delete(key);
  }

  clearAll(): void {
    this.store.clear();
  }

  contains(key: string): boolean {
    return this.store.has(key);
  }

  getAllKeys(): string[] {
    return [...this.store.keys()];
  }
}

export function resetMMKVMocks(): void {
  stores.clear();
}
