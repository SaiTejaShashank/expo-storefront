import { View } from 'react-native';

import { Pressable } from '../atoms/Pressable';
import { makeStyles, useTheme } from '../theme';

export type ColorSwatchProps = {
  color: string;
  accessibilityLabel: string;
  selected?: boolean;
  onPress: () => void;
};

const useStyles = makeStyles((theme) => ({
  hit: {
    width: theme.sizes.hitTarget,
    height: theme.sizes.hitTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatch: {
    width: theme.sizes.swatch,
    height: theme.sizes.swatch,
    borderRadius: theme.radii.sm,
    borderWidth: theme.sizes.hairline,
    borderColor: theme.colors.swatchBorder,
  },
  swatchSelected: {
    borderColor: theme.colors.selected,
    borderWidth: theme.sizes.hairline * 2,
  },
}));

export function ColorSwatch({
  color,
  accessibilityLabel,
  selected = false,
  onPress,
}: ColorSwatchProps) {
  const theme = useTheme();
  const styles = useStyles();

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected, checked: selected }}
      onPress={onPress}
      visualSize={theme.sizes.hitTarget}
      style={styles.hit}
    >
      <View
        style={[styles.swatch, { backgroundColor: color }, selected ? styles.swatchSelected : null]}
      />
    </Pressable>
  );
}
