/**
 * ============================================================================
 *  AUTÓKULCS DOKI, ÁRKERESŐ  —  felület
 * ============================================================================
 *
 *  Egyetlen cél: telefonálás közben, néhány másodperc alatt meglegyen a
 *  keresett autóhoz tartozó ár. Ezért a kereső mező azonnal fókuszban
 *  van és gépelés közben szűr.
 * ============================================================================
 */

import {
  allapot,
  indulas,
  ujratolt,
  kulcsMentes,
  megjegyzesMentes,
  alapArMentes,
  mentesFajlba,
  csvExport,
  visszatoltes,
  potlas,
} from "./adatok.js";
import { KULCS_NEVEK, KULCS_SORREND, darabszam } from "../adatok/autok.js";
import {
  kapcsolatMentes,
  kapcsolatTorles,
  helyiBeallitas,
  beallitoLink,
  csakNezo,
  SUPABASE_URL,
} from "./beallitas.js";

/**
 * Az alkalmazás változatszáma. A Beállítások képernyőn látszik, hogy
 * telefonos segítségnél egyértelmű legyen, melyik változat fut.
 * Frissítéskor a `sw.js` VERZIO sorával együtt kell növelni.
 */
const VALTOZAT = "v17";

const $ = (s) => document.querySelector(s);
const app = $("#app");

let nezet = { nev: "kereses", adat: null };
let kereses = "";

/** Mely kártyákon van nyitva a szerkesztő. Újrarajzolás után is nyitva marad. */
const nyitottSzerkesztok = new Set();

/** Mely autóknál mutatjuk meg az elrejtett kulcsfajtákat is. */
const mutatottRejtettek = new Set();

/* ------------------------------------------------------------------ */
/*  Segédek                                                            */
/* ------------------------------------------------------------------ */

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );

const ft = (n) =>
  n == null || n === "" ? null : `${Number(n).toLocaleString("hu-HU")} Ft`;

const evek = (g) => `${g.tol}${g.ig ? `–${g.ig}` : "–"}`;

