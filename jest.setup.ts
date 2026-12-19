import '@testing-library/react-native';

import { clearAll } from '@/core/storage/kv';
import { clearProductCaches } from '@/features/product/data/repository';

afterEach(() => {
  clearAll();
  clearProductCaches();
});
