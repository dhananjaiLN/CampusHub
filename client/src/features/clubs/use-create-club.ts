import { useMutation } from '@tanstack/react-query';
import { queryClient } from '@/providers/query-client';
import { clubsQueryKey } from './use-clubs';
import { createClub } from './api';
import type { CreateClubInput } from './create-club-schema';

export function useCreateClubMutation() {
  return useMutation({
    mutationFn: (input: CreateClubInput) => createClub(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: clubsQueryKey });
    },
  });
}
