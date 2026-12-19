import { assignVariant } from './assignVariant';

const variants = [
  { id: 'inline', weight: 50 },
  { id: 'sticky', weight: 50 },
];

describe('assignVariant', () => {
  it('is deterministic for the same install id', () => {
    const first = assignVariant('pdp_add_to_bag_cta', 'v1', variants, 'install-1');
    const second = assignVariant('pdp_add_to_bag_cta', 'v1', variants, 'install-1');

    expect(second).toBe(first);
  });

  it('stays within 3 percent of the configured weights over 10k ids', () => {
    const counts = { inline: 0, sticky: 0 };

    for (let index = 0; index < 10_000; index += 1) {
      const variant = assignVariant('pdp_add_to_bag_cta', 'v1', variants, `install-${index}`);
      counts[variant as 'inline' | 'sticky'] += 1;
    }

    expect(counts.inline / 10_000).toBeGreaterThan(0.47);
    expect(counts.inline / 10_000).toBeLessThan(0.53);
    expect(counts.sticky / 10_000).toBeGreaterThan(0.47);
    expect(counts.sticky / 10_000).toBeLessThan(0.53);
  });
});
