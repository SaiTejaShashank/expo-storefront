import { MMKV } from 'react-native-mmkv';

const NAMESPACE = 'storefront';

const storage = new MMKV({ id: NAMESPACE });

function namespacedKey(key: string): string {
  return `${NAMESPACE}:${key}`;
}

export function getJSON<T>(key: string): T | undefined {
  const raw = storage.getString(namespacedKey(key));

  if (raw === undefined) {
    return undefined;
  }

  try {
    return JSON.parse(raw) as T; // JSON boundary: caller supplies the expected shape.
  } catch {
    return undefined;
  }
}

export function setJSON<T>(key: string, value: T): void {
  storage.set(namespacedKey(key), JSON.stringify(value));
}

export function remove(key: string): void {
  storage.delete(namespacedKey(key));
}

export function clearAll(): void {
  storage.clearAll();
}

export function ensureStorageReady(): void {
  storage.getString(namespacedKey('boot'));
}
