import { useLocalSearchParams } from 'expo-router';

import { ProductGalleryScreen } from '@/features/product/presentation/screens/ProductGalleryScreen';

export default function ProductGalleryRoute() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  return <ProductGalleryScreen productId={id ?? ''} />;
}
