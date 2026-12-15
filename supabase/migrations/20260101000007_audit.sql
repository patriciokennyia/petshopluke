-- 0007: Auditoría de estados y notas internas
-- PetShop Luke — Fase 2

create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  status public.order_status not null,
  changed_by uuid references public.profiles (id) on delete set null,
  comment text,
  created_at timestamptz not null default now()
);

create index if not exists idx_osh_order on public.order_status_history (order_id);
create index if not exists idx_osh_created on public.order_status_history (order_id, created_at desc);

create table if not exists public.internal_notes (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders (id) on delete cascade,
  customer_id uuid references public.customers (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete restrict,
  body text not null,
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint internal_notes_target_chk check (order_id is not null or customer_id is not null)
);

create index if not exists idx_notes_order on public.internal_notes (order_id);
create index if not exists idx_notes_customer on public.internal_notes (customer_id);
create index if not exists idx_notes_author on public.internal_notes (author_id);

drop trigger if exists trg_internal_notes_updated_at on public.internal_notes;
create trigger trg_internal_notes_updated_at
before update on public.internal_notes
for each row execute function public.touch_updated_at();

-- Registro automático de cambios de estado
create or replace function public.log_order_status()
returns trigger
language plpgsql
as $$
begin
  if new.status is distinct from old.status then
    insert into public.order_status_history (order_id, status, changed_by)
    values (new.id, new.status, auth.uid());
  end if;
  return new;
end;
$$;

drop trigger if exists trg_orders_log_status on public.orders;
create trigger trg_orders_log_status
after update of status on public.orders
for each row execute function public.log_order_status();