/** Ékezetek nélküli, kisbetűs alak a kereséshez. */
const norm = (s) =>
  String(s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

/**
 * Szerkeszteni csak adminisztrátorként és csak hálózattal lehet. Amit
 * nem tudnánk elküldeni a közös adatbázisba, azt be sem engedjük: a
 * kolléga telefonján úgysem jelenne meg.
 */
const admin = () => allapot.szerep === "admin" && !allapot.offline;

/** Ugyanaz, csak beszédesebb néven ott, ahol a szerkesztésről van szó. */
const szerkeszthet = admin;

/**
 * Visszajelzés mentés után.
 *
 * Nincs mentés gomb: ami beírt, az magától megy el az adatbázisba.
 * Ezért kell látni is, hogy megtörtént. A sikeres mentés egy rövid
 * zöld jelzés, a sikertelen pedig piros és tovább marad kint, mert
 * azzal dolga van: némán nem veszhet el egy átírt ár.
 */
function mentesJelzes(valasz) {
  if (!valasz) return;
  let sav = document.getElementById("mentes-jelzes");
  if (!sav) {
    sav = document.createElement("div");
    sav.id = "mentes-jelzes";
    document.body.appendChild(sav);
  }
  if (valasz.ok) {
    sav.className = "siker";
    sav.textContent = "✓ Mentve";
  } else {
    sav.className = "hiba";
    sav.textContent = `Nem sikerült menteni: ${valasz.uzenet ?? "nincs kapcsolat"}`;
  }
  clearTimeout(sav._ido);
  sav._ido = setTimeout(() => sav.remove(), valasz.ok ? 1600 : 6000);
}

/* ------------------------------------------------------------------ */
/*  Keresés                                                            */
/* ------------------------------------------------------------------ */

/**
 * Szabad szöveges keresés. Minden szó külön feltétel, a szám pedig
 * évjáratként is számít: „golf 2015" → Golf, ami 2015-ben készült.
 */
function talalatok(szoveg) {
  const szavak = norm(szoveg).split(/\s+/).filter(Boolean);
  if (!szavak.length) return [];

  const evSzavak = szavak.filter((sz) => /^(19|20)\d{2}$/.test(sz)).map(Number);
  const szoSzavak = szavak.filter((sz) => !/^(19|20)\d{2}$/.test(sz));

  const ki = [];
  for (const m of allapot.markak) {
    for (const o of m.modellek) {
      for (const g of o.generaciok) {
        const teljes = norm(`${m.nev} ${o.nev} ${g.nev}`);
        const szoOk = szoSzavak.every((sz) => teljes.includes(sz));
        const evOk = evSzavak.every((ev) => ev >= g.tol && ev <= (g.ig ?? 2100));
        if (szoOk && evOk) ki.push({ marka: m, modell: o, gen: g });
      }
    }
  }
  return ki.slice(0, 60);
}

/* ------------------------------------------------------------------ */
/*  Megjelenítés: árblokk                                              */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/*  Kulcsrajzok                                                        */
/* ------------------------------------------------------------------ */

/**
 * Rajz a három kulcsfajtáról, hogy ránézésre látszódjon, melyikről van
 * szó. Szándékosan rajz és nem fotó: egy konkrét autóhoz tartozó
 * valódi kulcsfotót csak akkor tehetünk ki, ha az a mi munkánkról
 * készült. Egy netről szedett, esetleg más típushoz tartozó fotó
 * rosszabb a semminél, mert félrevezetné a telefonáló ügyfelet.
 *
 * Ha a tulajdonos lefotózza a kulcsokat, ezek a rajzok lecserélhetők
 * a saját fotóira.
 */
const KULCS_RAJZOK = {
  /* Hagyományos kulcs: kerek fej, fogazott szár, gomb nélkül. */
  mechanikus: `
    <circle cx="14" cy="24" r="8.5"/>
    <circle cx="14" cy="24" r="3"/>
    <path d="M22.5 24H42"/>
    <path d="M34 24v5"/>
    <path d="M39 24v6.5"/>`,
  /* Távirányítós kulcs: gombos fej, kihajtott szár. */
  taviranyitos: `
    <rect x="5" y="13" width="21" height="22" rx="5"/>
    <circle cx="15.5" cy="20" r="2.2"/>
    <circle cx="15.5" cy="28" r="2.2"/>
    <path d="M26 24h16"/>
    <path d="M35 24v5"/>
    <path d="M40 24v6.5"/>`,
  /* Keyless: szár nélküli, gombos távirányító. */
  keyless: `
    <rect x="13" y="7" width="22" height="34" rx="8"/>
    <path d="M24 7V4"/>
    <circle cx="24" cy="17" r="2.4"/>
    <circle cx="24" cy="24" r="2.4"/>
    <circle cx="24" cy="31" r="2.4"/>`,
};

function kulcsRajz(tipus) {
  const alak = KULCS_RAJZOK[tipus];
  if (!alak) return "";
  return `<svg class="kulcs-rajz" viewBox="0 0 48 48" aria-hidden="true"
    fill="none" stroke="currentColor" stroke-width="2.4"
    stroke-linecap="round" stroke-linejoin="round">${alak}</svg>`;
}

/**
 * Elrejtett kulcsfajta: a tulajdonos 0-t írt az Add Key mezőbe.
 *
 * Ez a jelzés arra, hogy az a kulcsfajta ahhoz az autóhoz nem való,
 * tehát ne is jelenjen meg. Nem törlés: a sor az adatbázisban marad,
 * és a kártya alján egy gombbal bármikor újra elővehető.
 */
const rejtett = (k) => k.addKey === 0 && (k.akl === 0 || k.akl == null);

/**
 * Mennyi idő, amíg elkészül.
 *
 * A tulajdonos választ a három közül, egy koppintással. A kollégája
 * már csak a kiválasztottat látja, és ha még nincs kiválasztva,
 * kérdőjelet: így nem mond véletlenül rosszat az ügyfélnek.
 */
const IDOK = [
  ["25perc", "25 perc"],
  ["1ora", "1 óra"],
  ["1_2ora", "1–2 óra"],
];

const idoNeve = (kod) => IDOK.find(([k]) => k === kod)?.[1] ?? null;

function idoSor(g, k) {
  const azon = `data-gen="${esc(g.id)}" data-kulcs="${esc(k.id ?? k.tipus)}"`;

  if (!szerkeszthet()) {
    const nev = idoNeve(k.ido);
    return `
      <p class="ido-sor">
        <span class="ido-cimke">Idő amíg elkészül:</span>
        <span class="ido-ertek${nev ? "" : " ures"}">${nev ?? "?"}</span>
      </p>`;
  }

  return `
    <div class="ido-sor">
      <span class="ido-cimke">Idő amíg elkészül:</span>
      <span class="ido-gombok">
        ${IDOK.map(
          ([kod, nev]) => `
          <button class="ido-gomb${k.ido === kod ? " valasztott" : ""}"
                  data-ido="${kod}" ${azon}>
            ${k.ido === kod ? "✓ " : ""}${nev}
          </button>`,
        ).join("")}
      </span>
    </div>`;
}

/** Szám szóközös alakban, Ft nélkül: 45 000 */
const szam = (n) =>
  n == null || n === "" ? "" : Number(n).toLocaleString("hu-HU");

/**
 * Egy kulcstípus sora az árakkal.
 *
 * Szerkeszthető módban az árak maguk a beírómezők: nincs külön
 * szerkesztő képernyő, rákoppint a számra és átírja. A címkék
 * (ellenőrizve, felszereltségfüggő) ugyanígy koppintásra váltanak.
 */
function arSor(g, k) {
  const sajatAdd = k.addKey != null;
  const sajatAkl = k.akl != null;
  const addErtek = k.addKey ?? allapot.alapArak[k.tipus]?.addKey;
  const aklErtek = k.akl ?? allapot.alapArak[k.tipus]?.akl;
  const ellenorizendo = k.allapot !== "ellenorizve";
  const azon = `data-gen="${esc(g.id)}" data-kulcs="${esc(k.id ?? k.tipus)}"`;

  const doboz = (cimke, ertek, sajat, osztaly, uresSzoveg) =>
    szerkeszthet()
      ? `<label class="ar-doboz">
           <span class="ar-cimke">${cimke}${sajat ? "" : ertek != null ? " · alapár" : ""}</span>
           <input class="ar-szam ar-mezo ${osztaly}" type="text" inputmode="numeric"
                  enterkeyhint="done" ${azon}
                  value="${szam(ertek)}" placeholder="${uresSzoveg}">
           <span class="ar-ft">${ertek != null ? "Ft" : ""}</span>
         </label>`
      : `<div class="ar-doboz">
           <span class="ar-cimke">${cimke}</span>
           <span class="ar-szam${ertek == null ? " ures" : ""}">${ft(ertek) ?? uresSzoveg}</span>
         </div>`;

  return `
    <div class="ar-sor">
      <div class="ar-fej">
        ${kulcsRajz(k.tipus)}
        <span class="ar-tipus">${esc(KULCS_NEVEK[k.tipus] ?? k.tipus)}</span>
        ${rejtett(k) ? '<span class="cimke halvany">elrejtve</span>' : ""}
        ${
          szerkeszthet()
            ? `<button class="cimke ${k.elerhetoseg === "opcionalis" ? "halvany" : "rendben"}"
                       data-muvelet="elerhetoseg" ${azon}>
                 ${k.elerhetoseg === "opcionalis" ? "felszereltségfüggő" : "gyári alap"}
               </button>
               <button class="cimke ${ellenorizendo ? "figyelem" : "rendben"}"
                       data-muvelet="ellenoriz" ${azon}>
                 ${ellenorizendo ? "ellenőrizendő" : "✓ ellenőrizve"}
               </button>`
            : `${k.elerhetoseg === "opcionalis" ? '<span class="cimke halvany">felszereltségfüggő</span>' : ""}
               ${ellenorizendo ? '<span class="cimke figyelem">ellenőrizendő</span>' : '<span class="cimke rendben">ellenőrizve</span>'}`
        }
      </div>
      <div class="ar-ertekek">
        ${doboz("Add Key", addErtek, sajatAdd, "mezo-addkey", "nincs megadva")}
        ${doboz("AKL", aklErtek, sajatAkl, "mezo-akl", "nincs megadva")}
      </div>
      ${idoSor(g, k)}
    </div>`;
}

/**
 * A megjegyzés az autóhoz. Ha van szövege, látszik. Ha nincs, csak egy
 * halvány gomb, hogy ne foglaljon helyet a keresés közben.
 */
function megjegyzesBlokk(gen) {
  if (!szerkeszthet()) {
    return gen.megjegyzes
      ? `<div class="megjegyzes"><strong>Megjegyzés</strong><p>${esc(gen.megjegyzes)}</p></div>`
      : "";
  }

  const nyitva = gen.megjegyzes || nyitottSzerkesztok.has(gen.id);
  if (!nyitva) {
    return `<button class="megjegyzes-gomb" data-megjegyzes="${esc(gen.id)}">
              + Megjegyzés
            </button>`;
  }

  return `
    <div class="megjegyzes-szerk">
      <label>Megjegyzés
        <textarea rows="3" class="mezo-megjegyzes" data-gen="${esc(gen.id)}"
          placeholder="Programozási tudnivaló, eltérés, árazási megjegyzés…">${esc(gen.megjegyzes)}</textarea>
      </label>
    </div>`;
}

/**
 * Gomb az elrejtett kulcsfajtákhoz. Csak a szerkesztő látja: a
 * kollégának nem kell tudnia róla, neki az a kulcsfajta egyszerűen
 * nem létezik annál az autónál.
 */
function rejtettGomb(gen, db) {
  if (!db || !szerkeszthet()) return "";
  return mutatottRejtettek.has(gen.id)
    ? `<button class="megjegyzes-gomb" data-rejtett="${esc(gen.id)}">Elrejtettek elrejtése</button>`
    : `<button class="megjegyzes-gomb" data-rejtett="${esc(gen.id)}">
         ${db} elrejtett kulcsfajta megmutatása
       </button>`;
}

function talalatKartya(t) {
  const { marka, modell, gen } = t;
  const kulcsok = KULCS_SORREND.map((tip) =>
    gen.kulcsok.find((k) => k.tipus === tip),
  ).filter(Boolean);

  const rejtettDb = kulcsok.filter(rejtett).length;
  const lathatoKulcsok = mutatottRejtettek.has(gen.id)
    ? kulcsok
    : kulcsok.filter((k) => !rejtett(k));

  return `
    <article class="kartya" data-gen="${esc(gen.id)}">
      <header class="kartya-fej">
        <h2>${esc(marka.nev)} ${esc(modell.nev)}</h2>
        <p class="alcim">${esc(gen.nev)} · ${esc(evek(gen))}</p>
      </header>
      ${lathatoKulcsok.map((k) => arSor(gen, k)).join("")}
      ${rejtettGomb(gen, rejtettDb)}
      ${megjegyzesBlokk(gen)}
    </article>`;
}

/* ------------------------------------------------------------------ */
/*  Nézetek                                                            */
/* ------------------------------------------------------------------ */

function keresoNezet() {
  const lista = talalatok(kereses);
  const db = darabszam(allapot.markak);

  /**
   * Bemutató módban (amíg nincs beállítva a közös adatbázis) ezt
   * minden indításkor látni kell, hogy ne hitte senki azt, hogy a
   * kolléga telefonján is megjelennek a beírt árak.
   */
  const bemutatoSav =
    allapot.mod === "bemutato"
      ? ""
      : allapot.offline
        ? `<p class="bemutato-sav">Nincs kapcsolat az adatbázissal. A legutóbb
             letöltött árakat látja, szerkeszteni most nem lehet.</p>`
        : "";

  let torzs;
  if (kereses.trim().length === 0) {
    torzs = `
      ${bemutatoSav}
      <p class="sugo">Írja be az autó nevét, akár évjárattal: <em>golf 2015</em>,
        <em>astra k</em>, <em>duster 2020</em>. Vagy válasszon márkát.</p>
      <div class="marka-racs">
        ${allapot.markak
          .map(
            (m) =>
              `<button class="marka-gomb" data-marka="${esc(m.id)}">${esc(m.nev)}</button>`,
          )
          .join("")}
      </div>
      <p class="laberc">${db.marka} márka · ${db.modell} modell · ${db.gen} generáció${
        allapot.mod === "bemutato"
          ? "<br>Az átírt árak ezen a telefonon maradnak meg."
          : ""
      }</p>`;
  } else if (lista.length === 0) {
    torzs = `<p class="ures">Nincs találat. Próbálja rövidebben, például csak a modell nevével.</p>`;
  } else {
    torzs = lista.map(talalatKartya).join("");
  }

  return `
    <div class="kereso-sav">
      <input id="kereso" type="search" inputmode="search" autocomplete="off"
             placeholder="Autó keresése, például: golf 2015"
             value="${esc(kereses)}">
      ${kereses ? '<button id="torles" class="torles" aria-label="Törlés">×</button>' : ""}
    </div>
    ${torzs}`;
}

function markaNezet(marka) {
  return `
    <button class="vissza" data-vissza>‹ Keresés</button>
    <h1 class="cim">${esc(marka.nev)}</h1>
    <div class="lista">
      ${marka.modellek
        .map(
          (o) => `
        <button class="sor-gomb" data-modell="${esc(o.id)}" data-marka="${esc(marka.id)}">
          <span>${esc(o.nev)}</span>
          <span class="halvany">${o.generaciok.length} generáció</span>
        </button>`,
        )
        .join("")}
    </div>`;
}

function modellNezet(marka, modell) {
  return `
    <button class="vissza" data-vissza-marka="${esc(marka.id)}">‹ ${esc(marka.nev)}</button>
    <h1 class="cim">${esc(marka.nev)} ${esc(modell.nev)}</h1>
    ${modell.generaciok
      .map((g) => talalatKartya({ marka, modell, gen: g }))
      .join("")}`;
}

function adminNezet() {
  const db = darabszam(allapot.markak);
  return `
    <button class="vissza" data-vissza>‹ Keresés</button>
    <h1 class="cim">Beállítások</h1>

    <section class="blokk">
      <h2>Alapárak</h2>
      <p class="sugo">Ezek jelennek meg mindenhol, ahol egy autóhoz nincs külön ár megadva.</p>
      ${KULCS_SORREND.map(
        (tip) => `
        <div class="alapar-sor" data-tipus="${tip}">
          <span class="alapar-nev">${kulcsRajz(tip)}${esc(KULCS_NEVEK[tip])}</span>
          ${
            szerkeszthet()
              ? `<label>Add Key
                   <input type="number" inputmode="numeric" class="alap-addkey"
                          value="${allapot.alapArak[tip]?.addKey ?? ""}">
                 </label>
                 <label>AKL
                   <input type="number" inputmode="numeric" class="alap-akl"
                          value="${allapot.alapArak[tip]?.akl ?? ""}" placeholder="nincs megadva">
                 </label>`
              : `<div class="ar-doboz">
                   <span class="ar-cimke">Add Key</span>
                   <span class="ar-szam">${ft(allapot.alapArak[tip]?.addKey) ?? "nincs megadva"}</span>
                 </div>
                 <div class="ar-doboz">
                   <span class="ar-cimke">AKL</span>
                   <span class="ar-szam${allapot.alapArak[tip]?.akl ? "" : " ures"}">${ft(allapot.alapArak[tip]?.akl) ?? "nincs megadva"}</span>
                 </div>`
          }
        </div>`,
      ).join("")}
    </section>

    <section class="blokk">
      <h2>Mentés, kiírás</h2>
      <div class="gomb-sor">
        <button class="gomb" id="mentes-json">Biztonsági mentés</button>
        <button class="gomb halvany" id="mentes-csv">Kiírás CSV-be</button>
      </div>
      <p class="sugo">⚠️ Az árak ezen a telefonon vannak megmentve, ezért a
        biztonsági mentés fontos: készítse el időnként és küldje el magának
        e-mailben. Új telefonon abból áll vissza minden. A CSV Excelben
        megnyitható táblázat.</p>
      ${
        szerkeszthet()
          ? `<label class="gomb halvany fajl-gomb">Mentés visszatöltése
               <input type="file" id="visszatoltes" accept="application/json,.json" hidden>
             </label>
             <p class="sugo" id="visszatoltes-allapot"></p>`
          : ""
      }
    </section>

    ${
      allapot.mod === "online" && admin()
        ? `<section class="blokk">
             <h2>Autóadatbázis ellenőrzése</h2>
             <p class="sugo">Összeveti a beépített autólistát az adatbázissal, és
               csak a hiányzókat tölti fel. A saját árait, megjegyzéseit és
               ellenőrzött jelöléseit nem írja felül. Akkor futtassa, ha egy
               autónál nem lát árakat.</p>
             <button class="gomb" id="potlas">Hiányzó adatok pótlása</button>
             <p class="sugo" id="potlas-allapot"></p>
           </section>`
        : ""
    }

    <section class="blokk">
      <h2>Állapot</h2>
      <p class="sugo">
        Mód: <strong>${allapot.mod === "online" ? "online, közös adatbázis" : "bemutató, csak ezen a telefonon"}</strong>${allapot.offline ? ", <strong>jelenleg nincs kapcsolat</strong>" : ""}<br>
        ${
          allapot.mod === "bemutato"
            ? "Szerkesztés: <strong>bekapcsolva</strong>, minden árat át tud írni"
            : `Szerkesztés: <strong>${csakNezo() ? "kikapcsolva, csak megtekintés" : "bekapcsolva"}</strong>`
        }<br>
        Adatbázis: ${db.marka} márka, ${db.modell} modell, ${db.gen} generáció<br>
        Változat: <strong>${VALTOZAT}</strong>
      </p>

    </section>

    <section class="blokk">
      <h2>Közös adatbázis</h2>
      ${
        allapot.mod === "online"
          ? `<p class="sugo">Be van kapcsolva, mindkét telefon ugyanezt az
               adatbázist használja.<br>
               Projekt: <strong>${esc(SUPABASE_URL)}</strong></p>
             ${
               szerkeszthet()
                 ? `<button class="gomb" id="beallito-link-nezo">Link a kollégának, csak nézi</button>
                    <button class="gomb halvany" id="beallito-link">Link a saját másik telefonomra</button>
                    <p class="sugo" id="beallito-link-allapot">Megnyomásra a vágólapra kerül
                      egy link, azt küldje el. Az első linkkel a kollégája látja az árakat,
                      de nem tud átírni semmit. A második a sajátja, azzal szerkeszteni is
                      lehet. ⚠️ Mindkettő egyben a kulcs is, tehát ne tegye ki közösségi
                      oldalra.</p>`
                 : `<p class="sugo">Ez a telefon csak megtekintésre van beállítva, az
                      árakat Marcell vezeti.</p>`
             }
             ${
               helyiBeallitas() && szerkeszthet()
                 ? `<button class="gomb halvany" id="kapcsolat-torles">Kapcsolat törlése</button>
                    <p class="sugo">Törlés után az alkalmazás újra bemutató módban indul,
                      a közös adatbázis adatai megmaradnak.</p>`
                 : ""
             }`
          : `<p class="sugo">Most bemutató módban fut, az adatok csak ezen a telefonon
               vannak meg. A bekapcsoláshoz illessze be a Supabase projekt két adatát,
               ahogy az <a href="telepites.html">útmutató</a> leírja.</p>
             <form id="kapcsolat-urlap">
               <label>Project URL
                 <input type="url" id="kapcsolat-url" inputmode="url" autocomplete="off"
                        placeholder="https://xxxxx.supabase.co" required>
               </label>
               <label>anon public kulcs
                 <textarea id="kapcsolat-kulcs" rows="3" autocomplete="off" required></textarea>
               </label>
               <button class="gomb" type="submit">Bekapcsolás</button>
               <p class="hiba" id="kapcsolat-hiba"></p>
             </form>`
      }
    </section>

    <section class="blokk">
      <h2>Útmutató</h2>
      <p class="sugo">A beállítás lépései, a közös adatbázis bekapcsolása és a
        telefonra tétel: <a href="telepites.html">telepítési útmutató</a>.</p>
    </section>`;
}

/* ------------------------------------------------------------------ */
/*  Rajzolás                                                           */
/* ------------------------------------------------------------------ */

function rajzol() {
  let torzs = "";
  if (nezet.nev === "kereses") torzs = keresoNezet();
  else if (nezet.nev === "marka") torzs = markaNezet(nezet.adat.marka);
  else if (nezet.nev === "modell") torzs = modellNezet(nezet.adat.marka, nezet.adat.modell);
  else if (nezet.nev === "admin") torzs = adminNezet();

  app.innerHTML = `
    <header class="fejlec">
      <button class="logo-gomb" data-vissza>
        <img src="ikonok/logo.png" alt="">
        <span>Autókulcs Doki</span>
      </button>
      <button class="fogaskerek" data-admin aria-label="Beállítások">⚙</button>
    </header>
    <main class="torzs">${torzs}</main>`;

  if (nezet.nev === "kereses") {
    const mezo = $("#kereso");
    mezo.focus();
    mezo.setSelectionRange(mezo.value.length, mezo.value.length);
  }
}

/* ------------------------------------------------------------------ */
/*  Események                                                          */
/* ------------------------------------------------------------------ */

/**
 * Ármezőbe lépve a puszta szám látszik (45000), hogy könnyen át
 * lehessen írni, kilépve pedig a jól olvasható alak (45 000).
 */
app.addEventListener("focusin", (e) => {
  const t = e.target;
  if (!t.classList?.contains("ar-mezo")) return;
  /**
   * Belépéskor az egész szám kijelölve: egy koppintás, és már írhatja
   * az újat, nem kell törölgetnie. A mező tartalmát szándékosan NEM
   * írjuk át, mert az elvenné a kijelölést és a beírt szám a régi
   * mögé kerülne.
   */
  t.select();
  setTimeout(() => t.select(), 0);
});

app.addEventListener("focusout", (e) => {
  const t = e.target;
  if (t.classList?.contains("ar-mezo")) {
    const tisztitott = t.value.replace(/\D/g, "");
    t.value = tisztitott ? Number(tisztitott).toLocaleString("hu-HU") : "";
  }
  // Kilépett a mezőből: ne várjunk tovább, mentsük azonnal.
  if (t.classList?.contains("ar-mezo") || t.classList?.contains("mezo-megjegyzes")) {
    mentesekAzonnal();
  }
});

/* ------------------------------------------------------------------ */
/*  Mentés ütemezése                                                   */
/* ------------------------------------------------------------------ */

/**
 * Gépelés közben nem minden leütésnél mentünk, hanem egy pillanattal
 * utána. Ez a rövid várakozás viszont veszélyes, ha a tulajdonos közben
 * kilép az alkalmazásból: az iPhone ilyenkor megállíthatja a
 * visszaszámlálást, és a beírt szöveg elveszne.
 *
 * Ezért a függő mentéseket itt tartjuk nyilván, és azonnal elküldjük
 * őket, amint a mezőből kilép, vagy ha az alkalmazás háttérbe kerül.
 */
const fuggoMentesek = new Map();

function mentesUtemez(azonosito, mentes, kesleltetes) {
  const regi = fuggoMentesek.get(azonosito);
  if (regi) clearTimeout(regi.ido);
  const ido = setTimeout(() => {
    fuggoMentesek.delete(azonosito);
    mentes().then(mentesJelzes);
  }, kesleltetes);
  fuggoMentesek.set(azonosito, { ido, mentes });
}

function mentesekAzonnal() {
  for (const [azonosito, elem] of fuggoMentesek) {
    clearTimeout(elem.ido);
    fuggoMentesek.delete(azonosito);
    elem.mentes().then(mentesJelzes);
  }
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) mentesekAzonnal();
});

