'use client';

import { Clock, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';
import { calculateDeliveryFee, formatPKR, toFiniteNumber } from '@/lib/pricing';
import type { BusinessSettings } from '@/lib/types';
import type { CartEntry } from './MenuSection';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartEntry[];
  business: BusinessSettings;
  dict: Dictionary;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  open,
  onClose,
  cart,
  business,
  dict,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  if (!open) return null;

  const subtotal = cart.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0);
  const deliveryFeePreview = calculateDeliveryFee(subtotal, 'delivery', business);
  const minOrder = toFiniteNumber(business.minimumOrder);
  const belowMinOrder = minOrder !== null && minOrder > 0 && subtotal < minOrder;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[1px]">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={dict.cartTitle}
        className="relative z-10 flex h-full w-full max-w-md flex-col border-s-2 border-ink bg-paper shadow-2xl"
      >
        <div className="flex items-center justify-between border-b-2 border-ink bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-ink" />
            <h2 className="text-lg font-extrabold text-ink">{dict.cartTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-paper-border p-1.5 text-ink-muted hover:border-ink hover:text-ink"
            aria-label="Close cart"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-paper-border bg-white">
                <ShoppingBag className="h-7 w-7 text-ink-subtle" />
              </div>
              <h3 className="mt-4 text-base font-bold text-ink">{dict.cartEmptyTitle}</h3>
              <p className="mt-1.5 max-w-xs text-sm text-ink-muted">{dict.cartEmptyDesc}</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {cart.map((entry) => (
                <li
                  key={entry.key}
                  className="rounded-2xl border border-paper-border bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-bold text-ink">{entry.menuItem.name}</div>
                      {entry.selectedVariant && (
                        <div className="mt-0.5 text-xs font-medium text-ink-subtle">
                          Option: {entry.selectedVariant}
                        </div>
                      )}
                      <div className="mt-1 text-xs font-semibold text-ink-muted tabular-nums">
                        {formatPKR(entry.unitPrice, business.currency)} each
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(entry.key)}
                      className="rounded-lg p-1.5 text-ink-subtle transition hover:bg-red-50 hover:text-red-600"
                      aria-label={dict.removeItem}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-paper-border pt-3">
                    <div className="inline-flex items-center gap-2 rounded-xl border border-ink bg-paper px-2 py-1">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(entry.key, -1)}
                        className="rounded p-1 hover:bg-paper-warm"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[1.5rem] text-center text-sm font-bold tabular-nums">
                        {entry.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(entry.key, 1)}
                        className="rounded p-1 hover:bg-paper-warm"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="text-sm font-extrabold text-ink tabular-nums">
                      {formatPKR(entry.unitPrice * entry.quantity, business.currency)}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t-2 border-ink bg-white p-5">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-ink-muted">
                <span>{dict.estimatedTime}</span>
                <span className="inline-flex items-center gap-1 font-bold text-ink">
                  <Clock className="h-3.5 w-3.5" />
                  <span>~{business.estimatedDeliveryMinutes || 30} min</span>
                </span>
              </div>
              <div className="flex items-center justify-between text-ink-muted">
                <span>{dict.subtotal}</span>
                <span className="font-bold text-ink tabular-nums">
                  {formatPKR(subtotal, business.currency)}
                </span>
              </div>
              <div className="flex items-center justify-between text-ink-muted">
                <span>{dict.deliveryFee}</span>
                <span className="font-semibold text-ink">
                  {deliveryFeePreview === null
                    ? dict.deliveryFeePending
                    : deliveryFeePreview === 0
                      ? dict.deliveryFeeFree
                      : formatPKR(deliveryFeePreview, business.currency)}
                </span>
              </div>
            </div>

            {belowMinOrder && minOrder !== null && (
              <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
                {dict.minimumOrderLabel}: {formatPKR(minOrder, business.currency)}
              </div>
            )}

            <button
              type="button"
              disabled={belowMinOrder}
              data-testid="proceed-checkout-btn"
              onClick={onCheckout}
              className="mt-4 w-full rounded-full bg-brand py-3.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-md transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {dict.proceedToCheckout}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

interface FloatingSideCartProps {
  visible: boolean;
  onDismiss: () => void;
  cart: CartEntry[];
  business: BusinessSettings;
  dict: Dictionary;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onCheckout: () => void;
}

export function FloatingSideCart({
  visible,
  onDismiss,
  cart,
  business,
  dict,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}: FloatingSideCartProps) {
  if (!visible || cart.length === 0) return null;

  const totalCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = cart.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0);
  const deliveryFeePreview = calculateDeliveryFee(subtotal, 'delivery', business);
  const minOrder = toFiniteNumber(business.minimumOrder);
  const belowMinOrder = minOrder !== null && minOrder > 0 && subtotal < minOrder;

  return (
    <aside
      data-testid="floating-side-cart"
      aria-label={dict.sideCartTitle}
      className="fixed end-4 top-20 z-40 hidden max-h-[calc(100vh-6.5rem)] w-80 flex-col overflow-hidden rounded-3xl border-2 border-brand/80 bg-white shadow-2xl md:flex"
    >
      <div className="flex items-center justify-between bg-charcoal px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-4 w-4 text-brand" />
          <span className="font-display text-sm uppercase tracking-wider">
            {dict.sideCartTitle}
          </span>
          <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-extrabold text-white tabular-nums">
            {totalCount}
          </span>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="rounded-lg p-1 text-white/70 transition hover:bg-white/10 hover:text-white"
          aria-label={dict.minimizeCart}
          title={dict.minimizeCart}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <ul className="max-h-64 flex-1 divide-y divide-paper-border overflow-y-auto px-4 py-2">
        {cart.map((entry) => (
          <li key={entry.key} className="py-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="truncate text-xs font-bold text-ink">{entry.menuItem.name}</div>
                {entry.selectedVariant && (
                  <div className="text-[11px] text-ink-subtle">{entry.selectedVariant}</div>
                )}
              </div>
              <button
                type="button"
                onClick={() => onRemoveItem(entry.key)}
                className="shrink-0 rounded p-1 text-ink-subtle hover:bg-red-50 hover:text-red-600"
                aria-label={dict.removeItem}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-2 flex items-center justify-between">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-paper-border bg-paper px-1.5 py-0.5">
                <button
                  type="button"
                  onClick={() => onUpdateQty(entry.key, -1)}
                  className="rounded-full p-0.5 hover:bg-paper-warm"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="min-w-[1.25rem] text-center text-xs font-extrabold tabular-nums">
                  {entry.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateQty(entry.key, 1)}
                  className="rounded-full p-0.5 hover:bg-paper-warm"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
              <span className="text-xs font-extrabold text-ink tabular-nums">
                {formatPKR(entry.unitPrice * entry.quantity, business.currency)}
              </span>
            </div>
          </li>
        ))}
      </ul>

      <div className="border-t border-paper-border bg-paper px-4 py-3.5">
        <div className="space-y-1 text-xs">
          <div className="flex items-center justify-between text-ink-muted">
            <span>{dict.estimatedTime}</span>
            <span className="font-bold text-ink">
              ~{toFiniteNumber(business.estimatedDeliveryMinutes) ?? 30} min
            </span>
          </div>
          <div className="flex items-center justify-between text-ink-muted">
            <span>{dict.deliveryFee}</span>
            <span className="font-semibold text-ink">
              {deliveryFeePreview === null
                ? dict.deliveryFeePending
                : deliveryFeePreview === 0
                  ? dict.deliveryFeeFree
                  : formatPKR(deliveryFeePreview, business.currency)}
            </span>
          </div>
          <div className="flex items-center justify-between pt-1 text-sm font-extrabold text-ink">
            <span>{dict.subtotal}</span>
            <span className="tabular-nums">{formatPKR(subtotal, business.currency)}</span>
          </div>
        </div>

        {belowMinOrder && minOrder !== null && (
          <div className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-900">
            {dict.minimumOrderLabel}: {formatPKR(minOrder, business.currency)}
          </div>
        )}

        <button
          type="button"
          disabled={belowMinOrder}
          data-testid="side-cart-checkout-btn"
          onClick={onCheckout}
          className="mt-3 w-full rounded-full bg-brand py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm transition hover:bg-brand-hover disabled:opacity-50"
        >
          {dict.proceedToCheckout}
        </button>
      </div>
    </aside>
  );
}
