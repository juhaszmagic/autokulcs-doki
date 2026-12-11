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
  belepes,
  kilepes,
  ujratolt,
  kulcsMentes,
  megjegyzesMentes,
  alapArMentes,
  mentesFajlba,
  csvExport,
  feltoltes,
} from "./adatok.js";
import { KULCS_NEVEK, KULCS_SORREND, darabszam } from "../adatok/autok.js";
import {
  kapcsolatMentes,
  kapcsolatTorles,
  helyiBeallitas,
  SUPABASE_URL,
} from "./beallitas.js";

const $ = (s) => document.querySelector(s);
const app = $("#app");

let nezet = { nev: "kereses", adat: null };
let kereses = "";

/** Mely kártyákon van nyitva a szerkesztő. Újrarajzolás után is nyitva marad. */
const nyitottSzerkesztok = new Set();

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

/**
 * Ha egy mentés nem sikerült (például elment a térerő), azt látni kell.
 * Némán elveszni egy átírt ár nem veszhet el: a tulajdonos azt hinné,
 * hogy a kolléga telefonján már az új ár van.
 */
function mentesJelzes(valasz) {
  if (!valasz || valasz.ok) return;
  let sav = document.getElementById("mentes-hiba");
  if (!sav) {
    sav = document.createElement("div");
    sav.id = "mentes-hiba";
    document.body.appendChild(sav);
  }
  sav.textContent = `Nem sikerült menteni: ${valasz.uzenet ?? "nincs kapcsolat"}`;
  clearTimeout(sav._ido);
  sav._ido = setTimeout(() => sav.remove(), 6000);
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

function arSor(k) {
  const addKey = ft(k.addKey ?? allapot.alapArak[k.tipus]?.addKey);
  const akl = ft(k.akl ?? allapot.alapArak[k.tipus]?.akl);
  const ellenorizendo = k.allapot !== "ellenorizve";

  return `
    <div class="ar-sor">
      <div class="ar-fej">
        ${kulcsRajz(k.tipus)}
        <span class="ar-tipus">${esc(KULCS_NEVEK[k.tipus] ?? k.tipus)}</span>
        ${k.elerhetoseg === "opcionalis" ? '<span class="cimke halvany">felszereltségfüggő</span>' : ""}
        ${ellenorizendo ? '<span class="cimke figyelem">ellenőrizendő</span>' : '<span class="cimke rendben">ellenőrizve</span>'}
      </div>
      <div class="ar-ertekek">
        <div class="ar-doboz">
          <span class="ar-cimke">Add Key</span>
          <span class="ar-szam">${addKey ?? "nincs megadva"}</span>
        </div>
        <div class="ar-doboz">
          <span class="ar-cimke">AKL</span>
          <span class="ar-szam${akl ? "" : " ures"}">${akl ?? "nincs megadva"}</span>
        </div>
      </div>
    </div>`;
}

/** A szerkesztő mezők egy kulcstípushoz. Csak adminnak, összecsukva. */
function arSzerk(g, k) {
  const ellenorizendo = k.allapot !== "ellenorizve";
  return `
    <div class="ar-szerk" data-gen="${esc(g.id)}" data-kulcs="${esc(k.id ?? k.tipus)}">
      <p class="szerk-nev">${esc(KULCS_NEVEK[k.tipus] ?? k.tipus)}</p>
      <div class="szerk-mezok">
        <label>Add Key
          <input type="number" inputmode="numeric" class="mezo-addkey"
                 value="${k.addKey ?? ""}"
                 placeholder="${allapot.alapArak[k.tipus]?.addKey ?? ""}">
        </label>
        <label>AKL
          <input type="number" inputmode="numeric" class="mezo-akl"
                 value="${k.akl ?? ""}"
                 placeholder="${allapot.alapArak[k.tipus]?.akl ?? "nincs"}">
        </label>
      </div>
      <div class="kapcsolok">
        <button class="gomb kicsi${ellenorizendo ? " halvany" : " aktiv"}" data-muvelet="ellenoriz">
          ${ellenorizendo ? "Ellenőrzöttnek jelölöm" : "✓ Ellenőrizve"}
        </button>
        <button class="gomb kicsi halvany" data-muvelet="elerhetoseg">
          ${k.elerhetoseg === "opcionalis" ? "Felszereltségfüggő" : "Gyári alap"}
        </button>
      </div>
    </div>`;
}

function talalatKartya(t) {
  const { marka, modell, gen } = t;
  const kulcsok = KULCS_SORREND.map((tip) =>
    gen.kulcsok.find((k) => k.tipus === tip),
  ).filter(Boolean);

  return `
    <article class="kartya" data-gen="${esc(gen.id)}">
      <header class="kartya-fej">
        <h2>${esc(marka.nev)} ${esc(modell.nev)}</h2>
        <p class="alcim">${esc(gen.nev)} · ${esc(evek(gen))}</p>
      </header>
      ${kulcsok.map((k) => arSor(k)).join("")}
      ${
        gen.megjegyzes
          ? `<div class="megjegyzes"><strong>Megjegyzés</strong><p>${esc(gen.megjegyzes)}</p></div>`
          : ""
      }
      ${
        admin()
          ? `<details class="szerkeszto" data-gen="${esc(gen.id)}"${nyitottSzerkesztok.has(gen.id) ? " open" : ""}>
               <summary>Szerkesztés</summary>
               ${kulcsok.map((k) => arSzerk(gen, k)).join("")}
               <div class="megjegyzes-szerk">
                 <label>Megjegyzés
                   <textarea rows="3" class="mezo-megjegyzes" data-gen="${esc(gen.id)}"
                     placeholder="Programozási tudnivaló, eltérés, árazási megjegyzés…">${esc(gen.megjegyzes)}</textarea>
                 </label>
               </div>
             </details>`
          : ""
      }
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
      ? `<p class="bemutato-sav">Bemutató mód: az itt beírt árak csak ezen a
           telefonon vannak meg. A közös adatbázis bekapcsolása:
           <a href="telepites.html">útmutató</a>.</p>`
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
      <p class="laberc">${db.marka} márka · ${db.modell} modell · ${db.gen} generáció</p>`;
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
          <label>Add Key
            <input type="number" inputmode="numeric" class="alap-addkey"
                   value="${allapot.alapArak[tip]?.addKey ?? ""}">
          </label>
          <label>AKL
            <input type="number" inputmode="numeric" class="alap-akl"
                   value="${allapot.alapArak[tip]?.akl ?? ""}" placeholder="nincs megadva">
          </label>
        </div>`,
      ).join("")}
    </section>

    <section class="blokk">
      <h2>Mentés, kiírás</h2>
      <div class="gomb-sor">
        <button class="gomb" id="mentes-json">Biztonsági mentés</button>
        <button class="gomb halvany" id="mentes-csv">Kiírás CSV-be</button>
      </div>
      <p class="sugo">A CSV Excelben megnyitható. A biztonsági mentés minden adatot
        tartalmaz, ezt érdemes időnként elküldeni magának e-mailben.</p>
    </section>

    ${
      allapot.mod === "online" && admin()
        ? `<section class="blokk">
             <h2>Autóadatbázis feltöltése</h2>
             <p class="sugo">Egyszeri művelet, az első beállításkor. A beépített
               autólistát tölti fel a közös adatbázisba. Ha már van benne adat,
               nem csinál semmit, tehát nem írhatja felül a saját javításait.</p>
             <button class="gomb" id="feltoltes">Autóadatbázis feltöltése</button>
             <p class="sugo" id="feltoltes-allapot"></p>
           </section>`
        : ""
    }

    <section class="blokk">
      <h2>Állapot</h2>
      <p class="sugo">
        Mód: <strong>${allapot.mod === "online" ? "online, közös adatbázis" : "bemutató, csak ezen a telefonon"}</strong>${allapot.offline ? ", <strong>jelenleg nincs kapcsolat</strong>" : ""}<br>
        Belépve: <strong>${esc(allapot.email)}</strong> (${admin() ? "adminisztrátor" : "megtekintő"})<br>
        Adatbázis: ${db.marka} márka, ${db.modell} modell, ${db.gen} generáció
      </p>
      ${allapot.mod === "online" ? '<button class="gomb halvany" id="kilepes">Kijelentkezés</button>' : ""}
    </section>

    <section class="blokk">
      <h2>Közös adatbázis</h2>
      ${
        allapot.mod === "online"
          ? `<p class="sugo">Be van kapcsolva${helyiBeallitas() ? ", ezen a telefonon beírt adatokkal" : ""}.<br>
               Projekt: <strong>${esc(SUPABASE_URL)}</strong></p>
             ${
               helyiBeallitas()
                 ? `<button class="gomb halvany" id="kapcsolat-torles">Kapcsolat törlése</button>
                    <p class="sugo">Törlés után az alkalmazás újra bemutató módban indul.</p>`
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

function belepesNezet() {
  return `
    <div class="belepes">
      <img src="ikonok/logo.png" alt="" class="belepes-logo">
      <h1>Autókulcs Doki</h1>
      <p class="sugo">Árkereső. Kérjük, jelentkezzen be.</p>
      <form id="belepes-urlap">
        <label>E-mail cím
          <input type="email" id="email" autocomplete="username" required>
        </label>
        <label>Jelszó
          <input type="password" id="jelszo" autocomplete="current-password" required>
        </label>
        <button class="gomb nagy" type="submit">Belépés</button>
        <p class="hiba" id="belepes-hiba"></p>
      </form>
    </div>`;
}

/* ------------------------------------------------------------------ */
/*  Rajzolás                                                           */
/* ------------------------------------------------------------------ */

function rajzol() {
  if (!allapot.belepve) {
    app.innerHTML = belepesNezet();
    $("#belepes-urlap")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const v = await belepes($("#email").value.trim(), $("#jelszo").value);
      if (v.ok) rajzol();
      else $("#belepes-hiba").textContent = v.uzenet;
    });
    return;
  }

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
    const doboz = t.closest(".ar-szerk");
    const { gen, kulcs } = keresGen(doboz.dataset.gen, doboz.dataset.kulcs);
    if (!gen) return;
    const ertek = t.value === "" ? null : Number(t.value);
    const mezo = t.classList.contains("mezo-addkey") ? "addKey" : "akl";
    clearTimeout(t._ido);
    t._ido = setTimeout(
      () => kulcsMentes(gen, kulcs, { [mezo]: ertek }).then(mentesJelzes),
      500,
    );
    return;
  }

  if (t.classList.contains("mezo-megjegyzes")) {
    const { gen } = keresGen(t.dataset.gen, null);
    if (!gen) return;
    clearTimeout(t._ido);
    const szoveg = t.value;
    t._ido = setTimeout(() => megjegyzesMentes(gen, szoveg).then(mentesJelzes), 600);
    return;
  }

  if (t.classList.contains("alap-addkey") || t.classList.contains("alap-akl")) {
    const tipus = t.closest(".alapar-sor").dataset.tipus;
    const mezo = t.classList.contains("alap-addkey") ? "addKey" : "akl";
    const ertek = t.value === "" ? null : Number(t.value);
    clearTimeout(t._ido);
    t._ido = setTimeout(() => alapArMentes(tipus, mezo, ertek).then(mentesJelzes), 500);
  }
});

