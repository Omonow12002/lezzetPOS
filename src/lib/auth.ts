import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import type { StaffSession, SuperAdminSession } from '@/types';

const STAFF_COOKIE = 'pos_staff_session';
const ADMIN_COOKIE = 'pos_admin_session';

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('SESSION_SECRET must be at least 16 characters');
  }
  return new TextEncoder().encode(secret);
}

export async function createStaffSession(session: StaffSession): Promise<void> {
  const token = await new SignJWT({ ...session })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(getSecret());

  const cookieStore = cookies();
  cookieStore.set(STAFF_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24,
  });
}

export async function getStaffSession(): Promise<StaffSession | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(STAFF_COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecret());
    return {
      staff_id: payload.staff_id as string,
      restaurant_id: payload.restaurant_id as string,
      name: payload.name as string,
      role: payload.role as StaffSession['role'],
    };
  } catch {
    return null;
  }
}

export async function destroyStaffSession(): Promise<void> {
  const cookieStore = cookies();
  cookieStore.delete(STAFF_COOKIE);
}

export async function createSuperAdminSession(session: SuperAdminSession): Promise<void> {
  const token = await new SignJWT({ ...session })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('12h')
    .sign(getSecret());

  const cookieStore = cookies();
  cookieStore.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 12,
  });
}

export async function getSuperAdminSession(): Promise<SuperAdminSession | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (payload.type !== 'super_admin') return null;
    return {
      admin_id: payload.admin_id as string,
      email: payload.email as string,
      name: payload.name as string,
      type: 'super_admin',
    };
  } catch {
    return null;
  }
}

export async function destroySuperAdminSession(): Promise<void> {
  const cookieStore = cookies();
  cookieStore.delete(ADMIN_COOKIE);
}
