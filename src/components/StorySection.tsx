'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';

export function StorySection({ dict }: { dict: Dictionary }) {
  return (
    <section id="story" className="border-b border-paper-border bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        <p className="font-sans text-sm font-bold tracking-wide text-brand sm:text-base">
          {dict.storyEyebrow}
        </p>

        <h2 className="mt-2 font-display text-3xl uppercase tracking-tight text-ink sm:text-5xl">
          {dict.storyQuoteHeading}
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
          {dict.storyBody}
        </p>

        <div className="mt-8">
          <Link
            href="/story"
            data-testid="read-full-story-link"
            className="inline-flex items-center gap-2.5 rounded-full border-2 border-ink bg-white px-7 py-3 text-xs font-extrabold uppercase tracking-wider text-ink transition hover:bg-charcoal hover:text-white"
          >
            <span>{dict.readFullStory}</span>
            <ArrowRight className="h-4 w-4 text-brand rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </section>
  );
}
