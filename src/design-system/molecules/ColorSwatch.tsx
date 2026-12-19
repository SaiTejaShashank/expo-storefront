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
  ring: {
    width: theme.sizes.swatch + theme.spacing.xxs,
    height: theme.sizes.swatch + theme.spacing.xxs,
    borderRadius: theme.radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: theme.sizes.hairline,
    borderColor: theme.colors.background,
  },
  ringSelected: {
    borderColor: theme.colors.selected,
    borderWidth: theme.spacing.xxs / 2,
  },
  swatch: {
    width: theme.sizes.swatch,
    height: theme.sizes.swatch,
    borderRadius: theme.radii.pill,
    borderWidth: theme.sizes.hairline,
    borderColor: theme.colors.swatchBorder,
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
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      visualSize={theme.sizes.hitTarget}
      style={styles.hit}
    >
      <View style={[styles.ring, selected ? styles.ringSelected : null]}>
        <View style={[styles.swatch, { backgroundColor: color }]} />
      </View>
    </Pressable>
  );
}
