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
import locationMapImg from '@/assets/mehmoz-location-map.png';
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
                src={locationMapImg.src}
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
