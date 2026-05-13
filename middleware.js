import { NextResponse } from 'next/server';

const PUBLIC_PATHS = ['/', '/login', '/register', '/get-started'];

export function middleware(request) {
  const token = request.cookies.get('token')?.value;
  const { pathname } = request.nextUrl;

  // 1. Allow all public paths even without token
  if (PUBLIC_PATHS.includes(pathname)) {
    // If logged in and trying to access login/register, send to main
    if (token && (pathname === '/login' || pathname === '/register')) {
      return NextResponse.redirect(new URL('/main', request.url));
    }
    return NextResponse.next();
  }

  // 2. Protect all other paths
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next|favicon.ico|api|.*\\.(?:jpg|jpeg|png|gif|webp|svg|ico|css|js|woff|woff2|ttf)).*)'],
};
