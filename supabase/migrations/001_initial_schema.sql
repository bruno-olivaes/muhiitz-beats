-- =============================================================================
-- Muhiitz Beats Store — Initial PostgreSQL / Supabase Schema + RLS Policies
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Profiles (extends auth.users)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  artist_name text not null default '',
  whatsapp text not null default '',
  role text not null default 'customer' check (role in ('admin', 'customer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, artist_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'artist_name', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 2. Site Settings (Singleton row id = 1)
-- -----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  brand_name text not null default 'MUHIITZ',
  tagline text not null default 'Beatmaker & Produtor Musical • Porto Alegre',
  bio text not null default '',
  hero_title text not null default 'BEATS DE RUA PARA O PRÓXIMO NÍVEL',
  hero_subtitle text not null default 'Trap, Drill, Grime, Funk e Rap com entrega imediata via Pix ou Cartão.',
  hero_image_url text not null default '',
  logo_url text not null default '',
  accent_color text not null default '#dc2626',
  promo_banner_active boolean not null default true,
  promo_banner_text text not null default 'PROMOÇÃO ATIVA: COMPRE 2 BEATS E LEVE 1 GRÁTIS NO CARRINHO',
  instagram_url text not null default 'https://www.instagram.com/muhiitz/',
  youtube_url text not null default '',
  spotify_url text not null default '',
  whatsapp_number text not null default '',
  contact_email text not null default 'contato@muhiitz.com',
  seo_title text not null default 'Muhiitz Beats | Loja Oficial de Beats & Licenças',
  seo_description text not null default 'Compre beats de Trap, Drill, Grime, Funk e Rap produzidos por Muhiitz com entrega instantânea.',
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 3. Beats Catalog
-- -----------------------------------------------------------------------------
create table if not exists public.beats (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  bpm integer not null default 140 check (bpm > 0 and bpm < 350),
  musical_key text not null default 'Am',
  genre text not null default 'Trap',
  mood text not null default 'Dark',
  tags text[] not null default '{}',
  duration_sec integer not null default 180 check (duration_sec >= 0),
  cover_url text not null default '',
  preview_audio_url text not null default '',
  untagged_mp3_key text not null default '',
  wav_key text not null default '',
  stems_zip_key text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published', 'exclusive_sold')),
  is_featured boolean not null default false,
  plays_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_beats_status on public.beats(status);
create index if not exists idx_beats_genre on public.beats(genre);
create index if not exists idx_beats_created_at on public.beats(created_at desc);

-- -----------------------------------------------------------------------------
-- 4. License Tiers & Per-Beat Overrides
-- -----------------------------------------------------------------------------
create table if not exists public.license_tiers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  price_cents integer not null check (price_cents >= 0),
  delivers_mp3 boolean not null default true,
  delivers_wav boolean not null default false,
  delivers_stems boolean not null default false,
  is_exclusive boolean not null default false,
  features_json jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.beat_license_overrides (
  id uuid primary key default gen_random_uuid(),
  beat_id uuid not null references public.beats(id) on delete cascade,
  license_tier_id uuid not null references public.license_tiers(id) on delete cascade,
  price_cents integer check (price_cents >= 0),
  is_enabled boolean not null default true,
  unique (beat_id, license_tier_id)
);

-- -----------------------------------------------------------------------------
-- 5. Bulk Deals & Coupons
-- -----------------------------------------------------------------------------
create table if not exists public.bulk_deals (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  buy_quantity integer not null check (buy_quantity >= 1),
  free_quantity integer not null check (free_quantity >= 1),
  applies_to_license_ids uuid[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check (discount_type in ('percent', 'fixed')),
  discount_value integer not null check (discount_value > 0),
  min_order_cents integer not null default 0 check (min_order_cents >= 0),
  max_uses integer check (max_uses is null or max_uses > 0),
  uses_count integer not null default 0 check (uses_count >= 0),
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 6. Orders & Order Items
-- -----------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  buyer_email text not null,
  buyer_name text not null,
  buyer_artist_name text not null default '',
  subtotal_cents integer not null default 0,
  bulk_discount_cents integer not null default 0,
  coupon_discount_cents integer not null default 0,
  total_cents integer not null default 0,
  coupon_id uuid references public.coupons(id) on delete set null,
  coupon_code text not null default '',
  mp_payment_id text not null default '',
  mp_preference_id text not null default '',
  payment_method text not null default 'mercadopago',
  status text not null default 'pending' check (status in ('pending', 'paid', 'cancelled', 'refunded')),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_user_id on public.orders(user_id);
create index if not exists idx_orders_buyer_email on public.orders(buyer_email);
create index if not exists idx_orders_status on public.orders(status);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  beat_id uuid references public.beats(id) on delete set null,
  license_tier_id uuid references public.license_tiers(id) on delete set null,
  beat_title text not null,
  beat_slug text not null default '',
  license_name text not null,
  unit_price_cents integer not null default 0,
  is_free_from_deal boolean not null default false,
  is_exclusive boolean not null default false,
  delivers_mp3 boolean not null default true,
  delivers_wav boolean not null default false,
  delivers_stems boolean not null default false
);

create index if not exists idx_order_items_order_id on public.order_items(order_id);

-- -----------------------------------------------------------------------------
-- 7. Row Level Security (RLS)
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.beats enable row level security;
alter table public.license_tiers enable row level security;
alter table public.beat_license_overrides enable row level security;
alter table public.bulk_deals enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Profiles
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (auth.uid() = id or public.is_admin());
create policy "profiles_update_own_or_admin" on public.profiles
  for update using (auth.uid() = id or public.is_admin());

-- Site settings
create policy "site_settings_public_read" on public.site_settings
  for select using (true);
create policy "site_settings_admin_all" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- Beats (public reads published & exclusive_sold; admin reads/writes all)
create policy "beats_public_read" on public.beats
  for select using (status in ('published', 'exclusive_sold') or public.is_admin());
create policy "beats_admin_all" on public.beats
  for all using (public.is_admin()) with check (public.is_admin());

-- License tiers
create policy "licenses_public_read" on public.license_tiers
  for select using (is_active = true or public.is_admin());
create policy "licenses_admin_all" on public.license_tiers
  for all using (public.is_admin()) with check (public.is_admin());

-- Beat license overrides
create policy "overrides_public_read" on public.beat_license_overrides
  for select using (true);
create policy "overrides_admin_all" on public.beat_license_overrides
  for all using (public.is_admin()) with check (public.is_admin());

-- Bulk deals
create policy "bulk_deals_public_read" on public.bulk_deals
  for select using (is_active = true or public.is_admin());
create policy "bulk_deals_admin_all" on public.bulk_deals
  for all using (public.is_admin()) with check (public.is_admin());

-- Coupons (admin only; storefront validates via server API)
create policy "coupons_admin_all" on public.coupons
  for all using (public.is_admin()) with check (public.is_admin());

-- Orders & items
create policy "orders_select_own_or_admin" on public.orders
  for select using (auth.uid() = user_id or public.is_admin());
create policy "orders_admin_all" on public.orders
  for all using (public.is_admin()) with check (public.is_admin());

create policy "order_items_select_own_or_admin" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (o.user_id = auth.uid() or public.is_admin())
    )
  );
create policy "order_items_admin_all" on public.order_items
  for all using (public.is_admin()) with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 8. RPC Helper to increment plays atomically
-- -----------------------------------------------------------------------------
create or replace function public.increment_beat_plays(beat_uuid uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.beats
  set plays_count = plays_count + 1
  where id = beat_uuid;
$$;
