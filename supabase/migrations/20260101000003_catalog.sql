-- 0003: Catálogo — categorías, marcas, productos
-- PetShop Luke — Fase 2

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.categories (id) on delete set null,
  name text not null,
  slug text not null unique,
  description text,
  species public.species not null default 'general',
  image_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_categories_parent on public.categories (parent_id);
create index if not exists idx_categories_active on public.categories (is_active);
create index if not exists idx_categories_species on public.categories (species);

create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_url text,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_brands_active on public.brands (is_active);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sku text unique,
  short_description text,
  description text,
  category_id uuid references public.categories (id) on delete set null,
  brand_id uuid references public.brands (id) on delete set null,
  species public.species not null,
  presentation text,
  weight_kg numeric(10, 2),
  tier public.product_tier,
  availability public.availability_status not null default 'on_request',
  default_cost numeric(12, 2),
  default_price numeric(12, 2),
  price_note text,
  currency text not null default 'ARS',
  is_price_visible boolean not null default false,
  image_url text,
  gallery text[],
  is_active boolean not null default true,
  is_featured boolean not null default false,
  meta_title text,
  meta_description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products (category_id);
create index if not exists idx_products_brand on public.products (brand_id);
create index if not exists idx_products_species on public.products (species);
create index if not exists idx_products_tier on public.products (tier);
create index if not exists idx_products_active on public.products (is_active);
create index if not exists idx_products_featured on public.products (is_featured);
create index if not exists idx_products_availability on public.products (availability);

-- Búsqueda full-text en español
create index if not exists idx_products_search on public.products
  using gin (
    to_tsvector(
      'spanish',
      coalesce(name, '') || ' ' || coalesce(short_description, '') || ' ' || coalesce(description, '')
    )
  );

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
before update on public.categories
for each row execute function public.touch_updated_at();

drop trigger if exists trg_brands_updated_at on public.brands;
create trigger trg_brands_updated_at
before update on public.brands
for each row execute function public.touch_updated_at();

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
before update on public.products
for each row execute function public.touch_updated_at();
