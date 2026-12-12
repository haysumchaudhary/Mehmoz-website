'use client';

import { useEffect, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { getDictionary } from '@/lib/i18n';
import { formatPKR } from '@/lib/pricing';
import type { BusinessSettings, Language, MenuItem } from '@/lib/types';
import { CartDrawer } from './CartDrawer';
import { CheckoutModal } from './CheckoutModal';
import { Footer } from './Footer';
import { Header } from './Header';
import { Hero } from './Hero';
import { LocationContact } from './LocationContact';
import { MenuSection, type CartEntry } from './MenuSection';

const CART_STORAGE_KEY = 'mehmoz_cart_v1';
const LANG_STORAGE_KEY = 'mehmoz_lang_v1';

interface StorefrontAppProps {
  initialBusiness: BusinessSettings;
  initialMenu: MenuItem[];
  initialCategories: string[];
}

export function StorefrontApp({
  initialBusiness,
  initialMenu,
  initialCategories,
}: StorefrontAppProps) {
  const [lang, setLang] = useState<Language>('en');
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
      if (savedLang === 'ur' || savedLang === 'en') {
        setLang(savedLang);
      }
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          // Reconcile against live menu so prices & availability stay accurate
          const menuMap = new Map(initialMenu.map((m) => [m.id, m]));
          const reconciled: CartEntry[] = parsed
            .map((entry: CartEntry) => {
              const liveItem = menuMap.get(entry.menuItem?.id);
              if (!liveItem || !liveItem.available) return null;
              let livePrice = liveItem.price;
              if (entry.selectedVariant && liveItem.variants.length > 0) {
                const v = liveItem.variants.find((x) => x.name === entry.selectedVariant);
                if (!v) return null;
                livePrice = v.price;
              }
              return {
                key: `${liveItem.id}::${entry.selectedVariant || ''}`,
                menuItem: liveItem,
                selectedVariant: entry.selectedVariant || null,
                unitPrice: livePrice,
                quantity: Math.max(1, Math.min(50, Number(entry.quantity) || 1)),
              };
            })
            .filter((x): x is CartEntry => x !== null);
          setCart(reconciled);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [initialMenu]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore
    }
  }, [cart]);

  const dict = getDictionary(lang);
  const totalCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = cart.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0);

  function handleAddToCart(item: MenuItem, selectedVariant: string | null, unitPrice: number) {
    const key = `${item.id}::${selectedVariant || ''}`;
    setCart((prev) => {
      const existing = prev.find((c) => c.key === key);
      if (existing) {
        return prev.map((c) =>
          c.key === key ? { ...c, quantity: Math.min(50, c.quantity + 1) } : c
        );
      }
      return [
        ...prev,
        {
          key,
          menuItem: item,
          selectedVariant,
          unitPrice,
          quantity: 1,
        },
      ];
    });
  }

  function handleUpdateQty(key: string, delta: number) {
    setCart((prev) =>
      prev
        .map((c) => (c.key === key ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  }

  function handleRemoveItem(key: string) {
    setCart((prev) => prev.filter((c) => c.key !== key));
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        business={initialBusiness}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'ur' : 'en'))}
        dict={dict}
        cartCount={totalCount}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        <Hero
          business={initialBusiness}
          dict={dict}
          hasMenuItems={initialMenu.length > 0}
        />

        <MenuSection
          business={initialBusiness}
          menu={initialMenu}
          categories={initialCategories}
          lang={lang}
          dict={dict}
          cart={cart}
          onAddToCart={handleAddToCart}
          onUpdateQty={handleUpdateQty}
        />

        <LocationContact business={initialBusiness} dict={dict} />
      </main>

      <Footer business={initialBusiness} dict={dict} />

      {totalCount > 0 && !cartOpen && !checkoutOpen && (
        <div className="fixed inset-x-4 bottom-4 z-30 md:hidden">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl border-2 border-ink bg-ink px-5 py-3.5 text-sm font-bold text-white shadow-ink"
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              <span>
                {totalCount} • {dict.cartButton}
              </span>
            </span>
            <span className="tabular-nums">
              {formatPKR(subtotal, initialBusiness.currency)}
            </span>
          </button>
        </div>
      )}

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        business={initialBusiness}
        dict={dict}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        cart={cart}
        business={initialBusiness}
        dict={dict}
        onOrderCreated={() => {
          setCart([]);
          setCheckoutOpen(false);
        }}
      />
    </div>
  );
}
