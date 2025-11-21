import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip middleware for ai-playground (public page)
  if (pathname.startsWith('/ai-playground')) {
    return NextResponse.next();
  }

  // Skip middleware for static files and assets
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.match(/\.(ico|png|jpg|jpeg|svg|gif|webp|css|js|woff|woff2|ttf|eot)$/)
  ) {
    return NextResponse.next();
  }

  // Get authentication tokens and user data from cookies
  const accessToken = request.cookies.get('access_token')?.value;
  const accountSlug = request.cookies.get('account_slug')?.value;

  // Define auth pages that don't require authentication
  const authPages = ['/auth/signin', '/auth/signup', '/auth/reset', '/auth/verify-otp', '/auth/redirect', '/auth/magic-link'];
  const isAuthPage = authPages.some(page => pathname.startsWith(page));
  
  // Public pages (no auth required)
  const publicPages = ['/ai-playground'];
  const isPublicPage = publicPages.some(page => pathname.startsWith(page));

  // If user has access token and is on auth page, redirect to main app
  if (accessToken && isAuthPage) {
    const redirectPath = accountSlug ? `/${accountSlug}` : '/';
    return NextResponse.redirect(new URL(redirectPath, request.url));
  }

  // If user doesn't have access token and is not on auth page or public page, redirect to signin
  if (!accessToken && !isAuthPage && !isPublicPage) {
    return NextResponse.redirect(new URL('/auth/signin', request.url));
  }

  // Redirect old /finance/capex routes to playbook-based routes
  const legacyCapexRedirects: Record<string, string> = {
    '/finance/capex/aop': `/playbooks/capex/aop`,
    '/finance/capex/projects': `/playbooks/capex/projects`,
    '/finance/capex/proposals': `/playbooks/capex/proposals`,
    '/finance/capex/approvals': `/playbooks/capex/approvals`,
    '/finance/capex/budget': `/playbooks/capex/budget`,
    '/finance/capex/cross-utilization': `/playbooks/capex/cross-utilization`,
    '/finance/capex/approval-matrices': `/playbooks/capex/approval-matrices`,
    '/finance/capex': `/playbooks/capex`,
  };

  // Check if current path needs to be redirected to playbook-based route
  if (accessToken && accountSlug) {
    for (const [oldPath, newPath] of Object.entries(legacyCapexRedirects)) {
      if (pathname.startsWith(oldPath)) {
        // Redirect to new playbook-based route
        const newUrl = new URL(`/${accountSlug}${newPath}${request.nextUrl.search}`, request.url);
        return NextResponse.redirect(newUrl);
      }
    }

    // Other legacy redirects
    if (pathname.startsWith('/finance') || pathname.startsWith('/rbac')) {
      const newUrl = new URL(`/${accountSlug}${pathname}${request.nextUrl.search}`, request.url);
      return NextResponse.redirect(newUrl);
    }
  }

  // Allow the request to continue
  return NextResponse.next();
}

// Configure which routes the middleware should run on
export const config = {
  matcher: [
    // Match all paths except static files, api routes, and ai-playground
    '/((?!api|_next/static|_next/image|favicon.ico|ai-playground).*)',
  ],
};