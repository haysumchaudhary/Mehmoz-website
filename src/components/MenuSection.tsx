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
  Star,
  UtensilsCrossed,
} from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';
import { formatPKR, normalizeMenuImagePath, toFiniteNumber } from '@/lib/pricing';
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
        item.subtitle || '',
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
    <section id="menu" className="bg-white py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-paper-border pb-6 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-brand">
              • MEHMOZ Kitchen
            </div>
            <h2 className="mt-2 font-display text-3xl uppercase tracking-tight text-ink sm:text-4xl">
              {dict.menuHeading}
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-ink-muted sm:text-base">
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
                className="w-full rounded-full border border-paper-border bg-paper py-2.5 pe-4 ps-10 text-sm text-ink placeholder:text-ink-subtle focus:border-brand focus:bg-white focus:outline-none"
              />
            </div>
          )}
        </div>

        {menu.length === 0 ? (
          <div
            data-testid="empty-catalogue-card"
            className="mt-8 overflow-hidden rounded-3xl bg-charcoal p-8 text-white shadow-xl sm:p-12"
          >
            <div className="mx-auto max-w-2xl text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand text-white shadow-lg">
                <UtensilsCrossed className="h-6 w-6" />
              </div>
              <p className="mt-4 font-serifAccent text-lg italic text-brand">
                Fresh, Owner-Verified Menu
              </p>
              <h3 className="mt-1 font-display text-2xl uppercase tracking-wide sm:text-3xl">
                {dict.emptyCatalogueTitle}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-white/75 sm:text-base">
                {dict.emptyCatalogueBody}
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={business.whatsappCatalogueUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-brand-hover"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{dict.browseWhatsappCatalogue}</span>
                </a>
                <a
                  href={business.whatsappChatUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-white/20"
                >
                  <span>{dict.orderWhatsapp}</span>
                </a>
              </div>

              <div className="mt-8 border-t border-white/10 pt-5 text-xs text-white/60">
                <p>{dict.emptyCatalogueOwnerHint}</p>
                <Link
                  href="/admin?tab=import"
                  className="mt-2 inline-flex items-center gap-1.5 font-bold text-brand underline underline-offset-4 hover:text-brand-glow"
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
                  className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider transition ${
                    selectedCategory === 'ALL'
                      ? 'border-brand bg-brand text-white'
                      : 'border-paper-border bg-paper text-ink-muted hover:border-brand hover:text-brand'
                  }`}
                >
                  {dict.allCategories} ({menu.length})
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider transition ${
                      selectedCategory === cat
                        ? 'border-brand bg-brand text-white'
                        : 'border-paper-border bg-paper text-ink-muted hover:border-brand hover:text-brand'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {filteredMenu.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-paper-border bg-paper p-8 text-center">
                <p className="text-sm font-medium text-ink-muted">{dict.noSearchMatches}</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setSelectedCategory('ALL');
                  }}
                  className="mt-3 rounded-full bg-charcoal px-5 py-2 text-xs font-bold text-white hover:bg-brand"
                >
                  {dict.clearFilters}
                </button>
              </div>
            ) : (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {filteredMenu.map((item, idx) => {
                  const isOrangeFeature = idx % 4 === 1;
                  const { name: variantName, price: activePrice } = getActiveVariant(item);
                  const qtyInCart = getCartQuantity(item.id, variantName);
                  const cartKey = `${item.id}::${variantName || ''}`;
                  const imageUrl = normalizeMenuImagePath(item.image);
                  const displayName = lang === 'ur' && item.nameUr ? item.nameUr : item.name;
                  const displayDesc =
                    lang === 'ur' && item.descriptionUr ? item.descriptionUr : item.description;
                  const kicker = item.subtitle || item.category;
                  const itemRating = toFiniteNumber(item.rating);
                  const itemReviewCount = toFiniteNumber(item.reviewCount);
                  const businessGoogleRating = toFiniteNumber(business.googleRating);

                  return (
                    <article
                      key={item.id}
                      data-testid={`menu-card-${item.id}`}
                      className={`group flex flex-col overflow-hidden rounded-3xl shadow-xl transition hover:-translate-y-1 ${
                        isOrangeFeature
                          ? 'bg-brand text-white'
                          : 'bg-charcoal-card text-white'
                      } ${!item.available ? 'opacity-70' : ''}`}
                    >
                      <div className="relative h-44 w-full overflow-hidden bg-charcoal-elevated">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={displayName}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-charcoal-elevated px-4 text-center">
                            <div className="rounded-2xl bg-white p-2.5 shadow-sm">
                              <img
                                src="/assets/mehmoz-logo-tight.png"
                                onError={(e) => {
                                  e.currentTarget.src =
                                    business.logoPath || '/assets/mehmoz-logo.png';
                                }}
                                alt={business.name}
                                className="h-20 w-20 object-contain"
                              />
                            </div>
                          </div>
                        )}

                        <div className="absolute start-3 top-3 flex flex-wrap gap-1.5">
                          <span className="rounded-full bg-charcoal/85 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                            {item.category}
                          </span>
                          {item.preOrderRequired && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-300 px-2.5 py-0.5 text-[10px] font-extrabold text-charcoal">
                              <Clock className="h-3 w-3" />
                              <span>{dict.preOrderBadge}</span>
                            </span>
                          )}
                        </div>

                        {!item.available && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                            <span className="rounded-full bg-white px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-charcoal">
                              {dict.unavailable}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col p-5">
                        <div
                          className={`font-serifAccent text-sm italic ${
                            isOrangeFeature ? 'text-white/95' : 'text-brand'
                          }`}
                        >
                          {kicker}
                        </div>

                        <div className="mt-0.5 flex items-baseline justify-between gap-2">
                          <h3 className="font-display text-xl uppercase tracking-wide text-white">
                            {displayName}
                          </h3>
                        </div>

                        {(itemRating !== null || businessGoogleRating !== null) && (
                          <div className="mt-1.5 flex items-center gap-1.5 text-xs">
                            <span
                              className={`inline-flex items-center gap-0.5 ${
                                isOrangeFeature ? 'text-amber-100' : 'text-[#F5A623]'
                              }`}
                            >
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star key={s} className="h-3 w-3 fill-current" />
                              ))}
                            </span>
                            {itemRating !== null && (
                              <span className="font-bold text-white tabular-nums">
                                {itemRating.toFixed(1)}
                              </span>
                            )}
                            {itemReviewCount !== null && (
                              <span className="text-white/70">({itemReviewCount})</span>
                            )}
                          </div>
                        )}

                        {displayDesc && (
                          <p
                            className={`mt-2 line-clamp-2 text-xs leading-relaxed ${
                              isOrangeFeature ? 'text-white/90' : 'text-white/70'
                            }`}
                          >
                            {displayDesc}
                          </p>
                        )}

                        {item.preOrderRequired && item.preOrderNotice && (
                          <p className="mt-2 rounded-lg bg-black/20 px-2.5 py-1 text-[11px] font-medium text-amber-200">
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
                                  className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                                    active
                                      ? isOrangeFeature
                                        ? 'border-charcoal bg-charcoal text-white'
                                        : 'border-brand bg-brand text-white'
                                      : 'border-white/20 bg-white/10 text-white/85 hover:border-white/50'
                                  }`}
                                >
                                  {v.name}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        <div className="mt-auto pt-4">
                          <div className="mb-3 flex items-baseline justify-between">
                            <div className="text-lg font-extrabold text-white tabular-nums">
                              {formatPKR(activePrice, item.currency || business.currency)}
                            </div>
                            {item.unit && (
                              <span className="text-[11px] text-white/70">{item.unit}</span>
                            )}
                          </div>

                          {!item.available ? (
                            <button
                              type="button"
                              disabled
                              className="w-full cursor-not-allowed rounded-full bg-white/15 py-2.5 text-xs font-bold uppercase text-white/60"
                            >
                              {dict.unavailable}
                            </button>
                          ) : qtyInCart > 0 ? (
                            <div className="flex items-center justify-between rounded-full bg-white px-3 py-1.5 text-charcoal">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(cartKey, -1)}
                                className="rounded-full p-1 hover:bg-paper-warm"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="h-4 w-4" />
                              </button>
                              <span className="text-sm font-extrabold tabular-nums">
                                {qtyInCart}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(cartKey, 1)}
                                className="rounded-full p-1 hover:bg-paper-warm"
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                data-testid={`add-to-cart-${item.id}`}
                                onClick={() => onAddToCart(item, variantName, activePrice)}
                                className={`flex-1 rounded-full py-2.5 text-xs font-extrabold uppercase tracking-wider transition ${
                                  isOrangeFeature
                                    ? 'bg-charcoal text-white hover:bg-black'
                                    : 'bg-brand text-white hover:bg-brand-hover'
                                }`}
                              >
                                {dict.addToCart}
                              </button>
                              <button
                                type="button"
                                onClick={() => onAddToCart(item, variantName, activePrice)}
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white/20"
                                aria-label={`Quick add ${displayName}`}
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>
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
      </div>
    </section>
  );
}