window.addEventListener("pagehide", mentesekAzonnal);

let gepelesIdozito = null;

app.addEventListener("input", (e) => {
  const t = e.target;

  if (t.id === "kereso") {
    kereses = t.value;
    clearTimeout(gepelesIdozito);
    gepelesIdozito = setTimeout(rajzol, 120);
    return;
  }

  if (t.classList.contains("mezo-addkey") || t.classList.contains("mezo-akl")) {
    const { gen, kulcs } = keresGen(t.dataset.gen, t.dataset.kulcs);
    if (!gen || !kulcs) return;
    /** Csak a számjegyek számítanak, hogy a szóköz se zavarjon be. */
    const tisztitott = t.value.replace(/\D/g, "");
    const ertek = tisztitott === "" ? null : Number(tisztitott);
    const mezo = t.classList.contains("mezo-addkey") ? "addKey" : "akl";
    mentesUtemez(
      `kulcs:${t.dataset.gen}:${t.dataset.kulcs}:${mezo}`,
      () => kulcsMentes(gen, kulcs, { [mezo]: ertek }),
      500,
    );
    return;
  }

  if (t.classList.contains("mezo-megjegyzes")) {
    const { gen } = keresGen(t.dataset.gen, null);
    if (!gen) return;
    const szoveg = t.value;
    mentesUtemez(`megjegyzes:${t.dataset.gen}`, () => megjegyzesMentes(gen, szoveg), 600);
    return;
  }

  if (t.classList.contains("alap-addkey") || t.classList.contains("alap-akl")) {
    const tipus = t.closest(".alapar-sor").dataset.tipus;
    const mezo = t.classList.contains("alap-addkey") ? "addKey" : "akl";
    const ertek = t.value === "" ? null : Number(t.value);
    mentesUtemez(`alapar:${tipus}:${mezo}`, () => alapArMentes(tipus, mezo, ertek), 500);
  }
});

