-- Silikon Məhəlləsi — Supabase Postgres + Realtime Şeması
-- Bu faylı Supabase layihənizdə SQL Editor bölməsində bir dəfə işə salın.

create table if not exists public.players (
  id text primary key,
  name text not null,
  reputation integer not null default 50,
  branch_count integer not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.branches (
  plot_id integer primary key,
  owner_id text not null,
  owner_name text not null,
  branch_name text not null,
  rent_per_day integer not null default 100,
  updated_at timestamptz not null default now()
);

create table if not exists public.shop_listings (
  id text primary key,
  plot_id integer not null,
  owner_id text not null,
  owner_name text not null,
  item_json jsonb not null,
  price integer not null check (price > 0),
  sold boolean not null default false,
  buyer_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.auctions (
  id text primary key,
  title text not null,
  current_bid integer not null,
  highest_bidder_id text not null,
  highest_bidder_name text not null,
  status text not null default 'LIVE',
  updated_at timestamptz not null default now()
);

create table if not exists public.trade_messages (
  id text primary key,
  sender_id text not null,
  sender_name text not null,
  text text not null,
  kind text not null default 'CHAT',
  created_at timestamptz not null default now()
);

-- Row Level Security (RLS)
alter table public.players enable row level security;
alter table public.branches enable row level security;
alter table public.shop_listings enable row level security;
alter table public.auctions enable row level security;
alter table public.trade_messages enable row level security;

drop policy if exists "public_read_players" on public.players;
create policy "public_read_players" on public.players for select using (true);
drop policy if exists "public_upsert_players" on public.players;
create policy "public_upsert_players" on public.players for all using (true) with check (true);

drop policy if exists "public_read_branches" on public.branches;
create policy "public_read_branches" on public.branches for select using (true);
drop policy if exists "public_write_branches" on public.branches;
create policy "public_write_branches" on public.branches for insert with check (true);

drop policy if exists "public_read_listings" on public.shop_listings;
create policy "public_read_listings" on public.shop_listings for select using (true);
drop policy if exists "public_write_listings" on public.shop_listings;
create policy "public_write_listings" on public.shop_listings for all using (true) with check (true);

drop policy if exists "public_read_auctions" on public.auctions;
create policy "public_read_auctions" on public.auctions for select using (true);

drop policy if exists "public_read_messages" on public.trade_messages;
create policy "public_read_messages" on public.trade_messages for select using (true);
drop policy if exists "public_insert_messages" on public.trade_messages;
create policy "public_insert_messages" on public.trade_messages for insert with check (true);

-- Atomic RPC functions to prevent double claims or duplicated purchases
create or replace function public.claim_plot(
  p_plot_id integer,
  p_owner_id text,
  p_owner_name text,
  p_branch_name text,
  p_rent_per_day integer
)
returns boolean
language plpgsql
security definer
as $$
begin
  insert into public.branches (plot_id, owner_id, owner_name, branch_name, rent_per_day, updated_at)
  values (p_plot_id, p_owner_id, p_owner_name, p_branch_name, p_rent_per_day, now())
  on conflict (plot_id) do nothing;

  return exists (
    select 1 from public.branches
    where plot_id = p_plot_id and owner_id = p_owner_id
  );
end;
$$;

create or replace function public.purchase_listing(
  p_listing_id text,
  p_buyer_id text
)
returns boolean
language plpgsql
security definer
as $$
declare
  v_updated integer;
begin
  update public.shop_listings
  set sold = true, buyer_id = p_buyer_id
  where id = p_listing_id and sold = false;

  get diagnostics v_updated = row_count;
  return v_updated > 0;
end;
$$;

create or replace function public.place_auction_bid(
  p_lot_id text,
  p_bid integer,
  p_bidder_id text,
  p_bidder_name text
)
returns boolean
language plpgsql
security definer
as $$
begin
  insert into public.auctions (id, title, current_bid, highest_bidder_id, highest_bidder_name, status, updated_at)
  values (p_lot_id, 'Gömrük Paleti', p_bid, p_bidder_id, p_bidder_name, 'LIVE', now())
  on conflict (id) do update
  set current_bid = excluded.current_bid,
      highest_bidder_id = excluded.highest_bidder_id,
      highest_bidder_name = excluded.highest_bidder_name,
      updated_at = now()
  where public.auctions.current_bid < excluded.current_bid
    and public.auctions.status = 'LIVE';

  return exists (
    select 1 from public.auctions
    where id = p_lot_id and highest_bidder_id = p_bidder_id and current_bid = p_bid
  );
end;
$$;

-- Enable Supabase Realtime on core neighborhood tables
do $$
begin
  alter publication supabase_realtime add table public.branches;
exception when duplicate_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.shop_listings;
exception when duplicate_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.auctions;
exception when duplicate_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.trade_messages;
exception when duplicate_object then null;
end $$;

-- Shared world clock & authenticated shop listings sync (added 2026-12-28)
alter table public.shop_listings
  add column if not exists seller_paid boolean not null default false;
alter table public.shop_listings replica identity full;

create or replace function public.get_server_time()
returns bigint
language sql
stable
security definer
set search_path to 'public', 'extensions'
as $$
  select (extract(epoch from now()) * 1000)::bigint;
$$;
