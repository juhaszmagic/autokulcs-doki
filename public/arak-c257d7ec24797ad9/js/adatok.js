/**
 * ============================================================================
 *  ADATRÉTEG
 * ============================================================================
 *
 *  Egy helyen kezeli, hogy az adatok honnan jönnek:
 *
 *   • ONLINE mód: Supabase. Mindkét telefon ugyanazt látja, az árak
 *     azonnal frissülnek a másik készüléken is.
 *   • BEMUTATÓ mód: ha nincs beállítva a Supabase, az alkalmazás a
 *     beépített autólistával indul és a módosításokat a telefon saját
 *     tárhelyén tartja. Így kipróbálható, mielőtt bármit regisztrálna.
 *
 *  A felület (main.js) nem tudja, melyik van: ugyanazokat a
 *  függvényeket hívja.
 * ============================================================================
 */

import { SUPABASE_URL, SUPABASE_ANON_KEY, vanOnline } from "./beallitas.js";
import { epitsAdatokat, ALAP_ARAK } from "../adatok/autok.js";

const TAR_KULCS = "autokulcsdoki.arak.v1";

export const allapot = {
  mod: vanOnline() ? "online" : "bemutato",
  belepve: false,
  szerep: "nezo", // "admin" vagy "nezo"
  email: "",
  markak: [],
  alapArak: structuredClone(ALAP_ARAK),
  /** Igaz, ha nincs hálózat és a legutóbb letöltött árakat mutatjuk. */
  offline: false,
  hiba: "",
};

/* ------------------------------------------------------------------ */
/*  Supabase kliens, csak online módban                                */
/* ------------------------------------------------------------------ */

let sb = null;

async function kliens() {
  if (sb) return sb;
  /**
   * A könyvtár az alkalmazás mellett van (js/supabase.js), nem külső
   * címről jön: így térerő nélkül is elindul. Csak akkor töltjük be,
   * amikor tényleg kell, tehát bemutató módban egyáltalán nem.
   */
  const { createClient } = await import("./supabase.js");
  sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return sb;
}

/* ------------------------------------------------------------------ */
/*  Helyi tárolás (bemutató mód)                                       */
/* ------------------------------------------------------------------ */

function helyiBetolt() {
  try {
    const nyers = localStorage.getItem(TAR_KULCS);
    if (nyers) {
      const adat = JSON.parse(nyers);
      if (adat?.markak?.length) return adat;
    }
  } catch {
    /* sérült tároló: új adatokkal indulunk */
  }
  return { markak: epitsAdatokat(), alapArak: structuredClone(ALAP_ARAK) };
}

function helyiMent() {
  try {
    localStorage.setItem(
      TAR_KULCS,
      JSON.stringify({ markak: allapot.markak, alapArak: allapot.alapArak }),
    );
  } catch {
    /* tele a tároló: a munkamenet attól még működik */
  }
}

/* ------------------------------------------------------------------ */
/*  Hálózat nélküli használat (online módban)                          */
/* ------------------------------------------------------------------ */

/**
 * A tulajdonos gyakran egy parkolóházban vagy egy udvaron áll, ahol
 * nincs térerő. Ezért online módban is eltesszük a telefonra a
 * legutóbb letöltött árakat és ha nincs hálózat, azokat mutatjuk.
 *
 * Ilyenkor a szerkesztés ki van kapcsolva: amit nem tudnánk elküldeni
 * a közös adatbázisba, azt jobb be sem engedni, mert a kolléga
 * telefonján úgysem jelenne meg.
 */
const GYORSITOTAR = "autokulcsdoki.utolso.v1";

function gyorsitotarMent() {
  try {
    localStorage.setItem(
      GYORSITOTAR,
      JSON.stringify({
        markak: allapot.markak,
        alapArak: allapot.alapArak,
        email: allapot.email,
        mentve: new Date().toISOString(),
      }),
    );
  } catch {
    /* tele a tároló: a munkamenet attól még működik */
  }
}

function gyorsitotarBetolt() {
  try {
    const nyers = localStorage.getItem(GYORSITOTAR);
    const adat = nyers ? JSON.parse(nyers) : null;
    return adat?.markak?.length ? adat : null;
  } catch {
    return null;
  }
}

/** Igaz, ha sikerült a legutóbb letöltött adatokkal elindulni. */
function offlineRaall() {
  const adat = gyorsitotarBetolt();
  if (!adat) return false;
  allapot.markak = adat.markak;
  allapot.alapArak = adat.alapArak;
  allapot.email = adat.email ?? "";
  allapot.szerep = "nezo";
  allapot.belepve = true;
  allapot.offline = true;
  return true;
}

/* ------------------------------------------------------------------ */
/*  Betöltés                                                           */
/* ------------------------------------------------------------------ */

