'use client';

import {
  Clock,
  ExternalLink,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Truck,
} from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';
import { formatPKR } from '@/lib/pricing';
import type { BusinessSettings } from '@/lib/types';

interface LocationContactProps {
  business: BusinessSettings;
  dict: Dictionary;
}

export function LocationContact({ business, dict }: LocationContactProps) {
  return (
    <section id="location" className="border-t border-paper-border bg-white py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-3 border-b-2 border-ink pb-5 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl uppercase tracking-wide text-ink sm:text-3xl">
              {dict.locationTitle}
            </h2>
            <p className="mt-1 text-sm text-ink-muted">{business.addressFull}</p>
          </div>
          <a
            href={business.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-2 rounded-xl border-2 border-ink bg-ink px-4 py-2.5 text-xs font-bold text-white transition hover:bg-ink-muted"
          >
            <MapPin className="h-4 w-4" />
            <span>{dict.getDirections}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-paper-border bg-paper p-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-subtle">
              <MapPin className="h-4 w-4 text-ink" />
              <span>{dict.contactTitle}</span>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <div>
                <div className="text-xs font-semibold text-ink-subtle">Area</div>
                <div className="font-bold text-ink">{business.addressDisplay}</div>
                <p className="mt-1 text-xs text-ink-muted">{dict.locationAreaNote}</p>
              </div>

              <div className="border-t border-paper-border pt-3">
                <a
                  href={`tel:${business.phoneE164}`}
                  className="inline-flex items-center gap-2 font-bold text-ink hover:underline"
                >
                  <Phone className="h-4 w-4" />
                  <span dir="ltr" className="tabular-nums">{business.phoneDisplay}</span>
                </a>
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <a
                  href={business.whatsappChatUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between rounded-xl border border-ink bg-white px-3.5 py-2 text-xs font-bold text-ink transition hover:bg-paper-warm"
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
                  className="inline-flex items-center justify-between rounded-xl border border-paper-border bg-white px-3.5 py-2 text-xs font-bold text-ink transition hover:border-ink"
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

          <div className="rounded-2xl border border-paper-border bg-paper p-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-subtle">
              <Clock className="h-4 w-4 text-ink" />
              <span>{dict.hoursTitle}</span>
            </div>

            {business.openingHours.length > 0 ? (
              <ul className="mt-4 space-y-2 text-sm">
                {business.openingHours.map((slot) => (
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
              <p className="mt-4 text-sm leading-relaxed text-ink-muted">{dict.hoursPending}</p>
            )}

            <div className="mt-5 rounded-xl border border-ink/15 bg-white p-3.5">
              <div className="text-xs font-bold uppercase tracking-wider text-ink">
                {dict.estimatedTime}
              </div>
              <div className="mt-1 text-base font-extrabold text-ink tabular-nums">
                ~{business.estimatedDeliveryMinutes || 30} minutes
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-paper-border bg-paper p-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-subtle">
              <Truck className="h-4 w-4 text-ink" />
              <span>{dict.deliveryAreasTitle}</span>
            </div>

            <div className="mt-4 space-y-3 text-sm text-ink-muted">
              {business.deliveryAreas.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {business.deliveryAreas.map((area) => (
                    <span
                      key={area}
                      className="rounded-full border border-ink/20 bg-white px-3 py-1 text-xs font-semibold text-ink"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="leading-relaxed">{dict.deliveryAreasPending}</p>
              )}

              <div className="space-y-1.5 border-t border-paper-border pt-3 text-xs">
                <div className="flex justify-between">
                  <span>{dict.deliveryFee}:</span>
                  <span className="font-bold text-ink">
                    {business.deliveryFeePolicy === 'FREE'
                      ? dict.deliveryFeeFree
                      : business.deliveryFeePolicy === 'FLAT' && business.flatDeliveryFee !== null
                        ? formatPKR(business.flatDeliveryFee, business.currency)
                        : business.deliveryFeePolicy === 'THRESHOLD' &&
                            business.flatDeliveryFee !== null
                          ? `${formatPKR(business.flatDeliveryFee, business.currency)} (Free above ${formatPKR(business.freeDeliveryAbove || 0, business.currency)})`
                          : dict.deliveryFeePending}
                  </span>
                </div>

                {business.minimumOrder !== null && (
                  <div className="flex justify-between">
                    <span>{dict.minimumOrderLabel}:</span>
                    <span className="font-bold text-ink tabular-nums">
                      {formatPKR(business.minimumOrder, business.currency)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
