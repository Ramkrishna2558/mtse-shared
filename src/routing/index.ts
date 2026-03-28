import { type ReactNode, type ComponentType, type LazyExoticComponent } from 'react';

// ---------------------------------------------------------------------------
// Config-Driven Route Builder
// ---------------------------------------------------------------------------

export interface RouteConfig {
  path: string;
  label?: string;
  component?: ComponentType | LazyExoticComponent<ComponentType>;
  children?: RouteConfig[];
  layout?: ComponentType<{ children: ReactNode }>;
  guards?: RouteGuard[];
  meta?: RouteMeta;
  index?: boolean;
  redirect?: string;
}

export interface RouteGuard {
  name: string;
  check: () => boolean;
  redirectTo: string;
}

export interface RouteMeta {
  title?: string;
  requiresAuth?: boolean;
  roles?: string[];
  icon?: string;
  hidden?: boolean; // hide from nav
  breadcrumb?: string;
}

// ---------------------------------------------------------------------------
// Guard Factories
// ---------------------------------------------------------------------------

export function createAuthGuard(redirectTo: string = '/login'): RouteGuard {
  return {
    name: 'auth',
    check: () => !!localStorage.getItem('access_token'),
    redirectTo,
  };
}

export function createGuestGuard(redirectTo: string = '/'): RouteGuard {
  return {
    name: 'guest',
    check: () => !localStorage.getItem('access_token'),
    redirectTo,
  };
}

export function createRoleGuard(allowedRoles: string[], redirectTo: string = '/unauthorized'): RouteGuard {
  return {
    name: 'role',
    check: () => {
      const raw = localStorage.getItem('auth_user');
      if (!raw) return false;
      try {
        const user = JSON.parse(raw);
        return allowedRoles.some((role: string) => user.roles?.includes(role));
      } catch {
        return false;
      }
    },
    redirectTo,
  };
}

// ---------------------------------------------------------------------------
// Route helpers
// ---------------------------------------------------------------------------

/**
 * Flatten nested route configs into a flat list (useful for breadcrumbs, search).
 */
export function flattenRoutes(routes: RouteConfig[], parentPath = ''): (RouteConfig & { fullPath: string })[] {
  const result: (RouteConfig & { fullPath: string })[] = [];

  for (const route of routes) {
    const fullPath = `${parentPath}/${route.path}`.replace(/\/+/g, '/');
    result.push({ ...route, fullPath });

    if (route.children) {
      result.push(...flattenRoutes(route.children, fullPath));
    }
  }

  return result;
}

/**
 * Get all route configs that should appear in navigation.
 */
export function getNavRoutes(routes: RouteConfig[]): RouteConfig[] {
  return routes.filter((r) => r.label && !r.meta?.hidden);
}

/**
 * Check if all guards pass for a given route.
 */
export function checkGuards(route: RouteConfig): { allowed: boolean; redirectTo?: string } {
  if (!route.guards?.length) return { allowed: true };

  for (const guard of route.guards) {
    if (!guard.check()) {
      return { allowed: false, redirectTo: guard.redirectTo };
    }
  }
  return { allowed: true };
}
