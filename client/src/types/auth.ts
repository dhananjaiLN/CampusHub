export type PublicUser = {
  id: string;
  name: string;
  email: string;
  role?: 'STUDENT' | 'ADMIN';
  createdAt: string;
  updatedAt: string;
};

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type UpdateProfileInput = {
  name: string;
};

export type LoginResponse = {
  accessToken: string;
  user: PublicUser;
};

export type AuthResponse<T> = {
  success: true;
  data: T;
};

export type ApiErrorResponse = {
  success: false;
  message: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
};
