export type CharacterPlaceDto = {
  name: string;
  url: string;
};

export type CharacterDto = {
  id: number;
  name: string;
  status: string;
  species: string;
  type: string;
  gender: string;
  origin: CharacterPlaceDto;
  location: CharacterPlaceDto;
  image: string;
  episode: string[];
  url: string;
  created: string;
};