app.addEventListener("click", async (e) => {
  const t = e.target.closest("button");
  if (!t) return;

  if (t.id === "torles") {
    kereses = "";
    rajzol();
    return;
  }

  if (t.dataset.marka && t.classList.contains("marka-gomb")) {
    const marka = allapot.markak.find((m) => m.id === t.dataset.marka);
    nezet = { nev: "marka", adat: { marka } };
    window.scrollTo(0, 0);
    rajzol();
    return;
  }

  if (t.dataset.modell) {
    const marka = allapot.markak.find((m) => m.id === t.dataset.marka);
    const modell = marka.modellek.find((o) => o.id === t.dataset.modell);
    nezet = { nev: "modell", adat: { marka, modell } };
    window.scrollTo(0, 0);
    rajzol();
    return;
  }

  if (t.dataset.vissza !== undefined) {
    nezet = { nev: "kereses", adat: null };
    rajzol();
    return;
  }

  if (t.dataset.visszaMarka) {
    const marka = allapot.markak.find((m) => m.id === t.dataset.visszaMarka);
    nezet = { nev: "marka", adat: { marka } };
    rajzol();
    return;
  }

  if (t.dataset.admin !== undefined) {
    nezet = { nev: "admin", adat: null };
    window.scrollTo(0, 0);
    rajzol();
    return;
  }

  if (t.dataset.ido) {
    const { gen, kulcs } = keresGen(t.dataset.gen, t.dataset.kulcs);
    if (!gen || !kulcs) return;
    // Ugyanarra koppintva törlődik: így vissza lehet venni a választást.
    const uj = kulcs.ido === t.dataset.ido ? null : t.dataset.ido;
    mentesJelzes(await kulcsMentes(gen, kulcs, { ido: uj }));
    rajzol();
    return;
  }

  if (t.dataset.rejtett) {
    const azon = t.dataset.rejtett;
    if (mutatottRejtettek.has(azon)) mutatottRejtettek.delete(azon);
    else mutatottRejtettek.add(azon);
    rajzol();
    return;
  }

  if (t.dataset.megjegyzes) {
    nyitottSzerkesztok.add(t.dataset.megjegyzes);
    rajzol();
    document.querySelector(`.mezo-megjegyzes[data-gen="${t.dataset.megjegyzes}"]`)?.focus();
    return;
  }

  if (t.dataset.muvelet) {
    const { gen, kulcs } = keresGen(t.dataset.gen, t.dataset.kulcs);
    if (!gen || !kulcs) return;

    if (t.dataset.muvelet === "ellenoriz") {
      mentesJelzes(
        await kulcsMentes(gen, kulcs, {
          allapot: kulcs.allapot === "ellenorizve" ? "ellenorizendo" : "ellenorizve",
        }),
      );
    } else {
      mentesJelzes(
        await kulcsMentes(gen, kulcs, {
          elerhetoseg: kulcs.elerhetoseg === "opcionalis" ? "gyari" : "opcionalis",
        }),
      );
    }
    rajzol();
    return;
  }

  if (t.id === "potlas") {
    const ki = $("#potlas-allapot");
    t.disabled = true;
    const v = await potlas((szoveg) => { ki.textContent = szoveg; });
    t.disabled = false;
    if (v.ok) rajzol();
    const kiUj = $("#potlas-allapot");
    if (kiUj) kiUj.textContent = v.uzenet ?? "";
    return;
  }

  if (t.id === "mentes-json") return mentesFajlba();
  if (t.id === "mentes-csv") return csvExport();

  if (t.id === "beallito-link" || t.id === "beallito-link-nezo") {
    const link = beallitoLink(t.id === "beallito-link-nezo");
    const ki = $("#beallito-link-allapot");
    try {
      await navigator.clipboard.writeText(link);
      ki.textContent = "Kimásolva. Illessze be a kollégájának küldött üzenetbe.";
    } catch {
      // Ha a böngésző nem engedi a vágólapot, kiírjuk, hogy kijelölhesse.
      ki.innerHTML = `A másolás nem sikerült, jelölje ki és másolja ki kézzel:<br>
        <span class="link-szoveg">${esc(link)}</span>`;
    }
    return;
  }

  if (t.id === "kapcsolat-torles") {
    kapcsolatTorles();
    location.reload();
  }
});

