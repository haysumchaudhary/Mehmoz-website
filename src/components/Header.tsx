'use client';

import Link from 'next/link';
import { Languages, MapPin, ShieldCheck, ShoppingBag } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';
import type { BusinessSettings, Language } from '@/lib/types';
import { PwaInstallButton } from './PwaInstallManager';

interface HeaderProps {
  business: BusinessSettings;
  lang: Language;
  onToggleLang: () => void;
  dict: Dictionary;
  cartCount: number;
  onOpenCart: () => void;
}

export function Header({
  business,
  lang,
  onToggleLang,
  dict,
  cartCount,
  onOpenCart,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-ink bg-white p-0.5 shadow-ink-sm">
            <img
              src={business.logoPath || '/assets/mehmoz-logo.png'}
              alt={business.name}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="font-display text-lg tracking-wider text-ink sm:text-xl">
              {business.name}
            </div>
            <div className="hidden truncate text-[11px] font-medium text-ink-subtle sm:block">
              {business.addressDisplay} • ~{business.estimatedDeliveryMinutes || 30}m
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-semibold text-ink-muted md:flex">
          <a href="#menu" className="transition hover:text-ink">
            {dict.navMenu}
          </a>
          <a href="#location" className="inline-flex items-center gap-1.5 transition hover:text-ink">
            <MapPin className="h-3.5 w-3.5" />
            <span>{dict.navLocation}</span>
          </a>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-ink-subtle transition hover:text-ink"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{dict.navAdmin}</span>
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <PwaInstallButton label={dict.installApp} compact />

          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1.5 rounded-full border border-paper-border bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-ink"
            aria-label={lang === 'en' ? 'Switch to Urdu' : 'Switch to English'}
          >
            <Languages className="h-3.5 w-3.5" />
            <span>{lang === 'en' ? 'اردو' : 'EN'}</span>
          </button>

          <Link
            href="/admin"
            className="inline-flex items-center justify-center rounded-full border border-paper-border bg-white p-2 text-ink-muted transition hover:border-ink hover:text-ink md:hidden"
            aria-label={dict.navAdmin}
            title={dict.navAdmin}
          >
            <ShieldCheck className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={onOpenCart}
            data-testid="open-cart-btn"
            className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-ink px-3.5 py-1.5 text-sm font-bold text-white transition hover:bg-ink-muted"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">{dict.cartButton}</span>
            <span
              data-testid="cart-count-badge"
              className="inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-white px-1.5 py-0.5 text-xs font-extrabold text-ink tabular-nums"
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