app.addEventListener("toggle", (e) => {
  const d = e.target;
  if (!d.classList?.contains("szerkeszto")) return;
  if (d.open) nyitottSzerkesztok.add(d.dataset.gen);
  else nyitottSzerkesztok.delete(d.dataset.gen);
}, true);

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

  if (t.dataset.muvelet) {
    const doboz = t.closest(".ar-szerk");
    const { gen, kulcs } = keresGen(doboz.dataset.gen, doboz.dataset.kulcs);
    if (!gen) return;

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

  if (t.id === "feltoltes") {
    const ki = $("#feltoltes-allapot");
    t.disabled = true;
    const v = await feltoltes((szoveg) => { ki.textContent = szoveg; });
    ki.textContent = v.uzenet ?? "";
    t.disabled = false;
    if (v.ok) rajzol();
    return;
  }

  if (t.id === "mentes-json") return mentesFajlba();
  if (t.id === "mentes-csv") return csvExport();

  if (t.id === "kilepes") {
    await kilepes();
    rajzol();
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
  try {
    await indulas();
  } catch (hiba) {
    app.innerHTML = `<p class="ures">Nem sikerült betölteni az adatokat.<br>${esc(hiba.message)}</p>`;
    return;
  }
  rajzol();
  if (allapot.mod === "online" && allapot.belepve) {
    // Előtérbe hozáskor frissítünk, hogy a másik telefon módosítása is látszódjon.
    document.addEventListener("visibilitychange", async () => {
      if (!document.hidden) {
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
