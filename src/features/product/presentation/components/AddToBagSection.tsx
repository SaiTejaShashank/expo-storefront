import { memo, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Pressable, Text, makeStyles, useTheme } from '@ds';

export type AddToBagSectionProps = {
  disabled: boolean;
  inBag?: boolean;
  toast: string | null;
  toastKey?: number;
  onToastDismiss?: () => void;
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
  toast,
  toastKey = 0,
  onToastDismiss,
  onPress,
  variant = 'inline',
  bottomInset = 0,
}: AddToBagSectionProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const styles = useStyles();
  const label = inBag ? t('pdp.removeFromBag') : t('pdp.addToBag');
  const [reduceMotion, setReduceMotion] = useState(false);
  const [visibleToast, setVisibleToast] = useState<string | null>(toast);
  const opacity = useRef(new Animated.Value(toast ? theme.opacity.full : 0)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let mounted = true;

    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) {
        setReduceMotion(enabled);
      }
    });

    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (toast) {
      AccessibilityInfo.announceForAccessibility(toast);
    }
  }, [toast, toastKey]);

  useEffect(() => {
    if (!toast) {
      opacity.setValue(0);
      translateY.setValue(0);
      setVisibleToast(null);
      return;
    }

    setVisibleToast(toast);

    const holdMs = theme.motion.toastHoldMs;
    const inMs = reduceMotion ? 0 : theme.motion.toastInMs;
    const outMs = reduceMotion ? 0 : theme.motion.toastOutMs;

    opacity.setValue(reduceMotion ? theme.opacity.full : 0);
    translateY.setValue(reduceMotion ? 0 : theme.spacing.sm);

    const animation = Animated.sequence([
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: theme.opacity.full,
          duration: inMs,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: inMs,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(holdMs),
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: outMs,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: theme.spacing.sm,
          duration: outMs,
          useNativeDriver: true,
        }),
      ]),
    ]);

    animation.start(({ finished }) => {
      if (!finished) {
        return;
      }

      setVisibleToast(null);
      onToastDismiss?.();
    });

    return () => {
      animation.stop();
    };
  }, [
    onToastDismiss,
    opacity,
    reduceMotion,
    theme.motion.toastHoldMs,
    theme.motion.toastInMs,
    theme.motion.toastOutMs,
    theme.opacity.full,
    theme.spacing.sm,
    toast,
    toastKey,
    translateY,
  ]);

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
      {visibleToast ? (
        <Animated.View
          accessibilityLiveRegion="polite"
          accessibilityRole="alert"
          style={{ opacity, transform: [{ translateY }] }}
        >
          <Text variant="caption" color="success" style={styles.toast}>
            {visibleToast}
          </Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

export const AddToBagSection = memo(AddToBagSectionComponent);
