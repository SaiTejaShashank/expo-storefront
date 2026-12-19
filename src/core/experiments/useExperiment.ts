import { useEffect } from 'react';

import { useContainer } from '@/app-di/ContainerProvider';
import { selectRemoteConfig } from '@/core/remote-config/selectors';
import { useAppSelector } from '@/core/store/hooks';

import { assignVariant } from './assignVariant';
import { markExperimentExposure } from './exposure';
import { getInstallId } from './installId';

export function useExperiment(key: string): { variant: string } {
  const experiment = useAppSelector(selectRemoteConfig).experiments[key];
  const { analytics } = useContainer();
  const variant = !experiment
    ? 'control'
    : experiment.enabled
      ? assignVariant(key, experiment.salt, experiment.variants, getInstallId())
      : experiment.fallbackVariant;

  useEffect(() => {
    if (!experiment?.enabled) {
      return;
    }

    if (markExperimentExposure(key)) {
      analytics.track({ name: 'experiment_exposure', experimentKey: key, variant });
    }
  }, [analytics, experiment?.enabled, key, variant]);

  return { variant };
}
