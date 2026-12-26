-- SpendSmart schema: tables, constraints, triggers, grants and Row Level Security.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 60),
  created_at timestamptz not null default now()
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  type text not null check (type in ('income', 'expense')),
  amount numeric(12, 2) not null check (amount > 0),
  category text not null,
  description text check (char_length(description) <= 200),
  transaction_date date not null check (transaction_date between '1900-01-01' and '2100-12-31'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint category_matches_type check (
    (type = 'expense' and category in ('Food','Transport','Shopping','Bills','Education','Health','Entertainment','Other'))
    or (type = 'income' and category in ('Salary','Allowance','Freelance','Gift','Other'))
  )
);

create index transactions_user_date_idx on public.transactions (user_id, transaction_date desc);
create index transactions_date_idx on public.transactions (transaction_date);

-- Keep updated_at current.
create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger transactions_updated_at before update on public.transactions
for each row execute function public.set_updated_at();

-- Create a profile row for every new auth user.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(left(trim(new.raw_user_meta_data ->> 'display_name'), 60), ''));
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Per-user request log for the AI rate limit. No direct access for clients.
create table public.ai_requests (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index ai_requests_user_idx on public.ai_requests (user_id, created_at);

-- Returns true and records the request if the caller is under 5/minute and 40/day.
create function public.consume_ai_request() returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then return false; end if;
  -- Serialise concurrent calls from the same user.
  perform pg_advisory_xact_lock(hashtext(uid::text));
  delete from public.ai_requests where user_id = uid and created_at < now() - interval '1 day';
  if (select count(*) from public.ai_requests where user_id = uid and created_at > now() - interval '1 minute') >= 5
     or (select count(*) from public.ai_requests where user_id = uid) >= 40 then
    return false;
  end if;
  insert into public.ai_requests (user_id) values (uid);
  return true;
end $$;

-- Privileges: start from nothing, then grant only what the app needs.
revoke all on public.profiles, public.transactions, public.ai_requests from anon, authenticated;
grant select, update (display_name) on public.profiles to authenticated;
grant select, delete on public.transactions to authenticated;
grant insert (user_id, type, amount, category, description, transaction_date) on public.transactions to authenticated;
grant update (type, amount, category, description, transaction_date) on public.transactions to authenticated;
revoke all on function public.consume_ai_request() from public, anon;
grant execute on function public.consume_ai_request() to authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;

alter table public.profiles enable row level security;
alter table public.transactions enable row level security;
alter table public.ai_requests enable row level security;

create policy "read own profile" on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy "update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "read own transactions" on public.transactions for select to authenticated
  using (user_id = (select auth.uid()));
create policy "add own transactions" on public.transactions for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "update own transactions" on public.transactions for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "delete own transactions" on public.transactions for delete to authenticated
  using (user_id = (select auth.uid()));
