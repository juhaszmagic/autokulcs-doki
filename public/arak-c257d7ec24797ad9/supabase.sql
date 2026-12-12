-- ===========================================================================
--  AUTÓKULCS DOKI, ÁRKERESŐ  ·  adatbázis
-- ===========================================================================
--
--  Ezt a teljes szöveget egyben kell bemásolni a Supabase SQL Editorába
--  és lefuttatni. A telepites.html útmutató leírja, hol van ez.
--
--  Mit csinál:
--   • létrehozza a táblákat az autóknak, a kulcstípusoknak és az áraknak,
--   • beállítja, hogy az alkalmazás olvasni és írni is tudjon,
--   • beírja a három alapárat.
--
--  ⚠️ Kétszer is lefuttatható, nem csinál kárt.
--
--  ⚠️ BELÉPÉS NÉLKÜLI HASZNÁLAT
--  A tulajdonos döntése szerint az alkalmazásban nincs jelszó: aki
--  ismeri a beállító linket, az látja és szerkeszti is az árakat. Ezért
--  a linket csak a tulajdonos és a kollégája kapja meg. A link és benne
--  a kulcs SEHOL nem kerül nyilvános helyre.
-- ===========================================================================

-- ---------------------------------------------------------------------------
--  1. Táblák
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
  -- Mennyi idő, amíg elkészül. Üres, amíg a tulajdonos nem választ.
  ido         text check (ido in ('25perc', '1ora', '1_2ora')),
  unique (generacio, tipus)
);

-- A korábban létrehozott adatbázisba is bekerül az idő oszlop.
alter table public.kulcsok add column if not exists ido text;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'kulcsok_ido_check'
  ) then
    alter table public.kulcsok
      add constraint kulcsok_ido_check check (ido in ('25perc', '1ora', '1_2ora'));
  end if;
end $$;

create index if not exists modellek_marka_idx on public.modellek (marka);
create index if not exists generaciok_modell_idx on public.generaciok (modell);
create index if not exists kulcsok_generacio_idx on public.kulcsok (generacio);

-- ---------------------------------------------------------------------------
--  2. Hozzáférés
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['alap_arak', 'markak', 'modellek', 'generaciok', 'kulcsok']
  loop
    execute format('alter table public.%I enable row level security', t);

    execute format('drop policy if exists "arkereso" on public.%I', t);
    execute format(
      'create policy "arkereso" on public.%I for all to anon, authenticated
         using (true) with check (true)', t);

    execute format('grant select, insert, update, delete on public.%I to anon, authenticated', t);
  end loop;
end $$;

grant usage on schema public to anon, authenticated;

-- ---------------------------------------------------------------------------
--  3. Alapárak  ·  a tulajdonos árai, forintban
-- ---------------------------------------------------------------------------
insert into public.alap_arak (tipus, add_key, akl) values
  ('mechanikus',    25000, null),
  ('taviranyitos',  45000, null),
  ('keyless',       60000, null)
on conflict (tipus) do nothing;

-- ===========================================================================
--  KÉSZ.
--
--  Ami még hátravan, és a telepites.html leírja:
--   1. A projekt két adatának beillesztése az alkalmazás Beállítások
--      képernyőjén (cím és nyilvános kulcs).
--   2. Az autóadatbázis feltöltése: ezt már az alkalmazás végzi, a
--      „Autóadatbázis feltöltése" gombbal.
--   3. A beállító link elküldése a kollégának.
-- ===========================================================================