export async function indulas() {
  if (allapot.mod === "bemutato") {
    const adat = helyiBetolt();
    allapot.markak = adat.markak;
    allapot.alapArak = adat.alapArak;
    allapot.belepve = true;
    allapot.szerep = "admin"; // bemutató módban kipróbálható a szerkesztés is
    allapot.email = "bemutató";
    return;
  }

  const c = await kliens();

  let vanMunkamenet = false;
  try {
    const { data } = await c.auth.getSession();
    vanMunkamenet = Boolean(data?.session);
  } catch {
    vanMunkamenet = false;
  }

  if (!vanMunkamenet) {
    // Lejárt vagy frissíthetetlen munkamenet térerő nélkül: ha van
    // korábbi letöltés, azt mutatjuk, különben jön a belépés.
    if (!navigator.onLine) offlineRaall();
    return;
  }

  try {
    await belepesUtan();
  } catch (hiba) {
    if (offlineRaall()) return;
    throw hiba;
  }
}

export async function belepes(email, jelszo) {
  if (allapot.mod === "bemutato") return { ok: true };
  const c = await kliens();
  const { error } = await c.auth.signInWithPassword({ email, password: jelszo });
  if (error) {
    /**
     * Ha a hiba abból jön, hogy nem sikerült elérni a szervert, azt ne
     * hívjuk rossz jelszónak: a tulajdonos a jelszavát kezdené
     * keresgélni, pedig csak a térerő hiányzik.
     */
    const halozati =
      !navigator.onLine ||
      error.name === "AuthRetryableFetchError" ||
      error.status === 0 ||
      /fetch|network/i.test(error.message ?? "");
    return {
      ok: false,
      uzenet: halozati
        ? "Nem sikerült elérni az adatbázist. Ellenőrizze a térerőt."
        : "Hibás e-mail cím vagy jelszó.",
    };
  }
  await belepesUtan();
  return { ok: true };
}

export async function kilepes() {
  if (allapot.mod === "bemutato") return;
  const c = await kliens();
  await c.auth.signOut();
  allapot.belepve = false;
  allapot.markak = [];
}

async function belepesUtan() {
  const c = await kliens();
  const { data: user, error } = await c.auth.getUser();
  if (error || !user?.user) {
    throw new Error("Nem sikerült elérni az adatbázist.");
  }
  allapot.email = user.user.email ?? "";

  const { data: profil } = await c
    .from("profilok")
    .select("szerep")
    .eq("felhasznalo", user.user.id)
    .maybeSingle();

  allapot.szerep = profil?.szerep === "admin" ? "admin" : "nezo";
  allapot.belepve = true;
  allapot.offline = false;
  await adatokBetolt();
}

async function adatokBetolt() {
  const c = await kliens();

  const valaszok = await Promise.all([
    c.from("alap_arak").select("*"),
    c.from("markak").select("*").order("nev"),
    c.from("modellek").select("*").order("nev"),
    c.from("generaciok").select("*").order("tol"),
    c.from("kulcsok").select("*"),
  ]);

  /**
   * ⚠️ A Supabase nem dob kivételt, ha nincs hálózat: minden lekérdezés
   * hibával és üres adattal tér vissza. Ha ezt nem néznénk meg, az
   * alkalmazás „kiürítené" a képernyőt, pedig csak a térerő hiányzik.
   */
  const hibas = valaszok.find((v) => v.error);
  if (hibas) throw new Error(hibas.error.message || "Nem sikerült elérni az adatbázist.");

  const [{ data: arak }, { data: markak }, { data: modellek }, { data: generaciok }, { data: kulcsok }] =
    valaszok;

  if (arak?.length) {
    for (const sor of arak) {
      allapot.alapArak[sor.tipus] = { addKey: sor.add_key, akl: sor.akl };
    }
  }

  const kulcsokGen = new Map();
  for (const k of kulcsok ?? []) {
    const lista = kulcsokGen.get(k.generacio) ?? [];
    lista.push({
      id: k.id,
      tipus: k.tipus,
      elerhetoseg: k.elerhetoseg,
      allapot: k.allapot,
      addKey: k.add_key,
      akl: k.akl,
    });
    kulcsokGen.set(k.generacio, lista);
  }

  const genModell = new Map();
  for (const g of generaciok ?? []) {
    const lista = genModell.get(g.modell) ?? [];
    lista.push({
      id: g.id,
      nev: g.nev,
      tol: g.tol,
      ig: g.ig,
      megjegyzes: g.megjegyzes ?? "",
      kulcsok: kulcsokGen.get(g.id) ?? [],
    });
    genModell.set(g.modell, lista);
  }

  const modellMarka = new Map();
  for (const m of modellek ?? []) {
    const lista = modellMarka.get(m.marka) ?? [];
    lista.push({ id: m.id, nev: m.nev, generaciok: genModell.get(m.id) ?? [] });
    modellMarka.set(m.marka, lista);
  }

  allapot.markak = (markak ?? []).map((m) => ({
    id: m.id,
    nev: m.nev,
    modellek: modellMarka.get(m.id) ?? [],
  }));

  // Hogy térerő nélkül is legyen mit mutatni.
  gyorsitotarMent();
}

