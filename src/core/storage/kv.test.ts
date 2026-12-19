import { clearAll, ensureStorageReady, getJSON, remove, setJSON } from './kv';

jest.mock('react-native-mmkv');

describe('kv storage', () => {
  beforeEach(() => {
    clearAll();
  });

  it('round-trips a JSON value', () => {
    setJSON('session', { installId: 'abc', count: 2 });

    expect(getJSON<{ installId: string; count: number }>('session')).toEqual({
      installId: 'abc',
      count: 2,
    });
  });

  it('returns undefined for a missing key', () => {
    expect(getJSON('missing')).toBeUndefined();
  });

  it('returns undefined when stored JSON is invalid', () => {
    const { MMKV } = jest.requireMock('react-native-mmkv') as {
      MMKV: new (options?: { id?: string }) => { set: (key: string, value: string) => void };
    };
    const storage = new MMKV({ id: 'storefront' });
    storage.set('storefront:broken', '{');

    expect(getJSON('broken')).toBeUndefined();
  });

  it('removes a stored value', () => {
    setJSON('theme', 'light');
    remove('theme');

    expect(getJSON('theme')).toBeUndefined();
  });

  it('touches storage during boot without throwing', () => {
    expect(() => ensureStorageReady()).not.toThrow();
  });
});
