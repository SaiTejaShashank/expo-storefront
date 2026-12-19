import type { UserProfile } from './models';
import type { AccountRepository } from './repository';
import { createGetCurrentUserProfile } from './usecases';

const profile: UserProfile = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'alive',
  species: 'Human',
  gender: 'male',
  origin: 'Earth (C-137)',
  location: 'Citadel of Ricks',
  episodeCount: 51,
  avatar: {
    base: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
    width: 300,
    height: 300,
  },
};

describe('getCurrentUserProfile', () => {
  it('loads the profile for the requested id', async () => {
    const repository: AccountRepository = {
      getProfile: async (id) => ({ ...profile, id }),
    };
    const getCurrentUserProfile = createGetCurrentUserProfile(repository);

    await expect(getCurrentUserProfile(1)).resolves.toMatchObject({
      id: 1,
      name: 'Rick Sanchez',
    });
  });
});
