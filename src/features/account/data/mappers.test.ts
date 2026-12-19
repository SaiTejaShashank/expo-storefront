import type { CharacterDto } from './dto';
import { mapCharacter, mapGender, mapStatus } from './mappers';

const rick: CharacterDto = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: {
    name: 'Earth (C-137)',
    url: 'https://rickandmortyapi.com/api/location/1',
  },
  location: {
    name: 'Citadel of Ricks',
    url: 'https://rickandmortyapi.com/api/location/3',
  },
  image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
  episode: [
    'https://rickandmortyapi.com/api/episode/1',
    'https://rickandmortyapi.com/api/episode/2',
  ],
  url: 'https://rickandmortyapi.com/api/character/1',
  created: '2017-11-04T18:48:46.250Z',
};

describe('account mappers', () => {
  it('maps a character DTO into a user profile', () => {
    expect(mapCharacter(rick)).toEqual({
      id: 1,
      name: 'Rick Sanchez',
      status: 'alive',
      species: 'Human',
      gender: 'male',
      origin: 'Earth (C-137)',
      location: 'Citadel of Ricks',
      episodeCount: 2,
      avatar: {
        base: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
        width: 300,
        height: 300,
      },
    });
  });

  it('maps status values onto the domain enum', () => {
    expect(mapStatus('Alive')).toBe('alive');
    expect(mapStatus('Dead')).toBe('dead');
    expect(mapStatus('unknown')).toBe('unknown');
    expect(mapStatus('Mystery')).toBe('unknown');
    expect(mapStatus(undefined)).toBe('unknown');
  });

  it('maps gender values and falls unknown strings back to unknown', () => {
    expect(mapGender('Female')).toBe('female');
    expect(mapGender('Male')).toBe('male');
    expect(mapGender('Genderless')).toBe('genderless');
    expect(mapGender('unknown')).toBe('unknown');
    expect(mapGender('')).toBe('unknown');
  });

  it('replaces empty profile fields with unknown', () => {
    expect(
      mapCharacter({
        ...rick,
        name: '  ',
        species: '',
        origin: { name: '', url: '' },
        location: { name: '   ', url: '' },
      }),
    ).toMatchObject({
      name: 'unknown',
      species: 'unknown',
      origin: 'unknown',
      location: 'unknown',
    });
  });

  it('counts episodes from the episode list length', () => {
    expect(mapCharacter({ ...rick, episode: [] })?.episodeCount).toBe(0);
    expect(
      mapCharacter({
        ...rick,
        episode: undefined as unknown as CharacterDto['episode'],
      })?.episodeCount,
    ).toBe(0);
  });

  it('drops a character without an id or avatar', () => {
    expect(mapCharacter(undefined)).toBeUndefined();
    expect(mapCharacter({ ...rick, id: Number.NaN })).toBeUndefined();
    expect(mapCharacter({ ...rick, image: '   ' })).toBeUndefined();
  });
});
