import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Skip middleware for static files and assets
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.match(/\.(ico|png|jpg|jpeg|svg|gif|webp|css|js|woff|woff2|ttf|eot)$/)
  ) {
    return NextResponse.next();
  }

  // Get authentication token from cookie
  const accessToken = request.cookies.get('access_token')?.value;
  
  // Check if this is an OAuth callback (has access_token in query params)
  const hasOAuthCallback = searchParams.has('access_token') || searchParams.has('error');

  // Define auth pages that don't require authentication
  const authPages = ['/auth/login'];
  const isAuthPage = authPages.some(page => pathname.startsWith(page));

  // If user has access token and is on auth page, redirect to home
  if (accessToken && isAuthPage) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // Allow OAuth callbacks to proceed (they'll be handled by OAuthCallbackHandler component)
  if (hasOAuthCallback) {
    return NextResponse.next();
  }

  // If user doesn't have access token and is not on auth page, redirect to login
  if (!accessToken && !isAuthPage) {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};

