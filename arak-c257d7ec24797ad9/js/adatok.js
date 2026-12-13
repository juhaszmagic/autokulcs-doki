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

import { SUPABASE_URL, SUPABASE_ANON_KEY, vanOnline, csakNezo } from "./beallitas.js";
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

/**
 * Határidő a hálózati műveletekre.
 *
 * ⚠️ Enélkül az alkalmazás örökre a „Betöltés…" feliratnál marad, ha az
 *    adatbázis nem válaszol (gyenge térerő, alvó projekt). A telefonon
 *    ez úgy néz ki, mintha elromlott volna. Megtörtént eset,
 *    2026-12-13. Inkább mutassuk a legutóbb letöltött árakat, vagy
 *    írjuk ki, hogy mi a teendő.
 */
const HATARIDO = 15000;

function hataridovel(igeret, ms = HATARIDO) {
  return Promise.race([
    igeret,
    new Promise((_, elutasit) =>
      setTimeout(() => elutasit(new Error("Az adatbázis nem válaszolt.")), ms),
    ),
  ]);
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

  /**
   * Online mód, belépés nélkül. A tulajdonos döntése: aki ismeri a
   * beállító linket, az használhatja. Jelszó tehát nincs, mindkét
   * telefon ugyanazt látja és szerkeszteni is tud.
   */
  allapot.belepve = true;
  allapot.szerep = csakNezo() ? "nezo" : "admin";
  allapot.email = "közös adatbázis";

  try {
    await hataridovel(adatokBetolt());
    allapot.offline = false;
  } catch (hiba) {
    // Nincs hálózat vagy alszik az adatbázis: a legutóbb letöltött
    // árakat mutatjuk, szerkesztés nélkül.
    if (offlineRaall()) return;
    throw hiba;
  }
}

/**
 * Egy tábla ÖSSZES sora, ezres adagokban.
 *
 * ⚠️ Ez nem kényelmi megoldás, hanem kötelező. A Supabase egy
 *    lekérdezésre alapból legfeljebb 1000 sort ad vissza. A
 *    kulcssorokból több van ennél, ezért egyetlen lekérdezéssel a
 *    lista vége egyszerűen hiányzott volna.
 *
 *    Megtörtént eset, 2026-12-11: a Peugeot 208-tól a lista végéig
 *    (a Renault is) nem látszott egyetlen ár sem, pedig az adatbázisban
 *    ott volt minden. Az alkalmazás csak az első ezer kulcssort kapta
 *    meg. A sorrend `id` szerint rögzített, különben az adagok
 *    átfedhetnék egymást.
 */
async function osszesSor(c, tabla, rendezo = "id") {
  const MERET = 1000;
  const ki = [];

  for (let eleje = 0; ; eleje += MERET) {
    const { data, error } = await c
      .from(tabla)
      .select("*")
      .order(rendezo)
      .range(eleje, eleje + MERET - 1);

    /**
     * ⚠️ A Supabase nem dob kivételt, ha nincs hálózat: hibával és üres
     * adattal tér vissza. Ha ezt nem néznénk meg, az alkalmazás
     * „kiürítené" a képernyőt, pedig csak a térerő hiányzik.
     */
    if (error) throw new Error(error.message || "Nem sikerült elérni az adatbázist.");

    ki.push(...(data ?? []));
    if (!data || data.length < MERET) return ki;
  }
}

