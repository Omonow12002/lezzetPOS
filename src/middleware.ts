import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) return null;
  return new TextEncoder().encode(secret);
}

async function verifyToken(token: string, secret: Uint8Array) {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const secret = getSecret();

  if (pathname === '/' || pathname === '/login' || pathname.startsWith('/_next') || pathname.startsWith('/api')) {
    return NextResponse.next();
  }

  if (!secret) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (pathname.startsWith('/super-admin')) {
    if (pathname === '/super-admin/login') return NextResponse.next();

    const adminToken = request.cookies.get('pos_admin_session')?.value;
    if (!adminToken) {
      return NextResponse.redirect(new URL('/super-admin/login', request.url));
    }
    const payload = await verifyToken(adminToken, secret);
    if (!payload || payload.type !== 'super_admin') {
      return NextResponse.redirect(new URL('/super-admin/login', request.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith('/pos') || pathname.startsWith('/kitchen') || pathname.startsWith('/admin')) {
    const staffToken = request.cookies.get('pos_staff_session')?.value;
    if (!staffToken) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    const payload = await verifyToken(staffToken, secret);
    if (!payload) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    if (pathname.startsWith('/admin') && payload.role !== 'restoran_admin') {
      return NextResponse.redirect(new URL('/pos', request.url));
    }

    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
