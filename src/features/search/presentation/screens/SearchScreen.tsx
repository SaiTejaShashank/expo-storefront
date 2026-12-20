import { useCallback, useEffect } from 'react';
import { AccessibilityInfo, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState, ErrorState, Text, makeStyles } from '@ds';

import { SearchInput } from '../components/SearchInput';
import { SuggestionList } from '../components/SuggestionList';
import { useSearchViewModel } from '../viewModels/useSearchViewModel';

export type SearchScreenProps = {
  q?: string;
};

const useStyles = makeStyles((theme) => ({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  body: {
    flex: 1,
  },
  hint: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.lg,
  },
}));

export function SearchScreen({ q }: SearchScreenProps) {
  const { t } = useTranslation();
  const styles = useStyles();
  const router = useRouter();
  const { state, actions, autoFocus } = useSearchViewModel({ q });

  useEffect(() => {
    router.setParams({
      q: state.input || undefined,
    });
  }, [router, state.input]);

  useEffect(() => {
    if (state.status === 'loading') {
      AccessibilityInfo.announceForAccessibility(t('common.loading'));
    }

    if (state.status === 'content') {
      AccessibilityInfo.announceForAccessibility(
        t('search.results', { count: state.items.length }),
      );
    }

    if (state.status === 'empty') {
      AccessibilityInfo.announceForAccessibility(
        state.query ? t('search.emptyQuery', { q: state.input }) : t('search.empty'),
      );
    }
  }, [state.input, state.items.length, state.query, state.status, t]);

  const onBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/');
  }, [router]);

  const onProductPress = useCallback(
    (id: string) => {
      const product = state.items.find((item) => item.id === id);

      router.push({
        pathname: '/product/[id]',
        params: {
          id,
          previewTitle: product?.title,
          previewPrice: product ? String(product.price.amount) : undefined,
          previewCurrency: product?.price.currency,
          previewImage: product?.image.base,
          previewAlt: product?.image.alt,
        },
      });
    },
    [router, state.items],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <SearchInput
        value={state.input}
        placeholder={t('search.placeholder')}
        accessibilityLabel={t('a11y.search')}
        backLabel={t('a11y.back')}
        submitLabel={t('common.search')}
        autoFocus={autoFocus}
        onChangeText={actions.setInput}
        onSubmit={actions.submit}
        onBack={onBack}
      />
      <View style={styles.body}>
        {state.status === 'idle' ? (
          <View style={styles.hint}>
            <Text variant="body" color="textSecondary">
              {t('search.idleHint')}
            </Text>
          </View>
        ) : null}
        {state.status === 'loading' ? (
          <View style={styles.hint}>
            <Text
              variant="body"
              color="textSecondary"
              accessibilityLiveRegion="polite"
              accessibilityRole="progressbar"
            >
              {t('common.loading')}
            </Text>
          </View>
        ) : null}
        {state.status === 'error' ? (
          <ErrorState
            title={t('search.errorTitle')}
            message={t('search.errorMessage')}
            retryLabel={t('common.retry')}
            onRetry={actions.retry}
          />
        ) : null}
        {state.status === 'empty' ? (
          <EmptyState
            title={state.query ? t('search.emptyQuery', { q: state.input }) : t('search.empty')}
            message={t('search.emptyMessage')}
          />
        ) : null}
        {state.status === 'content' ? (
          <SuggestionList
            products={state.items}
            onPress={onProductPress}
            onEndReached={actions.loadMore}
            loadingMore={state.pageStatus === 'loadingMore'}
            loadingLabel={t('common.loading')}
            loadMoreError={state.pageStatus === 'pageError' ? t('search.pageError') : undefined}
            retryLabel={t('common.retry')}
            onRetry={actions.retryPage}
          />
        ) : null}
      </View>
    </SafeAreaView>
  );
}
