import { useMutation } from '@tanstack/react-query';
import { useAuth } from './use-auth';

export function useLoginMutation() {
  const auth = useAuth();

  return useMutation({
    mutationFn: auth.login,
  });
}

export function useRegisterMutation() {
  const auth = useAuth();

  return useMutation({
    mutationFn: auth.register,
  });
}

export function useUpdateProfileMutation() {
  const auth = useAuth();

  return useMutation({
    mutationFn: auth.updateProfile,
  });
}
