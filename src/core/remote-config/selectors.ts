import type { RootState } from '@/core/store/rootReducer';

export function selectRemoteConfig(state: RootState) {
  return state.remoteConfig.config;
}

export function selectPdpSections(state: RootState) {
  return state.remoteConfig.config.screens.pdp.sections;
}

export function selectSearchFeatureConfig(state: RootState) {
  return state.remoteConfig.config.features.search;
}
