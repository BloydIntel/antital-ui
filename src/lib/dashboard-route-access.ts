/**
 * Dashboard routes that are backed by authenticated API calls.
 * Routes not listed here are currently UI-only demos and intentionally remain
 * accessible without a session until their APIs are connected.
 */
const AUTHENTICATED_DASHBOARD_ROUTES = [
  "/analytics",
  "/balance-funding",
  "/campaigns",
  "/dashboard",
  "/documents",
  "/investors",
  "/marketplace",
  "/portfolio",
  "/settings",
  "/watchlist",
  "/notifications",
  "/application",
] as const;

const FUNDRAISER_PRE_APPROVAL_LOCKED_ROUTES = [
  "/dashboard",
  "/campaigns",
  "/investors",
  "/analytics",
  "/documents",
  "/access-chat",
  "/help-center",
  "/settings",
] as const;

const FUNDRAISER_DUE_DILIGENCE_LOCKED_ROUTES = [
  "/investors",
  "/analytics",
  "/disbursement",
] as const;

export function isAuthenticatedDashboardRoute(pathname: string): boolean {
  return AUTHENTICATED_DASHBOARD_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

export function isFundraiserRouteLockedBeforePreApproval(pathname: string): boolean {
  return FUNDRAISER_PRE_APPROVAL_LOCKED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

export function isFundraiserRouteLockedBeforeDueDiligence(pathname: string): boolean {
  return FUNDRAISER_DUE_DILIGENCE_LOCKED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}