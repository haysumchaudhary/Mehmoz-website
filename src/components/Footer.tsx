'use client';

import Link from 'next/link';
import type { Dictionary } from '@/lib/i18n';
import type { BusinessSettings } from '@/lib/types';

export function Footer({ business, dict }: { business: BusinessSettings; dict: Dictionary }) {
  return (
    <footer className="border-t-2 border-ink bg-ink text-white">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-8 sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 overflow-hidden rounded-xl bg-white p-1">
            <img
              src={business.logoPath || '/assets/mehmoz-logo.png'}
              alt={business.name}
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <div className="font-display text-lg tracking-wider">{business.name}</div>
            <p className="text-xs text-white/75">{dict.footerRights}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-white/85">
          <a href="#menu" className="hover:text-white">
            {dict.navMenu}
          </a>
          <a href="#location" className="hover:text-white">
            {dict.navLocation}
          </a>
          <a
            href={business.whatsappChatUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white"
          >
            WhatsApp ({business.phoneDisplay})
          </a>
          <Link
            href="/admin"
            className="rounded-full border border-white/30 px-3 py-1 hover:border-white hover:text-white"
          >
            {dict.navAdmin}
          </Link>
        </div>
      </div>
    </footer>
  );
}
