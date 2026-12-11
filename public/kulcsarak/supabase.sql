-- ===========================================================================
--  AUTÓKULCS DOKI, ÁRKERESŐ  —  adatbázis
-- ===========================================================================
--
--  Ezt a teljes fájlt egyben kell bemásolni a Supabase SQL Editorába és
--  lefuttatni. A telepites.html útmutató lépésről lépésre leírja, hol van ez.
--
--  Mit csinál:
--   • létrehozza a táblákat,
--   • bekapcsolja a sorszintű jogosultságot (RLS), tehát az adatbázis
--     kívülről NEM olvasható, csak bejelentkezve,
--   • beállítja, hogy írni csak az adminisztrátor tudjon, a kolléga
--     csak olvasni.
--
--  ⚠️ Kétszer is lefuttatható, nem csinál kárt.
-- ===========================================================================

-- ---------------------------------------------------------------------------
--  1. Felhasználói szerepek
-- ---------------------------------------------------------------------------
create table if not exists public.profilok (
  felhasznalo uuid primary key references auth.users (id) on delete cascade,
  szerep      text not null default 'nezo' check (szerep in ('admin', 'nezo')),
  nev         text
);

-- Segédfüggvény: a belépett felhasználó adminisztrátor-e?
-- A `security definer` kell, hogy a szabályokban is használható legyen.
create or replace function public.az_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profilok
    where felhasznalo = auth.uid() and szerep = 'admin'
  );
$$;

-- ---------------------------------------------------------------------------
--  2. Árak és autóadatbázis
-- ---------------------------------------------------------------------------
create table if not exists public.alap_arak (
  tipus   text primary key check (tipus in ('mechanikus', 'taviranyitos', 'keyless')),
  add_key integer,
  akl     integer
);

create table if not exists public.markak (
  id  uuid primary key default gen_random_uuid(),
  nev text not null unique
);

create table if not exists public.modellek (
  id    uuid primary key default gen_random_uuid(),
  marka uuid not null references public.markak (id) on delete cascade,
  nev   text not null
);

create table if not exists public.generaciok (
  id         uuid primary key default gen_random_uuid(),
  modell     uuid not null references public.modellek (id) on delete cascade,
  nev        text not null,
  tol        integer not null,
  ig         integer,
  megjegyzes text default ''
);

create table if not exists public.kulcsok (
  id          uuid primary key default gen_random_uuid(),
  generacio   uuid not null references public.generaciok (id) on delete cascade,
  tipus       text not null check (tipus in ('mechanikus', 'taviranyitos', 'keyless')),
  elerhetoseg text not null default 'gyari' check (elerhetoseg in ('gyari', 'opcionalis')),
  -- ⚠️ Minden kulcstípus ELLENŐRIZENDŐ állapotban indul. Csak akkor
  --    válhat ellenőrzötté, ha a tulajdonos saját tapasztalatból
  --    megerősíti. Kitalált adat nem kerülhet ki ügyfél elé.
  allapot     text not null default 'ellenorizendo' check (allapot in ('ellenorizve', 'ellenorizendo')),
  add_key     integer,
  akl         integer,
  unique (generacio, tipus)
);

create index if not exists modellek_marka_idx on public.modellek (marka);
create index if not exists generaciok_modell_idx on public.generaciok (modell);
create index if not exists kulcsok_generacio_idx on public.kulcsok (generacio);

-- ---------------------------------------------------------------------------
--  3. Jogosultságok
-- ---------------------------------------------------------------------------
alter table public.profilok   enable row level security;
alter table public.alap_arak  enable row level security;
alter table public.markak     enable row level security;
alter table public.modellek   enable row level security;
alter table public.generaciok enable row level security;
alter table public.kulcsok    enable row level security;

-- Saját profil olvasása.
drop policy if exists "sajat profil" on public.profilok;
create policy "sajat profil" on public.profilok
  for select to authenticated
  using (felhasznalo = auth.uid() or public.az_admin());

-- Olvasni minden bejelentkezett felhasználó tud.
-- Írni csak az adminisztrátor.
do $$
declare t text;
begin
  foreach t in array array['alap_arak', 'markak', 'modellek', 'generaciok', 'kulcsok']
  loop
    execute format('drop policy if exists "olvasas" on public.%I', t);
    execute format(
      'create policy "olvasas" on public.%I for select to authenticated using (true)', t);

    execute format('drop policy if exists "iras" on public.%I', t);
    execute format(
      'create policy "iras" on public.%I for all to authenticated
         using (public.az_admin()) with check (public.az_admin())', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
--  4. Alapárak  —  a tulajdonos árai, forintban
-- ---------------------------------------------------------------------------
insert into public.alap_arak (tipus, add_key, akl) values
  ('mechanikus',    25000, null),
  ('taviranyitos',  45000, null),
  ('keyless',       60000, null)
on conflict (tipus) do nothing;

-- ===========================================================================
--  KÉSZ.
--
--  Ami még hátravan és a telepites.html leírja:
--   1. A két felhasználó létrehozása (Authentication → Users).
--   2. Mindkettőhöz egy sor a profilok táblába, szereppel:
--
--        insert into public.profilok (felhasznalo, szerep, nev)
--        values ('IDE-A-FELHASZNALO-AZONOSITOJA', 'admin', 'Marcell');
--
--   3. Az autóadatbázis feltöltése: ezt már az alkalmazás végzi, a
--      Beállítások képernyő „Autóadatbázis feltöltése" gombjával.
-- ===========================================================================
