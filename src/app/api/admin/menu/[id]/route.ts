import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { deleteMenuItem, getMenuItem, upsertMenuItem } from '@/lib/db';
import type { MenuItem } from '@/lib/types';
import { menuItemPatchSchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const { id } = await context.params;
  const existing = await getMenuItem(id);
  if (!existing) {
    return NextResponse.json({ error: 'Menu item not found.' }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = menuItemPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid menu item update.' },
      { status: 400 }
    );
  }

  const next: MenuItem = {
    ...existing,
    ...parsed.data,
    id: existing.id,
    updatedAt: new Date().toISOString(),
  };

  const saved = await upsertMenuItem(next);
  return NextResponse.json({ item: saved });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const { id } = await context.params;
  const deleted = await deleteMenuItem(id);
  if (!deleted) {
    return NextResponse.json({ error: 'Menu item not found.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
