import { UNKNOWN_VALUE, isKnownStatus } from './models';

describe('account domain models', () => {
  it('treats only alive and dead as known statuses', () => {
    expect(isKnownStatus('alive')).toBe(true);
    expect(isKnownStatus('dead')).toBe(true);
    expect(isKnownStatus('unknown')).toBe(false);
  });

  it('uses unknown as the fallback label', () => {
    expect(UNKNOWN_VALUE).toBe('unknown');
  });
});
