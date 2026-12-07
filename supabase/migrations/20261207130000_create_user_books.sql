-- CICAN BOOK FACTORY: per-user cloud book library.
create extension if not exists pgcrypto;

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Untitled book',
  project jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists books_user_updated_idx
  on public.books (user_id, updated_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists books_set_updated_at on public.books;
create trigger books_set_updated_at
before update on public.books
for each row execute function public.set_updated_at();

alter table public.books enable row level security;

drop policy if exists "Users can read their own books" on public.books;
create policy "Users can read their own books"
on public.books for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own books" on public.books;
create policy "Users can create their own books"
on public.books for insert to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own books" on public.books;
create policy "Users can update their own books"
on public.books for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own books" on public.books;
create policy "Users can delete their own books"
on public.books for delete to authenticated
using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.books to authenticated;
