import Ionicons from '@expo/vector-icons/Ionicons';

import { useTheme } from '../theme';
import type { ColorToken } from '../tokens';

const iconSizes = {
  sm: 'iconSm',
  md: 'iconMd',
  lg: 'iconLg',
} as const;

export type IconName = keyof typeof Ionicons.glyphMap;
export type IconSize = keyof typeof iconSizes;

export type IconProps = {
  name: IconName;
  size?: IconSize;
  color?: ColorToken;
  accessibilityLabel?: string;
};

export function Icon({ name, size = 'md', color = 'icon', accessibilityLabel }: IconProps) {
  const theme = useTheme();
  const labelled = Boolean(accessibilityLabel);

  return (
    <Ionicons
      name={name}
      size={theme.sizes[iconSizes[size]]}
      color={theme.colors[color]}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={labelled ? 'image' : undefined}
      accessibilityElementsHidden={!labelled}
      importantForAccessibility={labelled ? 'yes' : 'no-hide-descendants'}
    />
  );
}