async function adatokBetolt() {
  const c = await kliens();

  const [arak, markak, modellek, generaciok, kulcsok] = await Promise.all([
    osszesSor(c, "alap_arak", "tipus"),
    osszesSor(c, "markak"),
    osszesSor(c, "modellek"),
    osszesSor(c, "generaciok"),
    osszesSor(c, "kulcsok"),
  ]);

  // A sorrendet itt állítjuk be, mert a lekérdezés `id` szerint megy.
  const abc = (a, b) => String(a.nev).localeCompare(String(b.nev), "hu");
  markak.sort(abc);
  modellek.sort(abc);
  generaciok.sort((a, b) => a.tol - b.tol);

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
      ido: k.ido ?? null,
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
    await hataridovel(adatokBetolt());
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
      ido: kulcs.ido ?? null,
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
/*  Autóadatbázis feltöltése és pótlása                                */
/* ------------------------------------------------------------------ */

/**
 * Beszúrás kisebb adagokban, egy újrapróbálással.
 *
 * ⚠️ Megtörtént eset, 2026-12-11: az első feltöltéskor a kulcssorok
 *    1000-es adagokban mentek fel, és a második adag elveszett. A
 *    Peugeot 208-tól a lista végéig (a Renault is) ár nélkül maradt
 *    minden autó. Azóta kisebb adagok mennek, hiba esetén újra
 *    próbáljuk, és ha úgy sem megy, szólunk a felületen.
 */
async function kotegeltBeszuras(c, tabla, sorok, oszlopok, halad, szoveg) {
  const MERET = 250;
  const eredmeny = [];

  for (let i = 0; i < sorok.length; i += MERET) {
    const resz = sorok.slice(i, i + MERET);
    let valasz = await c.from(tabla).insert(resz).select(oszlopok);
    if (valasz.error) valasz = await c.from(tabla).insert(resz).select(oszlopok);
    if (valasz.error) throw new Error(`${szoveg}: ${valasz.error.message}`);
    eredmeny.push(...(valasz.data ?? []));
    halad(`${szoveg} ${Math.min(i + MERET, sorok.length)} / ${sorok.length}`);
  }

  return eredmeny;
}

/**
 * Összeveti a beépített autólistát a közös adatbázissal, és CSAK a
 * hiányzókat szúrja be. Semmit nem ír felül és nem töröl, tehát a
 * tulajdonos saját árait, megjegyzéseit és ellenőrzött jelöléseit nem
 * bántja. Üres adatbázison ugyanez a művelet a teljes feltöltés.
 *
 * @param {(szoveg: string) => void} halad  visszajelzés a felületnek
 */
export async function potlas(halad) {
  if (allapot.mod !== "online") {
    return { ok: false, uzenet: "Ehhez előbb be kell kapcsolni a közös adatbázist." };
  }
  if (allapot.szerep !== "admin") {
    return { ok: false, uzenet: "Ehhez szerkesztői link kell." };
  }

  const c = await kliens();

  try {
    halad("Adatbázis beolvasása…");
    await adatokBetolt();

    const forras = epitsAdatokat();

    /* ---- márkák ---- */
    const markaId = new Map(allapot.markak.map((m) => [m.nev, m.id]));
    const ujMarkak = forras.filter((m) => !markaId.has(m.nev)).map((m) => ({ nev: m.nev }));
    if (ujMarkak.length) {
      const sorok = await kotegeltBeszuras(c, "markak", ujMarkak, "id, nev", halad, "Márkák");
      for (const sor of sorok) markaId.set(sor.nev, sor.id);
    }

    /* ---- modellek ---- */
    const modellId = new Map();
    for (const m of allapot.markak) {
      for (const o of m.modellek) modellId.set(`${m.id}|${o.nev}`, o.id);
    }
    const ujModellek = [];
    for (const m of forras) {
      const mid = markaId.get(m.nev);
      for (const o of m.modellek) {
        if (!modellId.has(`${mid}|${o.nev}`)) ujModellek.push({ marka: mid, nev: o.nev });
      }
    }
    if (ujModellek.length) {
      const sorok = await kotegeltBeszuras(c, "modellek", ujModellek, "id, marka, nev", halad, "Modellek");
      for (const sor of sorok) modellId.set(`${sor.marka}|${sor.nev}`, sor.id);
    }

    /* ---- generációk ---- */
    const genId = new Map();
    const genKulcsai = new Map();
    for (const m of allapot.markak) {
      for (const o of m.modellek) {
        for (const g of o.generaciok) {
          genId.set(`${o.id}|${g.nev}|${g.tol}`, g.id);
          genKulcsai.set(g.id, new Set(g.kulcsok.map((k) => k.tipus)));
        }
      }
    }
    const ujGeneraciok = [];
    for (const m of forras) {
      const mid = markaId.get(m.nev);
      for (const o of m.modellek) {
        const oid = modellId.get(`${mid}|${o.nev}`);
        for (const g of o.generaciok) {
          if (!genId.has(`${oid}|${g.nev}|${g.tol}`)) {
            ujGeneraciok.push({ modell: oid, nev: g.nev, tol: g.tol, ig: g.ig, megjegyzes: "" });
          }
        }
      }
    }
    if (ujGeneraciok.length) {
      const sorok = await kotegeltBeszuras(
        c, "generaciok", ujGeneraciok, "id, modell, nev, tol", halad, "Generációk",
      );
      for (const sor of sorok) {
        genId.set(`${sor.modell}|${sor.nev}|${sor.tol}`, sor.id);
        genKulcsai.set(sor.id, new Set());
      }
    }

    /* ---- kulcssorok ---- */
    const ujKulcsok = [];
    for (const m of forras) {
      const mid = markaId.get(m.nev);
      for (const o of m.modellek) {
        const oid = modellId.get(`${mid}|${o.nev}`);
        for (const g of o.generaciok) {
          const gid = genId.get(`${oid}|${g.nev}|${g.tol}`);
          const megvan = genKulcsai.get(gid) ?? new Set();
          for (const k of g.kulcsok) {
            if (megvan.has(k.tipus)) continue;
            ujKulcsok.push({
              generacio: gid,
              tipus: k.tipus,
              elerhetoseg: k.elerhetoseg,
              allapot: "ellenorizendo",
              add_key: null,
              akl: null,
              ido: null,
            });
          }
        }
      }
    }
    if (ujKulcsok.length) {
      await kotegeltBeszuras(c, "kulcsok", ujKulcsok, "id", halad, "Kulcstípusok");
    }

    halad("Adatok újratöltése…");
    await adatokBetolt();

    const semmi = !ujMarkak.length && !ujModellek.length && !ujGeneraciok.length && !ujKulcsok.length;
    return {
      ok: true,
      uzenet: semmi
        ? "Az adatbázis teljes, nem hiányzott semmi."
        : `Pótolva: ${ujMarkak.length} márka, ${ujModellek.length} modell, ` +
          `${ujGeneraciok.length} generáció, ${ujKulcsok.length} kulcssor.`,
    };
  } catch (hiba) {
    return {
      ok: false,
      uzenet: `${hiba.message}. Próbálja újra, a már feltöltött részt nem kezdi elölről.`,
    };
  }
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
