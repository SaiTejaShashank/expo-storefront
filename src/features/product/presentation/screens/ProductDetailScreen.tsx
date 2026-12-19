import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation, useRouter } from 'expo-router';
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
    if (state.status === 'content' && state.product) {
      container.analytics.track({ name: 'pdp_view', productId: state.product.id });
    }
  }, [container.analytics, state.product, state.status]);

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

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const highlightedCategoryId =
    selectedCategoryId ?? state.product?.categoryId ?? tabs[0]?.id ?? 'men';

  const onLogoPress = useCallback(() => {
    if (!productId) {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    router.push('/');
  }, [productId, router]);

  const onCategoryPress = useCallback((id: string) => {
    setSelectedCategoryId(id);
  }, []);

  const onSearchPress = useCallback(() => {
    router.push('/search');
  }, [router]);

  const onZoomPress = useCallback(() => {
    const id = state.product?.id ?? productId;
    if (id) {
      router.push({ pathname: '/product/[id]/gallery', params: { id } });
    }
  }, [productId, router, state.product?.id]);

  const onColorPress = useCallback(
    (id: string) => {
      const currentId = state.product?.id ?? productId;
      if (currentId) {
        container.analytics.track({
          name: 'color_select',
          productId: currentId,
          colorProductId: id,
        });
      }
      if (id === currentId) {
        return;
      }
      router.push({ pathname: '/product/[id]', params: { id } });
    },
    [container.analytics, productId, router, state.product?.id],
  );

  const onSelectSize = useCallback(
    (code: string) => {
      const currentId = state.product?.id ?? productId;
      if (currentId) {
        container.analytics.track({ name: 'size_select', productId: currentId, size: code });
      }
      actions.selectSize(code);
    },
    [actions, container.analytics, productId, state.product?.id],
  );

  const onAddToBag = useCallback(() => {
    const currentId = state.product?.id ?? productId;
    if (currentId && state.selectedSize) {
      container.analytics.track({
        name: 'add_to_bag',
        productId: currentId,
        size: state.selectedSize,
      });
    }
    actions.addToBag();
  }, [actions, container.analytics, productId, state.product?.id, state.selectedSize]);

  const sectionActions = useMemo(
    () => ({ ...actions, selectSize: onSelectSize, addToBag: onAddToBag }),
    [actions, onAddToBag, onSelectSize],
  );

  const onSimilarPress = useCallback(
    (id: string) => {
      const currentId = state.product?.id ?? productId;
      if (currentId) {
        container.analytics.track({
          name: 'similar_click',
          productId: currentId,
          similarProductId: id,
        });
      }
      const item = state.similar.items.find((product) => product.id === id);
      router.push({
        pathname: '/product/[id]',
        params: {
          id,
          previewTitle: item?.title,
          previewPrice: item ? String(item.price.amount) : undefined,
          previewCurrency: item?.price.currency,
          previewImage: item?.image.base,
          previewAlt: item?.image.alt,
        },
      });
    },
    [container.analytics, productId, router, state.product?.id, state.similar.items],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <PdpHeader
        categories={tabs}
        selectedCategoryId={highlightedCategoryId}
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
              actions={sectionActions}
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
