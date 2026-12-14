'use client';

import {
  Clock,
  ExternalLink,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Star,
  Truck,
} from 'lucide-react';
const LOCATION_MAP_DATA_URL = 'data:image/webp;base64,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';
import type { Dictionary } from '@/lib/i18n';
import { formatPKR, toFiniteNumber } from '@/lib/pricing';
import type { BusinessSettings } from '@/lib/types';

interface LocationContactProps {
  business: BusinessSettings;
  dict: Dictionary;
}

export function LocationContact({ business, dict }: LocationContactProps) {
  const googleRating = toFiniteNumber(business.googleRating);
  const googleReviewCount = toFiniteNumber(business.googleReviewCount) ?? 0;
  const flatDeliveryFee = toFiniteNumber(business.flatDeliveryFee);
  const freeDeliveryAbove = toFiniteNumber(business.freeDeliveryAbove);
  const minimumOrder = toFiniteNumber(business.minimumOrder);
  const deliveryAreas = Array.isArray(business.deliveryAreas) ? business.deliveryAreas : [];
  const openingHours = Array.isArray(business.openingHours) ? business.openingHours : [];

  return (
    <section id="location" className="border-t border-paper-border bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-paper-border pb-5 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-brand">
              • Visit or Order From
            </span>
            <h2 className="mt-2 font-display text-3xl uppercase tracking-tight text-ink sm:text-4xl">
              {dict.locationTitle}
            </h2>
            <p className="mt-1 text-sm font-medium text-ink-muted">{business.addressFull}</p>
          </div>
          <a
            href={business.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm transition hover:bg-brand-hover"
          >
            <MapPin className="h-4 w-4" />
            <span>{dict.getDirections}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Verified Location Map Pin Card */}
          <div className="overflow-hidden rounded-3xl border border-paper-border bg-paper shadow-card lg:col-span-5 lg:self-start">
            <a
              href={business.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block w-full overflow-hidden bg-paper-warm"
            >
              <img
                src={LOCATION_MAP_DATA_URL}
                alt="MEHMOZ location pin near LDA Complex (Avenue 1), Dar-e-Arqam School, and Riseonic Heights"
                className="block h-auto w-full object-contain transition duration-300 group-hover:scale-[1.03]"
              />
              <span className="absolute bottom-3 start-3 inline-flex items-center gap-1.5 rounded-md bg-white/95 px-3 py-1.5 text-xs font-bold text-ink shadow-md backdrop-blur-sm">
                <span>Open in Maps</span>
                <ExternalLink className="h-3.5 w-3.5 text-brand" />
              </span>
            </a>

            <div className="flex flex-wrap items-center justify-between gap-3 bg-charcoal p-5 text-white">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-white/60">
                  MEHMOZ Kitchen Location
                </div>
                <div className="mt-0.5 text-sm font-bold text-white">
                  {business.addressDisplay}
                </div>
                {googleRating !== null && (
                  <div className="mt-1 flex items-center gap-1.5 text-xs">
                    <Star className="h-3.5 w-3.5 fill-[#F5A623] text-[#F5A623]" />
                    <span className="font-extrabold text-white tabular-nums">
                      {googleRating.toFixed(1)} / 5
                    </span>
                    <span className="text-white/70">
                      ({googleReviewCount} Google Reviews)
                    </span>
                  </div>
                )}
              </div>

              <a
                href={business.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-extrabold uppercase text-white transition hover:bg-brand-hover"
              >
                <span>Open Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
            <div className="rounded-3xl border border-paper-border bg-paper p-6">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-brand">
                <MapPin className="h-4 w-4" />
                <span>{dict.contactTitle}</span>
              </div>

              <div className="mt-4 space-y-3 text-sm">
                <div>
                  <div className="text-xs font-semibold text-ink-subtle">Address</div>
                  <div className="font-bold text-ink">{business.addressDisplay}</div>
                  <p className="mt-1 text-xs text-ink-muted">{dict.locationAreaNote}</p>
                </div>

                <div className="border-t border-paper-border pt-3">
                  <a
                    href={`tel:${business.phoneE164}`}
                    className="inline-flex items-center gap-2 font-bold text-ink hover:text-brand"
                  >
                    <Phone className="h-4 w-4 text-brand" />
                    <span dir="ltr" className="tabular-nums">
                      {business.phoneDisplay}
                    </span>
                  </a>
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <a
                    href={business.whatsappChatUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between rounded-full bg-brand px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-brand-hover"
                  >
                    <span className="inline-flex items-center gap-2">
                      <MessageCircle className="h-4 w-4" />
                      <span>{dict.orderWhatsapp}</span>
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  <a
                    href={business.whatsappCatalogueUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between rounded-full border border-paper-border bg-white px-4 py-2.5 text-xs font-bold text-ink transition hover:border-brand hover:text-brand"
                  >
                    <span>{dict.browseWhatsappCatalogue}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>

                {business.email && (
                  <a
                    href={`mailto:${business.email}`}
                    className="inline-flex items-center gap-2 pt-1 text-xs font-medium text-ink-muted hover:text-ink"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>{business.email}</span>
                  </a>
                )}

                {business.instagramUrl && (
                  <a
                    href={business.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-medium text-ink-muted hover:text-ink"
                  >
                    <Instagram className="h-3.5 w-3.5" />
                    <span>Instagram</span>
                  </a>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-between gap-5">
              <div className="rounded-3xl border border-paper-border bg-paper p-6">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-brand">
                  <Clock className="h-4 w-4" />
                  <span>{dict.hoursTitle}</span>
                </div>

                {openingHours.length > 0 ? (
                  <ul className="mt-4 space-y-2 text-sm">
                    {openingHours.map((slot) => (
                      <li
                        key={slot.day}
                        className="flex items-center justify-between border-b border-paper-border pb-1.5 last:border-none"
                      >
                        <span className="font-semibold text-ink">{slot.day}</span>
                        <span className="text-ink-muted tabular-nums">
                          {slot.closed ? 'Closed' : `${slot.open} – ${slot.close}`}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-xs leading-relaxed text-ink-muted">{dict.hoursPending}</p>
                )}

                <div className="mt-4 rounded-2xl bg-charcoal p-3.5 text-white">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-white/70">
                    {dict.estimatedTime}
                  </div>
                  <div className="mt-0.5 font-display text-xl text-brand tabular-nums">
                    ~{business.estimatedDeliveryMinutes || 30} MINUTES
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-paper-border bg-paper p-6">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-brand">
                  <Truck className="h-4 w-4" />
                  <span>{dict.deliveryAreasTitle}</span>
                </div>

                <div className="mt-3 space-y-3 text-xs text-ink-muted">
                  {deliveryAreas.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {deliveryAreas.map((area) => (
                        <span
                          key={area}
                          className="rounded-full border border-paper-border bg-white px-3 py-1 font-semibold text-ink"
                        >
                          {area}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="leading-relaxed">{dict.deliveryAreasPending}</p>
                  )}

                  <div className="space-y-1 border-t border-paper-border pt-2.5">
                    <div className="flex justify-between">
                      <span>{dict.deliveryFee}:</span>
                      <span className="font-bold text-ink">
                        {business.deliveryFeePolicy === 'FREE'
                          ? dict.deliveryFeeFree
                          : business.deliveryFeePolicy === 'FLAT' && flatDeliveryFee !== null
                            ? formatPKR(flatDeliveryFee, business.currency)
                            : business.deliveryFeePolicy === 'THRESHOLD' &&
                                flatDeliveryFee !== null
                              ? `${formatPKR(flatDeliveryFee, business.currency)} (Free above ${formatPKR(freeDeliveryAbove ?? 0, business.currency)})`
                              : dict.deliveryFeePending}
                      </span>
                    </div>

                    {minimumOrder !== null && (
                      <div className="flex justify-between">
                        <span>{dict.minimumOrderLabel}:</span>
                        <span className="font-bold text-ink tabular-nums">
                          {formatPKR(minimumOrder, business.currency)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
