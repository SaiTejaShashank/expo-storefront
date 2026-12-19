import type { RootState } from '@/core/store/rootReducer';

export function selectAccountProfile(state: RootState) {
  return state.account.profile;
}

export function selectAccountStatus(state: RootState) {
  return state.account.status;
}

export function selectAccountError(state: RootState) {
  return state.account.error;
}

export function selectAccountProfileId(state: RootState) {
  return state.account.profileId;
}
