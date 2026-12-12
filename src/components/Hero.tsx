'use client';

import { ArrowRight, Clock, MapPin, MessageCircle, Phone, Utensils } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';
import type { BusinessSettings } from '@/lib/types';

interface HeroProps {
  business: BusinessSettings;
  dict: Dictionary;
  hasMenuItems: boolean;
}

export function Hero({ business, dict, hasMenuItems }: HeroProps) {
  const deliveryMinutes = business.estimatedDeliveryMinutes || 30;

  return (
    <section className="border-b border-paper-border bg-paper">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 md:grid-cols-12 md:py-14 lg:gap-12">
        <div className="space-y-6 md:col-span-7">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ink bg-white px-3 py-1 text-xs font-bold uppercase tracking-wide text-ink">
              <Utensils className="h-3.5 w-3.5" />
              <span>{dict.heroBadge}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">
              <Clock className="h-3.5 w-3.5" />
              <span>
                ~{deliveryMinutes} min • {dict.deliveryPromiseTitle}
              </span>
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="mehmoz-rule w-10" />
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-ink-subtle">
                {business.displayName}
              </span>
            </div>

            <h1 dir="ltr" className="font-display text-4xl uppercase tracking-wider text-ink sm:text-5xl lg:text-6xl rtl:text-right">
              {business.name}
            </h1>

            <p dir="ltr" className="text-lg font-bold tracking-tight text-ink sm:text-xl rtl:text-right">
              {business.tagline}
            </p>
            <p className="max-w-xl text-base leading-relaxed text-ink-muted">
              {business.description}
            </p>
          </div>

          <div className="rounded-2xl border border-ink/20 bg-white p-4 shadow-card">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink text-white">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-ink">
                  {dict.deliveryPromiseTitle} ({deliveryMinutes} {dict.minutes30.replace('30 ', '')})
                </div>
                <p className="mt-0.5 text-sm text-ink-muted">{dict.deliveryPromiseDesc}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#menu"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-ink px-6 py-3 text-sm font-bold text-white shadow-ink-sm transition hover:-translate-y-0.5 hover:bg-ink-muted"
            >
              <span>{dict.orderNow}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </a>

            <a
              href={hasMenuItems ? business.whatsappChatUrl : business.whatsappCatalogueUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-white px-5 py-3 text-sm font-bold text-ink shadow-ink-sm transition hover:-translate-y-0.5 hover:bg-paper-warm"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{hasMenuItems ? dict.orderWhatsapp : dict.browseWhatsappCatalogue}</span>
            </a>

            <a
              href={`tel:${business.phoneE164}`}
              className="inline-flex items-center gap-2 rounded-xl border border-paper-border bg-white px-4 py-3 text-sm font-semibold text-ink-muted transition hover:border-ink hover:text-ink"
            >
              <Phone className="h-4 w-4" />
              <span dir="ltr" className="tabular-nums">{business.phoneDisplay}</span>
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1 text-sm text-ink-muted">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <MapPin className="h-4 w-4 text-ink" />
              <span>{business.addressDisplay}</span>
            </span>
            <a
              href={business.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-ink underline decoration-2 underline-offset-4 hover:text-ink-muted"
            >
              {dict.getDirections}
            </a>
          </div>
        </div>

        <div className="md:col-span-5">
          <div className="overflow-hidden rounded-3xl border-2 border-ink bg-white shadow-ink">
            <div className="flex items-center justify-center bg-white p-6 sm:p-8">
              <img
                src={business.logoPath || '/assets/mehmoz-logo.png'}
                alt={`${business.name} — ${business.tagline}`}
                className="h-auto w-full max-w-[300px] object-contain"
              />
            </div>
            <div className="grid grid-cols-3 divide-x divide-paper-border border-t-2 border-ink bg-paper-warm text-center rtl:divide-x-reverse">
              <div className="px-2 py-3">
                <div className="text-sm font-extrabold text-ink tabular-nums">
                  {deliveryMinutes} min
                </div>
                <div className="text-[11px] font-medium text-ink-subtle">Delivery ETA</div>
              </div>
              <div className="px-2 py-3">
                <div className="text-sm font-extrabold text-ink">
                  {business.deliveryAvailable && business.pickupAvailable
                    ? 'Both'
                    : business.deliveryAvailable
                      ? 'Delivery'
                      : 'Takeaway'}
                </div>
                <div className="text-[11px] font-medium text-ink-subtle">Fulfilment</div>
              </div>
              <div className="px-2 py-3">
                <div className="text-sm font-extrabold text-ink">{business.currency}</div>
                <div className="text-[11px] font-medium text-ink-subtle">Lahore</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
