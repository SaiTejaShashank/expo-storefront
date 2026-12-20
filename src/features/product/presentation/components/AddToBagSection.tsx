import { memo, useEffect } from 'react';
import { AccessibilityInfo, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Pressable, Text, makeStyles } from '@ds';

export type AddToBagSectionProps = {
  disabled: boolean;
  inBag?: boolean;
  hint?: string;
  toast: string | null;
  onPress: () => void;
  variant?: 'inline' | 'sticky';
  bottomInset?: number;
};

const useStyles = makeStyles((theme) => ({
  wrap: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  bar: {
    minHeight: theme.sizes.button,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.buttonDisabled,
    borderRadius: theme.radii.sm,
  },
  enabled: {
    backgroundColor: theme.colors.surfaceMuted,
  },
  toast: {
    paddingVertical: theme.spacing.xs,
  },
  sticky: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.background,
    borderTopWidth: theme.sizes.hairline,
    borderTopColor: theme.colors.border,
    paddingBottom: theme.spacing.md,
  },
}));

function AddToBagSectionComponent({
  disabled,
  inBag = false,
  hint,
  toast,
  onPress,
  variant = 'inline',
  bottomInset = 0,
}: AddToBagSectionProps) {
  const { t } = useTranslation();
  const styles = useStyles();
  const label = inBag ? t('pdp.removeFromBag') : t('pdp.addToBag');

  useEffect(() => {
    if (toast) {
      AccessibilityInfo.announceForAccessibility(toast);
    }
  }, [toast]);

  return (
    <View
      testID={variant === 'sticky' ? 'add-to-bag-sticky' : 'add-to-bag-inline'}
      style={[
        styles.wrap,
        variant === 'sticky' ? styles.sticky : null,
        variant === 'sticky'
          ? {
              paddingBottom:
                bottomInset +
                (typeof styles.sticky.paddingBottom === 'number' ? styles.sticky.paddingBottom : 0),
            }
          : null,
      ]}
    >
      {hint ? (
        <Text variant="caption" color="success">
          {hint}
        </Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        style={[styles.bar, disabled ? null : styles.enabled]}
      >
        <Text variant="label" color={disabled ? 'buttonDisabledText' : 'textPrimary'}>
          {label}
        </Text>
      </Pressable>
      {toast ? (
        <Text variant="caption" color="success" style={styles.toast}>
          {toast}
        </Text>
      ) : null}
    </View>
  );
}

export const AddToBagSection = memo(AddToBagSectionComponent);
