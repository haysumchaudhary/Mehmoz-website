'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Languages,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
} from 'lucide-react';
import { getDictionary } from '@/lib/i18n';
import { formatPKR } from '@/lib/pricing';
import type { BusinessSettings, Language, OrderStatus, PublicOrderView } from '@/lib/types';
import { buildWhatsAppOrderUrl } from '@/lib/whatsapp';

interface OrderConfirmationClientProps {
  orderId: string;
  initialToken: string;
  business: BusinessSettings;
  initialOrder: PublicOrderView | null;
}

const FLOW_STEPS: OrderStatus[] = [
  'pending',
  'confirmed',
  'preparing',
  'ready',
  'out_for_delivery',
  'completed',
];

export function OrderConfirmationClient({
  orderId,
  initialToken,
  business,
  initialOrder,
}: OrderConfirmationClientProps) {
  const [lang, setLang] = useState<Language>('en');
  const [order, setOrder] = useState<PublicOrderView | null>(initialOrder);
  const [deliveryAddress, setDeliveryAddress] = useState<string>('');
  const [token, setToken] = useState(initialToken);
  const [loading, setLoading] = useState(!initialOrder);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('mehmoz_lang_v1');
      if (savedLang === 'ur' || savedLang === 'en') {
        setLang(savedLang);
      }
      const rawMeta = sessionStorage.getItem(`mehmoz_order_meta_${orderId}`);
      if (rawMeta) {
        const parsed = JSON.parse(rawMeta);
        if (parsed?.deliveryAddress) setDeliveryAddress(parsed.deliveryAddress);
        if (!token && parsed?.trackingToken) setToken(parsed.trackingToken);
      }
    } catch {
      // ignore
    }
  }, [orderId, token]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
  }, [lang]);

  async function fetchOrder(silent = false) {
    if (!token) {
      setError('Missing order access token. Please use your confirmation link.');
      setLoading(false);
      return;
    }
    if (!silent) setRefreshing(true);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(orderId)}?token=${encodeURIComponent(token)}`,
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Could not load order.');
      } else {
        setOrder(data.order);
        setError('');
      }
    } catch {
      setError('Network error while checking order status.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    if (!initialOrder && token) {
      fetchOrder(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const dict = getDictionary(lang);

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center text-sm font-medium text-ink-muted">
        Loading order {orderId}...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="rounded-3xl border-2 border-ink bg-white p-8 text-center shadow-ink">
          <h1 className="text-xl font-extrabold text-ink">Order Lookup Unavailable</h1>
          <p className="mt-2 text-sm text-ink-muted">{error || 'Order not found.'}</p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-ink px-5 py-2.5 text-sm font-bold text-white"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            <span>{dict.backToMenu}</span>
          </Link>
        </div>
      </div>
    );
  }

  const whatsappUrl = buildWhatsAppOrderUrl(
    {
      ...order,
      deliveryAddress: deliveryAddress || order.deliveryAddressSummary,
    },
    business
  );

  const etaFormatted = new Date(order.estimatedReadyAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
  const activeStepIdx = FLOW_STEPS.indexOf(order.status);

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b-2 border-ink bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src={business.logoPath || '/assets/mehmoz-logo.png'}
              alt={business.name}
              className="h-10 w-10 rounded-lg border border-ink bg-white object-contain p-0.5"
            />
            <span className="font-display text-lg tracking-wider text-ink">{business.name}</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'en' ? 'ur' : 'en'))}
              className="inline-flex items-center gap-1.5 rounded-full border border-paper-border bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:border-ink"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{lang === 'en' ? 'اردو' : 'EN'}</span>
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-ink px-3.5 py-1.5 text-xs font-bold text-ink hover:bg-paper-warm"
            >
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
              <span>{dict.backToMenu}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
        <div className="rounded-3xl border-2 border-ink bg-white p-6 shadow-ink sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-paper-border pb-5">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
                {dict.orderRefLabel}
              </div>
              <h1
                data-testid="order-ref-heading"
                className="mt-1 font-display text-2xl tracking-wide text-ink sm:text-3xl"
              >
                {order.id}
              </h1>
              <p className="mt-1 text-sm font-medium text-ink-muted">{dict.orderReceivedTitle}</p>
            </div>

            <div className="flex flex-col items-start gap-2 sm:items-end">
              <span
                data-testid="order-status-badge"
                className={`rounded-full border px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider ${
                  order.status === 'cancelled'
                    ? 'border-red-300 bg-red-50 text-red-800'
                    : order.status === 'pending'
                      ? 'border-amber-300 bg-amber-50 text-amber-900'
                      : 'border-emerald-300 bg-emerald-50 text-emerald-900'
                }`}
              >
                {dict.statusSteps[order.status]}
              </span>
              <button
                type="button"
                onClick={() => fetchOrder(false)}
                disabled={refreshing}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-ink underline underline-offset-4 hover:text-ink-muted"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                <span>{dict.refreshStatus}</span>
              </button>
            </div>
          </div>

          {order.status === 'pending' && (
            <div className="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm font-medium text-amber-950">
              {dict.orderPendingBanner}
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink/20 bg-paper p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-ink text-white">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
                  {dict.estimatedTime}
                </div>
                <div className="text-base font-extrabold text-ink tabular-nums">
                  ~{order.estimatedDeliveryMinutes} minutes (Target: {etaFormatted})
                </div>
              </div>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="whatsapp-confirm-btn"
              className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-md transition hover:bg-brand-hover"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{dict.sendViaWhatsapp}</span>
            </a>
          </div>

          {order.status !== 'cancelled' && (
            <div className="mt-6">
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {FLOW_STEPS.map((step, idx) => {
                  const done = activeStepIdx >= idx;
                  return (
                    <div
                      key={step}
                      className={`rounded-xl border p-2.5 text-center text-[11px] font-bold ${
                        done
                          ? 'border-brand bg-brand text-white'
                          : 'border-paper-border bg-paper text-ink-subtle'
                      }`}
                    >
                      <CheckCircle2
                        className={`mx-auto mb-1 h-4 w-4 ${done ? 'text-white' : 'text-ink-subtle/40'}`}
                      />
                      <span>{dict.statusSteps[step]}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-6 grid gap-6 border-t border-paper-border pt-6 md:grid-cols-2">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
                Order Items
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm">
                {order.items.map((item, idx) => (
                  <li
                    key={`${item.menuItemId}-${idx}`}
                    className="flex items-start justify-between gap-2 border-b border-paper-border pb-2 last:border-none"
                  >
                    <div>
                      <span className="font-bold text-ink">
                        {item.quantity}x {item.itemNameSnapshot}
                      </span>
                      {item.selectedVariant && (
                        <div className="text-xs text-ink-subtle">{item.selectedVariant}</div>
                      )}
                    </div>
                    <span className="font-bold text-ink tabular-nums">
                      {formatPKR(item.lineTotal, order.currency)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-1.5 border-t border-ink/20 pt-3 text-sm">
                <div className="flex justify-between text-ink-muted">
                  <span>{dict.subtotal}</span>
                  <span className="font-bold text-ink tabular-nums">
                    {formatPKR(order.subtotal, order.currency)}
                  </span>
                </div>
                {order.fulfilmentType === 'delivery' && (
                  <div className="flex justify-between text-ink-muted">
                    <span>{dict.deliveryFee}</span>
                    <span className="font-semibold text-ink">
                      {order.deliveryFee === null
                        ? dict.deliveryFeePending
                        : order.deliveryFee === 0
                          ? dict.deliveryFeeFree
                          : formatPKR(order.deliveryFee, order.currency)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-paper-border pt-2 text-base font-extrabold text-ink">
                  <span>Total</span>
                  <span className="tabular-nums">{formatPKR(order.total, order.currency)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-paper-border bg-paper p-4 text-sm">
              <h2 className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
                Customer & Fulfilment
              </h2>
              <div>
                <div className="text-xs text-ink-subtle">Customer</div>
                <div className="font-bold text-ink">{order.customerName}</div>
                <div className="text-xs text-ink-muted">{order.customerPhoneMasked}</div>
              </div>
              <div>
                <div className="text-xs text-ink-subtle">Type</div>
                <div className="font-bold capitalize text-ink">{order.fulfilmentType}</div>
              </div>
              <div>
                <div className="text-xs text-ink-subtle">Location</div>
                <div className="font-medium text-ink">
                  {deliveryAddress || order.deliveryAddressSummary}
                </div>
              </div>
              {order.preferredTime && (
                <div>
                  <div className="text-xs text-ink-subtle">Preferred Time</div>
                  <div className="font-medium text-ink">{order.preferredTime}</div>
                </div>
              )}
              {order.notes && (
                <div>
                  <div className="text-xs text-ink-subtle">Notes</div>
                  <div className="font-medium text-ink">{order.notes}</div>
                </div>
              )}

              <div className="flex flex-wrap gap-3 border-t border-paper-border pt-3 text-xs font-bold">
                <a
                  href={`tel:${business.phoneE164}`}
                  className="inline-flex items-center gap-1.5 text-ink hover:underline"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span dir="ltr">{business.phoneDisplay}</span>
                </a>
                <a
                  href={business.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-ink hover:underline"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{dict.getDirections}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
