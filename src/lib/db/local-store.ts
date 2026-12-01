import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { createInitialSeed, type LocalDatabaseState, type LocalUserRecord } from './seed';
import { hashPassword, verifyPassword } from '@/lib/auth/session';
import type {
  Beat,
  BulkDeal,
  Coupon,
  DashboardStats,
  LicenseTier,
  Order,
  OrderStatus,
  SiteSettings,
  UserProfile,
} from '@/types';

const STORE_PATH = process.env.VERCEL
  ? path.join(os.tmpdir(), 'muhiitz-local-store.json')
  : path.join(process.cwd(), 'data', 'local-store.json');

declare global {
  var __muhiitzLocalStore: LocalDatabaseState | undefined;
}

let writeQueue: Promise<unknown> = Promise.resolve();

async function ensureStore(): Promise<LocalDatabaseState> {
  if (globalThis.__muhiitzLocalStore) {
    return globalThis.__muhiitzLocalStore;
  }
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as LocalDatabaseState;
    globalThis.__muhiitzLocalStore = parsed;
    return parsed;
  } catch {
    const seed = createInitialSeed();
    globalThis.__muhiitzLocalStore = seed;
    try {
      await fs.mkdir(path.dirname(STORE_PATH), { recursive: true });
      await fs.writeFile(STORE_PATH, JSON.stringify(seed, null, 2), 'utf8');
    } catch {
      // Fallback safely to in-memory seed if disk is read-only
    }
    return seed;
  }
}

