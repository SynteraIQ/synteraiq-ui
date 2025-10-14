import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Get authentication tokens and user data from cookies
  const accessToken = request.cookies.get('access_token')?.value;
  const accountSlug = request.cookies.get('account_slug')?.value;
  
  console.log('[Middleware] Request:', {
    pathname,
    hasAccessToken: !!accessToken,
    accountSlug
  });

  // Define pages that don't require authentication
  const publicPages = ['/auth/signin', '/auth/signup', '/auth/reset', '/auth/verify-otp', '/auth/redirect', '/auth/magic-link', '/pitch-deck'];
  const isPublicPage = publicPages.some(page => pathname.startsWith(page));
  
  // If user has access token and is on auth page (not pitch-deck), redirect to main app
  const authPages = ['/auth/signin', '/auth/signup', '/auth/reset', '/auth/verify-otp', '/auth/redirect', '/auth/magic-link'];
  const isAuthPage = authPages.some(page => pathname.startsWith(page));

  if (accessToken && isAuthPage) {
    console.log('[Middleware] Authenticated user on auth page, redirecting...');
    const redirectPath = accountSlug ? `/${accountSlug}` : '/';
    return NextResponse.redirect(new URL(redirectPath, request.url));
  }

  // If user doesn't have access token and is not on public page, redirect to signin
  if (!accessToken && !isPublicPage) {
    console.log('[Middleware] Unauthenticated user accessing protected page, redirecting to signin...');
    return NextResponse.redirect(new URL('/auth/signin', request.url));
  }
  
  // List of paths that should redirect to slug-based routes (only for authenticated users)
  const pathsToRedirect = [
    '/finance/capex/aop',
    '/finance/capex/projects', 
    '/finance/capex/proposals',
    '/finance/capex/approvals',
    '/finance',
    '/rbac',
  ];
  
  // Check if current path should be redirected (only if user is authenticated)
  if (accessToken && accountSlug && pathsToRedirect.some(path => pathname.startsWith(path))) {
    // Build the new URL with slug
    const newUrl = new URL(`/${accountSlug}${pathname}`, request.url);
    return NextResponse.redirect(newUrl);
  }
  
  // Allow the request to continue
  return NextResponse.next();
}

// Configure which routes the middleware should run on
export const config = {
  matcher: [
    // Match all paths except static files and api routes
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};