import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createReview, getSettings, listReviews } from '@/lib/db';
import type { CustomerReview } from '@/lib/types';
import { createReviewSchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function GET() {
  const [settings, reviews] = await Promise.all([getSettings(), listReviews(true)]);

  const count = reviews.length;
  const averageSiteRating =
    count > 0
      ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / count) * 10) / 10
      : null;

  return NextResponse.json({
    reviews,
    summary: {
      googleRating: settings.googleRating,
      googleReviewCount: settings.googleReviewCount,
      siteRating: averageSiteRating,
      siteReviewCount: count,
      mapUrl: settings.mapUrl,
    },
  });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = createReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid review submission.' },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const review: CustomerReview = {
    id: `rev-${Date.now()}-${crypto.randomInt(100, 999)}`,
    authorName: data.authorName,
    rating: data.rating,
    dishName: data.dishName || undefined,
    comment: data.comment,
    source: 'website',
    approved: true,
    createdAt: new Date().toISOString(),
  };

  await createReview(review);
  return NextResponse.json({ review }, { status: 201 });
}
