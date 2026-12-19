import { formatPrice } from './formatPrice';

describe('formatPrice', () => {
  it('formats major units with the currency code', () => {
    expect(formatPrice(250, 'AED', 'en-AE')).toBe('AED 250');
  });

  it('reuses the formatter for the same locale and currency', () => {
    const first = formatPrice(85, 'AED', 'en-AE');
    const second = formatPrice(120, 'AED', 'en-AE');

    expect(first).toBe('AED 85');
    expect(second).toBe('AED 120');
  });
});
