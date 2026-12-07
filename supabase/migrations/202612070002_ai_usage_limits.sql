-- Monthly AI usage guard. Each authenticated user starts with 30 requests per calendar month.
create table if not exists public.ai_usage (
  user_id uuid primary key references auth.users(id) on delete cascade,
  window_start timestamptz not null default date_trunc('month', now()),
  request_count integer not null default 0 check (request_count >= 0)
);

alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon, authenticated;

create or replace function public.consume_ai_quota(p_limit integer default 30)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_count integer;
  v_month timestamptz := date_trunc('month', now());
begin
  if v_user_id is null or p_limit < 1 then
    return false;
  end if;

  insert into public.ai_usage (user_id, window_start, request_count)
  values (v_user_id, v_month, 1)
  on conflict (user_id) do update
    set window_start = case
          when public.ai_usage.window_start < v_month then v_month
          else public.ai_usage.window_start
        end,
        request_count = case
          when public.ai_usage.window_start < v_month then 1
          else public.ai_usage.request_count + 1
        end
  returning request_count into v_count;

  return v_count <= p_limit;
end;
$$;

revoke all on function public.consume_ai_quota(integer) from public;
grant execute on function public.consume_ai_quota(integer) to authenticated;
