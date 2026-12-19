import { AppError } from '@/core/errors/appError';

import {
  createMockAccountDataSource,
  resetAccountMockKnob,
  setAccountMockKnob,
} from './mockDataSource';

describe('mock account data source', () => {
  const source = createMockAccountDataSource();

  afterEach(() => {
    resetAccountMockKnob();
  });

  it('returns the Rick fixture for profile id 1', async () => {
    await expect(source.getProfile(1)).resolves.toMatchObject({
      id: 1,
      name: 'Rick Sanchez',
      status: 'alive',
      episodeCount: 51,
    });
  });

  it('returns a second fixture so profileId can change', async () => {
    await expect(source.getProfile(2)).resolves.toMatchObject({
      id: 2,
      name: 'Morty Smith',
    });
  });

  it('treats an unknown id as not found', async () => {
    await expect(source.getProfile(9999)).rejects.toMatchObject({ code: 'notFound' });
  });

  it('honours the error and notFound knobs', async () => {
    setAccountMockKnob({ profile: 'error' });
    await expect(source.getProfile(1)).rejects.toBeInstanceOf(AppError);

    setAccountMockKnob({ profile: 'notFound' });
    await expect(source.getProfile(1)).rejects.toMatchObject({ code: 'notFound' });
  });
});
