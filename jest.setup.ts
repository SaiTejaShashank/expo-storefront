import '@testing-library/react-native';

import i18n from '@/core/i18n';
import { clearAll } from '@/core/storage/kv';
import { store } from '@/core/store/store';
import { clearAccountCaches } from '@/features/account/data/repository';
import { resetAccount } from '@/features/account/store/accountSlice';
import { clearProductCaches } from '@/features/product/data/repository';

jest.mock('@/features/account/presentation/loadAccountScreen', () => ({
  loadAccountScreen: () =>
    Promise.resolve(require('@/features/account/presentation/screens/AccountScreen')),
}));

jest.mock('expo-status-bar', () => ({
  StatusBar: () => null,
}));

afterEach(() => {
  clearAll();
  clearProductCaches();
  clearAccountCaches();
  store.dispatch(resetAccount());
  void i18n.changeLanguage('en');
});
