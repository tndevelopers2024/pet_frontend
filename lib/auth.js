const KEY = 'ctc_token';

export function saveToken(token) {
  if (typeof window !== 'undefined') localStorage.setItem(KEY, token);
}

export function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(KEY);
}

export function clearToken() {
  if (typeof window !== 'undefined') localStorage.removeItem(KEY);
}
