import { memo, useEffect } from 'react';
import { AccessibilityInfo, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Pressable, Text, makeStyles } from '@ds';

export type AddToBagSectionProps = {
  disabled: boolean;
  hint?: string;
  toast: string | null;
  onPress: () => void;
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
}));

function AddToBagSectionComponent({ disabled, hint, toast, onPress }: AddToBagSectionProps) {
  const { t } = useTranslation();
  const styles = useStyles();

  useEffect(() => {
    if (toast) {
      AccessibilityInfo.announceForAccessibility(toast);
    }
  }, [toast]);

  return (
    <View style={styles.wrap}>
      {hint ? (
        <Text variant="caption" color="textSecondary">
          {hint}
        </Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('pdp.addToBag')}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        style={[styles.bar, disabled ? null : styles.enabled]}
      >
        <Text variant="label" color={disabled ? 'buttonDisabledText' : 'textPrimary'}>
          {t('pdp.addToBag')}
        </Text>
      </Pressable>
      {toast ? (
        <Text variant="caption" style={styles.toast}>
          {toast}
        </Text>
      ) : null}
    </View>
  );
}

export const AddToBagSection = memo(AddToBagSectionComponent);
