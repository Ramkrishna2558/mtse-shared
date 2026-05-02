// ---------------------------------------------------------------------------
// Auth Module — Token management, guards, role checks
// ---------------------------------------------------------------------------

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  roles: string[];
  tenantId?: string;
  [key: string]: unknown;
}

export type Permission = string;
export type Role = string;

export interface RoleConfig {
  name: Role;
  permissions: Permission[];
}

// ---------------------------------------------------------------------------
// Token Storage (Using Cookies)
// ---------------------------------------------------------------------------

const TOKEN_KEY = 'access_token';
const REFRESH_KEY = 'refresh_token';
const USER_KEY = 'auth_user';

const CookieHelper = {
  get(name: string): string | null {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
    return null;
  },
  set(name: string, value: string, days = 7): void {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${name}=${value}; expires=${expires}; path=/; SameSite=Lax`;
  },
  remove(name: string): void {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  }
};

export const tokenStorage = {
  getAccessToken(): string | null {
    return typeof document !== 'undefined' ? CookieHelper.get(TOKEN_KEY) : null;
  },

  getRefreshToken(): string | null {
    return typeof document !== 'undefined' ? CookieHelper.get(REFRESH_KEY) : null;
  },

  setTokens(tokens: AuthTokens): void {
    if (typeof document !== 'undefined') {
      CookieHelper.set(TOKEN_KEY, tokens.accessToken);
      if (tokens.refreshToken) {
        CookieHelper.set(REFRESH_KEY, tokens.refreshToken);
      }
    }
  },

  clearTokens(): void {
    if (typeof document !== 'undefined') {
      CookieHelper.remove(TOKEN_KEY);
      CookieHelper.remove(REFRESH_KEY);
      localStorage.removeItem(USER_KEY);
    }
  },

  getUser(): AuthUser | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  setUser(user: AuthUser): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  },
};

// ---------------------------------------------------------------------------
// Role & Permission checks
// ---------------------------------------------------------------------------

export function hasRole(user: AuthUser | null, role: Role): boolean {
  if (!user) return false;
  return user.roles.includes(role);
}

export function hasAnyRole(user: AuthUser | null, roles: Role[]): boolean {
  if (!user) return false;
  return roles.some((role) => user.roles.includes(role));
}

export function hasAllRoles(user: AuthUser | null, roles: Role[]): boolean {
  if (!user) return false;
  return roles.every((role) => user.roles.includes(role));
}

export function hasPermission(userRoles: Role[], roleConfigs: RoleConfig[], permission: Permission): boolean {
  const userPermissions = roleConfigs
    .filter((rc) => userRoles.includes(rc.name))
    .flatMap((rc) => rc.permissions);
  return userPermissions.includes(permission);
}
