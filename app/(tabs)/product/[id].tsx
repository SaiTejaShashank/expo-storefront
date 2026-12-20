import { useLocalSearchParams } from 'expo-router';

import { parsePreviewParams } from '@/features/product/presentation/previewParams';
import { ProductDetailScreen } from '@/features/product/presentation/screens/ProductDetailScreen';

export default function ProductRoute() {
  const params = useLocalSearchParams<{
    id: string;
    previewTitle?: string;
    previewPrice?: string;
    previewCurrency?: string;
    previewImage?: string;
    previewAlt?: string;
  }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  return <ProductDetailScreen productId={id} preview={parsePreviewParams(params)} />;
}
