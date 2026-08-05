import { useQuery } from '@tanstack/react-query';
import { getClubs } from './api';

export const clubsQueryKey = ['clubs'] as const;

export function useClubs() {
  const query = useQuery({
    queryKey: clubsQueryKey,
    queryFn: getClubs,
  });

  return {
    ...query,
    clubs: query.data ?? [],
  };
}
