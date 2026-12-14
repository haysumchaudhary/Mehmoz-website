'use client';

import { Clock, MapPin, MessageCircle, Phone, ShoppingBag, Star, Utensils } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';
import { toFiniteNumber } from '@/lib/pricing';
import type { BusinessSettings } from '@/lib/types';

interface HeroProps {
  business: BusinessSettings;
  dict: Dictionary;
  hasMenuItems: boolean;
  totalReviewCount: number;
  combinedRating: number | null;
}

export function Hero({
  business,
  dict,
  hasMenuItems,
  totalReviewCount,
  combinedRating,
}: HeroProps) {
  const deliveryMinutes = toFiniteNumber(business.estimatedDeliveryMinutes) ?? 30;
  const ratingScore = toFiniteNumber(combinedRating) ?? toFiniteNumber(business.googleRating);
  const ratingCount = totalReviewCount || toFiniteNumber(business.googleReviewCount) || 0;

  return (
    <section id="top" className="relative bg-white pb-8">
      <div className="relative overflow-hidden bg-charcoal text-white">
        {/* Optional culinary food backdrop photo (hides cleanly if asset missing) */}
        <img
          src="/assets/hero-feast.jpg"
          alt=""
          aria-hidden="true"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
          className="absolute inset-0 h-full w-full object-cover object-right opacity-35"
        />

        {/* Atmospheric charcoal gradient overlay for high contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#141312] via-[#141312]/85 to-[#141312]/55 rtl:bg-gradient-to-l"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#141312]/90 via-transparent to-[#141312]/40"
        />

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-4 pb-20 pt-10 sm:px-6 md:pb-24 md:pt-14 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-white backdrop-blur-sm">
                {dict.heroBadge}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-sm">
                <Clock className="h-3.5 w-3.5" />
                <span>~{deliveryMinutes} Min Delivery</span>
              </span>
            </div>

            {ratingScore !== null && (
              <a
                href="#reviews"
                className="inline-flex flex-wrap items-center gap-2 text-xs font-bold text-white/90 transition hover:text-white"
              >
                <span className="inline-flex items-center gap-0.5 text-[#F5A623]">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </span>
                <span className="font-extrabold text-white tabular-nums">
                  {ratingScore.toFixed(1)} / 5
                </span>
                <span className="text-white/60">•</span>
                <span>
                  {ratingCount} {dict.googleReviewsCountLabel}
                </span>
                <span className="text-white/60">•</span>
                <span className="text-white/80">130-F1 LDA Avenue One</span>
              </a>
            )}

            <div className="space-y-2">
              <h1 className="font-display text-5xl font-extrabold uppercase leading-[0.94] tracking-tight text-white sm:text-6xl lg:text-7xl">
                {dict.heroHeadingLine1}
                <span className="block text-brand">{dict.heroHeadingLine2}</span>
              </h1>
              <p
                dir="ltr"
                className="font-serifAccent text-2xl italic text-white/95 sm:text-3xl rtl:text-right"
              >
                “Make Others Zoom.”
              </p>
            </div>

            <p className="max-w-lg text-sm leading-relaxed text-white/80 sm:text-base">
              {dict.deliveryPromiseDesc}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#menu"
                className="inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-brand-hover"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>{dict.orderNow}</span>
              </a>

              <a
                href={hasMenuItems ? '#menu' : business.whatsappCatalogueUrl}
                target={hasMenuItems ? undefined : '_blank'}
                rel={hasMenuItems ? undefined : 'noopener noreferrer'}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-xs font-extrabold uppercase tracking-wider text-white backdrop-blur-md transition hover:bg-white/20"
              >
                <Utensils className="h-4 w-4 text-brand" />
                <span>{dict.exploreMenu}</span>
              </a>

              <a
                href={business.whatsappChatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-charcoal-card/80 px-5 py-3.5 text-xs font-bold text-white/90 transition hover:border-brand hover:text-white"
              >
                <MessageCircle className="h-4 w-4 text-brand" />
                <span>{dict.orderWhatsapp}</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 text-xs font-medium text-white/95">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-brand" />
                <span>{business.addressDisplay}</span>
              </span>
              <span className="text-white/40">•</span>
              <a
                href={`tel:${business.phoneE164}`}
                className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-brand"
              >
                <Phone className="h-3.5 w-3.5 text-brand" />
                <span dir="ltr" className="tabular-nums">
                  {business.phoneDisplay}
                </span>
              </a>
            </div>
          </div>

          {/* Right Panel: Official MEHMOZ Brand Logo Showcase */}
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <div className="relative w-full max-w-sm">
              <div
                aria-hidden="true"
                className="absolute -inset-4 rounded-[2rem] bg-brand/25 blur-2xl"
              />
              <div
                data-testid="hero-logo-panel"
                className="relative overflow-hidden rounded-3xl border-2 border-brand/70 bg-white shadow-2xl"
              >
                <div className="flex items-center justify-center bg-white p-6 sm:p-8">
                  <img
                    src={business.logoPath || '/assets/mehmoz-logo.png'}
                    alt={`${business.name} — ${business.tagline}`}
                    className="h-auto w-full max-w-[260px] object-contain"
                  />
                </div>
                <div className="grid grid-cols-3 divide-x divide-white/10 border-t border-brand/30 bg-charcoal-card px-2 py-3 text-center text-white rtl:divide-x-reverse">
                  <div>
                    <div className="font-display text-base text-brand tabular-nums">
                      ~{deliveryMinutes} MIN
                    </div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-white/70">
                      Delivery
                    </div>
                  </div>
                  <div>
                    <div className="font-display text-base text-white tabular-nums">
                      {ratingScore !== null ? `${ratingScore.toFixed(1)} ★` : 'Takeaway'}
                    </div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-white/70">
                      {ratingScore !== null ? 'Map Rating' : 'Pickup'}
                    </div>
                  </div>
                  <div>
                    <div className="font-display text-base text-white">130-F1</div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-white/70">
                      LDA Ave 1
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Overlapping Quick Highlight Strip (inspired by uploaded design) */}
      <div className="relative z-20 mx-auto -mt-10 max-w-7xl px-4 sm:px-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <a
            href="#menu"
            className="flex items-center gap-3.5 rounded-2xl bg-brand p-4 text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-brand-hover"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-lg uppercase tracking-wide">
                ~{deliveryMinutes} Min Delivery
              </div>
              <div className="text-xs text-white/90">Hot takeaway & fast delivery</div>
            </div>
          </a>

          <a
            href="#reviews"
            className="flex items-center gap-3.5 rounded-2xl border border-paper-border bg-white p-4 text-ink shadow-card transition hover:-translate-y-0.5 hover:border-brand"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <Star className="h-5 w-5 fill-current" />
            </div>
            <div>
              <div className="font-display text-lg uppercase tracking-wide tabular-nums">
                {ratingScore ? `${ratingScore.toFixed(1)} / 5 Map Rating` : 'Online Map Reviews'}
              </div>
              <div className="text-xs text-ink-subtle">
                {ratingCount} verified review(s) • Google Maps
              </div>
            </div>
          </a>

          <a
            href={business.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3.5 rounded-2xl border border-paper-border bg-white p-4 text-ink shadow-card transition hover:-translate-y-0.5 hover:border-brand"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <MapPin className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate font-display text-lg uppercase tracking-wide">
                130-F1 LDA Avenue One
              </div>
              <div className="text-xs font-semibold text-brand">{dict.getDirections} →</div>
            </div>
          </a>

          <a
            href={business.whatsappChatUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3.5 rounded-2xl border border-paper-border bg-white p-4 text-ink shadow-card transition hover:-translate-y-0.5 hover:border-brand"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <div dir="ltr" className="font-display text-lg uppercase tracking-wide tabular-nums">
                {business.phoneDisplay}
              </div>
              <div className="text-xs text-ink-subtle">WhatsApp Chat & Catalogue</div>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}
