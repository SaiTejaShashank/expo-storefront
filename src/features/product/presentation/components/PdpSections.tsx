import { memo } from 'react';

import type { SectionConfig } from '@/core/remote-config/schema';
import { isPdpSectionType, type PdpSectionType } from '@/core/remote-config/sectionRegistry';

import type { Product } from '../../domain/models';
import type { ProductDetailActions } from '../viewModels/useProductDetailViewModel';
import type { ProductDetailState } from '../viewModels/productDetailReducer';
import { AddToBagSection } from './AddToBagSection';
import { ColorsSection } from './ColorsSection';
import { DescriptionSection } from './DescriptionSection';
import { GallerySection } from './GallerySection';
import { SimilarSection } from './SimilarSection';
import { SizesSection } from './SizesSection';
import { SummarySection } from './SummarySection';

export type PdpSectionsProps = {
  product: Product;
  state: ProductDetailState;
  actions: ProductDetailActions;
  addedToBagLabel: string;
  removedFromBagLabel: string;
  selectSizeHint: string;
  onZoomPress: () => void;
  onColorPress: (productId: string) => void;
  onSimilarPress: (productId: string) => void;
};

function collapsedLines(section: SectionConfig): number {
  const value = section.props?.collapsedLines;
  return typeof value === 'number' ? value : 6;
}

function PdpSectionsComponent({
  product,
  state,
  actions,
  addedToBagLabel,
  removedFromBagLabel,
  selectSizeHint,
  onZoomPress,
  onColorPress,
  onSimilarPress,
}: PdpSectionsProps) {
  const needsSize = product.sizes.length > 0;
  const needsSizePrompt = needsSize && !state.selectedSize;
  const toastLabel =
    state.toast === 'added'
      ? addedToBagLabel
      : state.toast === 'removed'
        ? removedFromBagLabel
        : state.toast === 'selectSize'
          ? selectSizeHint
          : null;

  return (
    <>
      {state.sections.map((section) => {
        if (!isPdpSectionType(section.type)) {
          return null;
        }

        const type: PdpSectionType = section.type;

        switch (type) {
          case 'pdp.gallery':
            return (
              <GallerySection key={section.id} image={product.image} onZoomPress={onZoomPress} />
            );
          case 'pdp.summary':
            return (
              <SummarySection
                key={section.id}
                title={product.title}
                price={product.price}
                priceRefreshing={state.priceRefreshing}
              />
            );
          case 'pdp.sizes':
            return (
              <SizesSection
                key={section.id}
                sizes={product.sizes}
                selectedSize={state.selectedSize}
                onSelect={actions.selectSize}
              />
            );
          case 'pdp.colors':
            return (
              <ColorsSection
                key={section.id}
                colors={product.colors}
                selectedProductId={product.id}
                onSelect={onColorPress}
              />
            );
          case 'pdp.addToBag':
            if (state.addToBagVariant === 'sticky') {
              return null;
            }

            return (
              <AddToBagSection
                key={section.id}
                disabled={false}
                inBag={state.inBag}
                hint={needsSizePrompt ? selectSizeHint : undefined}
                toast={toastLabel}
                onPress={actions.addToBag}
              />
            );
          case 'pdp.description':
            return (
              <DescriptionSection
                key={section.id}
                description={product.description}
                collapsedLines={collapsedLines(section)}
              />
            );
          case 'pdp.similar':
            return (
              <SimilarSection
                key={section.id}
                similar={state.similar}
                onPress={(item) => onSimilarPress(item.id)}
                onEndReached={actions.loadMoreSimilar}
                onRetryPage={actions.retrySimilarPage}
              />
            );
          default:
            return null;
        }
      })}
    </>
  );
}

export const PdpSections = memo(PdpSectionsComponent);
