'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Clock, MapPin, ShoppingBag, Store, Truck, X } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';
import { calculateDeliveryFee, formatPKR } from '@/lib/pricing';
import type { BusinessSettings, FulfilmentType } from '@/lib/types';
import type { CartEntry } from './MenuSection';

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  cart: CartEntry[];
  business: BusinessSettings;
  dict: Dictionary;
  onOrderCreated: () => void;
}

export function CheckoutModal({
  open,
  onClose,
  cart,
  business,
  dict,
  onOrderCreated,
}: CheckoutModalProps) {
  const router = useRouter();
  const defaultType: FulfilmentType = business.deliveryAvailable ? 'delivery' : 'pickup';

  const [fulfilmentType, setFulfilmentType] = useState<FulfilmentType>(defaultType);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryArea, setDeliveryArea] = useState(business.deliveryAreas[0] || '');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const subtotal = cart.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0);
  const deliveryFee = calculateDeliveryFee(subtotal, fulfilmentType, business);
  const total = subtotal + (deliveryFee ?? 0);
  const etaMinutes = business.estimatedDeliveryMinutes || 30;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          fulfilmentType,
          deliveryArea: fulfilmentType === 'delivery' ? deliveryArea : undefined,
          deliveryAddress: fulfilmentType === 'delivery' ? deliveryAddress : '',
          preferredTime: preferredTime || undefined,
          notes,
          items: cart.map((entry) => ({
            menuItemId: entry.menuItem.id,
            quantity: entry.quantity,
            selectedVariant: entry.selectedVariant,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Unable to submit your order. Please verify your details.');
        setSubmitting(false);
        return;
      }

      try {
        sessionStorage.setItem(
          `mehmoz_order_meta_${data.order.id}`,
          JSON.stringify({
            trackingToken: data.trackingToken,
            deliveryAddress:
              fulfilmentType === 'delivery'
                ? deliveryAddress
                : 'Pickup at MEHMOZ, 130-F1, LDA Avenue One, Lahore',
          })
        );
      } catch {
        // sessionStorage may be unavailable in restricted contexts
      }

      onOrderCreated();
      router.push(`/order/${encodeURIComponent(data.order.id)}?token=${encodeURIComponent(data.trackingToken)}`);
    } catch {
      setError('Network error while submitting order. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[1px]">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={dict.checkoutTitle}
        className="relative z-10 max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border-2 border-ink bg-paper shadow-ink"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b-2 border-ink bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-ink">{dict.checkoutTitle}</h2>
            <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-ink-subtle">
              <Clock className="h-3.5 w-3.5 text-ink" />
              <span>
                {dict.estimatedTime}: ~{etaMinutes} minutes
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-paper-border p-1.5 text-ink-muted hover:border-ink hover:text-ink"
            aria-label="Close checkout"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-subtle">
              {dict.fulfilmentLabel}
            </label>
            <div className="mt-2 grid grid-cols-2 gap-3">
              {business.deliveryAvailable && (
                <button
                  type="button"
                  onClick={() => setFulfilmentType('delivery')}
                  className={`flex items-center justify-center gap-2 rounded-xl border-2 px-4 py-3 text-sm font-bold transition ${
                    fulfilmentType === 'delivery'
                      ? 'border-brand bg-brand text-white'
                      : 'border-paper-border bg-white text-ink hover:border-brand'
                  }`}
                >
                  <Truck className="h-4 w-4" />
                  <span>{dict.deliveryOption}</span>
                </button>
              )}
              {business.pickupAvailable && (
                <button
                  type="button"
                  onClick={() => setFulfilmentType('pickup')}
                  className={`flex items-center justify-center gap-2 rounded-xl border-2 px-4 py-3 text-sm font-bold transition ${
                    fulfilmentType === 'pickup'
                      ? 'border-brand bg-brand text-white'
                      : 'border-paper-border bg-white text-ink hover:border-brand'
                  }`}
                >
                  <Store className="h-4 w-4" />
                  <span>{dict.pickupOption}</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-subtle">
                {dict.fullNameLabel} *
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder={dict.fullNamePlaceholder}
                className="mt-1.5 w-full rounded-xl border border-paper-border bg-white px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-subtle">
                {dict.phoneLabel} *
              </label>
              <input
                type="tel"
                required
                minLength={7}
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder={dict.phonePlaceholder}
                className="mt-1.5 w-full rounded-xl border border-paper-border bg-white px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </div>
          </div>

          {fulfilmentType === 'delivery' ? (
            <div className="space-y-4">
              {business.deliveryAreas.length > 0 && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-ink-subtle">
                    {dict.deliveryAreaLabel}
                  </label>
                  <select
                    value={deliveryArea}
                    onChange={(e) => setDeliveryArea(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-paper-border bg-white px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                  >
                    {business.deliveryAreas.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-ink-subtle">
                  {dict.addressLabel} *
                </label>
                <textarea
                  required
                  minLength={5}
                  rows={2}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder={dict.addressPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-paper-border bg-white px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-2.5 rounded-xl border border-paper-border bg-white p-3.5 text-sm text-ink-muted">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
              <div>
                <div className="font-bold text-ink">{business.addressDisplay}</div>
                <div className="text-xs text-ink-subtle">{dict.locationAreaNote}</div>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-subtle">
                {dict.preferredTimeLabel}
              </label>
              <input
                type="text"
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                placeholder={dict.preferredTimePlaceholder}
                className="mt-1.5 w-full rounded-xl border border-paper-border bg-white px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-ink-subtle">
                {dict.notesLabel}
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={dict.notesPlaceholder}
                className="mt-1.5 w-full rounded-xl border border-paper-border bg-white px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-ink/20 bg-white p-4">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-ink-subtle">
              <span className="inline-flex items-center gap-1.5">
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>
                  {cart.reduce((n, item) => n + item.quantity, 0)} item(s) • ~{etaMinutes} min ETA
                </span>
              </span>
              <span className="tabular-nums">{formatPKR(total, business.currency)}</span>
            </div>
            <div className="mt-2 space-y-1 border-t border-paper-border pt-2 text-xs text-ink-muted">
              <div className="flex justify-between">
                <span>{dict.subtotal}</span>
                <span className="font-semibold text-ink tabular-nums">
                  {formatPKR(subtotal, business.currency)}
                </span>
              </div>
              {fulfilmentType === 'delivery' && (
                <div className="flex justify-between">
                  <span>{dict.deliveryFee}</span>
                  <span className="font-semibold text-ink">
                    {deliveryFee === null
                      ? dict.deliveryFeePending
                      : deliveryFee === 0
                        ? dict.deliveryFeeFree
                        : formatPKR(deliveryFee, business.currency)}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900">
            {dict.pendingDisclaimer}
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            data-testid="submit-order-btn"
            className="w-full rounded-full bg-brand py-3.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-md transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? dict.placingOrder : dict.placeOrder}
          </button>
        </form>
      </div>
    </div>
  );
}
