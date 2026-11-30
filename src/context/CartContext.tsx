'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { calculateCartPricing } from '@/lib/pricing';
import type { Beat, BulkDeal, CartItemInput, Coupon, LicenseTier, PricingSummary } from '@/types';

interface CartContextValue {
  items: CartItemInput[];
  isDrawerOpen: boolean;
  coupon: Coupon | null;
  couponInput: string;
  couponError: string | null;
  pricing: PricingSummary;
  beatsById: Record<string, Beat>;
  licensesById: Record<string, LicenseTier>;
  bulkDeals: BulkDeal[];
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (beat: Beat, license: LicenseTier) => void;
  removeItem: (beatId: string, licenseTierId: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
  syncCatalog: (beats: Beat[], licenses: LicenseTier[], deals: BulkDeal[]) => void;
}

const STORAGE_KEY = 'muhiitz_cart_v1';

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItemInput[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [couponInput, setCouponInput] = useState('');
  const [couponApiError, setCouponApiError] = useState<string | null>(null);

  const [beats, setBeats] = useState<Beat[]>([]);
  const [licenses, setLicenses] = useState<LicenseTier[]>([]);
  const [bulkDeals, setBulkDeals] = useState<BulkDeal[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { items?: CartItemInput[] };
        if (Array.isArray(parsed.items)) {
          setItems(parsed.items);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items }));
    } catch {
      // ignore
    }
  }, [items]);

  // Fetch initial catalog metadata once so cart works on any route (e.g. /checkout or /beat/[slug])
  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/beats').then((r) => r.json()),
      fetch('/api/licenses').then((r) => r.json()),
      fetch('/api/promotions/deals').then((r) => r.json()),
    ])
      .then(([bData, lData, dData]) => {
        if (!active) return;
        if (Array.isArray(bData.beats)) setBeats(bData.beats);
        if (Array.isArray(lData.licenses)) setLicenses(lData.licenses);
        if (Array.isArray(dData.deals)) setBulkDeals(dData.deals);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const syncCatalog = useCallback((b: Beat[], l: LicenseTier[], d: BulkDeal[]) => {
    setBeats(b);
    setLicenses(l);
    setBulkDeals(d);
  }, []);

  const beatsById = useMemo(() => Object.fromEntries(beats.map((b) => [b.id, b])), [beats]);
  const licensesById = useMemo(
    () => Object.fromEntries(licenses.map((l) => [l.id, l])),
    [licenses]
  );

  const pricing = useMemo(
    () =>
      calculateCartPricing({
        items,
        bulkDeals,
        coupon,
        beatsById,
        licensesById,
      }),
    [items, bulkDeals, coupon, beatsById, licensesById]
  );

  const addItem = useCallback((beat: Beat, license: LicenseTier) => {
    setBeats((prev) => (prev.some((b) => b.id === beat.id) ? prev : [...prev, beat]));
    setLicenses((prev) => (prev.some((l) => l.id === license.id) ? prev : [...prev, license]));

    setItems((prev) => {
      const filtered = prev.filter((item) => item.beatId !== beat.id);
      return [...filtered, { beatId: beat.id, licenseTierId: license.id }];
    });
    setIsDrawerOpen(true);
  }, []);

  const removeItem = useCallback((beatId: string, licenseTierId: string) => {
    setItems((prev) =>
      prev.filter((i) => !(i.beatId === beatId && i.licenseTierId === licenseTierId))
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setCoupon(null);
    setCouponInput('');
    setCouponApiError(null);
  }, []);

  const applyCoupon = useCallback(
    async (code: string) => {
      const trimmed = code.trim().toUpperCase();
      if (!trimmed) return false;
      setCouponInput(trimmed);
      setCouponApiError(null);
      try {
        const afterBulk = Math.max(0, pricing.subtotalCents - pricing.bulkDiscountCents);
        const res = await fetch('/api/promotions/coupons/validate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: trimmed, subtotalAfterBulkCents: afterBulk }),
        });
        const data = (await res.json()) as { coupon?: Coupon; error?: string };
        if (!res.ok || !data.coupon) {
          setCoupon(null);
          setCouponApiError(data.error || 'Cupom inválido.');
          return false;
        }
        setCoupon(data.coupon);
        setCouponApiError(null);
        return true;
      } catch {
        setCouponApiError('Erro ao validar cupom.');
        return false;
      }
    },
    [pricing.subtotalCents, pricing.bulkDiscountCents]
  );

  const removeCoupon = useCallback(() => {
    setCoupon(null);
    setCouponInput('');
    setCouponApiError(null);
  }, []);

  return (
    <CartContext.Provider
      value={{
        items,
        isDrawerOpen,
        coupon,
        couponInput,
        couponError: couponApiError || pricing.couponError,
        pricing,
        beatsById,
        licensesById,
        bulkDeals,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        addItem,
        removeItem,
        clearCart,
        applyCoupon,
        removeCoupon,
        syncCatalog,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