/**
 * A közös adatbázis bekapcsolása a telefonon. Mentés után újratöltjük
 * az alkalmazást, mert a kapcsolat induláskor épül fel.
 */
/** Biztonsági mentés visszatöltése fájlból. */
app.addEventListener("change", async (e) => {
  if (e.target.id !== "visszatoltes") return;
  const fajl = e.target.files?.[0];
  e.target.value = "";
  if (!fajl) return;

  const ki = $("#visszatoltes-allapot");
  if (!confirm("A visszatöltés felülírja a most látható árakat. Folytatjuk?")) return;

  ki.textContent = "Visszatöltés…";
  const v = await visszatoltes(fajl);
  // A sikeres visszatöltés után újrarajzoljuk a képernyőt, ezért az
  // üzenetet csak utána tesszük ki, különben eltűnne.
  if (v.ok) rajzol();
  const kiUj = $("#visszatoltes-allapot");
  if (kiUj) kiUj.textContent = v.uzenet;
});

app.addEventListener("submit", (e) => {
  if (e.target.id !== "kapcsolat-urlap") return;
  e.preventDefault();
  const v = kapcsolatMentes($("#kapcsolat-url").value, $("#kapcsolat-kulcs").value);
  if (v.ok) location.reload();
  else $("#kapcsolat-hiba").textContent = v.uzenet;
});

