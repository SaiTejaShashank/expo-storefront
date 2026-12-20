import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, type StyleProp, type ViewStyle } from 'react-native';

import { makeStyles, useTheme } from '../theme';

export type SkeletonProps = {
  width: number | `${number}%`;
  height: number;
  accessibilityLabel: string;
  accessible?: boolean;
  style?: StyleProp<ViewStyle>;
};

const useStyles = makeStyles((theme) => ({
  bone: {
    backgroundColor: theme.colors.skeleton,
    borderRadius: theme.radii.sm,
    overflow: 'hidden',
  },
}));

export function Skeleton({
  width,
  height,
  accessibilityLabel,
  accessible = true,
  style,
}: SkeletonProps) {
  const theme = useTheme();
  const styles = useStyles();
  const [reduceMotion, setReduceMotion] = useState(false);
  const [pulse] = useState(() => new Animated.Value(theme.opacity.full));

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
    if (reduceMotion) {
      pulse.setValue(theme.opacity.full);
      return;
    }

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: theme.opacity.pressed,
          duration: theme.motion.imageTransitionMs,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: theme.opacity.full,
          duration: theme.motion.imageTransitionMs,
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [
    pulse,
    reduceMotion,
    theme.motion.imageTransitionMs,
    theme.opacity.full,
    theme.opacity.pressed,
  ]);

  return (
    <Animated.View
      accessible={accessible}
      accessibilityLabel={accessible ? accessibilityLabel : undefined}
      accessibilityRole={accessible ? 'progressbar' : undefined}
      accessibilityState={accessible ? { busy: true } : undefined}
      accessibilityElementsHidden={!accessible}
      importantForAccessibility={accessible ? 'yes' : 'no'}
      style={[styles.bone, { width, height, opacity: pulse }, style]}
    />
  );
}
