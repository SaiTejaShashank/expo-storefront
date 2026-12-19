import { useCallback, useEffect, useRef } from 'react';

import {
  selectAccountProfileId,
  selectAccountSections,
  selectConfigVersion,
} from '@/core/remote-config/selectors';
import type { SectionConfig } from '@/core/remote-config/schema';
import { resolveAccountSections } from '@/core/remote-config/sectionRegistry';
import { useAppDispatch, useAppSelector } from '@/core/store/hooks';

import type { UserProfile } from '../../domain/models';
import {
  selectAccountError,
  selectAccountProfile,
  selectAccountStatus,
} from '../../store/accountSelectors';
import type { AccountRequestStatus } from '../../store/accountSlice';
import { fetchAccountProfile } from '../../store/accountThunks';

export type AccountScreenStatus = 'skeleton' | 'error' | 'notFound' | 'content';

export type AccountViewState = {
  status: AccountScreenStatus;
  profile: UserProfile | null;
  sections: SectionConfig[];
  profileId: number;
  configVersion: number;
  error: string | null;
};

export type AccountActions = {
  retry: () => void;
};

function toScreenStatus(status: AccountRequestStatus, hasProfile: boolean): AccountScreenStatus {
  if (status === 'content' && hasProfile) {
    return 'content';
  }

  if (status === 'error') {
    return 'error';
  }

  if (status === 'notFound') {
    return 'notFound';
  }

  return 'skeleton';
}

export function useAccountViewModel(): {
  state: AccountViewState;
  actions: AccountActions;
} {
  const dispatch = useAppDispatch();
  const profileId = useAppSelector(selectAccountProfileId);
  const sections = resolveAccountSections(useAppSelector(selectAccountSections));
  const configVersion = useAppSelector(selectConfigVersion);
  const profile = useAppSelector(selectAccountProfile);
  const requestStatus = useAppSelector(selectAccountStatus);
  const error = useAppSelector(selectAccountError);
  const requestRef = useRef<{ abort: () => void } | null>(null);

  const loadProfile = useCallback(() => {
    requestRef.current?.abort();
    requestRef.current = dispatch(fetchAccountProfile({ profileId }));
  }, [dispatch, profileId]);

  useEffect(() => {
    loadProfile();

    return () => {
      requestRef.current?.abort();
    };
  }, [loadProfile]);

  return {
    state: {
      status: toScreenStatus(requestStatus, Boolean(profile)),
      profile,
      sections,
      profileId,
      configVersion,
      error,
    },
    actions: {
      retry: loadProfile,
    },
  };
}
