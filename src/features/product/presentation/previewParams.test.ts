import { parsePreviewParams } from './previewParams';

describe('parsePreviewParams', () => {
  it('builds a preview from tapped-card params', () => {
    expect(
      parsePreviewParams({
        id: 'tiger-tee-black',
        previewTitle: 'Tiger Medium Black',
        previewPrice: '250',
        previewCurrency: 'AED',
        previewImage: '/images/tiger-tee-black',
        previewAlt: 'Black graphic T-shirt, front view',
      }),
    ).toEqual({
      id: 'tiger-tee-black',
      title: 'Tiger Medium Black',
      price: { amount: 250, currency: 'AED', compareAt: null },
      image: {
        base: '/images/tiger-tee-black',
        width: 1080,
        height: 1350,
        alt: 'Black graphic T-shirt, front view',
      },
    });
  });

  it('returns undefined when preview fields are missing', () => {
    expect(parsePreviewParams({ id: 'tiger-tee-black' })).toBeUndefined();
  });
});
