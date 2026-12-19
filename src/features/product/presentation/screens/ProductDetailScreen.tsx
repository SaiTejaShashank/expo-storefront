import { useCallback, useEffect, useMemo, useRef } from 'react';
import { ScrollView, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRouter, type Href } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useContainer } from '@/app-di/ContainerProvider';
import { EmptyState, ErrorState, makeStyles } from '@ds';

import type { ProductPreview } from '../../domain/models';
import { PdpHeader } from '../components/PdpHeader';
import { PdpSections } from '../components/PdpSections';
import { PdpSkeleton } from '../components/PdpSkeleton';
import { GallerySection } from '../components/GallerySection';
import { SummarySection } from '../components/SummarySection';
import { useProductDetailViewModel } from '../viewModels/useProductDetailViewModel';

export type ProductDetailScreenProps = {
  productId?: string;
  preview?: ProductPreview;
};

const useStyles = makeStyles((theme) => ({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  body: {
    flex: 1,
  },
}));

export function ProductDetailScreen({ productId, preview }: ProductDetailScreenProps) {
  const { t } = useTranslation();
  const styles = useStyles();
  const router = useRouter();
  const navigation = useNavigation();
  const container = useContainer();
  const scrollRef = useRef<ScrollView>(null);
  const { state, actions } = useProductDetailViewModel({ productId, preview });
  const config = container.remoteConfig.getConfig();

  useEffect(() => {
    const unsubscribe = navigation.addListener('transitionEnd' as never, () => {
      actions.onTransitionEnd();
    });
    const frame = requestAnimationFrame(() => {
      actions.onTransitionEnd();
    });

    return () => {
      unsubscribe();
      cancelAnimationFrame(frame);
    };
  }, [actions, navigation]);

  const tabs = useMemo(() => {
    const hidden = new Set(config.navigation.categories.hidden);
    return config.navigation.categories.order
      .filter((id) => !hidden.has(id))
      .map((id) => state.categories.find((category) => category.id === id))
      .filter((category): category is { id: string; label: string } => Boolean(category));
  }, [config.navigation.categories.hidden, config.navigation.categories.order, state.categories]);

  const selectedCategoryId = state.product?.categoryId ?? tabs[0]?.id ?? 'men';

  const onLogoPress = useCallback(() => {
    if (!productId) {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    router.push('/');
  }, [productId, router]);

  const onCategoryPress = useCallback(
    (id: string) => {
      router.push(`/search?category=${id}` as Href);
    },
    [router],
  );

  const onSearchPress = useCallback(() => {
    router.push('/search' as Href);
  }, [router]);

  const onZoomPress = useCallback(() => {
    const id = state.product?.id ?? productId;
    if (id) {
      router.push(`/product/${id}/gallery` as Href);
    }
  }, [productId, router, state.product?.id]);

  const onColorPress = useCallback(
    (id: string) => {
      router.replace(`/product/${id}` as Href);
    },
    [router],
  );

  const onSimilarPress = useCallback(
    (id: string) => {
      const item = state.similar.items.find((product) => product.id === id);
      const params = new URLSearchParams();
      if (item) {
        params.set('previewTitle', item.title);
        params.set('previewPrice', String(item.price.amount));
        params.set('previewCurrency', item.price.currency);
        params.set('previewImage', item.image.base);
        params.set('previewAlt', item.image.alt);
      }
      router.push(`/product/${id}?${params.toString()}` as Href);
    },
    [router, state.similar.items],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <PdpHeader
        categories={tabs}
        selectedCategoryId={selectedCategoryId}
        onLogoPress={onLogoPress}
        onCategoryPress={onCategoryPress}
        onSearchPress={onSearchPress}
      />
      <View style={styles.body}>
        {state.status === 'skeleton' ? <PdpSkeleton /> : null}
        {state.status === 'preview' && state.preview ? (
          <ScrollView>
            <GallerySection image={state.preview.image} onZoomPress={onZoomPress} />
            <SummarySection title={state.preview.title} price={state.preview.price} />
          </ScrollView>
        ) : null}
        {state.status === 'error' ? (
          <ErrorState
            title={t('pdp.errorTitle')}
            message={t('pdp.errorMessage')}
            retryLabel={t('common.retry')}
            onRetry={actions.retry}
          />
        ) : null}
        {state.status === 'notFound' ? (
          <EmptyState title={t('pdp.notFoundTitle')} message={t('pdp.notFoundMessage')} />
        ) : null}
        {state.status === 'content' && state.product ? (
          <ScrollView ref={scrollRef}>
            <PdpSections
              product={state.product}
              state={state}
              actions={actions}
              addedToBagLabel={t('pdp.addedToBag')}
              selectSizeHint={t('pdp.selectSize')}
              onZoomPress={onZoomPress}
              onColorPress={onColorPress}
              onSimilarPress={onSimilarPress}
            />
          </ScrollView>
        ) : null}
      </View>
    </SafeAreaView>
  );
}
