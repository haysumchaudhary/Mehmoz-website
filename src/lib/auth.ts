import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export const ADMIN_COOKIE_NAME = 'mehmoz_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSessionSecret(): string | null {
  const explicit = process.env.ADMIN_SESSION_SECRET?.trim();
  if (explicit && explicit.length >= 16) return explicit;
  // Derive deterministic signing key from ADMIN_PASSWORD only if ADMIN_SESSION_SECRET wasn't set separately
  const pwd = process.env.ADMIN_PASSWORD?.trim();
  if (pwd) {
    return crypto.createHash('sha256').update(`mehmoz-session-key:${pwd}`).digest('hex');
  }
  return null;
}

export function isAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD?.trim());
}

function sha256(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

export function verifyAdminPassword(candidate: string): boolean {
  const expected = process.env.ADMIN_PASSWORD?.trim();
  if (!expected) return false;
  return crypto.timingSafeEqual(sha256(candidate), sha256(expected));
}

function signPayload(payloadB64: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
}

export function createAdminSessionToken(): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;
  const payload = {
    role: 'admin',
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(payloadB64, secret);
  return `${payloadB64}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const secret = getSessionSecret();
  if (!secret) return false;

  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return false;
  const payloadB64 = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!sig) return false;

  const expectedSig = signPayload(payloadB64, secret);
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (parsed?.role !== 'admin') return false;
    if (typeof parsed?.exp !== 'number' || parsed.exp < Math.floor(Date.now() / 1000)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function isRequestAdmin(req?: NextRequest): Promise<boolean> {
  if (req) {
    const authHeader = req.headers.get('authorization');
    if (authHeader?.toLowerCase().startsWith('bearer ')) {
      const bearer = authHeader.slice(7).trim();
      if (verifyAdminSessionToken(bearer)) return true;
    }
    const cookieVal = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
    if (verifyAdminSessionToken(cookieVal)) return true;
  }

  try {
    const cookieStore = await cookies();
    const val = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    return verifyAdminSessionToken(val);
  } catch {
    return false;
  }
}

export async function requireAdmin(req: NextRequest): Promise<NextResponse | null> {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          'Admin authentication is not configured. Set ADMIN_PASSWORD in environment variables.',
      },
      { status: 503 }
    );
  }

  const ok = await isRequestAdmin(req);
  if (!ok) {
    return NextResponse.json({ error: 'Unauthorized. Please sign in as admin.' }, { status: 401 });
  }
  return null;
}

export function generateTrackingToken(): string {
  return crypto.randomBytes(18).toString('base64url');
}

export function verifyTrackingToken(provided: string | null | undefined, expected: string): boolean {
  if (!provided || !expected) return false;
  return crypto.timingSafeEqual(sha256(provided), sha256(expected));
}

export function maskPhoneNumber(phone: string): string {
  const trimmed = phone.trim();
  if (trimmed.length <= 4) return '****';
  return `${'*'.repeat(Math.max(0, trimmed.length - 4))}${trimmed.slice(-4)}`;
}
