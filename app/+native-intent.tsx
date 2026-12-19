import { rewriteProductDeepLink } from '@/core/linking/rewriteProductDeepLink';

export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  try {
    return rewriteProductDeepLink(path);
  } catch {
    return '/';
  }
}
