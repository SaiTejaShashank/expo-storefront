import { colors, contrastPairs } from './colors';
import { contrastRatio } from './contrast';
import { spacing } from './spacing';
import { typography } from './typography';

const MIN_CONTRAST = 4.5;

describe('design tokens', () => {
  it.each(contrastPairs)(
    'keeps $foreground on $background at WCAG AA contrast',
    ({ foreground, background }) => {
      expect(contrastRatio(colors[foreground], colors[background])).toBeGreaterThanOrEqual(
        MIN_CONTRAST,
      );
    },
  );

  it('uses a 4-based spacing scale', () => {
    for (const value of Object.values(spacing)) {
      expect(value % 4).toBe(0);
    }
  });

  it('defines typography roles without fontWeight', () => {
    for (const role of Object.values(typography)) {
      expect(role).not.toHaveProperty('fontWeight');
      expect(role.fontFamily.startsWith('Roboto-')).toBe(true);
    }
  });
});
