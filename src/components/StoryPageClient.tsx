'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Clock, Flame, HeartHandshake, MapPin, MessageCircle, ShoppingBag } from 'lucide-react';
import { getDictionary } from '@/lib/i18n';
import type { BusinessSettings, Language } from '@/lib/types';
import { Footer } from './Footer';
import { Header } from './Header';

export function StoryPageClient({ business }: { business: BusinessSettings }) {
  const [lang, setLang] = useState<Language>('en');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('mehmoz_lang_v1');
      if (saved === 'ur' || saved === 'en') setLang(saved);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('mehmoz_lang_v1', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const dict = getDictionary(lang);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header
        business={business}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'ur' : 'en'))}
        dict={dict}
        cartCount={0}
        onOpenCart={() => {
          window.location.href = '/#menu';
        }}
      />

      <main className="flex-1">
        <section className="bg-charcoal py-14 text-white sm:py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white/75 hover:text-brand"
              >
                <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                <span>{dict.backToMenu}</span>
              </Link>

              <div className="inline-flex items-center gap-1.5 rounded-full bg-brand/20 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-widest text-brand">
                • {dict.storyPageEyebrow}
              </div>

              <h1 className="font-display text-4xl uppercase leading-none tracking-tight text-white sm:text-6xl">
                {dict.storyPageHeading}
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-white/80">
                {dict.storyPageLead}
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/#menu"
                  className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-brand-hover"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>{dict.orderNow}</span>
                </Link>
                <a
                  href={business.whatsappChatUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-white/20"
                >
                  <MessageCircle className="h-4 w-4 text-brand" />
                  <span>{dict.orderWhatsapp}</span>
                </a>
              </div>
            </div>

            <div className="flex items-center justify-center lg:col-span-5">
              <div className="relative flex h-64 w-64 items-center justify-center overflow-hidden rounded-full border-4 border-brand/80 bg-white shadow-2xl ring-4 ring-white/10 sm:h-72 sm:w-72">
                <img
                  src={business.logoPath || '/assets/mehmoz-logo.png'}
                  alt={business.name}
                  className="h-full w-full scale-[1.24] object-contain"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
          <div className="grid gap-6 md:grid-cols-3">
            <article className="rounded-3xl border border-paper-border bg-paper p-7">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-white">
                <Flame className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-display text-2xl uppercase tracking-wide text-ink">
                {dict.storyChapter1Title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {dict.storyChapter1Body}
              </p>
            </article>

            <article className="rounded-3xl border border-paper-border bg-paper p-7">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-charcoal text-brand">
                <HeartHandshake className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-display text-2xl uppercase tracking-wide text-ink">
                {dict.storyChapter2Title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {dict.storyChapter2Body}
              </p>
            </article>

            <article className="rounded-3xl border border-paper-border bg-paper p-7">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-white">
                <Clock className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-display text-2xl uppercase tracking-wide text-ink">
                {dict.storyChapter3Title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {dict.storyChapter3Body}
              </p>
            </article>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-charcoal p-7 text-white">
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 shrink-0 text-brand" />
              <div>
                <div className="font-bold text-white">{business.addressFull}</div>
                <div className="text-xs text-white/70">
                  ~{business.estimatedDeliveryMinutes || 30} minute estimated delivery & fresh takeaway
                </div>
              </div>
            </div>
            <a
              href={business.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-brand px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-brand-hover"
            >
              {dict.getDirections}
            </a>
          </div>
        </section>
      </main>

      <Footer business={business} dict={dict} />
    </div>
  );
}
