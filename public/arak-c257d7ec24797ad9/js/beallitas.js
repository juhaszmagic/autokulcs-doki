/**
 * ============================================================================
 *  BEÁLLÍTÁS  —  a két adat a Supabase fiókból
 * ============================================================================
 *
 *  A közös adatbázishoz két adat kell: a projekt címe (URL) és a
 *  nyilvános kulcsa. A `telepites.html` útmutató leírja, honnan kell
 *  ezeket kimásolni.
 *
 *  Kétféleképpen kerülhetnek az alkalmazásba:
 *
 *   1. BEÍRVA A TELEFONON. A Beállítások képernyőn be lehet illeszteni
 *      a két adatot, az alkalmazás pedig eltárolja a telefonon. Így a
 *      tulajdonos egyedül, fejlesztő nélkül be tudja kapcsolni a közös
 *      adatbázist. Csak annyi a hátránya, hogy minden új telefonon egy
 *      alkalommal be kell illeszteni.
 *
 *   2. BEÉPÍTVE. Ha a két adat ide, a fájlba is bekerül, akkor minden
 *      telefon azonnal a közös adatbázissal indul, beillesztés nélkül.
 *      Ezt a fejlesztő írja be, amikor a tulajdonos megadja az adatokat.
 *
 *  Amíg egyik sincs, az alkalmazás bemutató módban fut: minden
 *  működik, de az adatok csak az adott telefonon vannak meg.
 *
 *  ⚠️ Ez a két adat NEM titok. A Supabase „anon" kulcsa nyilvános
 *     kulcs, pont erre való. A valódi védelmet a bejelentkezés és az
 *     adatbázis jogosultsági szabályai (RLS) adják, amiket a
 *     supabase.sql állít be.
 * ============================================================================
 */

/* ---- 2. eset: beépített adatok. Üresen hagyva nem történik semmi. ---- */

const BEEPITETT_URL = "";
const BEEPITETT_KULCS = "";

/* ---- 1. eset: a telefonon beírt adatok ---- */

const TAR_KULCS = "autokulcsdoki.kapcsolat.v1";

function helyiKapcsolat() {
  try {
    const nyers = localStorage.getItem(TAR_KULCS);
    const adat = nyers ? JSON.parse(nyers) : null;
    if (adat?.url && adat?.kulcs) return adat;
  } catch {
    /* sérült vagy letiltott tároló: a beépített adatok maradnak */
  }
  return null;
}

/**
 * Beállító link: a cím végén `#b=...` alakban viszi a két adatot.
 *
 * Ez teszi egyszerűvé a másik telefont: egyszer megnyitja a linket, és
 * onnantól ugyanazt az adatbázist használja, beírás nélkül. A `#` utáni
 * rész a böngészőben marad, a webszerverhez el sem jut.
 *
 * ⚠️ A címsorban SZÁNDÉKOSAN ott hagyjuk. Az iPhone külön tárolót ad a
 *    Safarinak és a főképernyőre tett alkalmazásnak, ezért a Safariban
 *    elvégzett beállítás az ikonos változathoz nem jut el. Ha viszont a
 *    cím a `#b=` résszel együtt kerül ki a főképernyőre, az alkalmazás
 *    minden indításkor magától beállítja magát.
 *
 *    Megtörtént eset, 2026-12-11: Safariban ment a szerkesztés, az
 *    ikonról indítva viszont a bemutató változat jött elő.
 */
function linkbolOlvas() {
  const jel = "#b=";
  if (!location.hash.startsWith(jel)) return null;
  try {
    const adat = JSON.parse(atob(decodeURIComponent(location.hash.slice(jel.length))));
    if (!adat?.u || !adat?.k) return null;
    /** Az `n` jelzi, hogy ez csak nézős link: azzal nem lehet szerkeszteni. */
    const tiszta = { url: String(adat.u), kulcs: String(adat.k), nezo: Boolean(adat.n) };
    localStorage.setItem(TAR_KULCS, JSON.stringify(tiszta));
    return tiszta;
  } catch {
    return null;
  }
}

const helyi = linkbolOlvas() ?? helyiKapcsolat();

export const SUPABASE_URL = (helyi?.url ?? BEEPITETT_URL).trim();
export const SUPABASE_ANON_KEY = (helyi?.kulcs ?? BEEPITETT_KULCS).trim();

/**
 * Igaz, ha ez a telefon csak nézni tudja az árakat.
 *
 * ⚠️ Ez a kolléga véletlen elírásai ellen véd, nem egy zár. A kulcs a
 * linkben van, tehát aki ért hozzá, meg tudja kerülni. A valódi
 * védelem továbbra is az, hogy a linket csak ők ketten ismerik.
 */
export const csakNezo = () => helyi?.nezo === true;

/** Igaz, ha a kapcsolat ezen a telefonon volt beállítva, nem beépített. */
export const helyiBeallitas = () => helyi !== null;

/** Igaz, ha be van állítva az online adatbázis. */
export const vanOnline = () =>
  SUPABASE_URL.startsWith("https://") && SUPABASE_ANON_KEY.length > 20;

/**
 * Elmenti a telefonra a két adatot. A hívó utána újratölti az
 * alkalmazást, mert a kapcsolat induláskor épül fel.
 */
export function kapcsolatMentes(url, kulcs) {
  const tiszta = {
    url: String(url).trim().replace(/\/+$/, ""),
    kulcs: String(kulcs).trim(),
  };
  if (!tiszta.url.startsWith("https://")) {
    return { ok: false, uzenet: "A cím https://-sel kezdődik, másolja be újra." };
  }
  if (tiszta.kulcs.length < 20) {
    return { ok: false, uzenet: "A kulcs túl rövid, másolja be újra." };
  }
  try {
    localStorage.setItem(TAR_KULCS, JSON.stringify(tiszta));
  } catch {
    return { ok: false, uzenet: "A telefon nem engedte elmenteni a beállítást." };
  }
  return { ok: true };
}

/**
 * A kollégának küldhető beállító link. Aki megnyitja, annak a
 * telefonja ugyanazt a közös adatbázist kezdi használni.
 */
export function beallitoLink(nezo = false) {
  if (!vanOnline()) return "";
  const adat = { u: SUPABASE_URL, k: SUPABASE_ANON_KEY };
  if (nezo) adat.n = 1;
  return `${location.origin}${location.pathname}#b=${btoa(JSON.stringify(adat))}`;
}

/** Törli a telefonról a kapcsolatot, tehát visszaáll a bemutató mód. */
export function kapcsolatTorles() {
  try {
    localStorage.removeItem(TAR_KULCS);
  } catch {
    /* nincs mit tenni */
  }
}
