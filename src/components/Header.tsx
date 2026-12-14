'use client';

import Link from 'next/link';
import { Languages, ShieldCheck, ShoppingBag } from 'lucide-react';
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
    <header className="sticky top-0 z-40 border-b border-paper-border bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-paper-border bg-white shadow-sm">
            <img
              src={business.logoPath || '/assets/mehmoz-logo.png'}
              alt={business.name}
              className="h-full w-full scale-[1.25] object-contain"
            />
          </div>
          <div className="hidden sm:block">
            <div dir="ltr" className="font-wordmark text-base tracking-wider text-ink">
              {business.name}
            </div>
            <div className="text-[11px] font-medium text-ink-subtle">
              130-F1 LDA Avenue One
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 text-xs font-bold uppercase tracking-wider text-ink-muted lg:flex">
          <Link
            href="/"
            className="border-b-2 border-brand pb-0.5 text-ink transition hover:text-brand"
          >
            {dict.navHome}
          </Link>
          <Link href="/#menu" className="pb-0.5 transition hover:text-brand">
            {dict.navMenu}
          </Link>
          <Link href="/#standard" className="pb-0.5 transition hover:text-brand">
            {dict.navAbout}
          </Link>
          <Link href="/story" className="pb-0.5 transition hover:text-brand">
            {dict.navStory}
          </Link>
          <Link href="/#reviews" className="pb-0.5 transition hover:text-brand">
            {dict.navReviews}
          </Link>
          <Link href="/#location" className="pb-0.5 transition hover:text-brand">
            {dict.navLocation}
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1 pb-0.5 text-ink-subtle transition hover:text-brand"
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
            className="inline-flex items-center gap-1.5 rounded-full border border-paper-border bg-paper px-3 py-1.5 text-xs font-bold text-ink transition hover:border-brand hover:text-brand"
            aria-label={lang === 'en' ? 'Switch to Urdu' : 'Switch to English'}
          >
            <Languages className="h-3.5 w-3.5" />
            <span>{lang === 'en' ? 'اردو' : 'EN'}</span>
          </button>

          <Link
            href="/admin"
            className="inline-flex items-center justify-center rounded-full border border-paper-border bg-white p-2 text-ink-muted transition hover:border-brand hover:text-brand lg:hidden"
            aria-label={dict.navAdmin}
            title={dict.navAdmin}
          >
            <ShieldCheck className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={onOpenCart}
            data-testid="open-cart-btn"
            className="relative inline-flex items-center justify-center rounded-full border border-paper-border bg-white p-2.5 text-ink transition hover:border-brand hover:text-brand"
            aria-label={dict.cartButton}
          >
            <ShoppingBag className="h-4 w-4" />
            <span
              data-testid="cart-count-badge"
              className="absolute -end-1 -top-1 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-extrabold text-white tabular-nums shadow-sm"
            >
              {cartCount}
            </span>
          </button>

          <a
            href="#menu"
            className="hidden items-center gap-1.5 rounded-full bg-brand px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm transition hover:bg-brand-hover sm:inline-flex"
          >
            {dict.orderOnlineCta}
          </a>
        </div>
      </div>
    </header>
  );
}
