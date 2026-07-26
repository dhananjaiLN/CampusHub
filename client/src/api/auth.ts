import { apiClient } from './client';
import type {
  AuthResponse,
  LoginInput,
  LoginResponse,
  PublicUser,
  RegisterInput,
  UpdateProfileInput,
} from '@/types/auth';

function unwrap<T>(response: AuthResponse<T>): T {
  return response.data;
}

export async function register(input: RegisterInput): Promise<PublicUser> {
  const response = await apiClient.post<AuthResponse<PublicUser>>('/users/register', input);

  return unwrap(response.data);
}

export async function login(input: LoginInput): Promise<LoginResponse> {
  const response = await apiClient.post<AuthResponse<LoginResponse>>('/users/login', input);

  return unwrap(response.data);
}

export async function getCurrentUser(): Promise<PublicUser> {
  const response = await apiClient.get<AuthResponse<PublicUser>>('/users/me');

  return unwrap(response.data);
}

export async function updateProfile(input: UpdateProfileInput): Promise<PublicUser> {
  const response = await apiClient.patch<AuthResponse<PublicUser>>('/users/me', input);

  return unwrap(response.data);
}
