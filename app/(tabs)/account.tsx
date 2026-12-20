import { lazy, Suspense } from 'react';

import { AccountChrome } from '@/features/account/presentation/components/AccountChrome';
import { AccountSkeleton } from '@/features/account/presentation/components/AccountSkeleton';
import { loadAccountScreen } from '@/features/account/presentation/loadAccountScreen';

const AccountScreen = lazy(() => loadAccountScreen());

function AccountFallback() {
  return (
    <AccountChrome>
      <AccountSkeleton />
    </AccountChrome>
  );
}

export default function AccountRoute() {
  return (
    <Suspense fallback={<AccountFallback />}>
      <AccountScreen />
    </Suspense>
  );
}