/**
 * Újratöltés a közös adatbázisból. Ha épp nincs hálózat, marad, ami a
 * képernyőn van: ilyenkor nem hibát írunk ki, csak jelezzük a sávban.
 */
export async function ujratolt() {
  if (allapot.mod !== "online") return;
  try {
    await adatokBetolt();
    allapot.offline = false;
  } catch {
    allapot.offline = true;
  }
}

/* ------------------------------------------------------------------ */
/*  Mentés                                                             */
/* ------------------------------------------------------------------ */

/** Egy kulcssor módosítása (ár, állapot, elérhetőség). */
export async function kulcsMentes(generacio, kulcs, valtozas) {
  Object.assign(kulcs, valtozas);

  if (allapot.mod === "bemutato") {
    helyiMent();
    return { ok: true };
  }

  const c = await kliens();
  const { error } = await c
    .from("kulcsok")
    .update({
      elerhetoseg: kulcs.elerhetoseg,
      allapot: kulcs.allapot,
      add_key: kulcs.addKey,
      akl: kulcs.akl,
    })
    .eq("id", kulcs.id);

  return error ? { ok: false, uzenet: error.message } : { ok: true };
}

/** Megjegyzés mentése egy generációhoz. */
export async function megjegyzesMentes(generacio, szoveg) {
  generacio.megjegyzes = szoveg;

  if (allapot.mod === "bemutato") {
    helyiMent();
    return { ok: true };
  }

  const c = await kliens();
  const { error } = await c
    .from("generaciok")
    .update({ megjegyzes: szoveg })
    .eq("id", generacio.id);

  return error ? { ok: false, uzenet: error.message } : { ok: true };
}

/** Alapárak mentése. */
export async function alapArMentes(tipus, mezo, ertek) {
  allapot.alapArak[tipus][mezo] = ertek;

  if (allapot.mod === "bemutato") {
    helyiMent();
    return { ok: true };
  }

  const c = await kliens();
  const { error } = await c.from("alap_arak").upsert({
    tipus,
    add_key: allapot.alapArak[tipus].addKey,
    akl: allapot.alapArak[tipus].akl,
  });

  return error ? { ok: false, uzenet: error.message } : { ok: true };
}

/* ------------------------------------------------------------------ */
/*  Autóadatbázis feltöltése az online adatbázisba                     */
/* ------------------------------------------------------------------ */

/**
 * Egyszeri művelet: a beépített autólistát feltölti a Supabase-be.
 * Csak akkor fut le, ha az adatbázis még üres, tehát véletlenül sem
 * írja felül a tulajdonos saját, kézzel javított adatait.
 *
 * @param {(szoveg: string) => void} halad  visszajelzés a felületnek
 */
