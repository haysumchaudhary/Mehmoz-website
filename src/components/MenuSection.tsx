'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Clock,
  MessageCircle,
  Minus,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Tag,
  UtensilsCrossed,
} from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';
import { formatPKR, normalizeMenuImagePath } from '@/lib/pricing';
import type { BusinessSettings, Language, MenuItem } from '@/lib/types';

export interface CartEntry {
  key: string;
  menuItem: MenuItem;
  selectedVariant: string | null;
  unitPrice: number;
  quantity: number;
}

interface MenuSectionProps {
  business: BusinessSettings;
  menu: MenuItem[];
  categories: string[];
  lang: Language;
  dict: Dictionary;
  cart: CartEntry[];
  onAddToCart: (item: MenuItem, selectedVariant: string | null, unitPrice: number) => void;
  onUpdateQty: (key: string, delta: number) => void;
}

export function MenuSection({
  business,
  menu,
  categories,
  lang,
  dict,
  cart,
  onAddToCart,
  onUpdateQty,
}: MenuSectionProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});

  const filteredMenu = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menu.filter((item) => {
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;
      if (!q) return true;
      const hay = [
        item.name,
        item.nameUr || '',
        item.category,
        item.description,
        item.descriptionUr || '',
        ...item.tags,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [menu, search, selectedCategory]);

  function getActiveVariant(item: MenuItem): { name: string | null; price: number } {
    if (!item.variants || item.variants.length === 0) {
      return { name: null, price: item.price };
    }
    const chosenName = selectedVariants[item.id] || item.variants[0].name;
    const match = item.variants.find((v) => v.name === chosenName) || item.variants[0];
    return { name: match.name, price: match.price };
  }

  function getCartQuantity(itemId: string, variantName: string | null): number {
    const key = `${itemId}::${variantName || ''}`;
    return cart.find((c) => c.key === key)?.quantity || 0;
  }

  return (
    <section id="menu" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b-2 border-ink pb-6 md:flex-row md:items-end">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide text-ink sm:text-3xl">
            {dict.menuHeading}
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-ink-muted sm:text-base">
            {dict.menuSubheading}
          </p>
        </div>

        {menu.length > 0 && (
          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={dict.searchPlaceholder}
              className="w-full rounded-xl border border-paper-border bg-white py-2.5 pe-4 ps-10 text-sm text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none"
            />
          </div>
        )}
      </div>

      {menu.length === 0 ? (
        <div
          data-testid="empty-catalogue-card"
          className="mt-8 rounded-3xl border-2 border-ink bg-white p-6 shadow-ink sm:p-10"
        >
          <div className="mx-auto max-w-2xl text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-ink bg-paper-warm">
              <UtensilsCrossed className="h-6 w-6 text-ink" />
            </div>
            <h3 className="mt-4 text-xl font-extrabold text-ink sm:text-2xl">
              {dict.emptyCatalogueTitle}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-muted sm:text-base">
              {dict.emptyCatalogueBody}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a
                href={business.whatsappCatalogueUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-ink px-5 py-3 text-sm font-bold text-white shadow-ink-sm transition hover:bg-ink-muted"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{dict.browseWhatsappCatalogue}</span>
              </a>
              <a
                href={business.whatsappChatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-white px-5 py-3 text-sm font-bold text-ink transition hover:bg-paper-warm"
              >
                <span>{dict.orderWhatsapp}</span>
              </a>
            </div>

            <div className="mt-7 border-t border-paper-border pt-5 text-xs text-ink-subtle">
              <p>{dict.emptyCatalogueOwnerHint}</p>
              <Link
                href="/admin?tab=import"
                className="mt-2 inline-flex items-center gap-1.5 font-bold text-ink underline underline-offset-4 hover:text-ink-muted"
              >
                <Settings className="h-3.5 w-3.5" />
                <span>{dict.openAdminUpload}</span>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <>
          {categories.length > 0 && (
            <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('ALL')}
                className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                  selectedCategory === 'ALL'
                    ? 'border-ink bg-ink text-white'
                    : 'border-paper-border bg-white text-ink-muted hover:border-ink hover:text-ink'
                }`}
              >
                {dict.allCategories} ({menu.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                    selectedCategory === cat
                      ? 'border-ink bg-ink text-white'
                      : 'border-paper-border bg-white text-ink-muted hover:border-ink hover:text-ink'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {filteredMenu.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-paper-border bg-white p-8 text-center">
              <p className="text-sm font-medium text-ink-muted">{dict.noSearchMatches}</p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('ALL');
                }}
                className="mt-3 rounded-lg border border-ink px-4 py-1.5 text-xs font-bold text-ink hover:bg-paper-warm"
              >
                {dict.clearFilters}
              </button>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredMenu.map((item) => {
                const { name: variantName, price: activePrice } = getActiveVariant(item);
                const qtyInCart = getCartQuantity(item.id, variantName);
                const cartKey = `${item.id}::${variantName || ''}`;
                const imageUrl = normalizeMenuImagePath(item.image);
                const displayName =
                  lang === 'ur' && item.nameUr ? item.nameUr : item.name;
                const displayDesc =
                  lang === 'ur' && item.descriptionUr ? item.descriptionUr : item.description;

                return (
                  <article
                    key={item.id}
                    data-testid={`menu-card-${item.id}`}
                    className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-card transition ${
                      item.available
                        ? 'border-paper-border hover:border-ink'
                        : 'border-paper-border opacity-75'
                    }`}
                  >
                    <div className="relative h-44 w-full overflow-hidden border-b border-paper-border bg-paper-warm">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={displayName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-paper-warm px-4 text-center">
                          <img
                            src={business.logoPath || '/assets/mehmoz-logo.png'}
                            alt={business.name}
                            className="h-20 w-20 object-contain opacity-80"
                          />
                          <span className="text-[11px] font-bold uppercase tracking-widest text-ink-subtle">
                            {item.category}
                          </span>
                        </div>
                      )}

                      <div className="absolute start-3 top-3 flex flex-wrap gap-1.5">
                        <span className="rounded-full border border-ink/20 bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-ink backdrop-blur-sm">
                          {item.category}
                        </span>
                        {item.preOrderRequired && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                            <Clock className="h-3 w-3" />
                            <span>{dict.preOrderBadge}</span>
                          </span>
                        )}
                      </div>

                      {!item.available && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                          <span className="rounded-full bg-white px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-ink">
                            {dict.unavailable}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-extrabold text-ink sm:text-lg">
                          {displayName}
                        </h3>
                        {item.unit && (
                          <span className="shrink-0 rounded-md bg-paper-warm px-2 py-0.5 text-[11px] font-semibold text-ink-subtle">
                            {item.unit}
                          </span>
                        )}
                      </div>

                      {displayDesc && (
                        <p className="mt-1.5 line-clamp-2 text-sm text-ink-muted">
                          {displayDesc}
                        </p>
                      )}

                      {item.preOrderRequired && item.preOrderNotice && (
                        <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-900">
                          {item.preOrderNotice}
                        </p>
                      )}

                      {item.variants.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {item.variants.map((v) => {
                            const active = variantName === v.name;
                            return (
                              <button
                                key={v.name}
                                type="button"
                                onClick={() =>
                                  setSelectedVariants((prev) => ({ ...prev, [item.id]: v.name }))
                                }
                                className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                                  active
                                    ? 'border-ink bg-ink text-white'
                                    : 'border-paper-border bg-paper text-ink-muted hover:border-ink'
                                }`}
                              >
                                {v.name} • {formatPKR(v.price, item.currency || business.currency)}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {item.tags.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {item.tags.slice(0, 4).map((t) => (
                            <span
                              key={t}
                              className="inline-flex items-center gap-1 rounded-md border border-paper-border px-2 py-0.5 text-[11px] font-medium text-ink-subtle"
                            >
                              <Tag className="h-2.5 w-2.5" />
                              <span>{t}</span>
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-auto flex items-center justify-between gap-3 border-t border-paper-border pt-4">
                        <div>
                          <div className="text-lg font-extrabold text-ink tabular-nums">
                            {formatPKR(activePrice, item.currency || business.currency)}
                          </div>
                        </div>

                        {!item.available ? (
                          <button
                            type="button"
                            disabled
                            className="cursor-not-allowed rounded-xl bg-paper-warm px-4 py-2 text-xs font-bold text-ink-subtle"
                          >
                            {dict.unavailable}
                          </button>
                        ) : qtyInCart > 0 ? (
                          <div className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-ink px-2 py-1 text-white">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(cartKey, -1)}
                              className="rounded-lg p-1 hover:bg-white/15"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-[1.25rem] text-center text-sm font-extrabold tabular-nums">
                              {qtyInCart}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(cartKey, 1)}
                              className="rounded-lg p-1 hover:bg-white/15"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            data-testid={`add-to-cart-${item.id}`}
                            onClick={() => onAddToCart(item, variantName, activePrice)}
                            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-ink bg-ink px-4 py-2 text-xs font-bold text-white transition hover:bg-ink-muted"
                          >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            <span>{dict.addToCart}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}
