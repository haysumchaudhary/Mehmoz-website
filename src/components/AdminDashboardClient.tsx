'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  Edit3,
  FileSpreadsheet,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Settings,
  Star,
  Trash2,
  Upload,
  Utensils,
} from 'lucide-react';
import { parseMenuCsv } from '@/lib/csv';
import { formatPKR } from '@/lib/pricing';
import type {
  BusinessSettings,
  CustomerReview,
  DeliveryFeePolicy,
  MenuItem,
  MenuItemVariant,
  OpeningHourRule,
  Order,
  OrderStatus,
} from '@/lib/types';

type AdminTab = 'orders' | 'menu' | 'import' | 'reviews' | 'settings';

const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'preparing',
  'ready',
  'out_for_delivery',
  'completed',
  'cancelled',
];

interface AdminDashboardClientProps {
  initialTab?: string;
}

export function AdminDashboardClient({ initialTab }: AdminDashboardClientProps) {
  const [loadingSession, setLoadingSession] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [storageInfo, setStorageInfo] = useState<{ backend: string; persistent: boolean }>({
    backend: 'local-file',
    persistent: true,
  });

  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const validInitialTab: AdminTab =
    initialTab === 'menu' ||
    initialTab === 'import' ||
    initialTab === 'reviews' ||
    initialTab === 'settings'
      ? initialTab
      : 'orders';
  const [activeTab, setActiveTab] = useState<AdminTab>(validInitialTab);

  const [orders, setOrders] = useState<Order[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Orders filters
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [orderSearch, setOrderSearch] = useState('');

  // Quick price drafts
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [savingBulkPrices, setSavingBulkPrices] = useState(false);

  // Item modal state
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [itemModalOpen, setItemModalOpen] = useState(false);

  // CSV upload state
  const [csvText, setCsvText] = useState('');
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [importingCsv, setImportingCsv] = useState(false);

  function showToast(type: 'ok' | 'err', text: string) {
    setToast({ type, text });
    setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 5000);
  }

  const loadAllAdminData = useCallback(async () => {
    try {
      const [ordersRes, menuRes, reviewsRes, settingsRes] = await Promise.all([
        fetch('/api/admin/orders', { cache: 'no-store' }),
        fetch('/api/admin/menu', { cache: 'no-store' }),
        fetch('/api/admin/reviews', { cache: 'no-store' }),
        fetch('/api/admin/settings', { cache: 'no-store' }),
      ]);

      if (ordersRes.status === 401 || menuRes.status === 401) {
        setAuthenticated(false);
        return;
      }

      const [ordersData, menuData, reviewsData, settingsData] = await Promise.all([
        ordersRes.json(),
        menuRes.json(),
        reviewsRes.json(),
        settingsRes.json(),
      ]);

      if (Array.isArray(ordersData?.orders)) setOrders(ordersData.orders);
      if (Array.isArray(menuData?.items)) {
        setMenu(menuData.items);
        const drafts: Record<string, string> = {};
        for (const item of menuData.items as MenuItem[]) {
          drafts[item.id] = String(item.price);
        }
        setPriceDrafts(drafts);
      }
      if (Array.isArray(reviewsData?.reviews)) setReviews(reviewsData.reviews);
      if (settingsData?.settings) setSettings(settingsData.settings);
    } catch {
      showToast('err', 'Failed to refresh admin data.');
    }
  }, []);

  useEffect(() => {
    async function checkSession() {
      try {
        const res = await fetch('/api/admin/auth/session', { cache: 'no-store' });
        const data = await res.json();
        setConfigured(Boolean(data.configured));
        setAuthenticated(Boolean(data.authenticated));
        if (data.storage) setStorageInfo(data.storage);
        if (data.authenticated) {
          await loadAllAdminData();
        }
      } catch {
        showToast('err', 'Unable to verify admin session.');
      } finally {
        setLoadingSession(false);
      }
    }
    checkSession();
  }, [loadAllAdminData]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data?.error || 'Login failed.');
        setLoggingIn(false);
        return;
      }
      setPassword('');
      setAuthenticated(true);
      await loadAllAdminData();
    } catch {
      setLoginError('Network error during login.');
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/admin/auth/logout', { method: 'POST' });
    setAuthenticated(false);
  }

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
      if (!q) return true;
      return [o.id, o.customerName, o.customerPhone, o.deliveryAddress, o.deliveryArea || '']
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [orders, orderStatusFilter, orderSearch]);

  const modifiedPrices = useMemo(() => {
    const diffs: Array<{ id: string; price: number }> = [];
    for (const item of menu) {
      const draft = Number(priceDrafts[item.id]);
      if (Number.isFinite(draft) && draft >= 0 && draft !== item.price) {
        diffs.push({ id: item.id, price: draft });
      }
    }
    return diffs;
  }, [menu, priceDrafts]);

  const csvPreview = useMemo(() => {
    if (!csvText.trim()) return null;
    return parseMenuCsv(csvText, settings?.currency || 'PKR');
  }, [csvText, settings?.currency]);

  async function handleOrderStatusChange(orderId: string, status: OrderStatus) {
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('err', data?.error || 'Failed to update order status.');
        return;
      }
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      showToast('ok', `Order ${orderId} marked as ${status.replace(/_/g, ' ')}.`);
    } catch {
      showToast('err', 'Network error updating order.');
    }
  }

  async function handleOrderAdminNote(orderId: string, adminNotes: string) {
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminNotes }),
      });
      const data = await res.json();
      if (res.ok) {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
        showToast('ok', `Saved internal note for ${orderId}.`);
      }
    } catch {
      showToast('err', 'Failed to save note.');
    }
  }

  async function handleToggleAvailability(item: MenuItem) {
    try {
      const res = await fetch(`/api/admin/menu/${encodeURIComponent(item.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ available: !item.available }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('err', data?.error || 'Failed to update availability.');
        return;
      }
      setMenu((prev) => prev.map((m) => (m.id === item.id ? data.item : m)));
      showToast('ok', `${item.name} is now ${!item.available ? 'available' : 'unavailable'}.`);
    } catch {
      showToast('err', 'Network error updating item.');
    }
  }

  async function handleSaveBulkPrices() {
    if (modifiedPrices.length === 0) return;
    setSavingBulkPrices(true);
    try {
      const res = await fetch('/api/admin/menu/bulk-price', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates: modifiedPrices }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('err', data?.error || 'Failed to update prices.');
        return;
      }
      setMenu(data.items);
      showToast('ok', `Updated ${modifiedPrices.length} item price(s).`);
    } catch {
      showToast('err', 'Network error saving prices.');
    } finally {
      setSavingBulkPrices(false);
    }
  }

  async function handleDeleteMenuItem(item: MenuItem) {
    if (!window.confirm(`Delete "${item.name}" from the menu?`)) return;
    try {
      const res = await fetch(`/api/admin/menu/${encodeURIComponent(item.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        showToast('err', 'Failed to delete item.');
        return;
      }
      setMenu((prev) => prev.filter((m) => m.id !== item.id));
      showToast('ok', `Deleted "${item.name}".`);
    } catch {
      showToast('err', 'Network error deleting item.');
    }
  }

  async function handleImportCsv() {
    if (!csvPreview || csvPreview.items.length === 0) {
      showToast('err', 'Please provide a valid CSV with at least one menu item.');
      return;
    }
    if (csvPreview.errors.length > 0) {
      showToast('err', 'Fix CSV validation errors shown in preview before importing.');
      return;
    }
    setImportingCsv(true);
    try {
      const res = await fetch('/api/admin/menu/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csv: csvText, mode: importMode }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('err', data?.error || 'Catalogue import failed.');
        return;
      }
      setMenu(data.items);
      const drafts: Record<string, string> = {};
      for (const item of data.items as MenuItem[]) {
        drafts[item.id] = String(item.price);
      }
      setPriceDrafts(drafts);
      setCsvText('');
      showToast('ok', `Imported ${data.importedCount} menu item(s). Live catalogue updated!`);
      setActiveTab('menu');
    } catch {
      showToast('err', 'Network error during catalogue import.');
    } finally {
      setImportingCsv(false);
    }
  }

  if (loadingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper text-sm font-medium text-ink-muted">
        Loading MEHMOZ Admin Console...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border-2 border-ink bg-white p-7 shadow-ink">
          <div className="flex items-center gap-3 border-b border-paper-border pb-5">
            <img
              src="/assets/mehmoz-logo.png"
              alt="MEHMOZ"
              className="h-12 w-12 rounded-xl border border-ink bg-white object-contain p-0.5"
            />
            <div>
              <h1 className="font-display text-xl tracking-wide text-ink">MEHMOZ ADMIN</h1>
              <p className="text-xs text-ink-subtle">Menu Catalogue, Pricing & Orders Console</p>
            </div>
          </div>

          {!configured ? (
            <div className="mt-5 space-y-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
              <div className="flex items-center gap-2 font-bold">
                <AlertTriangle className="h-4 w-4" />
                <span>Admin Password Not Configured</span>
              </div>
              <p className="text-xs leading-relaxed">
                Set <code className="rounded bg-white px-1 py-0.5 font-mono">ADMIN_PASSWORD</code>{' '}
                and{' '}
                <code className="rounded bg-white px-1 py-0.5 font-mono">
                  ADMIN_SESSION_SECRET
                </code>{' '}
                in your <code className="rounded bg-white px-1 py-0.5 font-mono">.env.local</code>{' '}
                or Vercel Project Environment Variables, then redeploy/restart.
              </p>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-ink-subtle">
                  Admin Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    data-testid="admin-password-input"
                    className="w-full rounded-xl border border-paper-border bg-paper py-2.5 pe-4 ps-10 text-sm text-ink focus:border-ink focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {loginError && (
                <div className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                data-testid="admin-login-btn"
                className="w-full rounded-xl border-2 border-ink bg-ink py-3 text-sm font-bold text-white shadow-ink-sm transition hover:bg-ink-muted disabled:opacity-60"
              >
                {loggingIn ? 'Signing in...' : 'Sign In to Admin'}
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-paper-border pt-4 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-muted hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to MEHMOZ Storefront</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-30 border-b-2 border-ink bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="/assets/mehmoz-logo.png"
              alt="MEHMOZ"
              className="h-10 w-10 rounded-lg border border-ink bg-white object-contain p-0.5"
            />
            <div>
              <div className="font-display text-lg tracking-wider text-ink">MEHMOZ ADMIN</div>
              <div className="text-[11px] font-medium text-ink-subtle">
                Storage: {storageInfo.backend} • {orders.length} order(s) • {menu.length} menu item(s)
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadAllAdminData}
              className="inline-flex items-center gap-1.5 rounded-full border border-paper-border bg-paper px-3 py-1.5 text-xs font-bold text-ink hover:border-ink"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-ink bg-white px-3.5 py-1.5 text-xs font-bold text-ink hover:bg-paper-warm"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>View Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-ink bg-ink px-3.5 py-1.5 text-xs font-bold text-white hover:bg-ink-muted"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {!storageInfo.persistent && (
          <div className="flex items-start gap-3 rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 text-sm text-amber-950">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <div className="font-bold">Vercel Ephemeral Preview Storage Active</div>
              <p className="mt-0.5 text-xs leading-relaxed">
                Connect a persistent database in Vercel Project Settings (set{' '}
                <code className="rounded bg-white px-1 font-mono">DATABASE_URL</code> for Neon/Vercel
                Postgres OR{' '}
                <code className="rounded bg-white px-1 font-mono">KV_REST_API_URL</code> +{' '}
                <code className="rounded bg-white px-1 font-mono">KV_REST_API_TOKEN</code> for
                Upstash KV) so uploaded catalogues and customer orders persist permanently across
                serverless restarts.
              </p>
            </div>
          </div>
        )}

        {toast && (
          <div
            className={`flex items-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-bold shadow-card ${
              toast.type === 'ok'
                ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                : 'border-red-700 bg-red-50 text-red-950'
            }`}
          >
            {toast.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-2 border-b border-paper-border pb-4">
          {[
            { id: 'orders', label: `Orders (${orders.length})`, icon: ClipboardList },
            { id: 'menu', label: `Menu & Prices (${menu.length})`, icon: Utensils },
            { id: 'import', label: 'Upload CSV Catalogue', icon: FileSpreadsheet },
            { id: 'reviews', label: `Reviews (${reviews.length})`, icon: Star },
            { id: 'settings', label: 'Business & Delivery Settings', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`admin-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-xs font-extrabold uppercase tracking-wider transition ${
                  active
                    ? 'border-brand bg-brand text-white shadow-sm'
                    : 'border-paper-border bg-white text-ink-muted hover:border-brand hover:text-brand'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-paper-border bg-white p-4">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="search"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search order ID, name, phone, address..."
                  className="w-64 rounded-xl border border-paper-border bg-paper px-3.5 py-2 text-xs focus:border-ink focus:bg-white focus:outline-none"
                />
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="rounded-xl border border-paper-border bg-paper px-3 py-2 text-xs font-semibold focus:border-ink focus:outline-none"
                >
                  <option value="all">All statuses</option>
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <a
                href="/api/admin/orders/export"
                className="inline-flex items-center gap-2 rounded-xl border border-ink bg-white px-4 py-2 text-xs font-bold text-ink hover:bg-paper-warm"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export Orders CSV</span>
              </a>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl border border-paper-border bg-white p-10 text-center text-sm text-ink-muted">
                No orders match your current filter.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    data-testid={`admin-order-${order.id}`}
                    className="rounded-2xl border-2 border-paper-border bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-paper-border pb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base text-ink">{order.id}</span>
                          <span className="rounded-full bg-paper-warm px-2.5 py-0.5 text-[11px] font-bold uppercase text-ink">
                            {order.fulfilmentType}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full border border-ink/20 px-2.5 py-0.5 text-[11px] font-bold text-ink">
                            <Clock className="h-3 w-3" />
                            <span>~{order.estimatedDeliveryMinutes}m</span>
                          </span>
                        </div>
                        <div className="mt-1 text-xs text-ink-subtle">
                          Placed {new Date(order.createdAt).toLocaleString()} • Target ready{' '}
                          {new Date(order.estimatedReadyAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleOrderStatusChange(order.id, e.target.value as OrderStatus)
                          }
                          className="rounded-xl border-2 border-ink bg-paper px-3 py-1.5 text-xs font-extrabold uppercase text-ink focus:outline-none"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s.replace(/_/g, ' ')}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 md:grid-cols-3">
                      <div className="space-y-1 text-xs">
                        <div className="font-bold uppercase tracking-wider text-ink-subtle">
                          Customer
                        </div>
                        <div className="text-sm font-bold text-ink">{order.customerName}</div>
                        <div className="font-semibold text-ink-muted">{order.customerPhone}</div>
                        <div className="text-ink-muted">{order.deliveryAddress}</div>
                        {order.deliveryArea && (
                          <div className="text-ink-subtle">Area: {order.deliveryArea}</div>
                        )}
                        {order.preferredTime && (
                          <div className="text-ink-subtle">Preferred: {order.preferredTime}</div>
                        )}
                        {order.notes && (
                          <div className="mt-1 rounded-lg bg-paper p-2 text-ink">
                            Note: {order.notes}
                          </div>
                        )}
                      </div>

                      <div className="text-xs">
                        <div className="font-bold uppercase tracking-wider text-ink-subtle">
                          Items
                        </div>
                        <ul className="mt-1.5 space-y-1">
                          {order.items.map((it, idx) => (
                            <li key={idx} className="flex justify-between gap-2 text-ink">
                              <span>
                                {it.quantity}x {it.itemNameSnapshot}
                                {it.selectedVariant ? ` (${it.selectedVariant})` : ''}
                              </span>
                              <span className="font-bold tabular-nums">
                                {formatPKR(it.lineTotal, order.currency)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-2 border-t border-paper-border pt-2 font-extrabold text-ink">
                          Total: {formatPKR(order.total, order.currency)}{' '}
                          {order.deliveryFee === null && order.fulfilmentType === 'delivery'
                            ? '(+ delivery fee TBD)'
                            : ''}
                        </div>
                      </div>

                      <div className="text-xs">
                        <div className="font-bold uppercase tracking-wider text-ink-subtle">
                          Internal Admin Note
                        </div>
                        <OrderAdminNoteInput
                          initialValue={order.adminNotes || ''}
                          onSave={(note) => handleOrderAdminNote(order.id, note)}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* MENU & QUICK PRICE EDITOR TAB */}
        {activeTab === 'menu' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-paper-border bg-white p-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="add-menu-item-btn"
                  onClick={() => {
                    setEditingItem(null);
                    setItemModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-ink px-4 py-2 text-xs font-bold text-white shadow-ink-sm hover:bg-ink-muted"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Menu Item</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('import')}
                  className="inline-flex items-center gap-2 rounded-xl border border-ink bg-white px-4 py-2 text-xs font-bold text-ink hover:bg-paper-warm"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Bulk CSV Upload</span>
                </button>

                <a
                  href="/api/admin/menu/export"
                  className="inline-flex items-center gap-2 rounded-xl border border-paper-border bg-paper px-4 py-2 text-xs font-bold text-ink hover:border-ink"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export Menu CSV</span>
                </a>
              </div>

              {modifiedPrices.length > 0 && (
                <button
                  type="button"
                  data-testid="save-bulk-prices-btn"
                  disabled={savingBulkPrices}
                  onClick={handleSaveBulkPrices}
                  className="inline-flex items-center gap-2 rounded-xl border-2 border-emerald-800 bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>
                    {savingBulkPrices
                      ? 'Saving...'
                      : `Save ${modifiedPrices.length} Price Change(s)`}
                  </span>
                </button>
              )}
            </div>

            {menu.length === 0 ? (
              <div className="rounded-2xl border border-paper-border bg-white p-10 text-center">
                <p className="text-sm font-semibold text-ink">
                  No menu items uploaded yet. Add your first item or import a CSV catalogue.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-paper-border bg-white">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b-2 border-ink bg-paper-warm text-xs font-bold uppercase tracking-wider text-ink-subtle">
                      <th className="px-4 py-3">Item</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Quick Price ({settings?.currency || 'PKR'})</th>
                      <th className="px-4 py-3">Unit</th>
                      <th className="px-4 py-3">Available</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-paper-border">
                    {menu.map((item) => {
                      const draftVal = priceDrafts[item.id] ?? String(item.price);
                      const isDirty = Number(draftVal) !== item.price;
                      return (
                        <tr key={item.id} className="hover:bg-paper/60">
                          <td className="px-4 py-3">
                            <div className="font-bold text-ink">{item.name}</div>
                            <div className="text-xs text-ink-subtle">
                              {item.id}
                              {item.variants.length > 0
                                ? ` • ${item.variants.length} variant(s)`
                                : ''}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs font-semibold text-ink-muted">
                            {item.category}
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              min={0}
                              step="1"
                              data-testid={`quick-price-${item.id}`}
                              value={draftVal}
                              onChange={(e) =>
                                setPriceDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                              }
                              className={`w-28 rounded-lg border px-2.5 py-1.5 text-sm font-bold tabular-nums focus:outline-none ${
                                isDirty
                                  ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                                  : 'border-paper-border bg-paper text-ink focus:border-ink'
                              }`}
                            />
                          </td>
                          <td className="px-4 py-3 text-xs text-ink-muted">{item.unit}</td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => handleToggleAvailability(item)}
                              className={`rounded-full px-3 py-1 text-xs font-bold ${
                                item.available
                                  ? 'bg-emerald-100 text-emerald-900'
                                  : 'bg-red-100 text-red-900'
                              }`}
                            >
                              {item.available ? 'In Stock' : 'Hidden'}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingItem(item);
                                  setItemModalOpen(true);
                                }}
                                className="rounded-lg border border-paper-border p-1.5 text-ink-muted hover:border-ink hover:text-ink"
                                aria-label={`Edit ${item.name}`}
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteMenuItem(item)}
                                className="rounded-lg border border-paper-border p-1.5 text-ink-muted hover:border-red-500 hover:text-red-700"
                                aria-label={`Delete ${item.name}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* CSV CATALOGUE UPLOAD TAB */}
        {activeTab === 'import' && (
          <section className="space-y-5 rounded-2xl border-2 border-ink bg-white p-6 shadow-card">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-paper-border pb-4">
              <div>
                <h2 className="text-lg font-extrabold text-ink">
                  Upload Menu Catalogue (CSV)
                </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  Uses the official <code className="font-mono">menu_items_template.csv</code>{' '}
                  columns: id, name, category, description, price, currency, unit, image, available,
                  pre_order_required, pre_order_notice, variants, tags.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href="/templates/menu_items_template.csv"
                  download="menu_items_template.csv"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-ink bg-paper px-3.5 py-2 text-xs font-bold text-ink hover:bg-paper-warm"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Blank Template</span>
                </a>
                <a
                  href="/api/admin/menu/export"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-paper-border bg-white px-3.5 py-2 text-xs font-bold text-ink hover:border-ink"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export Current Menu</span>
                </a>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-ink-subtle">
                  Select CSV File
                </label>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  data-testid="csv-file-input"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const text = await file.text();
                    setCsvText(text);
                  }}
                  className="block w-full rounded-xl border border-dashed border-ink bg-paper p-4 text-xs font-semibold text-ink file:me-3 file:rounded-lg file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white"
                />

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-ink-subtle">
                    Import Mode
                  </label>
                  <div className="mt-1.5 flex gap-3 text-xs font-bold">
                    <label className="inline-flex items-center gap-2 rounded-xl border border-paper-border bg-paper px-3.5 py-2">
                      <input
                        type="radio"
                        checked={importMode === 'merge'}
                        onChange={() => setImportMode('merge')}
                      />
                      <span>Merge / Update by ID</span>
                    </label>
                    <label className="inline-flex items-center gap-2 rounded-xl border border-paper-border bg-paper px-3.5 py-2">
                      <input
                        type="radio"
                        checked={importMode === 'replace'}
                        onChange={() => setImportMode('replace')}
                      />
                      <span>Replace Entire Menu</span>
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-ink-subtle">
                  Or Paste CSV Content Directly
                </label>
                <textarea
                  rows={7}
                  value={csvText}
                  onChange={(e) => setCsvText(e.target.value)}
                  data-testid="csv-textarea"
                  placeholder="id,name,category,description,price,currency,unit,image,available,pre_order_required,pre_order_notice,variants,tags"
                  className="mt-1.5 w-full rounded-xl border border-paper-border bg-paper p-3 font-mono text-xs text-ink focus:border-ink focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {csvPreview && (
              <div className="space-y-3 rounded-2xl border border-paper-border bg-paper p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-bold text-ink">
                    Preview: {csvPreview.items.length} valid item(s)
                    {csvPreview.errors.length > 0
                      ? ` • ${csvPreview.errors.length} error(s)`
                      : ''}
                  </div>
                  <button
                    type="button"
                    data-testid="confirm-csv-import-btn"
                    disabled={
                      importingCsv ||
                      csvPreview.items.length === 0 ||
                      csvPreview.errors.length > 0
                    }
                    onClick={handleImportCsv}
                    className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-ink px-5 py-2.5 text-xs font-bold text-white shadow-ink-sm hover:bg-ink-muted disabled:opacity-50"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>{importingCsv ? 'Importing...' : 'Publish Catalogue'}</span>
                  </button>
                </div>

                {csvPreview.errors.length > 0 && (
                  <ul className="space-y-1 rounded-xl border border-red-300 bg-red-50 p-3 text-xs text-red-900">
                    {csvPreview.errors.map((err, i) => (
                      <li key={i}>
                        Row {err.row}: {err.message}
                      </li>
                    ))}
                  </ul>
                )}

                {csvPreview.items.length > 0 && (
                  <div className="max-h-60 overflow-auto rounded-xl border border-paper-border bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-paper-border bg-paper-warm font-bold text-ink-subtle">
                        <tr>
                          <th className="px-3 py-2">ID</th>
                          <th className="px-3 py-2">Name</th>
                          <th className="px-3 py-2">Category</th>
                          <th className="px-3 py-2">Price</th>
                          <th className="px-3 py-2">Variants</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-paper-border">
                        {csvPreview.items.map((item) => (
                          <tr key={item.id}>
                            <td className="px-3 py-2 font-mono">{item.id}</td>
                            <td className="px-3 py-2 font-bold">{item.name}</td>
                            <td className="px-3 py-2">{item.category}</td>
                            <td className="px-3 py-2 font-bold tabular-nums">
                              {formatPKR(item.price, item.currency)}
                            </td>
                            <td className="px-3 py-2">
                              {item.variants.map((v) => `${v.name}: ${v.price}`).join(', ') || '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* REVIEWS TAB */}
        {activeTab === 'reviews' && (
          <section className="space-y-4">
            <div className="rounded-2xl border border-paper-border bg-white p-5">
              <h2 className="text-base font-extrabold text-ink">
                Customer Reviews & Online Map Rating
              </h2>
              <p className="mt-1 text-xs text-ink-muted">
                Moderate website reviews here. Update your Google Maps rating ({settings?.googleRating ?? '—'}) and review count ({settings?.googleReviewCount ?? 0}) under Business & Delivery Settings.
              </p>
            </div>

            {reviews.length === 0 ? (
              <div className="rounded-2xl border border-paper-border bg-white p-10 text-center text-sm text-ink-muted">
                No website customer reviews submitted yet.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="flex flex-col justify-between rounded-2xl border border-paper-border bg-white p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-ink">{rev.authorName}</span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-extrabold text-brand">
                          <Star className="h-3 w-3 fill-current" />
                          <span>{rev.rating} / 5</span>
                        </span>
                      </div>
                      {rev.dishName && (
                        <div className="mt-1 text-xs font-semibold text-ink-subtle">
                          Dish: {rev.dishName}
                        </div>
                      )}
                      <p className="mt-2 text-sm text-ink-muted">“{rev.comment}”</p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-paper-border pt-3 text-xs">
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch(
                            `/api/admin/reviews/${encodeURIComponent(rev.id)}`,
                            {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ approved: !rev.approved }),
                            }
                          );
                          if (res.ok) {
                            const data = await res.json();
                            setReviews((prev) =>
                              prev.map((x) => (x.id === rev.id ? data.review : x))
                            );
                            showToast(
                              'ok',
                              `Review ${!rev.approved ? 'published' : 'hidden'}.`
                            );
                          }
                        }}
                        className={`rounded-full px-3 py-1 font-bold ${
                          rev.approved
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {rev.approved ? 'Published' : 'Hidden'}
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch(
                            `/api/admin/reviews/${encodeURIComponent(rev.id)}`,
                            { method: 'DELETE' }
                          );
                          if (res.ok) {
                            setReviews((prev) => prev.filter((x) => x.id !== rev.id));
                            showToast('ok', 'Review deleted.');
                          }
                        }}
                        className="inline-flex items-center gap-1 text-xs font-bold text-red-700 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && settings && (
          <SettingsEditor
            settings={settings}
            onSaved={(next) => {
              setSettings(next);
              showToast('ok', 'Business & delivery settings updated.');
            }}
            onError={(msg) => showToast('err', msg)}
          />
        )}
      </main>

      {itemModalOpen && (
        <MenuItemEditorModal
          initial={editingItem}
          currency={settings?.currency || 'PKR'}
          onClose={() => setItemModalOpen(false)}
          onSaved={(saved, isNew) => {
            setMenu((prev) =>
              isNew ? [...prev, saved] : prev.map((m) => (m.id === saved.id ? saved : m))
            );
            setPriceDrafts((prev) => ({ ...prev, [saved.id]: String(saved.price) }));
            setItemModalOpen(false);
            showToast('ok', `${isNew ? 'Added' : 'Updated'} "${saved.name}".`);
          }}
        />
      )}
    </div>
  );
}

function OrderAdminNoteInput({
  initialValue,
  onSave,
}: {
  initialValue: string;
  onSave: (note: string) => void;
}) {
  const [val, setVal] = useState(initialValue);
  return (
    <div className="mt-1.5 flex gap-1.5">
      <input
        type="text"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        placeholder="Rider / kitchen note..."
        className="w-full rounded-lg border border-paper-border bg-paper px-2.5 py-1.5 text-xs focus:border-ink focus:bg-white focus:outline-none"
      />
      <button
        type="button"
        onClick={() => onSave(val)}
        className="shrink-0 rounded-lg border border-ink bg-white px-2.5 py-1.5 text-xs font-bold text-ink hover:bg-paper-warm"
      >
        Save
      </button>
    </div>
  );
}

function MenuItemEditorModal({
  initial,
  currency,
  onClose,
  onSaved,
}: {
  initial: MenuItem | null;
  currency: string;
  onClose: () => void;
  onSaved: (item: MenuItem, isNew: boolean) => void;
}) {
  const isNew = !initial;
  const [name, setName] = useState(initial?.name || '');
  const [nameUr, setNameUr] = useState(initial?.nameUr || '');
  const [subtitle, setSubtitle] = useState(initial?.subtitle || '');
  const [category, setCategory] = useState(initial?.category || 'Homemade Specials');
  const [price, setPrice] = useState(initial ? String(initial.price) : '');
  const [unit, setUnit] = useState(initial?.unit || 'per plate');
  const [description, setDescription] = useState(initial?.description || '');
  const [image, setImage] = useState(initial?.image || '');
  const [rating, setRating] = useState(initial?.rating !== undefined ? String(initial.rating) : '');
  const [reviewCount, setReviewCount] = useState(
    initial?.reviewCount !== undefined ? String(initial.reviewCount) : ''
  );
  const [available, setAvailable] = useState(initial ? initial.available : true);
  const [preOrderRequired, setPreOrderRequired] = useState(initial?.preOrderRequired || false);
  const [preOrderNotice, setPreOrderNotice] = useState(initial?.preOrderNotice || '');
  const [variants, setVariants] = useState<MenuItemVariant[]>(initial?.variants || []);
  const [tagsText, setTagsText] = useState(initial?.tags.join(', ') || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);

    const parsedRating = rating.trim() ? Number(rating) : undefined;
    const parsedRevCount = reviewCount.trim() ? Number(reviewCount) : undefined;

    const payload = {
      name,
      nameUr: nameUr || undefined,
      subtitle: subtitle.trim() || undefined,
      category,
      description,
      price: Number(price),
      currency,
      unit,
      image,
      available,
      preOrderRequired,
      preOrderNotice,
      variants: variants.filter((v) => v.name.trim() && Number.isFinite(v.price)),
      tags: tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      rating:
        parsedRating !== undefined && Number.isFinite(parsedRating) ? parsedRating : undefined,
      reviewCount:
        parsedRevCount !== undefined && Number.isFinite(parsedRevCount)
          ? Math.round(parsedRevCount)
          : undefined,
    };

    try {
      const url = isNew
        ? '/api/admin/menu'
        : `/api/admin/menu/${encodeURIComponent(initial.id)}`;
      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Failed to save menu item.');
        setSaving(false);
        return;
      }
      onSaved(data.item, isNew);
    } catch {
      setError('Network error saving menu item.');
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border-2 border-ink bg-paper p-6 shadow-ink">
        <h2 className="text-lg font-extrabold text-ink">
          {isNew ? 'Add New Menu Item' : `Edit ${initial.name}`}
        </h2>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-ink-subtle">Dish Name (English) *</label>
              <input
                type="text"
                required
                data-testid="item-name-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-paper-border bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink-subtle">Dish Name (Urdu Optional)</label>
              <input
                type="text"
                dir="rtl"
                value={nameUr}
                onChange={(e) => setNameUr(e.target.value)}
                className="mt-1 w-full rounded-xl border border-paper-border bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-ink-subtle">Category *</label>
              <input
                type="text"
                required
                data-testid="item-category-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-paper-border bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink-subtle">Price ({currency}) *</label>
              <input
                type="number"
                required
                min={0}
                step="1"
                data-testid="item-price-input"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="mt-1 w-full rounded-xl border border-paper-border bg-white px-3 py-2 text-sm font-bold focus:border-ink focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink-subtle">Unit</label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="per plate / per kg"
                className="mt-1 w-full rounded-xl border border-paper-border bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-ink-subtle">
                Italic Kicker (Optional)
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="e.g. Aromatic & Spiced"
                className="mt-1 w-full rounded-xl border border-paper-border bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink-subtle">
                Dish Rating (1-5 Opt.)
              </label>
              <input
                type="number"
                min={1}
                max={5}
                step="0.1"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                placeholder="e.g. 4.8"
                className="mt-1 w-full rounded-xl border border-paper-border bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink-subtle">
                Review Count (Opt.)
              </label>
              <input
                type="number"
                min={0}
                step="1"
                value={reviewCount}
                onChange={(e) => setReviewCount(e.target.value)}
                placeholder="e.g. 14"
                className="mt-1 w-full rounded-xl border border-paper-border bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-ink-subtle">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-paper-border bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-ink-subtle">Image URL / Path</label>
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="/assets/menu/dish.jpg or https://..."
                className="mt-1 w-full rounded-xl border border-paper-border bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-ink-subtle">Tags (comma separated)</label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="homemade, family-pack, spicy"
                className="mt-1 w-full rounded-xl border border-paper-border bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-ink-subtle">Size / Portion Variants</label>
              <button
                type="button"
                onClick={() => setVariants((prev) => [...prev, { name: '', price: 0 }])}
                className="text-xs font-bold text-ink underline"
              >
                + Add Variant
              </button>
            </div>
            {variants.map((v, idx) => (
              <div key={idx} className="mt-2 flex gap-2">
                <input
                  type="text"
                  placeholder="Half / Full / 1kg"
                  value={v.name}
                  onChange={(e) =>
                    setVariants((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x))
                    )
                  }
                  className="flex-1 rounded-lg border border-paper-border bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="number"
                  min={0}
                  value={v.price}
                  onChange={(e) =>
                    setVariants((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, price: Number(e.target.value) } : x))
                    )
                  }
                  className="w-28 rounded-lg border border-paper-border bg-white px-2.5 py-1.5 text-xs font-bold"
                />
                <button
                  type="button"
                  onClick={() => setVariants((prev) => prev.filter((_, i) => i !== idx))}
                  className="rounded-lg border border-paper-border px-2 text-xs text-red-700"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-bold">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={available}
                onChange={(e) => setAvailable(e.target.checked)}
              />
              <span>Available for Ordering</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={preOrderRequired}
                onChange={(e) => setPreOrderRequired(e.target.checked)}
              />
              <span>Requires Pre-Order</span>
            </label>
          </div>

          {preOrderRequired && (
            <input
              type="text"
              value={preOrderNotice}
              onChange={(e) => setPreOrderNotice(e.target.value)}
              placeholder="Pre-order notice (e.g. Order 2 hours in advance)"
              className="w-full rounded-xl border border-paper-border bg-white px-3 py-2 text-xs"
            />
          )}

          {error && (
            <div className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-paper-border bg-white px-4 py-2 text-xs font-bold text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              data-testid="save-menu-item-btn"
              className="rounded-xl border-2 border-ink bg-ink px-5 py-2 text-xs font-bold text-white"
            >
              {saving ? 'Saving...' : 'Save Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SettingsEditor({
  settings,
  onSaved,
  onError,
}: {
  settings: BusinessSettings;
  onSaved: (next: BusinessSettings) => void;
  onError: (msg: string) => void;
}) {
  const [displayName, setDisplayName] = useState(settings.displayName);
  const [tagline, setTagline] = useState(settings.tagline);
  const [description, setDescription] = useState(settings.description);
  const [addressDisplay, setAddressDisplay] = useState(settings.addressDisplay);
  const [mapUrl, setMapUrl] = useState(settings.mapUrl);
  const [phoneDisplay, setPhoneDisplay] = useState(settings.phoneDisplay);
  const [whatsappNumber, setWhatsappNumber] = useState(settings.whatsappNumber);
  const [email, setEmail] = useState(settings.email);
  const [instagramUrl, setInstagramUrl] = useState(settings.instagramUrl);
  const [facebookUrl, setFacebookUrl] = useState(settings.facebookUrl);
  const [deliveryAvailable, setDeliveryAvailable] = useState(settings.deliveryAvailable);
  const [pickupAvailable, setPickupAvailable] = useState(settings.pickupAvailable);
  const [estimatedDeliveryMinutes, setEstimatedDeliveryMinutes] = useState(
    String(settings.estimatedDeliveryMinutes || 30)
  );
  const [deliveryFeePolicy, setDeliveryFeePolicy] = useState<DeliveryFeePolicy>(
    settings.deliveryFeePolicy
  );
  const [flatDeliveryFee, setFlatDeliveryFee] = useState(
    settings.flatDeliveryFee != null ? String(settings.flatDeliveryFee) : ''
  );
  const [freeDeliveryAbove, setFreeDeliveryAbove] = useState(
    settings.freeDeliveryAbove != null ? String(settings.freeDeliveryAbove) : ''
  );
  const [minimumOrder, setMinimumOrder] = useState(
    settings.minimumOrder != null ? String(settings.minimumOrder) : ''
  );
  const [deliveryAreasText, setDeliveryAreasText] = useState(
    (Array.isArray(settings.deliveryAreas) ? settings.deliveryAreas : []).join(', ')
  );
  const [openingHours, setOpeningHours] = useState<OpeningHourRule[]>(
    Array.isArray(settings.openingHours) ? settings.openingHours : []
  );
  const [googleRating, setGoogleRating] = useState(
    settings.googleRating != null ? String(settings.googleRating) : ''
  );
  const [googleReviewCount, setGoogleReviewCount] = useState(
    settings.googleReviewCount != null ? String(settings.googleReviewCount) : ''
  );
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName,
          tagline,
          description,
          addressDisplay,
          mapUrl,
          phoneDisplay,
          whatsappNumber,
          email,
          instagramUrl,
          facebookUrl,
          deliveryAvailable,
          pickupAvailable,
          estimatedDeliveryMinutes: Math.max(5, Number(estimatedDeliveryMinutes) || 30),
          deliveryFeePolicy,
          flatDeliveryFee: flatDeliveryFee.trim() ? Number(flatDeliveryFee) : null,
          freeDeliveryAbove: freeDeliveryAbove.trim() ? Number(freeDeliveryAbove) : null,
          minimumOrder: minimumOrder.trim() ? Number(minimumOrder) : null,
          deliveryAreas: deliveryAreasText
            .split(',')
            .map((a) => a.trim())
            .filter(Boolean),
          openingHours,
          googleRating: googleRating.trim() ? Number(googleRating) : null,
          googleReviewCount: googleReviewCount.trim() ? Number(googleReviewCount) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onError(data?.error || 'Failed to save settings.');
        return;
      }
      onSaved(data.settings);
    } catch {
      onError('Network error saving settings.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 rounded-2xl border-2 border-ink bg-white p-6">
      <div className="border-b border-paper-border pb-4">
        <h2 className="text-lg font-extrabold text-ink">Business, Delivery & Operations</h2>
        <p className="mt-1 text-xs text-ink-muted">
          Confirm fields marked NEEDS_CONFIRMATION before promoting your live site.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold text-ink-subtle">Display Name</label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-paper-border bg-paper px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-ink-subtle">Tagline</label>
          <input
            type="text"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            className="mt-1 w-full rounded-xl border border-paper-border bg-paper px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-ink-subtle">Description</label>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1 w-full rounded-xl border border-paper-border bg-paper px-3 py-2 text-sm"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold text-ink-subtle">Public Area Address</label>
          <input
            type="text"
            value={addressDisplay}
            onChange={(e) => setAddressDisplay(e.target.value)}
            className="mt-1 w-full rounded-xl border border-paper-border bg-paper px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-ink-subtle">Google Maps Link</label>
          <input
            type="url"
            value={mapUrl}
            onChange={(e) => setMapUrl(e.target.value)}
            className="mt-1 w-full rounded-xl border border-paper-border bg-paper px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-bold text-ink-subtle">Phone Display</label>
          <input
            type="text"
            value={phoneDisplay}
            onChange={(e) => setPhoneDisplay(e.target.value)}
            className="mt-1 w-full rounded-xl border border-paper-border bg-paper px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-ink-subtle">WhatsApp Number (digits)</label>
          <input
            type="text"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            className="mt-1 w-full rounded-xl border border-paper-border bg-paper px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-ink-subtle">Email (Optional)</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-xl border border-paper-border bg-paper px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold text-ink-subtle">Instagram URL (Optional)</label>
          <input
            type="url"
            value={instagramUrl}
            onChange={(e) => setInstagramUrl(e.target.value)}
            className="mt-1 w-full rounded-xl border border-paper-border bg-paper px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-ink-subtle">Facebook URL (Optional)</label>
          <input
            type="url"
            value={facebookUrl}
            onChange={(e) => setFacebookUrl(e.target.value)}
            className="mt-1 w-full rounded-xl border border-paper-border bg-paper px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 rounded-2xl border border-paper-border bg-paper p-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold text-ink-subtle">
            Google Maps Star Rating (1.0 - 5.0)
          </label>
          <input
            type="number"
            min={1}
            max={5}
            step="0.1"
            value={googleRating}
            onChange={(e) => setGoogleRating(e.target.value)}
            placeholder="4.7"
            className="mt-1 w-full rounded-xl border border-paper-border bg-white px-3 py-2 text-sm font-bold"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-ink-subtle">
            Google Maps Review Count
          </label>
          <input
            type="number"
            min={0}
            step="1"
            value={googleReviewCount}
            onChange={(e) => setGoogleReviewCount(e.target.value)}
            placeholder="6"
            className="mt-1 w-full rounded-xl border border-paper-border bg-white px-3 py-2 text-sm font-bold"
          />
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-paper-border bg-paper p-4">
        <div className="flex flex-wrap gap-5 text-xs font-bold">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={deliveryAvailable}
              onChange={(e) => setDeliveryAvailable(e.target.checked)}
            />
            <span>Delivery Enabled</span>
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={pickupAvailable}
              onChange={(e) => setPickupAvailable(e.target.checked)}
            />
            <span>Takeaway / Pickup Enabled</span>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-bold text-ink-subtle">
              Estimated Delivery (mins)
            </label>
            <input
              type="number"
              min={5}
              max={240}
              value={estimatedDeliveryMinutes}
              onChange={(e) => setEstimatedDeliveryMinutes(e.target.value)}
              className="mt-1 w-full rounded-xl border border-paper-border bg-white px-3 py-2 text-sm font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-ink-subtle">Delivery Fee Policy</label>
            <select
              value={deliveryFeePolicy}
              onChange={(e) => setDeliveryFeePolicy(e.target.value as DeliveryFeePolicy)}
              className="mt-1 w-full rounded-xl border border-paper-border bg-white px-3 py-2 text-sm font-semibold"
            >
              <option value="NEEDS_CONFIRMATION">NEEDS_CONFIRMATION</option>
              <option value="FREE">Free Delivery</option>
              <option value="FLAT">Flat Fee</option>
              <option value="THRESHOLD">Free Above Threshold</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-ink-subtle">Flat Fee (PKR)</label>
            <input
              type="number"
              min={0}
              value={flatDeliveryFee}
              onChange={(e) => setFlatDeliveryFee(e.target.value)}
              placeholder="e.g. 150"
              className="mt-1 w-full rounded-xl border border-paper-border bg-white px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-ink-subtle">Minimum Order (PKR)</label>
            <input
              type="number"
              min={0}
              value={minimumOrder}
              onChange={(e) => setMinimumOrder(e.target.value)}
              placeholder="Optional"
              className="mt-1 w-full rounded-xl border border-paper-border bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>

        {deliveryFeePolicy === 'THRESHOLD' && (
          <div className="max-w-xs">
            <label className="block text-xs font-bold text-ink-subtle">
              Free Delivery Above (PKR)
            </label>
            <input
              type="number"
              min={0}
              value={freeDeliveryAbove}
              onChange={(e) => setFreeDeliveryAbove(e.target.value)}
              className="mt-1 w-full rounded-xl border border-paper-border bg-white px-3 py-2 text-sm"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-ink-subtle">
            Delivery Areas (comma separated)
          </label>
          <input
            type="text"
            value={deliveryAreasText}
            onChange={(e) => setDeliveryAreasText(e.target.value)}
            placeholder="e.g. LDA Avenue One, Valencia Town, Johar Town"
            className="mt-1 w-full rounded-xl border border-paper-border bg-white px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-paper-border bg-paper p-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
            Opening Hours
          </label>
          <button
            type="button"
            onClick={() =>
              setOpeningHours((prev) => [
                ...prev,
                { day: 'Monday - Sunday', open: '12:00 PM', close: '11:00 PM', closed: false },
              ])
            }
            className="text-xs font-bold text-ink underline"
          >
            + Add Schedule Row
          </button>
        </div>

        {openingHours.length === 0 ? (
          <p className="text-xs text-ink-muted">No opening hours configured yet.</p>
        ) : (
          openingHours.map((row, idx) => (
            <div key={idx} className="grid items-center gap-2 sm:grid-cols-4">
              <input
                type="text"
                value={row.day}
                onChange={(e) =>
                  setOpeningHours((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, day: e.target.value } : x))
                  )
                }
                placeholder="Day(s)"
                className="rounded-lg border border-paper-border bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={row.open}
                onChange={(e) =>
                  setOpeningHours((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, open: e.target.value } : x))
                  )
                }
                placeholder="Open (e.g. 12:00 PM)"
                className="rounded-lg border border-paper-border bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={row.close}
                onChange={(e) =>
                  setOpeningHours((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, close: e.target.value } : x))
                  )
                }
                placeholder="Close (e.g. 11:00 PM)"
                className="rounded-lg border border-paper-border bg-white px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => setOpeningHours((prev) => prev.filter((_, i) => i !== idx))}
                className="rounded-lg border border-paper-border bg-white px-2.5 py-1.5 text-xs font-bold text-red-700"
              >
                Remove
              </button>
            </div>
          ))
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-ink px-6 py-3 text-sm font-bold text-white shadow-ink-sm hover:bg-ink-muted disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving Settings...' : 'Save Settings'}</span>
        </button>
      </div>
    </form>
  );
}
