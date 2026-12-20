import { clearAll } from '@/core/storage/kv';

import {
  readAppLanguage,
  readThemePreference,
  writeAppLanguage,
  writeThemePreference,
} from './appearance';

describe('theme preference storage', () => {
  afterEach(() => {
    clearAll();
  });

  it('defaults to system when nothing is stored', () => {
    expect(readThemePreference()).toBe('system');
  });

  it('round-trips a stored preference', () => {
    writeThemePreference('dark');

    expect(readThemePreference()).toBe('dark');
  });

  it('round-trips a stored language', () => {
    writeAppLanguage('hi');

    expect(readAppLanguage()).toBe('hi');
  });
});
