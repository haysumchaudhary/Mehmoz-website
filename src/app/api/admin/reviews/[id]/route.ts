import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { deleteReview, updateReview } from '@/lib/db';
import { reviewPatchSchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = reviewPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid review update.' }, { status: 400 });
  }

  const updated = await updateReview(id, parsed.data);
  if (!updated) {
    return NextResponse.json({ error: 'Review not found.' }, { status: 404 });
  }
  return NextResponse.json({ review: updated });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const { id } = await context.params;
  const ok = await deleteReview(id);
  if (!ok) {
    return NextResponse.json({ error: 'Review not found.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
