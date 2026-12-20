import { ActivityIndicator } from 'react-native';

import { Pressable } from '../atoms/Pressable';
import { Text } from '../atoms/Text';
import { makeStyles, useTheme } from '../theme';

export type ButtonProps = {
  label: string;
  accessibilityLabel?: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
};

const useStyles = makeStyles((theme) => ({
  button: {
    minHeight: theme.sizes.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.lg,
    backgroundColor: theme.colors.buttonPrimary,
    borderRadius: theme.radii.sm,
  },
  disabled: {
    backgroundColor: theme.colors.buttonDisabled,
  },
}));

export function Button({
  label,
  accessibilityLabel,
  onPress,
  disabled = false,
  loading = false,
}: ButtonProps) {
  const theme = useTheme();
  const styles = useStyles();
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={[styles.button, isDisabled ? styles.disabled : null]}
    >
      {loading ? (
        <ActivityIndicator
          color={theme.colors.buttonDisabledText}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
      ) : (
        <Text variant="label" color={isDisabled ? 'buttonDisabledText' : 'buttonPrimaryText'}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}
