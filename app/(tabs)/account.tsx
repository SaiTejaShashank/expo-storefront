import { lazy, Suspense } from 'react';
import { View } from 'react-native';

import { AccountSkeleton } from '@/features/account/presentation/components/AccountSkeleton';
import { loadAccountScreen } from '@/features/account/presentation/loadAccountScreen';
import { makeStyles } from '@ds';

const AccountScreen = lazy(() => loadAccountScreen());

const useStyles = makeStyles((theme) => ({
  fallback: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
}));

function AccountFallback() {
  const styles = useStyles();

  return (
    <View style={styles.fallback}>
      <AccountSkeleton />
    </View>
  );
}

export default function AccountRoute() {
  return (
    <Suspense fallback={<AccountFallback />}>
      <AccountScreen />
    </Suspense>
  );
}
