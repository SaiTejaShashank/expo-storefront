import {
  Pressable as RNPressable,
  type PressableProps as RNPressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { makeStyles, useTheme } from '../theme';

type PressableRole = 'button' | 'tab' | 'search' | 'link' | 'adjustable' | 'imagebutton' | 'radio';

export type PressableProps = Omit<RNPressableProps, 'accessibilityRole' | 'children'> & {
  accessibilityRole: PressableRole;
  accessibilityLabel: string;
  visualSize?: number;
  children: RNPressableProps['children'];
};

const useStyles = makeStyles((theme) => ({
  pressed: {
    opacity: theme.opacity.pressed,
  },
  disabled: {
    opacity: theme.opacity.disabled,
  },
}));

function hitSlopFor(visualSize: number | undefined, hitTarget: number) {
  if (visualSize === undefined) {
    return undefined;
  }

  const extra = Math.max(0, (hitTarget - visualSize) / 2);

  if (extra === 0) {
    return undefined;
  }

  return { top: extra, bottom: extra, left: extra, right: extra };
}

export function Pressable({
  accessibilityRole,
  accessibilityLabel,
  accessibilityState,
  disabled,
  visualSize,
  hitSlop,
  style,
  children,
  ...rest
}: PressableProps) {
  const theme = useTheme();
  const styles = useStyles();
  const resolvedHitSlop = hitSlop ?? hitSlopFor(visualSize, theme.sizes.hitTarget);

  return (
    <RNPressable
      {...rest}
      accessible
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ ...accessibilityState, disabled: Boolean(disabled) }}
      disabled={disabled}
      hitSlop={resolvedHitSlop}
      style={(state) => {
        const resolvedStyle: StyleProp<ViewStyle> =
          typeof style === 'function' ? style(state) : style;

        return [
          resolvedStyle,
          state.pressed ? styles.pressed : null,
          disabled ? styles.disabled : null,
        ];
      }}
    >
      {children}
    </RNPressable>
  );
}
