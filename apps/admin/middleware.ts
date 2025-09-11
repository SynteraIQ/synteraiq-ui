import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Get the user's account slug from cookies or localStorage
  // For now, we'll check for a default slug in the cookie
  const accountSlug = request.cookies.get('account_slug')?.value;
  
  // List of paths that should redirect to slug-based routes
  const pathsToRedirect = [
    '/finance/capex/aop',
    '/finance/capex/projects', 
    '/finance/capex/proposals',
    '/finance/capex/approvals',
    '/finance',
    '/rbac',
  ];
  
  // Check if current path should be redirected
  if (accountSlug && pathsToRedirect.some(path => pathname.startsWith(path))) {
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