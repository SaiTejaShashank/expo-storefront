import '@testing-library/react-native';

import { clearAll } from '@/core/storage/kv';
import { clearAccountCaches } from '@/features/account/data/repository';
import { clearProductCaches } from '@/features/product/data/repository';

afterEach(() => {
  clearAll();
  clearProductCaches();
  clearAccountCaches();
});
