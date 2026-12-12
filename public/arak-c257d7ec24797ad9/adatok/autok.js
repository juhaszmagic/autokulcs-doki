/**
 * ============================================================================
 *  AUTÓADATBÁZIS, kiindulási adatok
 * ============================================================================
 *
 *  Ez a fájl az alkalmazás induló adatkészlete. Két dologra szolgál:
 *
 *   1. Ebből töltjük fel az online adatbázist (Supabase) az első
 *      indításkor.
 *   2. Ha nincs internet vagy még nincs beállítva az online adatbázis,
 *      az alkalmazás ezt mutatja, csak olvasható módban.
 *
 *  ── MI MEGBÍZHATÓ ÉS MI NEM ─────────────────────────────────────────
 *
 *  ✅ A márkák, modellek, generációk és évjárattartományok általánosan
 *     ismert típusadatok. Ezek jó kiindulást adnak, de nem hivatalos
 *     gyári forrásból származnak, ezért felülírhatók az alkalmazásban.
 *
 *  ⚠️ A KULCSTÍPUSOK NEM ELLENŐRZÖTT ADATOK. Egyetlen kulcstípus sincs
 *     ellenőrzöttként megjelölve. Amit az alkalmazás mutat, az egy
 *     JAVASLAT, amit a lenti `javasoltKulcsok()` szabály számol ki az
 *     évjáratból. A tulajdonos kifejezett szabálya, hogy kitalált adat
 *     nem kerülhet ki, ezért minden kulcstípus „ellenőrizendő"
 *     állapotban indul és a kolléga felé is így jelenik meg.
 *
 *     Ahogy a gyakorlatban visszaigazolódik egy-egy autó, az admin
 *     felületen egy koppintással ellenőrzötté tehető. Néhány hét alatt
 *     a gyakori típusok mind ellenőrzötté válnak, méghozzá VALÓDI
 *     tapasztalat alapján, nem egy internetes találgatásból.
 *
 *  ── BŐVÍTÉS ─────────────────────────────────────────────────────────
 *
 *  Új márka vagy modell felvehető az alkalmazás admin felületén, vagy
 *  ide beírva. A sorok formája:
 *
 *      ["Márkanév", [
 *        ["Modellnév", [
 *          ["Generáció neve", évtől, évig],   // évig: null = ma is gyártják
 *        ]],
 *      ]]
 * ============================================================================
 */

/** Az aktuális év, a „még gyártják" generációkhoz. */
const MA = new Date().getFullYear();

/* ==========================================================================
   KULCSTÍPUS JAVASLAT
   ==========================================================================
   ⚠️ Ez SZÁNDÉKOSAN csak javaslat. Az évjáratból következtet, ami
      önmagában nem elegendő: ugyanaz a modell kaphatott gyárilag
      különböző kulcsokat felszereltségtől függően. Ezért minden sor
      „ellenőrizendő" állapotban jön létre.
   ========================================================================== */
function javasoltKulcsok(tol, ig) {
  const veg = ig ?? MA;
  const k = [];

  // Távirányító nélküli, sima indítókulcs: a régebbi autóknál alap,
  // a 2000-es évek elején még alapfelszereltségként is előfordult.
  if (tol <= 2005) {
    k.push({ tipus: "mechanikus", elerhetoseg: tol <= 1999 ? "gyari" : "opcionalis" });
  }

  // Távirányítós kulcs: a 90-es évek közepétől fokozatosan általános.
  k.push({ tipus: "taviranyitos", elerhetoseg: tol <= 1996 ? "opcionalis" : "gyari" });

  // Kulcs nélküli indítás: a 2000-es évek közepétől, jellemzően
  // felszereltségtől függően.
  if (veg >= 2006) {
    k.push({ tipus: "keyless", elerhetoseg: "opcionalis" });
  }

  return k.map((x) => ({
    ...x,
    allapot: "ellenorizendo",
    addKey: null,
    akl: null,
    /** Mennyi idő, amíg elkészül. A tulajdonos választja ki. */
    ido: null,
  }));
}

/* ==========================================================================
   ALAPÁRAK  —  a tulajdonos árai, forintban
   ==========================================================================
   Az AKL (minden kulcs elveszett) árakat a tulajdonos tölti majd ki,
   ezért itt szándékosan üresek.
   ========================================================================== */
export const ALAP_ARAK = {
  mechanikus: { addKey: 25000, akl: null },
  taviranyitos: { addKey: 45000, akl: null },
  keyless: { addKey: 60000, akl: null },
};

export const KULCS_NEVEK = {
  mechanikus: "Távirányító nélküli kulcs",
  taviranyitos: "Távirányítós kulcs",
  keyless: "Keyless kulcs",
};

