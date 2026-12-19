import { renderRouter } from 'expo-router/testing-library';

export async function renderApp(initialUrl: string) {
  const pending = renderRouter('./app', { initialUrl });
  const view = await pending;

  return {
    ...view,
    getPathname: () => pending.getPathname(),
    getPathnameWithParams: () => pending.getPathnameWithParams(),
  };
}
