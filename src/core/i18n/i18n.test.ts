import i18n from './index';

describe('i18n', () => {
  it('returns the English copy for a known key', () => {
    expect(i18n.t('pdp.addToBag')).toBe('Add to bag now');
  });

  it('interpolates accessibility labels', () => {
    expect(i18n.t('a11y.sizeOutOfStock', { size: 'M' })).toBe('Size M, out of stock');
  });
});
