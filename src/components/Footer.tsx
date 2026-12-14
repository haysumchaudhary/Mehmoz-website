'use client';

import Link from 'next/link';
import type { Dictionary } from '@/lib/i18n';
import type { BusinessSettings } from '@/lib/types';

export function Footer({ business, dict }: { business: BusinessSettings; dict: Dictionary }) {
  return (
    <footer className="border-t border-white/10 bg-charcoal text-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 overflow-hidden rounded-xl bg-white">
            <img
              src={business.logoPath || '/assets/mehmoz-logo.png'}
              alt={business.name}
              className="h-full w-full scale-[1.25] object-contain"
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
          <Link href="/#menu" className="hover:text-brand">
            {dict.navMenu}
          </Link>
          <Link href="/#standard" className="hover:text-brand">
            {dict.navAbout}
          </Link>
          <Link href="/story" className="hover:text-brand">
            {dict.navStory}
          </Link>
          <Link href="/#reviews" className="hover:text-brand">
            {dict.navReviews}
          </Link>
          <Link href="/#location" className="hover:text-brand">
            {dict.navLocation}
          </Link>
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
