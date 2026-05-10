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
  firstName?: string;
  lastName?: string;
  [key: string]: unknown;
}

export type Permission = string;
export type Role = string;

export interface RoleConfig {
  name: Role;
  permissions: Permission[];
}

// ---------------------------------------------------------------------------
// Token Storage
// ---------------------------------------------------------------------------

const TOKEN_KEY = 'access_token';
const REFRESH_KEY = 'refresh_token';
const USER_KEY = 'auth_user';

export const tokenStorage = {
  getAccessToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_KEY);
  },

  setTokens(tokens: AuthTokens): void {
    localStorage.setItem(TOKEN_KEY, tokens.accessToken);
    if (tokens.refreshToken) {
      localStorage.setItem(REFRESH_KEY, tokens.refreshToken);
    }
  },

  clearTokens(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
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
