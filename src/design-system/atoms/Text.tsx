import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { moderateScale } from '@/core/utils/scale';

import { makeStyles, useTheme } from '../theme';
import { maxFontSizeMultiplier } from '../tokens';
import type { ColorToken, TypographyRole } from '../tokens';

const headingVariants: ReadonlySet<TypographyRole> = new Set(['title']);

export type TextProps = Omit<RNTextProps, 'role'> & {
  variant?: TypographyRole;
  color?: ColorToken;
};

const useStyles = makeStyles((theme) => ({
  base: {
    color: theme.colors.textPrimary,
  },
}));

export function Text({
  variant = 'body',
  color = 'textPrimary',
  style,
  accessibilityRole,
  children,
  ...rest
}: TextProps) {
  const theme = useTheme();
  const styles = useStyles();
  const role = theme.typography[variant];
  const isHeading = headingVariants.has(variant);

  return (
    <RNText
      {...rest}
      accessibilityRole={accessibilityRole ?? (isHeading ? 'header' : 'text')}
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      style={[
        styles.base,
        {
          color: theme.colors[color],
          fontFamily: role.fontFamily,
          fontSize: moderateScale(role.fontSize),
          lineHeight: moderateScale(role.lineHeight),
          letterSpacing: role.letterSpacing,
        },
        style,
      ]}
    >
      {children}
    </RNText>
  );
}
