import { createSupabaseAdminClient } from '@/lib/supabase/server';
import { createInitialSeed } from './seed';
import type {
  Beat,
  BeatLicenseOverride,
  BulkDeal,
  Coupon,
  DashboardStats,
  LicenseTier,
  Order,
  OrderItem,
  OrderStatus,
  SiteSettings,
  UserProfile,
} from '@/types';

function mapSettings(row: Record<string, unknown>): SiteSettings {
  return {
    id: Number(row.id ?? 1),
    brandName: String(row.brand_name ?? 'MUHIITZ'),
    tagline: String(row.tagline ?? ''),
    bio: String(row.bio ?? ''),
    heroTitle: String(row.hero_title ?? ''),
    heroSubtitle: String(row.hero_subtitle ?? ''),
    heroImageUrl: String(row.hero_image_url ?? ''),
    logoUrl: String(row.logo_url ?? ''),
    accentColor: String(row.accent_color ?? '#dc2626'),
    promoBannerActive: Boolean(row.promo_banner_active),
    promoBannerText: String(row.promo_banner_text ?? ''),
    instagramUrl: String(row.instagram_url ?? ''),
    youtubeUrl: String(row.youtube_url ?? ''),
    spotifyUrl: String(row.spotify_url ?? ''),
    whatsappNumber: String(row.whatsapp_number ?? ''),
    contactEmail: String(row.contact_email ?? ''),
    seoTitle: String(row.seo_title ?? ''),
    seoDescription: String(row.seo_description ?? ''),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

function mapBeat(row: Record<string, unknown>, overrides: BeatLicenseOverride[] = []): Beat {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    bpm: Number(row.bpm),
    musicalKey: String(row.musical_key),
    genre: String(row.genre),
    mood: String(row.mood ?? ''),
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    durationSec: Number(row.duration_sec ?? 0),
    coverUrl: String(row.cover_url ?? ''),
    previewAudioUrl: String(row.preview_audio_url ?? ''),
    untaggedMp3Key: String(row.untagged_mp3_key ?? ''),
    wavKey: String(row.wav_key ?? ''),
    stemsZipKey: String(row.stems_zip_key ?? ''),
    status: row.status as Beat['status'],
    isFeatured: Boolean(row.is_featured),
    playsCount: Number(row.plays_count ?? 0),
    overrides,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapLicense(row: Record<string, unknown>): LicenseTier {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: String(row.description ?? ''),
    priceCents: Number(row.price_cents),
    deliversMp3: Boolean(row.delivers_mp3),
    deliversWav: Boolean(row.delivers_wav),
    deliversStems: Boolean(row.delivers_stems),
    isExclusive: Boolean(row.is_exclusive),
    features: Array.isArray(row.features_json) ? (row.features_json as string[]) : [],
    sortOrder: Number(row.sort_order ?? 0),
    isActive: Boolean(row.is_active),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapBulkDeal(row: Record<string, unknown>): BulkDeal {
  return {
    id: String(row.id),
    name: String(row.name),
    buyQuantity: Number(row.buy_quantity),
    freeQuantity: Number(row.free_quantity),
    appliesToLicenseIds: Array.isArray(row.applies_to_license_ids)
      ? (row.applies_to_license_ids as string[])
      : [],
    isActive: Boolean(row.is_active),
    createdAt: String(row.created_at),
  };
}

function mapCoupon(row: Record<string, unknown>): Coupon {
  return {
    id: String(row.id),
    code: String(row.code),
    discountType: row.discount_type as Coupon['discountType'],
    discountValue: Number(row.discount_value),
    minOrderCents: Number(row.min_order_cents ?? 0),
    maxUses: row.max_uses === null || row.max_uses === undefined ? null : Number(row.max_uses),
    usesCount: Number(row.uses_count ?? 0),
    expiresAt: row.expires_at ? String(row.expires_at) : null,
    isActive: Boolean(row.is_active),
    createdAt: String(row.created_at),
  };
}

function mapOrderItem(row: Record<string, unknown>): OrderItem {
  return {
    id: String(row.id),
    orderId: String(row.order_id),
    beatId: String(row.beat_id ?? ''),
    licenseTierId: String(row.license_tier_id ?? ''),
    beatTitle: String(row.beat_title),
    beatSlug: String(row.beat_slug ?? ''),
    licenseName: String(row.license_name),
    unitPriceCents: Number(row.unit_price_cents),
    isFreeFromDeal: Boolean(row.is_free_from_deal),
    isExclusive: Boolean(row.is_exclusive),
    deliversMp3: Boolean(row.delivers_mp3),
    deliversWav: Boolean(row.delivers_wav),
    deliversStems: Boolean(row.delivers_stems),
  };
}

function mapOrder(row: Record<string, unknown>, items: OrderItem[]): Order {
  return {
    id: String(row.id),
    userId: row.user_id ? String(row.user_id) : null,
    buyerEmail: String(row.buyer_email),
    buyerName: String(row.buyer_name),
    buyerArtistName: String(row.buyer_artist_name ?? ''),
    subtotalCents: Number(row.subtotal_cents),
    bulkDiscountCents: Number(row.bulk_discount_cents),
    couponDiscountCents: Number(row.coupon_discount_cents),
    totalCents: Number(row.total_cents),
    couponId: row.coupon_id ? String(row.coupon_id) : null,
    couponCode: String(row.coupon_code ?? ''),
    mpPaymentId: String(row.mp_payment_id ?? ''),
    mpPreferenceId: String(row.mp_preference_id ?? ''),
    paymentMethod: String(row.payment_method ?? 'mercadopago'),
    status: row.status as OrderStatus,
    paidAt: row.paid_at ? String(row.paid_at) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    items,
  };
}

export const supabaseDb = {
  async getSiteSettings(): Promise<SiteSettings> {
    const supabase = createSupabaseAdminClient();
    const { data } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle();
    if (!data) {
      const seed = createInitialSeed().siteSettings;
      await supabase.from('site_settings').upsert({
        id: 1,
        brand_name: seed.brandName,
        tagline: seed.tagline,
        bio: seed.bio,
        hero_title: seed.heroTitle,
        hero_subtitle: seed.heroSubtitle,
        hero_image_url: seed.heroImageUrl,
        logo_url: seed.logoUrl,
        accent_color: seed.accentColor,
        promo_banner_active: seed.promoBannerActive,
        promo_banner_text: seed.promoBannerText,
        instagram_url: seed.instagramUrl,
        youtube_url: seed.youtubeUrl,
        spotify_url: seed.spotifyUrl,
        whatsapp_number: seed.whatsappNumber,
        contact_email: seed.contactEmail,
        seo_title: seed.seoTitle,
        seo_description: seed.seoDescription,
      });
      return seed;
    }
    return mapSettings(data);
  },

  async updateSiteSettings(patch: Partial<SiteSettings>): Promise<SiteSettings> {
    const supabase = createSupabaseAdminClient();
    const payload: Record<string, unknown> = { id: 1, updated_at: new Date().toISOString() };
    if (patch.brandName !== undefined) payload.brand_name = patch.brandName;
    if (patch.tagline !== undefined) payload.tagline = patch.tagline;
    if (patch.bio !== undefined) payload.bio = patch.bio;
    if (patch.heroTitle !== undefined) payload.hero_title = patch.heroTitle;
    if (patch.heroSubtitle !== undefined) payload.hero_subtitle = patch.heroSubtitle;
    if (patch.heroImageUrl !== undefined) payload.hero_image_url = patch.heroImageUrl;
    if (patch.logoUrl !== undefined) payload.logo_url = patch.logoUrl;
    if (patch.accentColor !== undefined) payload.accent_color = patch.accentColor;
    if (patch.promoBannerActive !== undefined) payload.promo_banner_active = patch.promoBannerActive;
    if (patch.promoBannerText !== undefined) payload.promo_banner_text = patch.promoBannerText;
    if (patch.instagramUrl !== undefined) payload.instagram_url = patch.instagramUrl;
    if (patch.youtubeUrl !== undefined) payload.youtube_url = patch.youtubeUrl;
    if (patch.spotifyUrl !== undefined) payload.spotify_url = patch.spotifyUrl;
    if (patch.whatsappNumber !== undefined) payload.whatsapp_number = patch.whatsappNumber;
    if (patch.contactEmail !== undefined) payload.contact_email = patch.contactEmail;
    if (patch.seoTitle !== undefined) payload.seo_title = patch.seoTitle;
    if (patch.seoDescription !== undefined) payload.seo_description = patch.seoDescription;

    const { data, error } = await supabase
      .from('site_settings')
      .upsert(payload)
      .select('*')
      .single();
    if (error) throw error;
    return mapSettings(data);
  },

  async getProfileById(id: string): Promise<UserProfile | null> {
    const supabase = createSupabaseAdminClient();
    const { data } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
    if (!data) return null;
    return {
      id: data.id,
      email: data.email,
      fullName: data.full_name,
      artistName: data.artist_name,
      whatsapp: data.whatsapp,
      role: data.role,
      createdAt: data.created_at,
    };
  },

  async listBeats(includeDrafts: boolean): Promise<Beat[]> {
    const supabase = createSupabaseAdminClient();
    let query = supabase.from('beats').select('*').order('created_at', { ascending: false });
    if (!includeDrafts) {
      query = query.in('status', ['published', 'exclusive_sold']);
    }
    const { data: beatsData, error } = await query;
    if (error) throw error;
    const { data: overridesData } = await supabase.from('beat_license_overrides').select('*');
    const overridesByBeat = new Map<string, BeatLicenseOverride[]>();
    for (const o of overridesData || []) {
      const list = overridesByBeat.get(o.beat_id) || [];
      list.push({
        beatId: o.beat_id,
        licenseTierId: o.license_tier_id,
        priceCents: o.price_cents,
        isEnabled: o.is_enabled,
      });
      overridesByBeat.set(o.beat_id, list);
    }
    return (beatsData || []).map((row) => mapBeat(row, overridesByBeat.get(row.id) || []));
  },

  async getBeatById(id: string): Promise<Beat | null> {
    const supabase = createSupabaseAdminClient();
    const { data } = await supabase.from('beats').select('*').eq('id', id).maybeSingle();
    if (!data) return null;
    const { data: ov } = await supabase
      .from('beat_license_overrides')
      .select('*')
      .eq('beat_id', id);
    const overrides = (ov || []).map((o) => ({
      beatId: o.beat_id,
      licenseTierId: o.license_tier_id,
      priceCents: o.price_cents,
      isEnabled: o.is_enabled,
    }));
    return mapBeat(data, overrides);
  },

  async getBeatBySlug(slug: string, includeDrafts = false): Promise<Beat | null> {
    const supabase = createSupabaseAdminClient();
    let query = supabase.from('beats').select('*').eq('slug', slug);
    if (!includeDrafts) {
      query = query.in('status', ['published', 'exclusive_sold']);
    }
    const { data } = await query.maybeSingle();
    if (!data) return null;
    return this.getBeatById(data.id);
  },

  async createBeat(input: Omit<Beat, 'id' | 'playsCount' | 'createdAt' | 'updatedAt'>): Promise<Beat> {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from('beats')
      .insert({
        slug: input.slug,
        title: input.title,
        bpm: input.bpm,
        musical_key: input.musicalKey,
        genre: input.genre,
        mood: input.mood,
        tags: input.tags,
        duration_sec: input.durationSec,
        cover_url: input.coverUrl,
        preview_audio_url: input.previewAudioUrl,
        untagged_mp3_key: input.untaggedMp3Key,
        wav_key: input.wavKey,
        stems_zip_key: input.stemsZipKey,
        status: input.status,
        is_featured: input.isFeatured,
      })
      .select('*')
      .single();
    if (error) throw error;

    if (input.overrides && input.overrides.length > 0) {
      await supabase.from('beat_license_overrides').insert(
        input.overrides.map((o) => ({
          beat_id: data.id,
          license_tier_id: o.licenseTierId,
          price_cents: o.priceCents,
          is_enabled: o.isEnabled,
        }))
      );
    }

    return (await this.getBeatById(data.id))!;
  },

  async updateBeat(id: string, patch: Partial<Beat>): Promise<Beat | null> {
    const supabase = createSupabaseAdminClient();
    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (patch.slug !== undefined) payload.slug = patch.slug;
    if (patch.title !== undefined) payload.title = patch.title;
    if (patch.bpm !== undefined) payload.bpm = patch.bpm;
    if (patch.musicalKey !== undefined) payload.musical_key = patch.musicalKey;
    if (patch.genre !== undefined) payload.genre = patch.genre;
    if (patch.mood !== undefined) payload.mood = patch.mood;
    if (patch.tags !== undefined) payload.tags = patch.tags;
    if (patch.durationSec !== undefined) payload.duration_sec = patch.durationSec;
    if (patch.coverUrl !== undefined) payload.cover_url = patch.coverUrl;
    if (patch.previewAudioUrl !== undefined) payload.preview_audio_url = patch.previewAudioUrl;
    if (patch.untaggedMp3Key !== undefined) payload.untagged_mp3_key = patch.untaggedMp3Key;
    if (patch.wavKey !== undefined) payload.wav_key = patch.wavKey;
    if (patch.stemsZipKey !== undefined) payload.stems_zip_key = patch.stemsZipKey;
    if (patch.status !== undefined) payload.status = patch.status;
    if (patch.isFeatured !== undefined) payload.is_featured = patch.isFeatured;

    const { error } = await supabase.from('beats').update(payload).eq('id', id);
    if (error) throw error;

    if (patch.overrides !== undefined) {
      await supabase.from('beat_license_overrides').delete().eq('beat_id', id);
      if (patch.overrides.length > 0) {
        await supabase.from('beat_license_overrides').insert(
          patch.overrides.map((o) => ({
            beat_id: id,
            license_tier_id: o.licenseTierId,
            price_cents: o.priceCents,
            is_enabled: o.isEnabled,
          }))
        );
      }
    }

    return this.getBeatById(id);
  },

  async deleteBeat(id: string): Promise<boolean> {
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.from('beats').delete().eq('id', id);
    return !error;
  },

  async incrementBeatPlays(id: string): Promise<number> {
    const supabase = createSupabaseAdminClient();
    await supabase.rpc('increment_beat_plays', { beat_uuid: id });
    const beat = await this.getBeatById(id);
    return beat?.playsCount ?? 0;
  },

  async listLicenses(onlyActive = false): Promise<LicenseTier[]> {
    const supabase = createSupabaseAdminClient();
    let query = supabase.from('license_tiers').select('*').order('sort_order', { ascending: true });
    if (onlyActive) query = query.eq('is_active', true);
    const { data, error } = await query;
    if (error) throw error;
    return (data || []).map(mapLicense);
  },

  async createLicense(input: Omit<LicenseTier, 'id' | 'createdAt' | 'updatedAt'>): Promise<LicenseTier> {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from('license_tiers')
      .insert({
        name: input.name,
        slug: input.slug,
        description: input.description,
        price_cents: input.priceCents,
        delivers_mp3: input.deliversMp3,
        delivers_wav: input.deliversWav,
        delivers_stems: input.deliversStems,
        is_exclusive: input.isExclusive,
        features_json: input.features,
        sort_order: input.sortOrder,
        is_active: input.isActive,
      })
      .select('*')
      .single();
    if (error) throw error;
    return mapLicense(data);
  },

  async updateLicense(id: string, patch: Partial<LicenseTier>): Promise<LicenseTier | null> {
    const supabase = createSupabaseAdminClient();
    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (patch.name !== undefined) payload.name = patch.name;
    if (patch.slug !== undefined) payload.slug = patch.slug;
    if (patch.description !== undefined) payload.description = patch.description;
    if (patch.priceCents !== undefined) payload.price_cents = patch.priceCents;
    if (patch.deliversMp3 !== undefined) payload.delivers_mp3 = patch.deliversMp3;
    if (patch.deliversWav !== undefined) payload.delivers_wav = patch.deliversWav;
    if (patch.deliversStems !== undefined) payload.delivers_stems = patch.deliversStems;
    if (patch.isExclusive !== undefined) payload.is_exclusive = patch.isExclusive;
    if (patch.features !== undefined) payload.features_json = patch.features;
    if (patch.sortOrder !== undefined) payload.sort_order = patch.sortOrder;
    if (patch.isActive !== undefined) payload.is_active = patch.isActive;

    const { data, error } = await supabase
      .from('license_tiers')
      .update(payload)
      .eq('id', id)
      .select('*')
      .maybeSingle();
    if (error) throw error;
    return data ? mapLicense(data) : null;
  },

  async deleteLicense(id: string): Promise<boolean> {
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.from('license_tiers').delete().eq('id', id);
    return !error;
  },

  async listBulkDeals(onlyActive = false): Promise<BulkDeal[]> {
    const supabase = createSupabaseAdminClient();
    let query = supabase.from('bulk_deals').select('*').order('created_at', { ascending: false });
    if (onlyActive) query = query.eq('is_active', true);
    const { data, error } = await query;
    if (error) throw error;
    return (data || []).map(mapBulkDeal);
  },

  async createBulkDeal(input: Omit<BulkDeal, 'id' | 'createdAt'>): Promise<BulkDeal> {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from('bulk_deals')
      .insert({
        name: input.name,
        buy_quantity: input.buyQuantity,
        free_quantity: input.freeQuantity,
        applies_to_license_ids: input.appliesToLicenseIds,
        is_active: input.isActive,
      })
      .select('*')
      .single();
    if (error) throw error;
    return mapBulkDeal(data);
  },

  async updateBulkDeal(id: string, patch: Partial<BulkDeal>): Promise<BulkDeal | null> {
    const supabase = createSupabaseAdminClient();
    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (patch.name !== undefined) payload.name = patch.name;
    if (patch.buyQuantity !== undefined) payload.buy_quantity = patch.buyQuantity;
    if (patch.freeQuantity !== undefined) payload.free_quantity = patch.freeQuantity;
    if (patch.appliesToLicenseIds !== undefined) {
      payload.applies_to_license_ids = patch.appliesToLicenseIds;
    }
    if (patch.isActive !== undefined) payload.is_active = patch.isActive;
    const { data, error } = await supabase
      .from('bulk_deals')
      .update(payload)
      .eq('id', id)
      .select('*')
      .maybeSingle();
    if (error) throw error;
    return data ? mapBulkDeal(data) : null;
  },

  async deleteBulkDeal(id: string): Promise<boolean> {
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.from('bulk_deals').delete().eq('id', id);
    return !error;
  },

  async listCoupons(): Promise<Coupon[]> {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapCoupon);
  },

  async getCouponByCode(code: string): Promise<Coupon | null> {
    const supabase = createSupabaseAdminClient();
    const { data } = await supabase
      .from('coupons')
      .select('*')
      .ilike('code', code.trim())
      .maybeSingle();
    return data ? mapCoupon(data) : null;
  },

  async createCoupon(input: Omit<Coupon, 'id' | 'usesCount' | 'createdAt'>): Promise<Coupon> {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from('coupons')
      .insert({
        code: input.code.trim().toUpperCase(),
        discount_type: input.discountType,
        discount_value: input.discountValue,
        min_order_cents: input.minOrderCents,
        max_uses: input.maxUses,
        expires_at: input.expiresAt,
        is_active: input.isActive,
      })
      .select('*')
      .single();
    if (error) throw error;
    return mapCoupon(data);
  },

  async updateCoupon(id: string, patch: Partial<Coupon>): Promise<Coupon | null> {
    const supabase = createSupabaseAdminClient();
    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (patch.code !== undefined) payload.code = patch.code.trim().toUpperCase();
    if (patch.discountType !== undefined) payload.discount_type = patch.discountType;
    if (patch.discountValue !== undefined) payload.discount_value = patch.discountValue;
    if (patch.minOrderCents !== undefined) payload.min_order_cents = patch.minOrderCents;
    if (patch.maxUses !== undefined) payload.max_uses = patch.maxUses;
    if (patch.expiresAt !== undefined) payload.expires_at = patch.expiresAt;
    if (patch.isActive !== undefined) payload.is_active = patch.isActive;
    const { data, error } = await supabase
      .from('coupons')
      .update(payload)
      .eq('id', id)
      .select('*')
      .maybeSingle();
    if (error) throw error;
    return data ? mapCoupon(data) : null;
  },

  async deleteCoupon(id: string): Promise<boolean> {
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.from('coupons').delete().eq('id', id);
    return !error;
  },

  async createOrder(
    input: Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'items'> & {
      items: Omit<OrderItem, 'id' | 'orderId'>[];
    }
  ): Promise<Order> {
    const supabase = createSupabaseAdminClient();
    const { data: orderRow, error } = await supabase
      .from('orders')
      .insert({
        user_id: input.userId,
        buyer_email: input.buyerEmail,
        buyer_name: input.buyerName,
        buyer_artist_name: input.buyerArtistName,
        subtotal_cents: input.subtotalCents,
        bulk_discount_cents: input.bulkDiscountCents,
        coupon_discount_cents: input.couponDiscountCents,
        total_cents: input.totalCents,
        coupon_id: input.couponId,
        coupon_code: input.couponCode,
        mp_payment_id: input.mpPaymentId,
        mp_preference_id: input.mpPreferenceId,
        payment_method: input.paymentMethod,
        status: input.status,
        paid_at: input.paidAt,
      })
      .select('*')
      .single();
    if (error) throw error;

    const { data: itemRows, error: itemsErr } = await supabase
      .from('order_items')
      .insert(
        input.items.map((item) => ({
          order_id: orderRow.id,
          beat_id: item.beatId,
          license_tier_id: item.licenseTierId,
          beat_title: item.beatTitle,
          beat_slug: item.beatSlug,
          license_name: item.licenseName,
          unit_price_cents: item.unitPriceCents,
          is_free_from_deal: item.isFreeFromDeal,
          is_exclusive: item.isExclusive,
          delivers_mp3: item.deliversMp3,
          delivers_wav: item.deliversWav,
          delivers_stems: item.deliversStems,
        }))
      )
      .select('*');
    if (itemsErr) throw itemsErr;

    return mapOrder(orderRow, (itemRows || []).map(mapOrderItem));
  },

  async getOrderById(id: string): Promise<Order | null> {
    const supabase = createSupabaseAdminClient();
    const { data: orderRow } = await supabase.from('orders').select('*').eq('id', id).maybeSingle();
    if (!orderRow) return null;
    const { data: itemRows } = await supabase
      .from('order_items')
      .select('*')
      .eq('order_id', id);
    return mapOrder(orderRow, (itemRows || []).map(mapOrderItem));
  },

  async listOrders(filter?: { userId?: string; email?: string }): Promise<Order[]> {
    const supabase = createSupabaseAdminClient();
    let query = supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (filter?.userId && filter?.email) {
      query = query.or(`user_id.eq.${filter.userId},buyer_email.ilike.${filter.email}`);
    } else if (filter?.userId) {
      query = query.eq('user_id', filter.userId);
    } else if (filter?.email) {
      query = query.ilike('buyer_email', filter.email);
    }
    const { data: orderRows, error } = await query;
    if (error) throw error;
    const orderIds = (orderRows || []).map((o) => o.id);
    const itemsByOrder = new Map<string, OrderItem[]>();
    if (orderIds.length > 0) {
      const { data: itemRows } = await supabase
        .from('order_items')
        .select('*')
        .in('order_id', orderIds);
      for (const row of itemRows || []) {
        const list = itemsByOrder.get(row.order_id) || [];
        list.push(mapOrderItem(row));
        itemsByOrder.set(row.order_id, list);
      }
    }
    return (orderRows || []).map((row) => mapOrder(row, itemsByOrder.get(row.id) || []));
  },

  async setOrderPreferenceId(orderId: string, preferenceId: string): Promise<void> {
    const supabase = createSupabaseAdminClient();
    await supabase
      .from('orders')
      .update({ mp_preference_id: preferenceId, updated_at: new Date().toISOString() })
      .eq('id', orderId);
  },

  async markOrderPaid(
    orderId: string,
    paymentInfo: { mpPaymentId?: string; paymentMethod?: string }
  ): Promise<Order | null> {
    const existing = await this.getOrderById(orderId);
    if (!existing) return null;
    const wasAlreadyPaid = existing.status === 'paid';
    const now = new Date().toISOString();
    const supabase = createSupabaseAdminClient();

    await supabase
      .from('orders')
      .update({
        status: 'paid',
        paid_at: existing.paidAt || now,
        mp_payment_id: paymentInfo.mpPaymentId || existing.mpPaymentId,
        payment_method: paymentInfo.paymentMethod || existing.paymentMethod,
        updated_at: now,
      })
      .eq('id', orderId);

    if (!wasAlreadyPaid) {
      if (existing.couponId) {
        const { data: c } = await supabase
          .from('coupons')
          .select('uses_count')
          .eq('id', existing.couponId)
          .maybeSingle();
        if (c) {
          await supabase
            .from('coupons')
            .update({ uses_count: Number(c.uses_count) + 1 })
            .eq('id', existing.couponId);
        }
      }
      for (const item of existing.items) {
        if (item.isExclusive && item.beatId) {
          await supabase
            .from('beats')
            .update({ status: 'exclusive_sold', updated_at: now })
            .eq('id', item.beatId);
        }
      }
    }

    return this.getOrderById(orderId);
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order | null> {
    if (status === 'paid') {
      return this.markOrderPaid(orderId, { paymentMethod: 'manual_admin' });
    }
    const supabase = createSupabaseAdminClient();
    await supabase
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', orderId);
    return this.getOrderById(orderId);
  },

  async getDashboardStats(): Promise<DashboardStats> {
    const [orders, beats] = await Promise.all([this.listOrders(), this.listBeats(true)]);
    const paidOrders = orders.filter((o) => o.status === 'paid');
    const pendingOrders = orders.filter((o) => o.status === 'pending');

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    const totalRevenueCents = paidOrders.reduce((acc, o) => acc + o.totalCents, 0);
    const monthlyRevenueCents = paidOrders
      .filter((o) => new Date(o.paidAt || o.createdAt).getTime() >= monthStart)
      .reduce((acc, o) => acc + o.totalCents, 0);

    return {
      totalRevenueCents,
      monthlyRevenueCents,
      paidOrdersCount: paidOrders.length,
      pendingOrdersCount: pendingOrders.length,
      averageTicketCents:
        paidOrders.length > 0 ? Math.round(totalRevenueCents / paidOrders.length) : 0,
      publishedBeatsCount: beats.filter((b) => b.status === 'published').length,
      exclusiveSoldCount: beats.filter((b) => b.status === 'exclusive_sold').length,
      totalPlays: beats.reduce((acc, b) => acc + b.playsCount, 0),
      topBeats: [...beats].sort((a, b) => b.playsCount - a.playsCount).slice(0, 5),
      recentOrders: orders.slice(0, 8),
    };
  },
};
