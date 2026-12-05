import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const authCookie = request.cookies.get('boutique_auth');
  const { pathname } = request.nextUrl;

  // 1. ALWAYS allow the login page and the login API to be accessed
  if (pathname.startsWith('/login') || pathname.startsWith('/api/login')) {
    // If already logged in and trying to access login page, go to dashboard
    if (authCookie && pathname === '/login') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    return NextResponse.next();
  }

  // 2. If the user is NOT logged in, redirect them to the login page
  if (!authCookie) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 3. If they are logged in, let them see the page
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};