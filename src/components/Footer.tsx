'use client';

import Link from 'next/link';
import type { Dictionary } from '@/lib/i18n';
import type { BusinessSettings } from '@/lib/types';

export function Footer({ business, dict }: { business: BusinessSettings; dict: Dictionary }) {
  return (
    <footer className="border-t border-white/10 bg-charcoal text-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 overflow-hidden rounded-xl bg-white p-1">
            <img
              src="/assets/mehmoz-logo-tight.png"
              onError={(e) => {
                e.currentTarget.src = business.logoPath || '/assets/mehmoz-logo.png';
              }}
              alt={business.name}
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <div dir="ltr" className="font-wordmark text-lg tracking-wider text-white">
              {business.name}
            </div>
            <p className="text-xs text-white/70">{dict.footerRights}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-bold uppercase tracking-wider text-white/80">
          <a href="#menu" className="hover:text-brand">
            {dict.navMenu}
          </a>
          <a href="#standard" className="hover:text-brand">
            {dict.navAbout}
          </a>
          <a href="#reviews" className="hover:text-brand">
            {dict.navReviews}
          </a>
          <a href="#location" className="hover:text-brand">
            {dict.navLocation}
          </a>
          <a
            href={business.whatsappChatUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand hover:text-brand-glow"
          >
            WhatsApp ({business.phoneDisplay})
          </a>
          <Link
            href="/admin"
            className="rounded-full border border-white/25 px-3.5 py-1.5 hover:border-brand hover:text-brand"
          >
            {dict.navAdmin}
          </Link>
        </div>
      </div>
    </footer>
  );
}
