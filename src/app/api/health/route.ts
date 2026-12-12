import { NextResponse } from 'next/server';
import { getStorageMeta } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const storage = getStorageMeta();
  return NextResponse.json({
    ok: true,
    service: 'mehmoz-api',
    storage,
    timestamp: new Date().toISOString(),
  });
}
