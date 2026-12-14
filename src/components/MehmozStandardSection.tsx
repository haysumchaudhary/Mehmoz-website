'use client';

import { Clock, Flame, HeartHandshake, ShieldCheck } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';

export function MehmozStandardSection({ dict }: { dict: Dictionary }) {
  const pillars = [
    {
      icon: Flame,
      title: dict.pillar1Title,
      desc: dict.pillar1Desc,
    },
    {
      icon: ShieldCheck,
      title: dict.pillar2Title,
      desc: dict.pillar2Desc,
    },
    {
      icon: Clock,
      title: dict.pillar3Title,
      desc: dict.pillar3Desc,
    },
    {
      icon: HeartHandshake,
      title: dict.pillar4Title,
      desc: dict.pillar4Desc,
    },
  ];

  return (
    <section id="standard" className="bg-charcoal py-16 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-widest text-brand">
            • {dict.standardEyebrow}
          </span>
          <p className="mt-4 font-sans text-sm font-extrabold uppercase tracking-widest text-brand sm:text-base">
            {dict.standardItalic}
          </p>
          <h2 className="mt-1 font-display text-3xl uppercase tracking-wide text-white sm:text-5xl">
            {dict.standardHeading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/70 sm:text-base">
            {dict.standardSubheading}
          </p>
          <div className="mx-auto mt-5 h-1 w-14 rounded-full bg-brand" />
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-white/10 bg-charcoal-card p-6 transition hover:border-brand/60"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-lg uppercase tracking-wide text-white">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-white/65 sm:text-sm">
                  {pillar.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
