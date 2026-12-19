import { useLocalSearchParams } from 'expo-router';

import { SearchScreen } from '@/features/search/presentation/screens/SearchScreen';

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default function SearchRoute() {
  const params = useLocalSearchParams<{ q?: string }>();

  return <SearchScreen q={first(params.q)} />;
}
