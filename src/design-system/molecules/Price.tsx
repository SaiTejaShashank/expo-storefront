import { View } from 'react-native';

import { Text } from '../atoms/Text';
import { makeStyles } from '../theme';

export type PriceProps = {
  value: string;
  compareAt?: string;
  accessibilityLabel: string;
  refreshing?: boolean;
};

const useStyles = makeStyles((theme) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  compareAt: {
    textDecorationLine: 'line-through',
  },
  refreshing: {
    opacity: 0.6,
  },
}));

export function Price({ value, compareAt, accessibilityLabel, refreshing = false }: PriceProps) {
  const styles = useStyles();

  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel}
      style={[styles.row, refreshing ? styles.refreshing : null]}
    >
      <Text variant="price">{value}</Text>
      {compareAt ? (
        <Text variant="caption" color="textSecondary" style={styles.compareAt}>
          {compareAt}
        </Text>
      ) : null}
    </View>
  );
}
