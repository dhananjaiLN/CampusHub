const ACCESS_TOKEN_KEY = 'campushub.access-token';

export function getStoredAccessToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }

  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function setStoredAccessToken(token: string): void {
  window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export function removeStoredAccessToken(): void {
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
}
