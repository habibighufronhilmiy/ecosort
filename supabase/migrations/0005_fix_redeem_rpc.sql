-- EcoSort AI - replace the old redeem RPC signature and refresh PostgREST cache.

drop function if exists public.redeem_reward(uuid);
drop function if exists public.redeem_reward(uuid, uuid);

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