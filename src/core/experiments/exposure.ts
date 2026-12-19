const seen = new Set<string>();

export function markExperimentExposure(key: string): boolean {
  if (seen.has(key)) {
    return false;
  }

  seen.add(key);
  return true;
}

export function resetExperimentExposure(): void {
  seen.clear();
}
