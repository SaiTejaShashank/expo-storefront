import i18n from './index';

describe('i18n', () => {
  it('returns the English copy for a known key', () => {
    expect(i18n.t('pdp.addToBag')).toBe('Add to bag (Changed via OTA)');
  });

  it('interpolates accessibility labels', () => {
    expect(i18n.t('a11y.sizeOutOfStock', { size: 'M' })).toBe('Size M, out of stock');
  });

  it('returns Hindi copy after switching language', async () => {
    await i18n.changeLanguage('hi');

    expect(i18n.t('account.title')).toBe('मेरा खाता');
  });
});
