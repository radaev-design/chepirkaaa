-- Supabase → SQL Editor → вставить и выполнить целиком
create table public.citizens(
 user_id uuid primary key default auth.uid() references auth.users on delete cascade,
 nick text not null check (nick ~ '^[A-Za-z0-9_.А-Яа-яЁё-]{2,32}$'),
 country text not null check (country in ('chepyrkokratia','guzlyandia','severnaya-florestia','velikaya-tarelia','danvia','kalmoria','askaria','riverstan','ormonia')),
 joined_at timestamptz not null default now(),
 changed_at timestamptz);
create unique index citizens_nick_uq on public.citizens(lower(nick));
alter table public.citizens enable row level security;
create policy "read all" on public.citizens for select using (true);
create policy "join once" on public.citizens for insert to authenticated with check (auth.uid()=user_id);
create policy "change own" on public.citizens for update to authenticated using (auth.uid()=user_id) with check (auth.uid()=user_id);
-- удаления нет; ник и дату менять нельзя; смена страны — не чаще раза в час
create function public.guard() returns trigger language plpgsql as $$
begin
 if new.nick<>old.nick or new.joined_at<>old.joined_at or new.user_id<>old.user_id then raise exception 'locked'; end if;
 if old.changed_at is not null and old.changed_at>now()-interval '1 hour' then raise exception 'wait'; end if;
 new.changed_at=now(); return new; end $$;
create trigger citizens_guard before update on public.citizens for each row execute function public.guard();
