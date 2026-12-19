import { View } from 'react-native';

import { makeStyles } from '../theme';

export type DividerProps = {
  accessibilityLabel?: string;
};

const useStyles = makeStyles((theme) => ({
  line: {
    height: theme.sizes.divider,
    backgroundColor: theme.colors.border,
    alignSelf: 'stretch',
  },
}));

export function Divider({ accessibilityLabel }: DividerProps) {
  const styles = useStyles();

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityLabel ? 'none' : undefined}
      importantForAccessibility={accessibilityLabel ? 'yes' : 'no-hide-descendants'}
      style={styles.line}
    />
  );
}
