import type { RootState } from '@/core/store/rootReducer';

export function selectRemoteConfig(state: RootState) {
  return state.remoteConfig.config;
}

export function selectPdpSections(state: RootState) {
  return state.remoteConfig.config.screens.pdp.sections;
}

export function selectCategoryNavigation(state: RootState) {
  return state.remoteConfig.config.navigation.categories;
}

export function selectSearchFeatureConfig(state: RootState) {
  return state.remoteConfig.config.features.search;
}

export function selectAccountProfileId(state: RootState) {
  return state.remoteConfig.config.screens.account.profileId;
}

export function selectAccountSections(state: RootState) {
  return state.remoteConfig.config.screens.account.sections;
}

export function selectConfigVersion(state: RootState) {
  return state.remoteConfig.config.schemaVersion;
}