export const KULCS_SORREND = ["mechanikus", "taviranyitos", "keyless"];

/* ==========================================================================
   A MÁRKÁK, MODELLEK, GENERÁCIÓK
   ========================================================================== */
const NYERS = [
  ["Alfa Romeo", [
    ["146", [["146", 1994, 2001]]],
    ["147", [["147", 2000, 2010]]],
    ["156", [["156", 1997, 2007]]],
    ["159", [["159", 2005, 2011]]],
    ["Giulia", [["952", 2016, null]]],
    ["Giulietta", [["940", 2010, 2020]]],
    ["MiTo", [["955", 2008, 2018]]],
    ["Stelvio", [["949", 2017, null]]],
    ["Tonale", [["965", 2022, null]]],
  ]],

  ["Audi", [
    ["A1", [["8X", 2010, 2018], ["GB", 2018, null]]],
    ["A3", [["8L", 1996, 2003], ["8P", 2003, 2012], ["8V", 2012, 2020], ["8Y", 2020, null]]],
    ["A4", [["B5", 1994, 2001], ["B6", 2000, 2004], ["B7", 2004, 2008], ["B8", 2007, 2015], ["B9", 2015, null]]],
    ["A5", [["8T", 2007, 2016], ["F5", 2016, null]]],
    ["A6", [["C5", 1997, 2004], ["C6", 2004, 2011], ["C7", 2011, 2018], ["C8", 2018, null]]],
    ["A7", [["4G", 2010, 2018], ["4K", 2018, null]]],
    ["A8", [["D2", 1994, 2002], ["D3", 2002, 2010], ["D4", 2010, 2017], ["D5", 2017, null]]],
    ["Q2", [["GA", 2016, null]]],
    ["Q3", [["8U", 2011, 2018], ["F3", 2018, null]]],
    ["Q5", [["8R", 2008, 2016], ["FY", 2016, null]]],
    ["Q7", [["4L", 2005, 2015], ["4M", 2015, null]]],
    ["TT", [["8N", 1998, 2006], ["8J", 2006, 2014], ["8S", 2014, 2023]]],
  ]],

  ["BMW", [
    ["1-es", [["E87", 2004, 2011], ["F20", 2011, 2019], ["F40", 2019, null]]],
    ["2-es", [["F22", 2014, 2021], ["G42", 2021, null]]],
    ["3-as", [["E36", 1990, 2000], ["E46", 1998, 2006], ["E90", 2005, 2012], ["F30", 2012, 2019], ["G20", 2018, null]]],
    ["4-es", [["F32", 2013, 2020], ["G22", 2020, null]]],
    ["5-ös", [["E39", 1995, 2003], ["E60", 2003, 2010], ["F10", 2010, 2017], ["G30", 2017, null]]],
    ["7-es", [["E38", 1994, 2001], ["E65", 2001, 2008], ["F01", 2008, 2015], ["G11", 2015, 2022], ["G70", 2022, null]]],
    ["X1", [["E84", 2009, 2015], ["F48", 2015, 2022], ["U11", 2022, null]]],
    ["X3", [["E83", 2003, 2010], ["F25", 2010, 2017], ["G01", 2017, null]]],
    ["X5", [["E53", 1999, 2006], ["E70", 2006, 2013], ["F15", 2013, 2018], ["G05", 2018, null]]],
    ["X6", [["E71", 2008, 2014], ["F16", 2014, 2019], ["G06", 2019, null]]],
    ["Z4", [["E85", 2002, 2008], ["E89", 2009, 2016], ["G29", 2018, null]]],
    // i sorozat, a villanyautók. A gyári típuskódokkal, ahogy a többi BMW.
    ["i3", [["I01", 2013, 2022]]],
    ["i4", [["G26", 2021, null]]],
    ["i5", [["G60", 2023, null]]],
    ["i7", [["G70", 2022, null]]],
    ["i8", [["I12", 2014, 2020]]],
    ["iX", [["I20", 2021, null]]],
    ["iX1", [["U11", 2022, null]]],
    ["iX2", [["U10", 2023, null]]],
    ["iX3", [["G08", 2021, null]]],
  ]],

  ["BYD", [
    ["Atto 3", [["Atto 3", 2022, null]]],
    ["Dolphin", [["Dolphin", 2023, null]]],
    ["Seal", [["Seal", 2022, null]]],
    ["Seal U", [["Seal U", 2023, null]]],
  ]],

  ["Chevrolet", [
    ["Aveo", [["T200", 2002, 2011], ["T300", 2011, 2015]]],
    ["Captiva", [["C100", 2006, 2018]]],
    ["Cruze", [["J300", 2009, 2016]]],
    ["Lacetti", [["J200", 2004, 2011]]],
    ["Orlando", [["J309", 2011, 2018]]],
    ["Spark", [["M200", 2005, 2010], ["M300", 2010, 2015]]],
  ]],

  ["Chrysler", [
    ["300C", [["LX", 2004, 2010]]],
    ["PT Cruiser", [["PT", 2000, 2010]]],
    ["Voyager", [["RG", 2000, 2008], ["RT", 2008, 2016]]],
  ]],

  ["Citroën", [
    ["Berlingo", [["I", 1996, 2008], ["II", 2008, 2018], ["III", 2018, null]]],
    ["C1", [["I", 2005, 2014], ["II", 2014, 2022]]],
    ["C3", [["I", 2002, 2009], ["II", 2009, 2016], ["III", 2016, null]]],
    ["C3 Aircross", [["I", 2017, null]]],
    ["C4", [["I", 2004, 2010], ["II", 2010, 2018], ["III", 2020, null]]],
    ["C4 Picasso", [["I", 2006, 2013], ["II", 2013, 2022]]],
    ["C5", [["I", 2001, 2008], ["II", 2008, 2017]]],
    ["C5 Aircross", [["I", 2018, null]]],
    ["Jumper", [["II", 2006, null]]],
    ["Jumpy", [["II", 2007, 2016], ["III", 2016, null]]],
    ["Xsara", [["Xsara", 1997, 2006]]],
    ["Xsara Picasso", [["Picasso", 1999, 2010]]],
  ]],

  ["CUPRA", [
    ["Ateca", [["Ateca", 2018, null]]],
    ["Born", [["Born", 2021, null]]],
    ["Formentor", [["Formentor", 2020, null]]],
    ["Leon", [["KL", 2020, null]]],
  ]],

  ["Dacia", [
    ["Dokker", [["Dokker", 2012, 2021]]],
    ["Duster", [["I", 2010, 2017], ["II", 2017, 2024], ["III", 2024, null]]],
    ["Jogger", [["Jogger", 2022, null]]],
    ["Lodgy", [["Lodgy", 2012, 2022]]],
    ["Logan", [["I", 2004, 2012], ["II", 2012, 2020], ["III", 2020, null]]],
    ["Sandero", [["I", 2008, 2012], ["II", 2012, 2020], ["III", 2020, null]]],
    ["Spring", [["Spring", 2021, null]]],
  ]],

  ["Dodge", [
    ["Caliber", [["Caliber", 2006, 2012]]],
    ["Journey", [["Journey", 2008, 2020]]],
    ["Nitro", [["Nitro", 2006, 2012]]],
  ]],

  ["Fiat", [
    ["500", [["312", 2007, null]]],
    ["500L", [["330", 2012, 2022]]],
    ["500X", [["334", 2014, null]]],
    ["Bravo", [["198", 2007, 2014]]],
    ["Doblo", [["I", 2000, 2010], ["II", 2010, 2022], ["III", 2022, null]]],
    ["Ducato", [["II", 1994, 2006], ["III", 2006, null]]],
    ["Fiorino", [["225", 2007, null]]],
    ["Panda", [["II", 2003, 2012], ["III", 2011, null]]],
    ["Punto", [["II", 1999, 2010], ["Grande Punto", 2005, 2018]]],
    ["Seicento", [["Seicento", 1998, 2010]]],
    ["Stilo", [["Stilo", 2001, 2007]]],
    ["Tipo", [["356", 2015, null]]],
  ]],

  ["Ford", [
    ["C-Max", [["I", 2003, 2010], ["II", 2010, 2019]]],
    ["EcoSport", [["EcoSport", 2013, 2022]]],
    ["Fiesta", [["Mk5", 1999, 2002], ["Mk6", 2002, 2008], ["Mk7", 2008, 2017], ["Mk8", 2017, 2023]]],
    ["Focus", [["I", 1998, 2004], ["II", 2004, 2011], ["III", 2011, 2018], ["IV", 2018, null]]],
    ["Galaxy", [["II", 2006, 2015], ["III", 2015, 2023]]],
    ["Ka", [["I", 1996, 2008], ["II", 2008, 2016]]],
    ["Kuga", [["I", 2008, 2012], ["II", 2012, 2019], ["III", 2019, null]]],
    ["Mondeo", [["Mk2", 1996, 2000], ["Mk3", 2000, 2007], ["Mk4", 2007, 2014], ["Mk5", 2014, 2022]]],
    ["Puma", [["Puma", 2019, null]]],
    ["Ranger", [["T6", 2011, 2022], ["P703", 2022, null]]],
    ["S-Max", [["I", 2006, 2015], ["II", 2015, 2023]]],
    ["Transit", [["2000-2014", 2000, 2014], ["2014-", 2014, null]]],
    ["Transit Connect", [["I", 2002, 2013], ["II", 2013, null]]],
    ["Transit Courier", [["I", 2014, 2023]]],
    ["Transit Custom", [["I", 2012, 2023], ["II", 2023, null]]],
  ]],

  ["Honda", [
    ["Accord", [["VII", 2002, 2008], ["VIII", 2008, 2015]]],
    ["CR-V", [["II", 2001, 2006], ["III", 2006, 2012], ["IV", 2012, 2018], ["V", 2018, 2023], ["VI", 2023, null]]],
    ["Civic", [["VII", 2000, 2005], ["VIII", 2005, 2011], ["IX", 2011, 2017], ["X", 2017, 2021], ["XI", 2022, null]]],
    ["HR-V", [["II", 2015, 2021], ["III", 2021, null]]],
    ["Jazz", [["I", 2001, 2008], ["II", 2008, 2015], ["III", 2015, 2020], ["IV", 2020, null]]],
  ]],

  ["Hyundai", [
    ["Accent", [["LC", 1999, 2006], ["MC", 2006, 2011]]],
    ["Getz", [["TB", 2002, 2011]]],
    ["i10", [["I", 2007, 2013], ["II", 2013, 2019], ["III", 2019, null]]],
    ["i20", [["I", 2008, 2014], ["II", 2014, 2020], ["III", 2020, null]]],
    ["i30", [["I", 2007, 2012], ["II", 2011, 2017], ["III", 2016, null]]],
    ["i40", [["i40", 2011, 2019]]],
    ["ix20", [["ix20", 2010, 2019]]],
    ["ix35", [["ix35", 2010, 2015]]],
    ["Kona", [["I", 2017, 2023], ["II", 2023, null]]],
    ["Santa Fe", [["II", 2006, 2012], ["III", 2012, 2018], ["IV", 2018, 2023], ["V", 2023, null]]],
    ["Tucson", [["I", 2004, 2010], ["III", 2015, 2020], ["IV", 2020, null]]],
  ]],

  ["Isuzu", [
    ["D-Max", [["I", 2002, 2012], ["II", 2012, 2020], ["III", 2020, null]]],
  ]],

  ["Jaguar", [
    ["F-Pace", [["X761", 2016, null]]],
    ["XE", [["X760", 2015, null]]],
    ["XF", [["X250", 2007, 2015], ["X260", 2015, null]]],
    ["X-Type", [["X400", 2001, 2009]]],
  ]],

  ["Jeep", [
    ["Cherokee", [["KJ", 2001, 2007], ["KK", 2008, 2013], ["KL", 2014, 2023]]],
    ["Compass", [["MK", 2006, 2016], ["MP", 2017, null]]],
    ["Grand Cherokee", [["WJ", 1999, 2004], ["WK", 2005, 2010], ["WK2", 2011, 2021]]],
    ["Renegade", [["BU", 2014, null]]],
    ["Wrangler", [["JK", 2007, 2018], ["JL", 2018, null]]],
  ]],

  ["Kia", [
    ["Ceed", [["I", 2006, 2012], ["II", 2012, 2018], ["III", 2018, null]]],
    ["Niro", [["I", 2016, 2022], ["II", 2022, null]]],
    ["Picanto", [["I", 2004, 2011], ["II", 2011, 2017], ["III", 2017, null]]],
    ["Rio", [["II", 2005, 2011], ["III", 2011, 2017], ["IV", 2017, null]]],
    ["Sorento", [["I", 2002, 2009], ["II", 2009, 2014], ["III", 2015, 2020], ["IV", 2020, null]]],
    ["Soul", [["I", 2008, 2013], ["II", 2013, 2019]]],
    ["Sportage", [["II", 2004, 2010], ["III", 2010, 2015], ["IV", 2015, 2021], ["V", 2021, null]]],
    ["Stonic", [["Stonic", 2017, null]]],
    ["Venga", [["Venga", 2009, 2019]]],
    ["XCeed", [["XCeed", 2019, null]]],
  ]],

  ["KGM", [
    ["Korando", [["Korando", 2023, null]]],
    ["Musso", [["Musso", 2023, null]]],
    ["Tivoli", [["Tivoli", 2023, null]]],
    ["Torres", [["Torres", 2023, null]]],
  ]],

  ["Lancia", [
    ["Delta", [["III", 2008, 2014]]],
    ["Musa", [["Musa", 2004, 2012]]],
    ["Ypsilon", [["II", 2003, 2011], ["III", 2011, null]]],
  ]],

  ["Land Rover", [
    ["Defender", [["L663", 2020, null]]],
    ["Discovery", [["III", 2004, 2009], ["IV", 2009, 2016], ["V", 2017, null]]],
    ["Discovery Sport", [["L550", 2014, null]]],
    ["Freelander", [["I", 1997, 2006], ["II", 2006, 2014]]],
    ["Range Rover Evoque", [["L538", 2011, 2018], ["L551", 2018, null]]],
    ["Range Rover Sport", [["L320", 2005, 2013], ["L494", 2013, 2022]]],
  ]],

  ["Lexus", [
    ["CT", [["CT200h", 2010, 2020]]],
    ["IS", [["XE20", 2005, 2013], ["XE30", 2013, null]]],
    ["NX", [["AZ10", 2014, 2021], ["AZ20", 2021, null]]],
    ["RX", [["AL10", 2008, 2015], ["AL20", 2015, 2022]]],
    ["UX", [["UX", 2018, null]]],
  ]],

  ["Mazda", [
    ["2", [["DY", 2002, 2007], ["DE", 2007, 2014], ["DJ", 2014, null]]],
    ["3", [["BK", 2003, 2009], ["BL", 2009, 2013], ["BM", 2013, 2019], ["BP", 2019, null]]],
    ["5", [["CR", 2005, 2010], ["CW", 2010, 2015]]],
    ["6", [["GG", 2002, 2008], ["GH", 2007, 2012], ["GJ", 2012, null]]],
    ["323", [["BJ", 1998, 2004]]],
    ["CX-3", [["DK", 2015, null]]],
    ["CX-30", [["DM", 2019, null]]],
    ["CX-5", [["KE", 2012, 2017], ["KF", 2017, null]]],
    ["CX-60", [["KH", 2022, null]]],
    ["MX-5", [["NB", 1998, 2005], ["NC", 2005, 2015], ["ND", 2015, null]]],
  ]],

  ["Mercedes-Benz", [
    ["A-osztály", [["W168", 1997, 2004], ["W169", 2004, 2012], ["W176", 2012, 2018], ["W177", 2018, null]]],
    ["B-osztály", [["W245", 2005, 2011], ["W246", 2011, 2018], ["W247", 2018, null]]],
    ["C-osztály", [["W202", 1993, 2000], ["W203", 2000, 2007], ["W204", 2007, 2014], ["W205", 2014, 2021], ["W206", 2021, null]]],
    ["Citan", [["W415", 2012, 2021], ["W420", 2021, null]]],
    ["CLA", [["C117", 2013, 2019], ["C118", 2019, null]]],
    ["E-osztály", [["W210", 1995, 2002], ["W211", 2002, 2009], ["W212", 2009, 2016], ["W213", 2016, 2023], ["W214", 2023, null]]],
    ["GLA", [["X156", 2013, 2020], ["H247", 2020, null]]],
    ["GLC", [["X253", 2015, 2022], ["X254", 2022, null]]],
    ["GLE", [["W166", 2015, 2019], ["V167", 2019, null]]],
    ["M-osztály", [["W163", 1997, 2005], ["W164", 2005, 2011], ["W166", 2011, 2015]]],
    ["S-osztály", [["W220", 1998, 2005], ["W221", 2005, 2013], ["W222", 2013, 2020], ["W223", 2020, null]]],
    ["Sprinter", [["I", 1995, 2006], ["II", 2006, 2018], ["III", 2018, null]]],
    ["Vito", [["W638", 1996, 2003], ["W639", 2003, 2014], ["W447", 2014, null]]],
  ]],

  ["MG", [
    ["HS", [["HS", 2018, null]]],
    ["MG3", [["MG3", 2013, null]]],
    ["MG4", [["MG4", 2022, null]]],
    ["MG5", [["MG5", 2020, null]]],
    ["ZS", [["ZS", 2017, null]]],
  ]],

  ["MINI", [
    ["Clubman", [["R55", 2007, 2014], ["F54", 2015, 2024]]],
    ["Countryman", [["R60", 2010, 2016], ["F60", 2017, 2023]]],
    ["MINI", [["R50/R53", 2001, 2006], ["R56", 2006, 2013], ["F56", 2014, null]]],
  ]],

  ["Mitsubishi", [
    ["ASX", [["ASX", 2010, 2023]]],
    ["Colt", [["Z30", 2004, 2012], ["2023-", 2023, null]]],
    ["Eclipse Cross", [["Eclipse Cross", 2017, null]]],
    ["L200", [["IV", 2006, 2015], ["V", 2015, null]]],
    ["Lancer", [["CY", 2007, 2017]]],
    ["Outlander", [["I", 2001, 2006], ["II", 2006, 2012], ["III", 2012, 2021]]],
    ["Pajero", [["III", 2000, 2006], ["IV", 2006, 2021]]],
    ["Space Star", [["Space Star", 2012, null]]],
  ]],

  ["Nissan", [
    ["Juke", [["F15", 2010, 2019], ["F16", 2019, null]]],
    ["Leaf", [["ZE0", 2010, 2017], ["ZE1", 2017, null]]],
    ["Micra", [["K11", 1992, 2002], ["K12", 2002, 2010], ["K13", 2010, 2017], ["K14", 2017, null]]],
    ["Navara", [["D40", 2005, 2015], ["D23", 2015, null]]],
    ["Note", [["E11", 2006, 2013], ["E12", 2013, 2020]]],
    ["NV200", [["NV200", 2009, null]]],
    ["Primera", [["P12", 2002, 2008]]],
    ["Qashqai", [["J10", 2007, 2013], ["J11", 2013, 2021], ["J12", 2021, null]]],
    ["X-Trail", [["T30", 2001, 2007], ["T31", 2007, 2013], ["T32", 2013, 2021], ["T33", 2022, null]]],
  ]],

  ["Opel", [
    ["Adam", [["Adam", 2012, 2019]]],
    ["Agila", [["A", 2000, 2007], ["B", 2008, 2014]]],
    ["Antara", [["Antara", 2006, 2015]]],
    ["Astra", [["F", 1991, 1998], ["G", 1998, 2004], ["H", 2004, 2010], ["J", 2009, 2015], ["K", 2015, 2021], ["L", 2021, null]]],
    ["Combo", [["C", 2001, 2011], ["D", 2011, 2018], ["E", 2018, null]]],
    ["Corsa", [["B", 1993, 2000], ["C", 2000, 2006], ["D", 2006, 2014], ["E", 2014, 2019], ["F", 2019, null]]],
    ["Crossland", [["Crossland", 2017, null]]],
    ["Grandland", [["Grandland", 2017, null]]],
    ["Insignia", [["A", 2008, 2017], ["B", 2017, 2022]]],
    ["Karl", [["Karl", 2015, 2019]]],
    ["Meriva", [["A", 2003, 2010], ["B", 2010, 2017]]],
    ["Mokka", [["A", 2012, 2019], ["B", 2020, null]]],
    ["Movano", [["A", 1998, 2010], ["B", 2010, 2021], ["C", 2021, null]]],
    ["Vectra", [["B", 1995, 2002], ["C", 2002, 2008]]],
    ["Vivaro", [["A", 2001, 2014], ["B", 2014, 2019], ["C", 2019, null]]],
    ["Zafira", [["A", 1999, 2005], ["B", 2005, 2014], ["C", 2011, 2019]]],
  ]],

  ["Peugeot", [
    ["106", [["106", 1991, 2003]]],
    ["2008", [["I", 2013, 2019], ["II", 2019, null]]],
    ["206", [["206", 1998, 2012]]],
    ["207", [["207", 2006, 2014]]],
    ["208", [["I", 2012, 2019], ["II", 2019, null]]],
    ["306", [["306", 1993, 2002]]],
    ["307", [["307", 2001, 2008]]],
    ["308", [["I", 2007, 2013], ["II", 2013, 2021], ["III", 2021, null]]],
    ["3008", [["I", 2009, 2016], ["II", 2016, 2023], ["III", 2023, null]]],
    ["406", [["406", 1995, 2004]]],
    ["407", [["407", 2004, 2011]]],
    ["5008", [["I", 2009, 2017], ["II", 2017, null]]],
    ["508", [["I", 2010, 2018], ["II", 2018, null]]],
    ["Bipper", [["Bipper", 2008, 2017]]],
    ["Boxer", [["III", 2006, null]]],
    ["Expert", [["II", 2007, 2016], ["III", 2016, null]]],
    ["Partner", [["I", 1996, 2008], ["II", 2008, 2018], ["III", 2018, null]]],
    ["Rifter", [["Rifter", 2018, null]]],
  ]],

  ["Renault", [
    ["Arkana", [["Arkana", 2021, null]]],
    ["Captur", [["I", 2013, 2019], ["II", 2019, null]]],
    ["Clio", [["II", 1998, 2005], ["III", 2005, 2012], ["IV", 2012, 2019], ["V", 2019, null]]],
    ["Espace", [["IV", 2002, 2014], ["V", 2015, 2023]]],
    ["Kadjar", [["Kadjar", 2015, 2022]]],
    ["Kangoo", [["I", 1997, 2008], ["II", 2008, 2021], ["III", 2021, null]]],
    ["Laguna", [["II", 2001, 2007], ["III", 2007, 2015]]],
    ["Master", [["II", 1998, 2010], ["III", 2010, null]]],
    ["Mégane", [["I", 1995, 2002], ["II", 2002, 2008], ["III", 2008, 2016], ["IV", 2016, null]]],
    ["Scénic", [["I", 1996, 2003], ["II", 2003, 2009], ["III", 2009, 2016], ["IV", 2016, 2022]]],
    ["Talisman", [["Talisman", 2015, 2022]]],
    ["Trafic", [["II", 2001, 2014], ["III", 2014, null]]],
    ["Twingo", [["II", 2007, 2014], ["III", 2014, 2023]]],
  ]],

  ["Saab", [
    ["9-3", [["I", 1998, 2002], ["II", 2002, 2012]]],
    ["9-5", [["I", 1997, 2010], ["II", 2010, 2012]]],
  ]],

  ["SEAT", [
    ["Alhambra", [["I", 1996, 2010], ["II", 2010, 2020]]],
    ["Altea", [["Altea", 2004, 2015]]],
    ["Arona", [["Arona", 2017, null]]],
    ["Ateca", [["Ateca", 2016, null]]],
    ["Ibiza", [["6K", 1993, 2002], ["6L", 2002, 2008], ["6J", 2008, 2017], ["KJ", 2017, null]]],
    ["Leon", [["I", 1999, 2005], ["II", 2005, 2012], ["III", 2012, 2020], ["IV", 2020, null]]],
    ["Mii", [["Mii", 2011, 2021]]],
    ["Tarraco", [["Tarraco", 2018, null]]],
    ["Toledo", [["II", 1998, 2004], ["III", 2004, 2009], ["IV", 2012, 2019]]],
  ]],

  ["Škoda", [
    ["Citigo", [["Citigo", 2011, 2020]]],
    ["Enyaq", [["Enyaq", 2020, null]]],
    ["Fabia", [["I", 1999, 2007], ["II", 2007, 2014], ["III", 2014, 2021], ["IV", 2021, null]]],
    ["Kamiq", [["Kamiq", 2019, null]]],
    ["Karoq", [["Karoq", 2017, null]]],
    ["Kodiaq", [["I", 2016, 2023], ["II", 2024, null]]],
    ["Octavia", [["I", 1996, 2010], ["II", 2004, 2013], ["III", 2012, 2020], ["IV", 2019, null]]],
    ["Rapid", [["Rapid", 2012, 2019]]],
    ["Roomster", [["Roomster", 2006, 2015]]],
    ["Scala", [["Scala", 2019, null]]],
    ["Superb", [["I", 2001, 2008], ["II", 2008, 2015], ["III", 2015, 2023], ["IV", 2023, null]]],
    ["Yeti", [["Yeti", 2009, 2017]]],
  ]],

  ["Smart", [
    ["ForFour", [["454", 2004, 2006], ["453", 2014, 2021]]],
    ["ForTwo", [["450", 1998, 2007], ["451", 2007, 2014], ["453", 2014, 2024]]],
  ]],

  ["SsangYong", [
    ["Korando", [["C200", 2010, 2019], ["C300", 2019, 2023]]],
    ["Musso", [["Q200", 2018, 2023]]],
    ["Rexton", [["I", 2001, 2017], ["II", 2017, 2023]]],
    ["Tivoli", [["Tivoli", 2015, 2023]]],
  ]],

  ["Subaru", [
    ["Forester", [["II", 2002, 2008], ["III", 2008, 2013], ["IV", 2013, 2018], ["V", 2018, null]]],
    ["Impreza", [["GD", 2000, 2007], ["GE", 2007, 2011], ["GJ", 2011, 2016], ["GK", 2016, null]]],
    ["Outback", [["III", 2003, 2009], ["IV", 2009, 2014], ["V", 2014, 2020], ["VI", 2020, null]]],
    ["XV", [["I", 2012, 2017], ["II", 2017, null]]],
  ]],

  ["Suzuki", [
    ["Alto", [["Alto", 2002, 2014]]],
    ["Baleno", [["II", 2016, 2019]]],
    ["Grand Vitara", [["I", 1998, 2005], ["II", 2005, 2015]]],
    ["Ignis", [["I", 2000, 2008], ["III", 2016, null]]],
    ["Jimny", [["III", 1998, 2018], ["IV", 2018, null]]],
    ["S-Cross", [["I", 2013, 2021], ["II", 2021, null]]],
    ["Splash", [["Splash", 2008, 2014]]],
    ["Swift", [["II", 2004, 2010], ["III", 2010, 2017], ["IV", 2017, null]]],
    ["SX4", [["I", 2006, 2014]]],
    ["Vitara", [["LY", 2015, null]]],
    ["Wagon R+", [["Wagon R+", 2000, 2008]]],
  ]],

  ["Toyota", [
    ["Auris", [["I", 2006, 2012], ["II", 2012, 2018]]],
    ["Avensis", [["I", 1997, 2003], ["II", 2003, 2009], ["III", 2009, 2018]]],
    ["Aygo", [["I", 2005, 2014], ["II", 2014, 2022], ["X", 2022, null]]],
    ["C-HR", [["I", 2016, 2023], ["II", 2023, null]]],
    ["Camry", [["XV70", 2019, null]]],
    ["Corolla", [["E12", 2001, 2007], ["E15", 2007, 2013], ["E21", 2019, null]]],
    ["Hilux", [["AN10", 2005, 2015], ["AN120", 2015, null]]],
    ["Land Cruiser", [["J120", 2002, 2009], ["J150", 2009, null]]],
    ["Proace", [["I", 2013, 2016], ["II", 2016, null]]],
    ["Prius", [["II", 2003, 2009], ["III", 2009, 2015], ["IV", 2015, 2022]]],
    ["RAV4", [["II", 2000, 2005], ["III", 2005, 2012], ["IV", 2012, 2018], ["V", 2018, null]]],
    ["Verso", [["Verso", 2009, 2018]]],
    ["Yaris", [["XP10", 1999, 2005], ["XP90", 2005, 2011], ["XP130", 2011, 2020], ["XP21", 2020, null]]],
    ["Yaris Cross", [["Yaris Cross", 2021, null]]],
  ]],

  ["Volkswagen", [
    ["Amarok", [["I", 2010, 2020], ["II", 2022, null]]],
    ["Arteon", [["Arteon", 2017, null]]],
    ["Caddy", [["III", 2004, 2015], ["IV", 2015, 2020], ["V", 2020, null]]],
    ["Crafter", [["I", 2006, 2016], ["II", 2017, null]]],
    ["Golf", [["III", 1991, 1997], ["IV", 1997, 2003], ["V", 2003, 2008], ["VI", 2008, 2012], ["VII", 2012, 2020], ["VIII", 2019, null]]],
    ["Jetta", [["V", 2005, 2010], ["VI", 2010, 2018]]],
    ["Passat", [["B5", 1996, 2005], ["B6", 2005, 2010], ["B7", 2010, 2014], ["B8", 2014, 2022], ["B9", 2023, null]]],
    ["Polo", [["6N", 1994, 2001], ["9N", 2001, 2009], ["6R", 2009, 2017], ["AW", 2017, null]]],
    ["Sharan", [["I", 1995, 2010], ["II", 2010, 2022]]],
    ["T-Cross", [["T-Cross", 2019, null]]],
    ["T-Roc", [["T-Roc", 2017, null]]],
    ["Tiguan", [["I", 2007, 2016], ["II", 2016, 2023], ["III", 2023, null]]],
    ["Touareg", [["I", 2002, 2010], ["II", 2010, 2018], ["III", 2018, null]]],
    ["Touran", [["I", 2003, 2015], ["II", 2015, null]]],
    ["Transporter", [["T4", 1990, 2003], ["T5", 2003, 2015], ["T6", 2015, null]]],
    ["Up", [["Up", 2011, 2023]]],
  ]],

  ["Volvo", [
    ["C30", [["C30", 2006, 2013]]],
    ["S60", [["I", 2000, 2009], ["II", 2010, 2018], ["III", 2018, null]]],
    ["S80", [["I", 1998, 2006], ["II", 2006, 2016]]],
    ["V40", [["I", 1995, 2004], ["II", 2012, 2019]]],
    ["V50", [["V50", 2004, 2012]]],
    ["V60", [["I", 2010, 2018], ["II", 2018, null]]],
    ["V70", [["II", 2000, 2007], ["III", 2007, 2016]]],
    ["XC40", [["XC40", 2017, null]]],
    ["XC60", [["I", 2008, 2017], ["II", 2017, null]]],
    ["XC70", [["XC70", 2007, 2016]]],
    ["XC90", [["I", 2002, 2014], ["II", 2014, null]]],
  ]],
];

/* ==========================================================================
   A NYERS LISTÁBÓL TELJES ADATSZERKEZET
   ========================================================================== */

let _id = 0;
const ujId = (elotag) => `${elotag}${(++_id).toString(36)}`;

export function epitsAdatokat() {
  return NYERS.map(([marka, modellek]) => ({
    id: ujId("m"),
    nev: marka,
    modellek: modellek.map(([modell, generaciok]) => ({
      id: ujId("o"),
      nev: modell,
      generaciok: generaciok.map(([gen, tol, ig]) => ({
        id: ujId("g"),
        nev: gen,
        tol,
        ig,
        megjegyzes: "",
        kulcsok: javasoltKulcsok(tol, ig),
      })),
    })),
  }));
}

/** Hány generáció van összesen: a felületen kiírjuk. */
export function darabszam(markak) {
  let modell = 0;
  let gen = 0;
  for (const m of markak) {
    modell += m.modellek.length;
    for (const o of m.modellek) gen += o.generaciok.length;
  }
  return { marka: markak.length, modell, gen };
}