export async function feltoltes(halad) {
  if (allapot.mod !== "online") {
    return { ok: false, uzenet: "Ehhez előbb be kell állítani az online adatbázist." };
  }
  if (allapot.szerep !== "admin") {
    return { ok: false, uzenet: "Ehhez adminisztrátori belépés kell." };
  }

  const c = await kliens();
  const { count } = await c.from("markak").select("id", { count: "exact", head: true });
  if (count > 0) {
    return {
      ok: false,
      uzenet: `Az adatbázisban már van ${count} márka. A feltöltés csak üres adatbázisba megy, nehogy felülírja a saját adatait.`,
    };
  }

  const forras = epitsAdatokat();

  halad("Márkák feltöltése…");
  const { data: markaSorok, error: h1 } = await c
    .from("markak")
    .insert(forras.map((m) => ({ nev: m.nev })))
    .select("id, nev");
  if (h1) return { ok: false, uzenet: h1.message };

  const markaId = new Map(markaSorok.map((s) => [s.nev, s.id]));

  halad("Modellek feltöltése…");
  const modellBe = [];
  for (const m of forras) {
    for (const o of m.modellek) {
      modellBe.push({ marka: markaId.get(m.nev), nev: o.nev, _gen: o.generaciok });
    }
  }
  const { data: modellSorok, error: h2 } = await c
    .from("modellek")
    .insert(modellBe.map(({ marka, nev }) => ({ marka, nev })))
    .select("id, marka, nev");
  if (h2) return { ok: false, uzenet: h2.message };

  // A visszakapott sorok sorrendje nem garantált, ezért kulcsoljuk.
  const modellId = new Map(modellSorok.map((s) => [`${s.marka}|${s.nev}`, s.id]));

  halad("Generációk feltöltése…");
  const genBe = [];
  for (const m of forras) {
    for (const o of m.modellek) {
      const mid = modellId.get(`${markaId.get(m.nev)}|${o.nev}`);
      for (const g of o.generaciok) {
        genBe.push({ modell: mid, nev: g.nev, tol: g.tol, ig: g.ig, megjegyzes: "", _kulcsok: g.kulcsok });
      }
    }
  }

  const genId = new Map();
  for (let i = 0; i < genBe.length; i += 500) {
    const resz = genBe.slice(i, i + 500);
    const { data, error } = await c
      .from("generaciok")
      .insert(resz.map(({ modell, nev, tol, ig, megjegyzes }) => ({ modell, nev, tol, ig, megjegyzes })))
      .select("id, modell, nev, tol");
    if (error) return { ok: false, uzenet: error.message };
    for (const s of data) genId.set(`${s.modell}|${s.nev}|${s.tol}`, s.id);
    halad(`Generációk feltöltése… ${Math.min(i + 500, genBe.length)} / ${genBe.length}`);
  }

  halad("Kulcstípusok feltöltése…");
  const kulcsBe = [];
  for (const g of genBe) {
    const gid = genId.get(`${g.modell}|${g.nev}|${g.tol}`);
    for (const k of g._kulcsok) {
      kulcsBe.push({
        generacio: gid,
        tipus: k.tipus,
        elerhetoseg: k.elerhetoseg,
        allapot: "ellenorizendo",
        add_key: null,
        akl: null,
      });
    }
  }
  for (let i = 0; i < kulcsBe.length; i += 1000) {
    const { error } = await c.from("kulcsok").insert(kulcsBe.slice(i, i + 1000));
    if (error) return { ok: false, uzenet: error.message };
    halad(`Kulcstípusok feltöltése… ${Math.min(i + 1000, kulcsBe.length)} / ${kulcsBe.length}`);
  }

  halad("Kész, adatok újratöltése…");
  await adatokBetolt();
  return { ok: true, uzenet: `Feltöltve: ${forras.length} márka, ${genBe.length} generáció.` };
}

/* ------------------------------------------------------------------ */
/*  Mentés fájlba, visszatöltés                                        */
/* ------------------------------------------------------------------ */

export function mentesFajlba() {
  const adat = {
    verzio: 1,
    keszult: new Date().toISOString(),
    alapArak: allapot.alapArak,
    markak: allapot.markak,
  };
  const blob = new Blob([JSON.stringify(adat, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const d = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `autokulcs-doki-arak-${d}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Biztonsági mentés visszatöltése. Ez az ellenpárja a mentésnek: ha a
 * telefonról bármiért eltűnnének az adatok (törölt alkalmazás, új
 * telefon), ebből állnak vissza.
 *
 * ⚠️ Felülírja a jelenlegi adatokat, ezért a felület rákérdez.
 */
export async function visszatoltes(fajl) {
  if (allapot.mod !== "bemutato") {
    return {
      ok: false,
      uzenet: "A közös adatbázisba visszatölteni csak segítséggel lehet, szóljon.",
    };
  }

  let adat;
  try {
    adat = JSON.parse(await fajl.text());
  } catch {
    return { ok: false, uzenet: "Ez a fájl nem biztonsági mentés." };
  }

  if (!adat?.markak?.length) {
    return { ok: false, uzenet: "A fájlban nincsenek autók." };
  }

  allapot.markak = adat.markak;
  if (adat.alapArak) allapot.alapArak = adat.alapArak;
  helyiMent();

  const db = adat.markak.length;
  return { ok: true, uzenet: `Visszatöltve, ${db} márka.` };
}

/** CSV az árakról, Excelben is megnyitható. */
export function csvExport() {
  const sorok = [["Márka", "Modell", "Generáció", "Évtől", "Évig", "Kulcstípus", "Elérhetőség", "Állapot", "Add Key (Ft)", "AKL (Ft)", "Megjegyzés"]];

  for (const m of allapot.markak) {
    for (const o of m.modellek) {
      for (const g of o.generaciok) {
        for (const k of g.kulcsok) {
          sorok.push([
            m.nev, o.nev, g.nev, g.tol, g.ig ?? "",
            k.tipus, k.elerhetoseg, k.allapot,
            k.addKey ?? allapot.alapArak[k.tipus]?.addKey ?? "",
            k.akl ?? allapot.alapArak[k.tipus]?.akl ?? "",
            (g.megjegyzes || "").replace(/[\r\n]+/g, " "),
          ]);
        }
      }
    }
  }

  const csv = sorok
    .map((s) => s.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";"))
    .join("\r\n");

  // BOM, hogy az Excel az ékezeteket is jól nyissa meg
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `autokulcs-doki-arak-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
