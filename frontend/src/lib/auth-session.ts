const TOKEN_KEY = "auth_token";
const LEGACY_KEYS = [TOKEN_KEY, "auth", "auth_user"] as const;

export function readAuthToken(): string | null {
  let token: string | null = null;
  try {
    token = typeof window === "undefined" ? null : window.sessionStorage.getItem(TOKEN_KEY);
  } catch {
    token = null;
  }
  clearLegacyAuthStorage();
  return token;
}

export function clearLegacyAuthStorage(): void {
  try {
    for (const key of LEGACY_KEYS) window.localStorage.removeItem(key);
  } catch {
    // Ignore inaccessible legacy storage.
  }
}

export function saveAuthToken(token: string): void {
  try {
    window.sessionStorage.setItem(TOKEN_KEY, token);
  } catch {
    // Storage can be unavailable in restricted browser contexts.
  }
  clearLegacyAuthStorage();
}

export function clearAuthSession(): void {
  try {
    window.sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore inaccessible session storage.
  }
  clearLegacyAuthStorage();
}
