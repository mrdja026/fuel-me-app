import { User } from "./api";

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export const AUTH_STORAGE_KEY = "auth_token";
export const USER_STORAGE_KEY = "auth_user";

export class AuthStorage {
  static setToken(token: string): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(AUTH_STORAGE_KEY, token);
    // Also set as cookie for server-side access
    document.cookie = `auth_token=${token}; path=/; max-age=${
      7 * 24 * 60 * 60
    }; SameSite=lax`;
  }

  static getToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(AUTH_STORAGE_KEY);
  }

  static removeToken(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }

  static setUser(user: User): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  }

  static getUser(): User | null {
    if (typeof window === "undefined") return null;
    const userStr = localStorage.getItem(USER_STORAGE_KEY);
    if (!userStr) return null;

    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  }

  static removeUser(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(USER_STORAGE_KEY);
  }

  static clearAll(): void {
    this.removeToken();
    this.removeUser();
    // Also clear cookies
    if (typeof window !== "undefined") {
      document.cookie =
        "auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    }
  }
}

export function isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const currentTime = Date.now() / 1000;
    return payload.exp < currentTime;
  } catch {
    return true;
  }
}
