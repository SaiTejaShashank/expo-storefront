import { View } from 'react-native';

import { Text } from '../atoms/Text';
import { makeStyles } from '../theme';

export type PriceProps = {
  value: string;
  compareAt?: string;
  accessibilityLabel: string;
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
}));

export function Price({ value, compareAt, accessibilityLabel }: PriceProps) {
  const styles = useStyles();

  return (
    <View accessible accessibilityLabel={accessibilityLabel} style={styles.row}>
      <Text variant="price">{value}</Text>
      {compareAt ? (
        <Text variant="caption" color="textSecondary" style={styles.compareAt}>
          {compareAt}
        </Text>
      ) : null}
    </View>
  );
}
