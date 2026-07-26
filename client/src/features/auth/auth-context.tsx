import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getCurrentUser,
  login as loginRequest,
  register as registerRequest,
  updateProfile as updateProfileRequest,
} from '@/api/auth';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import {
  getStoredAccessToken,
  removeStoredAccessToken,
  setStoredAccessToken,
} from '@/lib/auth-storage';
import type {
  LoginInput,
  PublicUser,
  RegisterInput,
  UpdateProfileInput,
  LoginResponse,
} from '@/types/auth';

type AuthContextValue = {
  user: PublicUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isRestoringSession: boolean;
  error: string | null;
  login: (input: LoginInput) => Promise<LoginResponse>;
  register: (input: RegisterInput) => Promise<PublicUser>;
  updateProfile: (input: UpdateProfileInput) => Promise<PublicUser>;
  logout: () => void;
};

const authQueryKey = ['auth', 'current-user'] as const;

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string | null>(() => getStoredAccessToken());
  const [user, setUser] = useState<PublicUser | null>(null);
  const [error, setError] = useState<string | null>(null);

  const clearSession = useCallback(
    (options?: { preserveError?: boolean }) => {
      removeStoredAccessToken();
      setToken(null);
      setUser(null);

      if (!options?.preserveError) {
        setError(null);
      }

      queryClient.clear();
    },
    [queryClient],
  );

  const currentUserQuery = useQuery({
    queryKey: authQueryKey,
    queryFn: getCurrentUser,
    enabled: Boolean(token) && !user,
    retry: false,
    staleTime: Infinity,
  });

  useEffect(() => {
    if (currentUserQuery.data) {
      setUser(currentUserQuery.data);
      setError(null);
    }
  }, [currentUserQuery.data]);

  useEffect(() => {
    if (!token || !currentUserQuery.isError) {
      return;
    }

    setError(getFriendlyErrorMessage(currentUserQuery.error));
    clearSession({ preserveError: true });
  }, [clearSession, currentUserQuery.error, currentUserQuery.isError, token]);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const login = useCallback(
    async (input: LoginInput) => {
      const session = await loginRequest(input);

      setUser(session.user);
      setStoredAccessToken(session.accessToken);
      setToken(session.accessToken);
      setError(null);
      queryClient.setQueryData(authQueryKey, session.user);

      return session;
    },
    [queryClient],
  );

  const register = useCallback(async (input: RegisterInput) => {
    return registerRequest(input);
  }, []);

  const updateProfile = useCallback(
    async (input: UpdateProfileInput) => {
      const updatedUser = await updateProfileRequest(input);

      setUser(updatedUser);
      queryClient.setQueryData(authQueryKey, updatedUser);

      return updatedUser;
    },
    [queryClient],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isRestoringSession: Boolean(token) && !user && currentUserQuery.isLoading,
      error,
      login,
      register,
      updateProfile,
      logout,
    }),
    [currentUserQuery.isLoading, error, login, logout, register, token, updateProfile, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export { AuthContext, authQueryKey };
