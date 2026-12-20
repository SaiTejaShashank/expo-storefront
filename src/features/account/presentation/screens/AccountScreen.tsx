import { ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ErrorState } from '@ds';

import { AccountChrome } from '../components/AccountChrome';
import { AccountSections } from '../components/AccountSections';
import { AccountSkeleton } from '../components/AccountSkeleton';
import { useAccountViewModel } from '../viewModels/useAccountViewModel';

export function AccountScreen() {
  const { t } = useTranslation();
  const { state, actions } = useAccountViewModel();

  return (
    <AccountChrome>
      {state.status === 'skeleton' ? <AccountSkeleton /> : null}
      {state.status === 'error' ? (
        <ErrorState
          title={t('account.errorTitle')}
          message={t('account.errorMessage')}
          retryLabel={t('common.retry')}
          onRetry={actions.retry}
        />
      ) : null}
      {state.status === 'notFound' ? (
        <ErrorState
          title={t('account.notFoundTitle')}
          message={t('account.notFoundMessage')}
          retryLabel={t('common.retry')}
          onRetry={actions.retry}
        />
      ) : null}
      {state.status === 'content' && state.profile ? (
        <ScrollView>
          <AccountSections
            profile={state.profile}
            sections={state.sections}
            configVersion={state.configVersion}
          />
        </ScrollView>
      ) : null}
    </AccountChrome>
  );
}

export default AccountScreen;
