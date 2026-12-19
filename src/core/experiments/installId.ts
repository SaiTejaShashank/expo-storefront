import { getJSON, setJSON } from '@/core/storage/kv';

const INSTALL_ID_KEY = 'experiments:installId';

function createInstallId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    const value = char === 'x' ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

export function getInstallId(): string {
  const stored = getJSON<unknown>(INSTALL_ID_KEY);

  if (typeof stored === 'string' && stored.length > 0) {
    return stored;
  }

  const created = createInstallId();
  setJSON(INSTALL_ID_KEY, created);
  return created;
}