/** Megkeresi a generációt és azon belül a kulcssort. */
function keresGen(genId, kulcsId) {
  for (const m of allapot.markak) {
    for (const o of m.modellek) {
      for (const g of o.generaciok) {
        if (g.id !== genId) continue;
        const kulcs = kulcsId
          ? g.kulcsok.find((k) => (k.id ?? k.tipus) === kulcsId)
          : null;
        return { gen: g, kulcs };
      }
    }
  }
  return { gen: null, kulcs: null };
}

/* ------------------------------------------------------------------ */
/*  Indulás                                                            */
/* ------------------------------------------------------------------ */

(async function () {
  /**
   * Ha a betöltés elhúzódik, ne csak egy néma felirat álljon a
   * képernyőn: a tulajdonos lássa, hogy mi történik.
   */
  const lassuJelzes = setTimeout(() => {
    const p = app.querySelector(".ures");
    if (p) p.textContent = "Betöltés… ez most lassabb a szokásosnál.";
  }, 5000);

  try {
    await indulas();
  } catch {
    /**
     * Idáig akkor jutunk, ha a közös adatbázis nem érhető el és
     * korábbi letöltés sincs a telefonon. A tulajdonosnak nem
     * hibakódot kell látnia, hanem azt, hogy mit tegyen.
     */
    app.innerHTML = `
      <div class="ures">
        <p><strong>Nem sikerült elérni a közös adatbázist.</strong></p>
        <p class="sugo">Ellenőrizze a térerőt. Ha hetek óta nem használták,
          az adatbázis alvó állapotba kerülhetett: a supabase.com oldalon
          egy gombbal vissza lehet indítani.</p>
        <button class="gomb" id="ujra">Újrapróbálom</button>
      </div>`;
    $("#ujra").addEventListener("click", () => location.reload());
    clearTimeout(lassuJelzes);
    return;
  }
  clearTimeout(lassuJelzes);
  rajzol();
  if (allapot.mod === "online" && allapot.belepve) {
    // Előtérbe hozáskor frissítünk, hogy a másik telefon módosítása is látszódjon.
    document.addEventListener("visibilitychange", async () => {
      // Csak akkor töltünk újra, ha nincs elküldetlen módosítás:
      // különben a frissen beírt szöveget írná felül a régi adat.
      if (!document.hidden && fuggoMentesek.size === 0) {
        await ujratolt();
        rajzol();
      }
    });
  }
})();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () =>
    navigator.serviceWorker.register("sw.js").catch(() => {}),
  );
}
