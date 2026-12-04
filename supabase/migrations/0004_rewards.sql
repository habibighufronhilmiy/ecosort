-- EcoSort AI - reward redemption
-- Run after 0001-0003.

create table if not exists public.rewards (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  cost_points int not null check (cost_points > 0),
  stock int not null default 0 check (stock >= 0),
  kind text not null default 'voucher' check (kind in ('voucher', 'merchandise', 'donation')),
  partner text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.redemptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  reward_id uuid not null references public.rewards(id),
  cost_points int not null check (cost_points > 0),
  status text not null default 'pending' check (status in ('pending', 'fulfilled', 'cancelled')),
  code text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists redemptions_user_created_idx
  on public.redemptions (user_id, created_at desc);

alter table public.rewards enable row level security;
alter table public.redemptions enable row level security;

-- Everyone can read the catalog; only server (service role) writes.
grant select on public.rewards to anon, authenticated, service_role;
grant select on public.redemptions to authenticated, service_role;
grant all privileges on public.rewards, public.redemptions to service_role;

drop policy if exists rewards_select_active on public.rewards;
create policy "rewards_select_active" on public.rewards
  for select using (active = true);

drop policy if exists redemptions_select_own on public.redemptions;
create policy "redemptions_select_own" on public.redemptions
  for select using (auth.uid() = user_id);

-- Atomic redemption. The server passes the authenticated user id.
drop function if exists public.redeem_reward(uuid);
create or replace function public.redeem_reward(p_reward_id uuid, p_user_id uuid)
returns table (redemption_id uuid, code text, cost_points int, status text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := p_user_id;
  v_reward public.rewards%rowtype;
  v_profile public.profiles%rowtype;
  v_code text;
  v_redemption uuid;
begin
  if v_user is null then
    raise exception 'UNAUTHORIZED';
  end if;

  select * into v_reward
  from public.rewards
  where id = p_reward_id
  for update;

  if not found or v_reward.active is not true then
    raise exception 'REWARD_NOT_FOUND';
  end if;
  if v_reward.stock <= 0 then
    raise exception 'OUT_OF_STOCK';
  end if;

  select * into v_profile
  from public.profiles
  where id = v_user
  for update;

  if not found then
    raise exception 'PROFILE_NOT_FOUND';
  end if;
  if v_profile.points < v_reward.cost_points then
    raise exception 'INSUFFICIENT_POINTS';
  end if;

  update public.profiles
  set points = points - v_reward.cost_points
  where id = v_user;

  update public.rewards
  set stock = stock - 1
  where id = p_reward_id;

  v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));

  insert into public.redemptions (user_id, reward_id, cost_points, code)
  values (v_user, p_reward_id, v_reward.cost_points, v_code)
  returning id into v_redemption;

  return query
  select v_redemption, v_code, v_reward.cost_points, 'pending'::text;
end;
$$;

revoke all on function public.redeem_reward(uuid, uuid) from public;
grant execute on function public.redeem_reward(uuid, uuid) to service_role;
notify pgrst, 'reload schema';