async function saveStore(state: LocalDatabaseState): Promise<void> {
  globalThis.__muhiitzLocalStore = state;
  try {
    await fs.mkdir(path.dirname(STORE_PATH), { recursive: true });
    const tmpPath = `${STORE_PATH}.${crypto.randomUUID()}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(state, null, 2), 'utf8');
    await fs.rename(tmpPath, STORE_PATH);
  } catch {
    // Keep in-memory state if serverless disk write fails
  }
}

function withStoreWrite<T>(fn: (state: LocalDatabaseState) => Promise<T> | T): Promise<T> {
  const next = writeQueue.then(async () => {
    const state = await ensureStore();
    const result = await fn(state);
    await saveStore(state);
    return result;
  });
  writeQueue = next.catch(() => undefined);
  return next;
}

function toPublicUser(u: LocalUserRecord): UserProfile {
  return {
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    artistName: u.artistName,
    whatsapp: u.whatsapp,
    role: u.role,
    createdAt: u.createdAt,
  };
}

export const localDb = {
  async getSiteSettings(): Promise<SiteSettings> {
    const state = await ensureStore();
    return state.siteSettings;
  },

  async updateSiteSettings(patch: Partial<SiteSettings>): Promise<SiteSettings> {
    return withStoreWrite((state) => {
      state.siteSettings = {
        ...state.siteSettings,
        ...patch,
        id: 1,
        updatedAt: new Date().toISOString(),
      };
      return state.siteSettings;
    });
  },

  async getProfileById(id: string): Promise<UserProfile | null> {
    const state = await ensureStore();
    const found = state.users.find((u) => u.id === id);
    return found ? toPublicUser(found) : null;
  },

  async authenticateLocalUser(email: string, password: string): Promise<UserProfile | null> {
    const state = await ensureStore();
    const norm = email.trim().toLowerCase();
    const user = state.users.find((u) => u.email.toLowerCase() === norm);
    if (!user) return null;
    if (!verifyPassword(password, user.passwordHash)) return null;
    return toPublicUser(user);
  },

  async registerLocalUser(input: {
    email: string;
    password: string;
    fullName: string;
    artistName: string;
    whatsapp?: string;
  }): Promise<UserProfile> {
    return withStoreWrite((state) => {
      const norm = input.email.trim().toLowerCase();
      if (state.users.some((u) => u.email.toLowerCase() === norm)) {
        throw new Error('EMAIL_EXISTS');
      }
      const record: LocalUserRecord = {
        id: `user-${crypto.randomUUID()}`,
        email: norm,
        fullName: input.fullName.trim(),
        artistName: input.artistName.trim(),
        whatsapp: (input.whatsapp || '').trim(),
        role: 'customer',
        passwordHash: hashPassword(input.password),
        createdAt: new Date().toISOString(),
      };
      state.users.push(record);
      return toPublicUser(record);
    });
  },

  async listBeats(includeDrafts: boolean): Promise<Beat[]> {
    const state = await ensureStore();
    const list = includeDrafts
      ? state.beats
      : state.beats.filter((b) => b.status === 'published' || b.status === 'exclusive_sold');
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async getBeatById(id: string): Promise<Beat | null> {
    const state = await ensureStore();
    return state.beats.find((b) => b.id === id) || null;
  },

  async getBeatBySlug(slug: string, includeDrafts = false): Promise<Beat | null> {
    const state = await ensureStore();
    const found = state.beats.find((b) => b.slug === slug);
    if (!found) return null;
    if (!includeDrafts && found.status === 'draft') return null;
    return found;
  },

  async createBeat(input: Omit<Beat, 'id' | 'playsCount' | 'createdAt' | 'updatedAt'>): Promise<Beat> {
    return withStoreWrite((state) => {
      if (state.beats.some((b) => b.slug === input.slug)) {
        throw new Error('SLUG_EXISTS');
      }
      const now = new Date().toISOString();
      const beat: Beat = {
        ...input,
        id: `beat-${crypto.randomUUID()}`,
        playsCount: 0,
        overrides: input.overrides || [],
        createdAt: now,
        updatedAt: now,
      };
      state.beats.unshift(beat);
      return beat;
    });
  },

  async updateBeat(id: string, patch: Partial<Beat>): Promise<Beat | null> {
    return withStoreWrite((state) => {
      const idx = state.beats.findIndex((b) => b.id === id);
      if (idx === -1) return null;
      if (patch.slug && state.beats.some((b) => b.slug === patch.slug && b.id !== id)) {
        throw new Error('SLUG_EXISTS');
      }
      state.beats[idx] = {
        ...state.beats[idx],
        ...patch,
        id,
        updatedAt: new Date().toISOString(),
      };
      return state.beats[idx];
    });
  },

  async deleteBeat(id: string): Promise<boolean> {
    return withStoreWrite((state) => {
      const before = state.beats.length;
      state.beats = state.beats.filter((b) => b.id !== id);
      return state.beats.length < before;
    });
  },

  async incrementBeatPlays(id: string): Promise<number> {
    return withStoreWrite((state) => {
      const beat = state.beats.find((b) => b.id === id);
      if (!beat) return 0;
      beat.playsCount += 1;
      return beat.playsCount;
    });
  },

  async listLicenses(onlyActive = false): Promise<LicenseTier[]> {
    const state = await ensureStore();
    const items = onlyActive ? state.licenses.filter((l) => l.isActive) : state.licenses;
    return [...items].sort((a, b) => a.sortOrder - b.sortOrder);
  },

  async createLicense(input: Omit<LicenseTier, 'id' | 'createdAt' | 'updatedAt'>): Promise<LicenseTier> {
    return withStoreWrite((state) => {
      if (state.licenses.some((l) => l.slug === input.slug)) {
        throw new Error('SLUG_EXISTS');
      }
      const now = new Date().toISOString();
      const lic: LicenseTier = {
        ...input,
        id: `lic-${crypto.randomUUID()}`,
        createdAt: now,
        updatedAt: now,
      };
      state.licenses.push(lic);
      return lic;
    });
  },

  async updateLicense(id: string, patch: Partial<LicenseTier>): Promise<LicenseTier | null> {
    return withStoreWrite((state) => {
      const idx = state.licenses.findIndex((l) => l.id === id);
      if (idx === -1) return null;
      state.licenses[idx] = {
        ...state.licenses[idx],
        ...patch,
        id,
        updatedAt: new Date().toISOString(),
      };
      return state.licenses[idx];
    });
  },

  async deleteLicense(id: string): Promise<boolean> {
    return withStoreWrite((state) => {
      const before = state.licenses.length;
      state.licenses = state.licenses.filter((l) => l.id !== id);
      return state.licenses.length < before;
    });
  },

  async listBulkDeals(onlyActive = false): Promise<BulkDeal[]> {
    const state = await ensureStore();
    return onlyActive ? state.bulkDeals.filter((d) => d.isActive) : state.bulkDeals;
  },

  async createBulkDeal(input: Omit<BulkDeal, 'id' | 'createdAt'>): Promise<BulkDeal> {
    return withStoreWrite((state) => {
      const deal: BulkDeal = {
        ...input,
        id: `deal-${crypto.randomUUID()}`,
        createdAt: new Date().toISOString(),
      };
      state.bulkDeals.unshift(deal);
      return deal;
    });
  },

  async updateBulkDeal(id: string, patch: Partial<BulkDeal>): Promise<BulkDeal | null> {
    return withStoreWrite((state) => {
      const idx = state.bulkDeals.findIndex((d) => d.id === id);
      if (idx === -1) return null;
      state.bulkDeals[idx] = { ...state.bulkDeals[idx], ...patch, id };
      return state.bulkDeals[idx];
    });
  },

  async deleteBulkDeal(id: string): Promise<boolean> {
    return withStoreWrite((state) => {
      const before = state.bulkDeals.length;
      state.bulkDeals = state.bulkDeals.filter((d) => d.id !== id);
      return state.bulkDeals.length < before;
    });
  },

  async listCoupons(): Promise<Coupon[]> {
    const state = await ensureStore();
    return state.coupons;
  },

  async getCouponByCode(code: string): Promise<Coupon | null> {
    const state = await ensureStore();
    const norm = code.trim().toUpperCase();
    return state.coupons.find((c) => c.code.toUpperCase() === norm) || null;
  },

  async createCoupon(input: Omit<Coupon, 'id' | 'usesCount' | 'createdAt'>): Promise<Coupon> {
    return withStoreWrite((state) => {
      const code = input.code.trim().toUpperCase();
      if (state.coupons.some((c) => c.code.toUpperCase() === code)) {
        throw new Error('COUPON_EXISTS');
      }
      const coupon: Coupon = {
        ...input,
        code,
        id: `coupon-${crypto.randomUUID()}`,
        usesCount: 0,
        createdAt: new Date().toISOString(),
      };
      state.coupons.unshift(coupon);
      return coupon;
    });
  },

  async updateCoupon(id: string, patch: Partial<Coupon>): Promise<Coupon | null> {
    return withStoreWrite((state) => {
      const idx = state.coupons.findIndex((c) => c.id === id);
      if (idx === -1) return null;
      state.coupons[idx] = {
        ...state.coupons[idx],
        ...patch,
        code: patch.code ? patch.code.trim().toUpperCase() : state.coupons[idx].code,
        id,
      };
      return state.coupons[idx];
    });
  },

  async deleteCoupon(id: string): Promise<boolean> {
    return withStoreWrite((state) => {
      const before = state.coupons.length;
      state.coupons = state.coupons.filter((c) => c.id !== id);
      return state.coupons.length < before;
    });
  },

  async createOrder(
    input: Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'items'> & {
      items: Omit<Order['items'][number], 'id' | 'orderId'>[];
    }
  ): Promise<Order> {
    return withStoreWrite((state) => {
      const now = new Date().toISOString();
      const orderId = `ord-${crypto.randomUUID().slice(0, 8)}`;
      const order: Order = {
        ...input,
        id: orderId,
        createdAt: now,
        updatedAt: now,
        items: input.items.map((item) => ({
          ...item,
          id: `item-${crypto.randomUUID().slice(0, 8)}`,
          orderId,
        })),
      };
      state.orders.unshift(order);
      return order;
    });
  },

  async getOrderById(id: string): Promise<Order | null> {
    const state = await ensureStore();
    return state.orders.find((o) => o.id === id) || null;
  },

  async listOrders(filter?: { userId?: string; email?: string }): Promise<Order[]> {
    const state = await ensureStore();
    let list = state.orders;
    if (filter?.userId || filter?.email) {
      const normEmail = filter.email?.trim().toLowerCase();
      list = list.filter(
        (o) =>
          (filter.userId && o.userId === filter.userId) ||
          (normEmail && o.buyerEmail.toLowerCase() === normEmail)
      );
    }
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async setOrderPreferenceId(orderId: string, preferenceId: string): Promise<void> {
    await withStoreWrite((state) => {
      const order = state.orders.find((o) => o.id === orderId);
      if (order) {
        order.mpPreferenceId = preferenceId;
        order.updatedAt = new Date().toISOString();
      }
    });
  },

  async markOrderPaid(
    orderId: string,
    paymentInfo: { mpPaymentId?: string; paymentMethod?: string }
  ): Promise<Order | null> {
    return withStoreWrite((state) => {
      const order = state.orders.find((o) => o.id === orderId);
      if (!order) return null;

      const wasAlreadyPaid = order.status === 'paid';
      const now = new Date().toISOString();
      order.status = 'paid';
      order.paidAt = order.paidAt || now;
      order.updatedAt = now;
      if (paymentInfo.mpPaymentId) order.mpPaymentId = paymentInfo.mpPaymentId;
      if (paymentInfo.paymentMethod) order.paymentMethod = paymentInfo.paymentMethod;

      if (!wasAlreadyPaid) {
        if (order.couponId) {
          const coupon = state.coupons.find((c) => c.id === order.couponId);
          if (coupon) coupon.usesCount += 1;
        }
        for (const item of order.items) {
          if (item.isExclusive) {
            const beat = state.beats.find((b) => b.id === item.beatId);
            if (beat) {
              beat.status = 'exclusive_sold';
              beat.updatedAt = now;
            }
          }
        }
      }

      return order;
    });
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order | null> {
    if (status === 'paid') {
      return this.markOrderPaid(orderId, { paymentMethod: 'manual_admin' });
    }
    return withStoreWrite((state) => {
      const order = state.orders.find((o) => o.id === orderId);
      if (!order) return null;
      order.status = status;
      order.updatedAt = new Date().toISOString();
      return order;
    });
  },

  async getDashboardStats(): Promise<DashboardStats> {
    const state = await ensureStore();
    const paidOrders = state.orders.filter((o) => o.status === 'paid');
    const pendingOrders = state.orders.filter((o) => o.status === 'pending');

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    const totalRevenueCents = paidOrders.reduce((acc, o) => acc + o.totalCents, 0);
    const monthlyRevenueCents = paidOrders
      .filter((o) => new Date(o.paidAt || o.createdAt).getTime() >= monthStart)
      .reduce((acc, o) => acc + o.totalCents, 0);

    const averageTicketCents =
      paidOrders.length > 0 ? Math.round(totalRevenueCents / paidOrders.length) : 0;

    const publishedBeatsCount = state.beats.filter((b) => b.status === 'published').length;
    const exclusiveSoldCount = state.beats.filter((b) => b.status === 'exclusive_sold').length;
    const totalPlays = state.beats.reduce((acc, b) => acc + b.playsCount, 0);

    const topBeats = [...state.beats].sort((a, b) => b.playsCount - a.playsCount).slice(0, 5);
    const recentOrders = [...state.orders]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 8);

    return {
      totalRevenueCents,
      monthlyRevenueCents,
      paidOrdersCount: paidOrders.length,
      pendingOrdersCount: pendingOrders.length,
      averageTicketCents,
      publishedBeatsCount,
      exclusiveSoldCount,
      totalPlays,
      topBeats,
      recentOrders,
    };
  },
};
