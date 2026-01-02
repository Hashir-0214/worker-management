import { NextResponse } from 'next/server';

export function middleware(request) {
    const authCookie = request.cookies.get('auth');
    const roleCookie = request.cookies.get('role');
    const { pathname } = request.nextUrl;

    // 1. Protect Admin Routes
    if (pathname.startsWith('/admin')) {
        if (!authCookie) {
            return NextResponse.redirect(new URL('/', request.url));
        }
        // Strict role check
        if (roleCookie?.value !== 'admin') {
            return NextResponse.redirect(new URL('/', request.url));
        }
    }

    // 2. Protect Worker Routes
    if (pathname.startsWith('/worker')) {
        if (!authCookie) {
            return NextResponse.redirect(new URL('/', request.url));
        }
        if (roleCookie?.value !== 'worker') {
            return NextResponse.redirect(new URL('/', request.url));
        }
    }

    // 3. Redirect /login if authenticated
    if (pathname === '/login') {
        if (authCookie && roleCookie) {
            if (roleCookie.value === 'admin') {
                return NextResponse.redirect(new URL('/admin', request.url));
            } else if (roleCookie.value === 'worker') {
                return NextResponse.redirect(new URL('/worker', request.url));
            }
            return NextResponse.redirect(new URL('/', request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/admin/:path*', '/worker/:path*', '/login'],
};
