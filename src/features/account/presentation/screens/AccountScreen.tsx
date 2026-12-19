import { ScrollView, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ErrorState, Text, makeStyles } from '@ds';

import { AccountSections } from '../components/AccountSections';
import { AccountSkeleton } from '../components/AccountSkeleton';
import { useAccountViewModel } from '../viewModels/useAccountViewModel';

const useStyles = makeStyles((theme) => ({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  title: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.md,
  },
  body: {
    flex: 1,
  },
}));

export function AccountScreen() {
  const { t } = useTranslation();
  const styles = useStyles();
  const { state, actions } = useAccountViewModel();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.title}>
        <Text variant="title" accessibilityRole="header">
          {t('account.title')}
        </Text>
      </View>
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
        <ScrollView style={styles.body}>
          <AccountSections
            profile={state.profile}
            sections={state.sections}
            configVersion={state.configVersion}
          />
        </ScrollView>
      ) : null}
    </SafeAreaView>
  );
}

export default AccountScreen;
