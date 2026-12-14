'use client';

import { useState } from 'react';
import { ExternalLink, MapPin, MessageSquarePlus, Star } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';
import { toFiniteNumber } from '@/lib/pricing';
import type { BusinessSettings, CustomerReview } from '@/lib/types';

interface ReviewsSectionProps {
  business: BusinessSettings;
  reviews: CustomerReview[];
  dict: Dictionary;
  onReviewAdded: (review: CustomerReview) => void;
}

export function ReviewsSection({
  business,
  reviews,
  dict,
  onReviewAdded,
}: ReviewsSectionProps) {
  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(5);
  const [dishName, setDishName] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const googleRating = toFiniteNumber(business.googleRating);
  const googleCount = toFiniteNumber(business.googleReviewCount) ?? 0;

  const siteAvg =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : null;

  const displayScore =
    siteAvg !== null && googleRating !== null && googleCount > 0
      ? Math.round(
          ((siteAvg * reviews.length + googleRating * googleCount) /
            (reviews.length + googleCount)) *
            10
        ) / 10
      : siteAvg !== null
        ? Math.round(siteAvg * 10) / 10
        : googleRating;

  const totalCount = reviews.length + googleCount;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName,
          rating,
          dishName: dishName.trim() || undefined,
          comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: 'err', text: data?.error || 'Could not submit review.' });
        setSubmitting(false);
        return;
      }
      onReviewAdded(data.review);
      setAuthorName('');
      setDishName('');
      setComment('');
      setRating(5);
      setStatusMsg({ type: 'ok', text: dict.reviewThanks });
    } catch {
      setStatusMsg({ type: 'err', text: 'Network error submitting review.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="reviews" className="bg-paper py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-paper-border pb-6 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-brand">
              • {dict.reviewsEyebrow}
            </span>
            <h2 className="mt-2 font-display text-3xl uppercase tracking-tight text-ink sm:text-4xl">
              {dict.reviewsHeading}
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-ink-muted sm:text-base">
              {dict.reviewsSubheading}
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Online Google Maps Rating Card */}
          <div className="flex flex-col justify-between rounded-3xl bg-charcoal p-7 text-white shadow-xl lg:col-span-5">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold text-white">
                <MapPin className="h-3.5 w-3.5 text-brand" />
                <span>{dict.googleMapsRatingLabel}</span>
              </div>

              <div className="mt-6 flex items-end gap-4">
                <div className="font-display text-6xl leading-none text-white tabular-nums">
                  {displayScore !== null ? displayScore.toFixed(1) : '—'}
                </div>
                <div className="pb-1">
                  <div className="flex items-center gap-1 text-[#F5A623]">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <div className="mt-1 text-xs font-semibold text-white/75">
                    {totalCount} verified review(s) • 130-F1 LDA Avenue One
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2 border-t border-white/10 pt-5 text-xs text-white/80">
                <div className="flex items-center justify-between">
                  <span>Google Maps Rating</span>
                  <span className="font-bold text-white tabular-nums">
                    {googleRating !== null ? `${googleRating.toFixed(1)} / 5` : 'Pending'}{' '}
                    ({googleCount})
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Website Customer Reviews</span>
                  <span className="font-bold text-white tabular-nums">
                    {siteAvg !== null ? `${siteAvg.toFixed(1)} / 5` : '—'} ({reviews.length})
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={business.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="google-maps-rate-link"
                className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-brand-hover"
              >
                <Star className="h-3.5 w-3.5 fill-current" />
                <span>{dict.rateOnGoogleMaps}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Leave a Review Form */}
          <div className="rounded-3xl border border-paper-border bg-white p-7 shadow-card lg:col-span-7">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <MessageSquarePlus className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-xl uppercase tracking-wide text-ink">
                  {dict.leaveReviewTitle}
                </h3>
                <p className="text-xs text-ink-subtle">
                  Rate your food, packaging, and 30-minute delivery experience
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
                  Your Rating:
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      aria-label={`Rate ${n} stars`}
                      className="rounded-lg p-1 transition hover:scale-110"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          n <= rating ? 'fill-[#F5A623] text-[#F5A623]' : 'text-paper-border'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <span className="text-xs font-extrabold text-ink tabular-nums">{rating} / 5</span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  minLength={2}
                  data-testid="review-author-input"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder={dict.reviewNamePlaceholder}
                  className="w-full rounded-xl border border-paper-border bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-white focus:outline-none"
                />
                <input
                  type="text"
                  value={dishName}
                  onChange={(e) => setDishName(e.target.value)}
                  placeholder={dict.reviewDishPlaceholder}
                  className="w-full rounded-xl border border-paper-border bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-white focus:outline-none"
                />
              </div>

              <textarea
                required
                minLength={5}
                rows={3}
                data-testid="review-comment-input"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={dict.reviewCommentPlaceholder}
                className="w-full rounded-xl border border-paper-border bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:bg-white focus:outline-none"
              />

              {statusMsg && (
                <div
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                    statusMsg.type === 'ok'
                      ? 'bg-emerald-50 text-emerald-900'
                      : 'bg-red-50 text-red-900'
                  }`}
                >
                  {statusMsg.text}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                data-testid="submit-review-btn"
                className="rounded-full bg-brand px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm transition hover:bg-brand-hover disabled:opacity-60"
              >
                {submitting ? 'Posting...' : dict.submitReviewBtn}
              </button>
            </form>
          </div>
        </div>

        {/* Live Website Customer Reviews */}
        <div className="mt-8">
          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-paper-border bg-white p-6 text-center text-sm text-ink-muted">
              {dict.noReviewsYet}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  data-testid={`review-card-${rev.id}`}
                  className="flex flex-col justify-between rounded-2xl border border-paper-border bg-white p-5 shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-[#F5A623]">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`h-3.5 w-3.5 ${
                              n <= rev.rating ? 'fill-current' : 'text-paper-border'
                            }`}
                          />
                        ))}
                      </div>
                      {rev.dishName && (
                        <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[10px] font-bold text-brand">
                          {rev.dishName}
                        </span>
                      )}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                      “{rev.comment}”
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-paper-border pt-3 text-xs">
                    <span className="font-bold text-ink">{rev.authorName}</span>
                    <span className="text-ink-subtle">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
