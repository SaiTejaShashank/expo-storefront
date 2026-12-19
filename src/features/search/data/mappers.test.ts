import searchIndex from './mock/fixtures/search-index.json';
import type { SearchCardDto } from './dto';
import { mapSearchCard, mapSearchCards, mapSearchPage } from './mappers';

const cards = (searchIndex as { data: SearchCardDto[] }).data;

describe('search mappers', () => {
  it('maps a search card into a domain product card', () => {
    const mapped = mapSearchCard(cards[0]!);

    expect(mapped).toMatchObject({
      id: 'tiger-tee-red',
      title: 'Tiger Medium Red',
      brand: 'Nova Label',
      categoryId: 'men',
    });
    expect(mapped).not.toHaveProperty('searchText');
  });

  it('drops a card whose image has no URL', () => {
    expect(
      mapSearchCard({
        ...cards[0]!,
        image: { ...cards[0]!.image, base: '   ' },
      }),
    ).toBeUndefined();
  });

  it('maps a page and drops cards without an image', () => {
    const page = mapSearchPage(
      [
        cards[0]!,
        {
          ...cards[1]!,
          id: 'broken-image',
          image: { ...cards[1]!.image, base: '' },
        },
      ],
      { nextCursor: '2', hasMore: true, limit: 2 },
    );

    expect(page.items.map((item) => item.id)).toEqual(['tiger-tee-red']);
    expect(page.hasMore).toBe(true);
    expect(page.nextCursor).toBe('2');
  });

  it('maps the full search index without searchText', () => {
    const mapped = mapSearchCards(cards);

    expect(mapped).toHaveLength(30);
    expect(mapped.every((item) => !('searchText' in item))).toBe(true);
  });
});
