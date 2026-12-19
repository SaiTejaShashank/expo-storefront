const formatters = new Map<string, Intl.NumberFormat>();

export function formatPrice(amount: number, currency: string, locale = 'en-AE'): string {
  const key = `${locale}:${currency}`;
  const existing = formatters.get(key);
  const formatter =
    existing ??
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      currencyDisplay: 'code',
      maximumFractionDigits: 0,
    });

  if (!existing) {
    formatters.set(key, formatter);
  }

  return formatter.format(amount).replace(/\u00a0/g, ' ');
}
