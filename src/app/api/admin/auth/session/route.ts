import { NextRequest, NextResponse } from 'next/server';
import { isAdminConfigured, isRequestAdmin } from '@/lib/auth';
import { getStorageMeta } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const [authenticated] = await Promise.all([isRequestAdmin(req)]);
  return NextResponse.json({
    configured: isAdminConfigured(),
    authenticated,
    storage: getStorageMeta(),
  });
}
