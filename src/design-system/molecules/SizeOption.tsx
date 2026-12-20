import { Pressable } from '../atoms/Pressable';
import { Text } from '../atoms/Text';
import { makeStyles } from '../theme';

export type SizeOptionProps = {
  label: string;
  accessibilityLabel: string;
  selected?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

const useStyles = makeStyles((theme) => ({
  option: {
    minWidth: theme.sizes.hitTarget,
    minHeight: theme.sizes.hitTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.xs,
  },
  selected: {
    borderBottomWidth: theme.sizes.hairline,
    borderBottomColor: theme.colors.selected,
  },
  disabledLabel: {
    textDecorationLine: 'line-through',
  },
}));

export function SizeOption({
  label,
  accessibilityLabel,
  selected = false,
  disabled = false,
  onPress,
}: SizeOptionProps) {
  const styles = useStyles();

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected, checked: selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.option, selected ? styles.selected : null]}
    >
      <Text
        variant="caption"
        color={disabled ? 'textSecondary' : 'textPrimary'}
        style={disabled ? styles.disabledLabel : undefined}
      >
        {label}
      </Text>
    </Pressable>
  );
}
