-- ARCANUM: esquema inicial para perfis, ranking e avatares online
-- Execute no SQL Editor do seu projeto Supabase.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null default 'Duelista' check (char_length(username) between 2 and 20),
  avatar_url text,
  wins integer not null default 0 check (wins >= 0),
  losses integer not null default 0 check (losses >= 0),
  rank_points integer not null default 0 check (rank_points >= 0),
  tier text not null default 'BRONZE' check (tier in ('BRONZE','PRATA','OURO','CRISTAL','DIAMANTE')),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Perfis visíveis para todos" on public.profiles;
create policy "Perfis visíveis para todos" on public.profiles
for select using (true);

drop policy if exists "Jogador cria seu próprio perfil" on public.profiles;
create policy "Jogador cria seu próprio perfil" on public.profiles
for insert to authenticated with check (auth.uid() = id);

drop policy if exists "Jogador atualiza seu próprio perfil" on public.profiles;
create policy "Jogador atualiza seu próprio perfil" on public.profiles
for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create or replace function public.handle_new_arcanum_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(nullif(new.raw_user_meta_data ->> 'username',''), 'Duelista'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_arcanum_user_created on auth.users;
create trigger on_arcanum_user_created
after insert on auth.users
for each row execute procedure public.handle_new_arcanum_user();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('arcanum-avatars', 'arcanum-avatars', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "Avatares públicos podem ser vistos" on storage.objects;
create policy "Avatares públicos podem ser vistos" on storage.objects
for select using (bucket_id = 'arcanum-avatars');

drop policy if exists "Jogador envia seu avatar" on storage.objects;
create policy "Jogador envia seu avatar" on storage.objects
for insert to authenticated with check (
  bucket_id = 'arcanum-avatars' and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Jogador atualiza seu avatar" on storage.objects;
create policy "Jogador atualiza seu avatar" on storage.objects
for update to authenticated using (
  bucket_id = 'arcanum-avatars' and (storage.foldername(name))[1] = auth.uid()::text
) with check (
  bucket_id = 'arcanum-avatars' and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Jogador remove seu avatar" on storage.objects;
create policy "Jogador remove seu avatar" on storage.objects
for delete to authenticated using (
  bucket_id = 'arcanum-avatars' and (storage.foldername(name))[1] = auth.uid()::text
);
