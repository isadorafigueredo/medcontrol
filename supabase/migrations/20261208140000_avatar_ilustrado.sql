-- Avatar escolhido entre as artes do próprio MedControl (guarda só o código da arte)
alter table public.profiles add column avatar text check (avatar is null or avatar ~ '^[a-z0-9-]{1,40}$');
grant update (avatar) on public.profiles to authenticated;
