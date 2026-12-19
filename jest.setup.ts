import '@testing-library/react-native';

import { clearAll } from '@/core/storage/kv';
import { clearAccountCaches } from '@/features/account/data/repository';
import { clearProductCaches } from '@/features/product/data/repository';

jest.mock('@/features/account/presentation/loadAccountScreen', () => ({
  loadAccountScreen: () =>
    Promise.resolve(require('@/features/account/presentation/screens/AccountScreen')),
}));

afterEach(() => {
  clearAll();
  clearProductCaches();
  clearAccountCaches();
});
