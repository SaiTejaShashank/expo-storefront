import { IMAGE_WIDTHS, imageUrl } from './imageUrl';

const image = { base: '/images/tiger-tee-red', width: 1080, height: 1350 };

describe('imageUrl', () => {
  it.each(IMAGE_WIDTHS)('picks bucket %s when the required width matches it exactly', (width) => {
    expect(imageUrl(image, width, 1)).toBe(`/images/tiger-tee-red_w${width}.webp`);
  });

  it.each([
    [161, 320],
    [321, 480],
    [481, 720],
    [721, 1080],
  ] as const)('steps up from %s px to the %s bucket', (required, bucket) => {
    expect(imageUrl(image, required, 1)).toBe(`/images/tiger-tee-red_w${bucket}.webp`);
  });

  it.each([1, 2, 3] as const)('multiplies layout width by device pixel ratio %s', (pixelRatio) => {
    expect(imageUrl(image, 180, pixelRatio)).toBe(
      pixelRatio === 1
        ? '/images/tiger-tee-red_w320.webp'
        : pixelRatio === 2
          ? '/images/tiger-tee-red_w480.webp'
          : '/images/tiger-tee-red_w720.webp',
    );
  });

  it('clamps an oversized layout to the largest bucket', () => {
    expect(imageUrl(image, 2000, 3)).toBe('/images/tiger-tee-red_w1080.webp');
  });

  it('uses the largest bucket when the layout width is unknown', () => {
    expect(imageUrl(image, 0, 2)).toBe('/images/tiger-tee-red_w1080.webp');
    expect(imageUrl(image, Number.NaN, 2)).toBe('/images/tiger-tee-red_w1080.webp');
  });

  it('returns a complete image URL unchanged', () => {
    expect(
      imageUrl(
        {
          base: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
          width: 300,
          height: 300,
        },
        96,
        2,
      ),
    ).toBe('https://rickandmortyapi.com/api/character/avatar/1.jpeg');
  });
});
