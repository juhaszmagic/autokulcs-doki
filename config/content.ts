/**
 * ============================================================================
 *  TARTALOM — tudásbázis, friss munkák, hasznos tippek
 * ============================================================================
 *
 *  Cél: a weboldal ne statikus névjegy legyen, hanem élő tartalmi rendszer,
 *  ami a szolgáltatás-oldalakat is erősíti.
 *
 *      Cikk  →  kapcsolódó szolgáltatás  →  telefonhívás
 *
 *  Minden cikk a valós ügyfélkérdésekre válaszol, és belülről linkel a
 *  megfelelő szolgáltatás-oldalra. Ez épít fel valódi téma-lefedettséget
 *  a Google felé — nem tucatnyi üres, kulcsszóra írt szöveg.
 *
 *  ⚠️ SZABÁLY: a cikkek szakmai ismereteket magyaráznak el. Konkrét árat
 *     és ügyfélnevet NEM tartalmaznak.
 *
 *     Elvégzett munkáról szóló esettanulmány KIVÉTEL: az akkor kerülhet be,
 *     ha a szöveget és a fotókat a tulajdonos maga adta, mert a saját
 *     munkájáról ő tud hitelesen nyilatkozni. Ilyenkor is névtelen marad az
 *     ügyfél, és konkrét ár nem szerepelhet. Amit a tulajdonos nem állított,
 *     azt nem egészítjük ki becsléssel.
 *
 *  ── ÚJ CIKK ÍRÁSA ──────────────────────────────────────────────────
 *  Vegyen fel egy új elemet az `articles` tömbbe. Az oldal, a lista, a
 *  sitemap, a kezdőoldali „friss tartalmak” blokk és a strukturált adat
 *  automatikusan frissül.
 * ============================================================================
 */

import { business } from "./business";

/**
 * Az árat SOHA ne írjuk ide kézzel. A `config/business.ts` az egyetlen
 * igazságforrás, onnan kell hivatkozni, különben két helyen kellene
 * karbantartani és az egyik előbb-utóbb elavulna.
 */
const kulcshazArResz = business.pricing.repairs.find(
  (r) => r.name === "Kulcsház csere",
);
const kulcshazAr = kulcshazArResz
  ? `${kulcshazArResz.amount.toLocaleString("hu-HU")}–${kulcshazArResz.to?.toLocaleString("hu-HU")} Ft`
  : "";

export const contentCategories = [
  { id: "elveszett-kulcs", label: "Elveszett kulcs" },
  { id: "kulcsmasolas", label: "Autókulcs másolás" },
  { id: "programozas", label: "Programozás és immobilizer" },
  { id: "autonyitas", label: "Autónyitás" },
  { id: "tippek", label: "Hasznos tippek" },
] as const;

export type CategoryId = (typeof contentCategories)[number]["id"];

export function categoryLabel(id: CategoryId): string {
  return contentCategories.find((c) => c.id === id)?.label ?? id;
}

/* ------------------------------------------------------------------ */

export interface ArticleSection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
  /**
   * Szakaszon belüli fotó, a szöveg után. Csak valódi munkáról készült
   * kép kerülhet ide, illusztráció nem. A fejlécképpel ellentétben nem
   * kötelező: ha nincs megadva, a szakasz csak szöveget mutat.
   *
   * A `ratio` a kép kereteinek aránya. Alapból fekvő (16/9), álló
   * telefonfotónál viszont érdemes „3/4”, különben a keret levágja a
   * kép alját, és pont a lényeg marad ki belőle.
   */
  image?: { src: string; alt: string; ratio?: string };
}

export interface Article {
  slug: string;
  title: string;
  /** Rövid összefoglaló — a kártyákon és a meta descriptionben. */
  excerpt: string;
  category: CategoryId;
  /**
   * ISO dátum. A cikkek a weboldal indulásakor készültek — ha a
   * tulajdonos később frissíti valamelyiket, ide új dátum jöhet.
   */
  date: string;
  /**
   * Fejléckép. Ha nincs feltöltve, tervezett fotóhely jelenik meg.
   * A `ratio` ugyanaz, mint a szakaszképeknél: álló fotóhoz „3/4”.
   */
  image: { src: string; alt: string; ratio?: string };
  metaTitle: string;
  metaDescription: string;
  /** Becsült olvasási idő percben. */
  readingMinutes: number;
  lead: string;
  sections: ArticleSection[];
  faqs?: Array<{ q: string; a: string }>;
  /** Kapcsolódó szolgáltatás-oldalak slugjai — belső linkeléshez. */
  relatedServices: string[];
}

/* ==================================================================
   CIKKEK
   ================================================================== */

export const articles: Article[] = [
  /**
   * Az esetet és a négy fotót a tulajdonos adta, egy valódi munkáról.
   * Amit ő mondott el, tehát szerepelhet a cikkben:
   *   • Opel Corsa D
   *   • a kulcsot MIKROHULLÁMÚ SÜTŐBE tették 7, 8 másodpercre
   *   • szinte teljesen megégett, az autó nem indult
   *   • a helyszínen 20, 25 perc alatt elkészült az új GYÁRI kulcs
   *   • az autó hibátlanul megy tovább
   *
   * A fotókról leolvasható és felhasznált tény:
   *   • a kulcs nyomtatott áramköre feketére égett az egyik oldalán
   *   • a kulcsházban is látszik az égés nyoma
   *   • a készülék képernyője: „Key Learning / Vehicle: Corsa D /
   *     Immobiliser Status / Transponder-Key 1, 2, 3 Programmed”, a
   *     végén „Programming Completed Successfully!”
   *
   * ⚠️ AMIT NEM ÁLLÍTUNK:
   *   • hogy MIÉRT tették mikróba a kulcsot. A tulajdonos nem mondta,
   *     a cikk ezért csak annyit mond, hogy bármi is volt az ok, az
   *     eredmény ugyanaz lett.
   *   • hány kulcs van most a járműben. A képernyőn több sor látszik,
   *     de a párbeszédablak eltakarja egy részét.
   *   • készülékmárkát nem nevezünk meg, pedig a fotón látszik.
   *   • nem állítjuk, hogy a régi kulcsot töröltük, mert ezt a
   *     tulajdonos nem mondta.
   *
   * A mikrohullámú sütőről szóló magyarázat (fémes alkatrész, ívhúzás,
   * az elem veszélye) általános fizikai ismeret, nem az adott esetre
   * vonatkozó állítás.
   *
   * ⚠️ FOTÓK: a tulajdonos kifejezett kérése, hogy a képekhez ne
   *    nyúljunk és ne takarjunk ki semmit. Így is van: vágás, takarás
   *    és elmosás nélkül kerültek fel, csak az EXIF forgatás
   *    érvényesült és méretre lettek hozva.
   */
  {
    slug: "mikroba-tett-autokulcs-opel-corsa-d",
    title: "Mikróba tette az autókulcsot: 8 másodperc alatt tönkrement",
    excerpt:
      "Egy Opel Corsa D kulcsa 7, 8 másodpercet töltött a mikrohullámú sütőben. Az elektronika megégett, az autó nem indult. Új gyári kulcs készült a helyszínen, 20, 25 perc alatt.",
    category: "tippek",
    date: "2026-12-29",
    image: {
      src: "/images/blog/opel-corsa-d-megegett-kulcs-elektronika.jpg",
      alt: "Az Opel Corsa D kulcsának megégett nyomtatott áramköre a mikrohullámú sütő után",
      ratio: "3/4",
    },
    metaTitle: "Mikróba tett autókulcs: Opel Corsa D kulcskészítés",
    metaDescription:
      "Egy Opel Corsa D kulcsa 8 másodpercet töltött a mikróban: az autó nem indult. Mi történik ilyenkor a kulccsal, hogyan készült új gyári kulcs a helyszínen.",
    readingMinutes: 6,
    lead:
      "Egy Opel Corsa D kulcsa hét, nyolc másodpercet töltött a " +
      "mikrohullámú sütőben. Ennyi elég volt ahhoz, hogy az " +
      "elektronika szinte teljesen megégjen, az autó pedig ne induljon " +
      "el. Az új, gyári kulcs a helyszínen elkészült 20, 25 perc alatt, " +
      "a jármű azóta hibátlanul megy. Ebben a cikkben leírjuk, mi " +
      "történik ilyenkor a kulccsal, miért áll meg ettől egy autó, " +
      "valamint mit tegyen, ha a kulcsa vizes lett.",
    sections: [
      {
        heading: "Nyolc másodperc a mikróban, utána nem indult az autó",
        paragraphs: [
          "A kulcs mindössze hét, nyolc másodpercet töltött a " +
            "mikrohullámú sütőben. Ránézésre is látszik az eredmény: a " +
            "nyomtatott áramkör egyik oldala feketére égett, a kulcsházon " +
            "is ott a nyoma.",
          "Az ajtó még nyílt a mechanikus kulcsszárral, az autó viszont " +
            "nem indult el. Ez nem hiba, hanem pontosan az, aminek " +
            "történnie kell: az indításgátló nem ismerte fel a kulcsot.",
          "Bármi is volt az ok, amiért a kulcs a mikróba került, az " +
            "eredmény ugyanez szokott lenni. Ez nem az a hiba, ami " +
            "kivárható vagy magától helyrejön.",
        ],
        image: {
          src: "/images/blog/opel-corsa-d-megegett-kulcshaz.jpg",
          alt: "Az Opel Corsa D kulcsháza belülről, az égés nyomával a nyomtatott áramkör mellett",
          ratio: "3/4",
        },
      },
      {
        heading: "Mi történik a kulccsal a mikrohullámú sütőben",
        paragraphs: [
          "A mikrohullámú sütő nem kívülről melegít, hanem a rezgéseivel " +
            "hozza mozgásba az anyagban lévő vízmolekulákat. Egy autókulcs " +
            "viszont nem étel: fémes alkatrészek, apró vezetősávok és " +
            "forrasztások vannak benne.",
          "A fémes részek a sütő terében szikráznak, a vezetősávokban " +
            "pedig olyan áram indul el, amire azok nincsenek méretezve. " +
            "Ettől ég meg a lemez, olvadnak meg a forrasztások, ettől " +
            "válik használhatatlanná az elektronika. A fotón pontosan ez " +
            "látszik.",
          "Van ennek egy veszélyesebb oldala is: a kulcsban gombelem van. " +
            "Az elem a mikróban felforrósodhat, felpuffadhat, szélsőséges " +
            "esetben ki is éghet. Vagyis nem csak a kulcs megy tönkre, " +
            "hanem a konyhai készülék is megsérülhet, tűz is keletkezhet.",
          "Ezért erre nincs olyan időtartam, ami biztonságos lenne. Nem " +
            "arról van szó, hogy nyolc másodperc sok, kettő pedig kevés " +
            "lenne.",
        ],
      },
      {
        heading: "Miért nem indul ettől az autó",
        paragraphs: [
          "A mai autókulcsban több dolog van egyszerre. Van benne egy " +
            "mechanikus kulcsszár, ami a zárat nyitja. Van benne egy " +
            "távirányító, ami a központi zárat vezérli. És van benne egy " +
            "apró, elem nélkül is működő rész, az indításgátló " +
            "azonosítója.",
          "Indításkor a jármű ezt az azonosítót keresi. Ha nem találja, " +
            "vagy nem azt találja, amit vár, akkor az üzemanyag-ellátást " +
            "és a gyújtást nem engedi. Pont ez az indításgátló dolga: " +
            "kulcs nélkül ne lehessen elvinni az autót.",
          "Ezért fordulhat elő az a furcsának tűnő helyzet, hogy a kulcs " +
            "nyitja az ajtót, a motor mégsem indul. A zár mechanikus, az " +
            "indítás viszont elektronikus azonosításhoz kötött.",
          "Ennél a Corsánál az elektronika égett meg, tehát nem volt mit " +
            "javítani rajta. Ilyenkor nem elem vagy gomb cseréjéről van " +
            "szó, hanem új kulcsról.",
        ],
      },
      {
        heading: "Új gyári kulcs, a helyszínen, 25 perc alatt",
        paragraphs: [
          "Az ügyfél a helyszínen kapott új, gyári kulcsot. Az autót nem " +
            "kellett elvontatni, nem kellett márkakereskedésbe vinni, " +
            "nem kellett napokat várni rá.",
          "A kulcsszár az adott jármű zárjához készült, az elektronikát " +
            "pedig be kellett írni a jármű indításgátlójába. Ez az a " +
            "lépés, amit egy kulcsmásoló gép nem tud elvégezni: a kulcs " +
            "alakja önmagában nem indítja el az autót.",
          "A teljes munka 20, 25 percet vett igénybe. Az autó azóta " +
            "hibátlanul megy.",
        ],
        image: {
          src: "/images/blog/opel-corsa-d-uj-gyari-kulcs.jpg",
          alt: "Az elkészült új gyári Opel kulcs a Corsa D kormánya előtt",
          ratio: "3/4",
        },
      },
      {
        heading: "A programozás és a tesztelés",
        paragraphs: [
          "A programozás a járműben, a diagnosztikai csatlakozón " +
            "keresztül történt. A készülék a Corsa D indításgátlójának " +
            "állapotát mutatja, a művelet végén pedig visszaigazolja, hogy " +
            "a programozás sikeresen lezárult.",
          "Ez azonban még nem a munka vége. A kulcsot ki is próbáljuk: " +
            "nyit, zár, indít. Csak akkor adjuk át, ha mindhárom rendben " +
            "van, vagyis a motor valóban beindul vele.",
        ],
        image: {
          src: "/images/blog/opel-corsa-d-kulcsprogramozas-kesz.jpg",
          alt: "A programozó készülék képernyője a Corsa D indításgátlójának állapotával és a sikeres programozás visszajelzésével",
          ratio: "3/4",
        },
      },
      {
        heading: "Ha vizes lett a kulcs, ezt tegye",
        paragraphs: [
          "A vizes autókulcs önmagában még nem végzetes, a sietős " +
            "szárítás viszont az lehet. Mikró, sütő, hajszárító, radiátor: " +
            "ezek mind olyan hőt adnak, amire az elektronika nincs " +
            "felkészítve.",
          "Helyette ezt érdemes tenni: nyissa szét a kulcsot, vegye ki " +
            "belőle a gombelemet, majd hagyja szobahőmérsékleten, levegőn " +
            "száradni. Türelmes munka, de ettől marad esély arra, hogy a " +
            "kulcs megússza.",
          "Ha a kulcs már nem működik, ne próbálkozzon hosszasan. Minél " +
            "tovább marad nedvesen az áramkör, annál biztosabb a " +
            "korrózió. Ilyenkor a gyors szakmai segítség többet ér, mint " +
            "a házi módszerek.",
        ],
        list: [
          "Ne tegye mikrohullámú sütőbe, sütőbe vagy radiátorra.",
          "Vegye ki az elemet, mielőtt szárítani kezdi.",
          "Hagyja levegőn, szobahőmérsékleten száradni.",
          "Ha a távirányító nem éled fel, keressen szakembert.",
        ],
      },
      {
        heading: "A második kulcs ilyenkor mutatja meg az értékét",
        paragraphs: [
          "Egy tönkrement kulcs azonnal megállítja az autót, ha nincs " +
            "mellette másik. Aki viszont tartalék kulccsal rendelkezik, " +
            "annak ez csak bosszúság, nem pedig elakadás.",
          "Ha csak egy kulcsa van, érdemes időben pótolni. Amíg van egy " +
            "működő darab, addig a pótlás kiszámítható munka. Ha egy sincs, " +
            "a megoldás hosszabb és drágább.",
          "Hívjon fel és mondja meg a pontos típust, az évjáratot és azt, " +
            "hogy hány kulcsa van. Megmondjuk, mi a megoldás, mennyi idő " +
            "és mibe kerül, még a munka megkezdése előtt.",
        ],
      },
    ],
    faqs: [
      {
        q: "Tényleg tönkremegy a kulcs a mikróban?",
        a:
          "Igen. Ennél az Opel Corsa D kulcsnál hét, nyolc másodperc is " +
          "elég volt ahhoz, hogy az áramkör megégjen. A kulcsban fémes " +
          "részek és elem van, ezek a mikrohullámú térben szikráznak és " +
          "felforrósodnak.",
      },
      {
        q: "Megjavítható egy megégett kulcs?",
        a:
          "Ennél a kulcsnál nem volt mit javítani, az elektronika " +
          "megégett. Ilyenkor új kulcs készül, amit be kell programozni a " +
          "jármű indításgátlójába. Hogy az adott esetben van-e mentő " +
          "megoldás, azt a kulcs megnézése után tudjuk megmondani.",
      },
      {
        q: "Miért nyitja a kulcs az ajtót, ha a motor nem indul?",
        a:
          "Mert a zár mechanikus, az indítás viszont elektronikus " +
          "azonosításhoz kötött. Ha az indításgátló nem ismeri fel a " +
          "kulcsot, akkor a motor nem indul, hiába fordul el a kulcsszár " +
          "a zárban.",
      },
      {
        q: "Mennyi idő egy Opel Corsa D kulcs elkészítése?",
        a:
          "Ennél a Corsa D-nél 20, 25 perc volt a teljes munka a " +
          "helyszínen, a programozással és a teszteléssel együtt. A pontos " +
          "időt a típus és az évjárat dönti el.",
      },
      {
        q: "Mit tegyek, ha vizes lett az autókulcsom?",
        a:
          "Nyissa szét, vegye ki a gombelemet, majd hagyja levegőn, " +
          "szobahőmérsékleten száradni. Hőforrást ne használjon hozzá. Ha " +
          "ezután sem működik, keressen szakembert, mert a nedvesség " +
          "korróziót okoz az áramkörön.",
      },
      {
        q: "A helyszínen is tudnak kulcsot készíteni?",
        a:
          "Igen, ez a kulcs is a helyszínen készült el. Az autót nem kell " +
          "sehová vinni, a munkát ott végezzük el, ahol a jármű áll.",
      },
    ],
    relatedServices: [
      "autokulcs-keszites",
      "autokulcs-programozas",
      "kulcshaz-csere",
      "elveszett-autokulcs",
    ],
  },

  /**
   * Az esetet és a három fotót a tulajdonos adta, egy valódi munkáról.
   * Amit ő mondott el, tehát szerepelhet a cikkben:
   *   • 2021-es Škoda Superb, pótkulcs készítés
   *   • GYÁRI kulcs készült
   *   • a munka a HELYSZÍNEN készült el
   *   • a régi kulcs törölve lett a rendszerből
   *   • 45 perc alatt elkészült
   *   • a szerviz kulcs is le lett marva
   *
   * A fotókról leolvasható és felhasznált tény:
   *   • a készülék menüje: „Keyless Go / Immo Programming / VW /
   *     Dismantle and read key to obtain data / MQB49(5C) Key
   *     Disassembly”, mellette csatlakozási rajz és a „Read” gomb,
   *     tehát a kulcs elektronikáját közvetlenül a készülékhez kötve
   *     olvassák ki
   *   • automata kulcsmaró gép marás közben
   *   • a munka végén a készülék kiírja: „Matching completed!”, majd
   *     kéri, hogy a készüléket vegyék ki az autóból a teszteléshez
   *
   * ⚠️ AMIT NEM ÁLLÍTUNK:
   *   • hogy az első fotón melyik kulcs elektronikája látszik (a
   *     meglévőé vagy az újé). A szöveg csak annyit mond, amennyi a
   *     képernyőn áll: a kulcsot szét kell szedni és adatot kiolvasni.
   *   • készülékmárkát nem nevezünk meg, pedig a fotón látszik
   *   • a tulajdonos nem mondta, hogy az autó kulcs nélküli indítású.
   *     A „Keyless Go” a készülék menüpontjának a neve, a cikk is
   *     ennyit mond róla.
   *
   * ⚠️ FOTÓK: a tulajdonos kifejezett kérése, hogy a képeken ne
   *    változtassunk. Így is van: vágás, takarás és elmosás nélkül
   *    kerültek fel, csak az EXIF forgatás érvényesült és méretre
   *    lettek hozva.
   */
  {
    slug: "skoda-superb-potkulcs-gyari-kulcs",
    title: "Škoda Superb pótkulcs: gyári kulcs 45 perc alatt, a helyszínen",
    excerpt:
      "Egy 2021-es Škoda Superbhöz készítettünk gyári pótkulcsot a helyszínen. 45 perc alatt elkészült, a szerviz kulcs lemarásával és a régi kulcs törlésével.",
    category: "programozas",
    date: "2026-12-21",
    image: {
      src: "/images/blog/skoda-superb-ket-gyari-kulcs.jpg",
      alt: "A 2021-es Škoda Superb két gyári kulcsa a kész munka után, a jármű kormánya előtt",
      ratio: "3/4",
    },
    metaTitle: "Škoda Superb pótkulcs, gyári kulcs 45 perc alatt",
    metaDescription:
      "Škoda Superb pótkulcs készítés a helyszínen: gyári kulcs, lemart szerviz kulcs, a régi kulcs törlése a rendszerből. Egy 2021-es Superbnél 45 perc volt.",
    readingMinutes: 5,
    lead:
      "Egy 2021-es Škoda Superb tulajdonosa jött hozzánk pótkulcsért. Az " +
      "új, gyári kulcs a helyszínen elkészült, mindössze 45 perc alatt. A " +
      "kulcsházba rejtett szerviz kulcsot is lemartuk, a régi kulcsot " +
      "pedig töröltük a jármű rendszeréből. Az ügyfél két működő kulccsal " +
      "hajtott el.",
    sections: [
      {
        heading: "Ez nem kulcsmásolás, hanem kulcskészítés",
        paragraphs: [
          "Egy mai Škodánál a pótkulcs nem úgy készül, hogy egy gépen " +
            "lemásolunk egy darab fémet. A kulcs fele elektronika, aminek " +
            "egyeznie kell azzal, amit a jármű vár.",
          "Három külön munkafázisról van szó: adatot kell kiolvasni, a " +
            "kulcsot meg kell marni, végül be kell programozni a járműbe. " +
            "Ha ezek közül bármelyik hiányzik, a kulcs nem lesz teljes " +
            "értékű.",
          "Ezért van az, hogy egy ilyen autókulcs elkészítése szakmai " +
            "feladat, nem pedig percek alatt elintézhető másolás.",
        ],
      },
      {
        heading: "Az első lépés: adat a kulcsból",
        paragraphs: [
          "A munka a kulcs elektronikájával kezdődik. A kulcsot szét kell " +
            "szedni, a nyomtatott áramkört pedig közvetlenül a programozó " +
            "készülékhez kötjük.",
          "A készülék menüje is pontosan ezt írja ki: a kulcsot szét kell " +
            "szerelni és abból adatot kiolvasni. Ez az a lépés, amit egy " +
            "kulcsmásoló gép nem tud elvégezni.",
          "Innen tudjuk, hogy az új kulcs tartalma illeszkedni fog a " +
            "járműhöz. Nem próbálgatásról van szó: a kulcs adata adja meg, " +
            "mit kell beleírni az újba.",
        ],
        image: {
          src: "/images/blog/skoda-superb-kulcs-adatkiolvasas.jpg",
          alt: "A kulcs elektronikája a programozó készülékhez csatlakoztatva, a készülék képernyőjén a csatlakozási rajzzal",
          ratio: "3/4",
        },
      },
      {
        heading: "A marás: a szerviz kulcs is elkészül",
        paragraphs: [
          "A kulcsba tartozik egy rejtett, mechanikus kulcs is, amit a " +
            "kulcsházból lehet kihúzni. Ezt hívják szerviz kulcsnak vagy " +
            "vészkulcsnak.",
          "Erre akkor van szükség, ha a kulcs eleme lemerül vagy az " +
            "elektronika valamiért nem nyitja az ajtót. Ilyenkor ezzel " +
            "lehet mechanikusan kinyitni a vezetőoldali zárat.",
          "Az új kulcsba ez a darab üresen kerül bele, tehát a zárba még " +
            "nem illik. Automata maróval marjuk le az adott jármű " +
            "zárjához. Ennél a Superbnél ez is megtörtént, így a pótkulcs " +
            "minden funkciója működik.",
        ],
        image: {
          src: "/images/blog/skoda-superb-kulcs-marasa.jpg",
          alt: "Az automata kulcsmaró gép marja a kulcs szárát a Škoda Superb zárjához",
          ratio: "3/4",
        },
      },
      {
        heading: "Programozás a járműben, utána tesztelés",
        paragraphs: [
          "A kész kulcs ezután kerül be a jármű rendszerébe. A készülék a " +
            "diagnosztikai csatlakozóra kapcsolódik, a programozás pedig a " +
            "helyszínen, az autóban zajlik.",
          "A művelet végén a készülék visszaigazolja, hogy a párosítás " +
            "megtörtént, majd kéri, hogy a tesztelés előtt vegyük ki a " +
            "készüléket az autóból. Erre jó oka van: a csatlakoztatott " +
            "eszköz zavarhatja a kulcs működésének ellenőrzését.",
          "Ezután következik a próba: nyit, zár, indít. Csak akkor adjuk " +
            "át a kulcsot, ha mindhárom rendben van.",
        ],
      },
      {
        heading: "A régi kulcs törlése",
        paragraphs: [
          "A pótlásnak van egy olyan része, amiről ritkán esik szó: a régi " +
            "kulcs jogosultságának megszüntetése. Ennél a Superbnél ez is " +
            "megtörtént.",
          "Ha egy korábbi kulcs bent marad a rendszerben, az a jármű " +
            "szempontjából ugyanolyan érvényes marad, mint az új. Márpedig " +
            "egy használt autónál senki nem tudja megmondani, hol van most " +
            "az a kulcs.",
          "A munka után tehát a jármű pontosan annyi kulcsot fogad el, " +
            "amennyi az ügyfél kezében van. Ez a különbség a kulcspótlás " +
            "és a kulcskészítés között.",
        ],
      },
      {
        heading: "45 perc, gyári kulccsal, helyben",
        paragraphs: [
          "A teljes munka 45 percet vett igénybe: adatkiolvasás, marás, " +
            "programozás, törlés, tesztelés. Az autót nem kellett " +
            "márkakereskedésbe vinni, nem kellett napokat várni.",
          "Gyári kulcs készült, nem utángyártott. Ez használt autó " +
            "eladásánál külön szempont, mert a vevő ugyanolyan kulcsot " +
            "kap, mint amilyennel a jármű a gyárat elhagyta.",
          "Ha Škoda, Volkswagen, Seat vagy Audi autóhoz kell pótkulcs, " +
            "hívjon fel és mondja meg a pontos típust, az évjáratot és " +
            "azt, hogy hány kulcsa van. Megmondjuk, mi a megoldás, mennyi " +
            "idő és mibe kerül, még a munka megkezdése előtt.",
        ],
      },
    ],
    faqs: [
      {
        q: "Miért kell szétszedni a kulcsot?",
        a:
          "Mert ezeknél a modelleknél nem a kulcs alakja a lényeg, hanem a " +
          "tartalma. A programozó készülék közvetlenül a kulcs " +
          "elektronikájáról olvassa ki az adatot, ehhez pedig hozzá kell " +
          "férni.",
      },
      {
        q: "Mennyi idő egy Škoda Superb pótkulcs?",
        a:
          "Ennél a 2021-es Superbnél 45 perc volt a teljes munka: " +
          "adatkiolvasás, marás, programozás, a régi kulcs törlése és a " +
          "tesztelés. A pontos időt a típus és az évjárat dönti el.",
      },
      {
        q: "A helyszínen is megoldható?",
        a:
          "Igen, ez a kulcs is a helyszínen készült el. Az autót nem kell " +
          "sehová vinni, a munkát ott végezzük el, ahol a jármű áll.",
      },
      {
        q: "Mi az a szerviz kulcs?",
        a:
          "A kulcsházba rejtett mechanikus kulcs, ami kihúzható belőle. " +
          "Akkor használja, ha a kulcs eleme lemerül vagy az elektronika " +
          "nem nyitja az ajtót. Az új kulcsban üresen van, ezért a jármű " +
          "zárjához le kell marni.",
      },
      {
        q: "A régi kulcs használható marad?",
        a:
          "Ennél a munkánál a régi kulcsot töröltük a rendszerből, tehát " +
          "az már nem indítja az autót. Hogy az adott esetben mit érdemes " +
          "törölni, azt a munka előtt egyeztetjük.",
      },
    ],
    relatedServices: [
      "autokulcs-keszites",
      "autokulcs-programozas",
      "autokulcs-masolas",
      "elveszett-autokulcs",
    ],
  },

  /**
   * Az esetet és a három fotót a tulajdonos adta, egy valódi munkáról.
   * Amit ő mondott el, tehát szerepelhet a cikkben:
   *   • 2021-es Lexus UX 250h, pótkulcs programozás
   *   • az ügyfél CASCO biztosítást akart kötni, de csak egy kulcsa volt
   *   • maximális biztonsággal programoztuk fel a kulcsot az autóra
   *   • az elhagyott kulcsot töröltük a rendszerből
   *   • a szerviz kulcs lemarásra került
   *   • kb. 30 perc alatt elkészült, az ügyfél két kulccsal távozott
   *
   * A fotókról leolvasható és felhasznált tény:
   *   • a munka a járműben, a diagnosztikai csatlakozóra kötött
   *     készülékkel készült
   *   • két egyforma Lexus okoskulcs, kihúzható mechanikus kulccsal
   *
   * ⚠️ A CASCO ÉS A KÉT KULCS. A tulajdonos 2026-12-20-án kifejezetten
   *    azt kérte, hogy ezt határozottan mondjuk ki: CASCO-kötéshez két
   *    kulcs kell az autóhoz. Ez az ő napi tapasztalata, ügyfelek sora
   *    jön hozzá pont emiatt, tehát a saját szakmai állítása, nem
   *    becslés. A szöveg ezért a gyakorlatra hivatkozik. NEM idézi
   *    egyetlen biztosító szabályzatát sem, mert azt nem ismerjük.
   *
   *    A `volkswagen-mqb-keyless-kulcsprogramozas` cikk biztosítós
   *    szakasza 2026-12-21-én ugyanígy határozott lett, szintén a
   *    tulajdonos kérésére. A két cikk tehát egyformán fogalmaz.
   *
   * ⚠️ AMIT NEM ÁLLÍTUNK, mert a tulajdonos nem mondta:
   *    • hogy gyári vagy utángyártott kulcs készült
   *    • hogy hol készült a munka
   *
   * ⚠️ FOTÓK: a tulajdonos kifejezett kérése, hogy a képeken semmit ne
   *    változtassunk. Így is van: vágás, takarás és elmosás nélkül
   *    kerültek fel, csak az EXIF forgatás érvényesült és méretre
   *    lettek hozva. (A műhelyfotón látszik a felszerelés, a harmadik
   *    képen egy kulcscímke. A tulajdonos ezt tudja és kérte, hogy
   *    maradjon érintetlenül.)
   */
  {
    slug: "lexus-ux-250h-potkulcs-casco",
    title: "CASCO-hoz két kulcs kell: Lexus UX 250h pótkulcs 30 perc alatt",
    excerpt:
      "CASCO-hoz két kulcs kell. Ennek a 2021-es Lexus UX 250h-nak a tulajdonosa egy kulccsal ment volna biztosítást kötni. A második 30 perc alatt elkészült, az elhagyott kulcs pedig kikerült a rendszerből.",
    category: "elveszett-kulcs",
    date: "2026-12-19",
    image: {
      src: "/images/blog/lexus-ux-250h-ket-kesz-kulcs.jpg",
      alt: "A 2021-es Lexus UX 250h két okoskulcsa a kész munka után",
      ratio: "3/4",
    },
    metaTitle: "CASCO-hoz két kulcs kell: Lexus UX 250h pótkulcs",
    metaDescription:
      "CASCO-t kötne, de csak egy kulcsa van? Két kulcs kell hozzá. Egy 2021-es Lexus UX 250h-hoz 30 perc alatt készült a második, az elhagyott kulcs törlésével.",
    readingMinutes: 5,
    lead:
      "CASCO biztosítást két kulccsal lehet kötni. Ennek a 2021-es Lexus " +
      "UX 250h-nak a tulajdonosa is emiatt keresett meg minket: " +
      "szerződést kötött volna, de mindössze egyetlen kulcsa volt, a " +
      "másikat korábban elhagyta. A második kulcs körülbelül 30 perc " +
      "alatt elkészült, az elhagyott kulcsot pedig töröltük a jármű " +
      "rendszeréből. A kulcsházba rejtett szerviz kulcsot is lemartuk, " +
      "így az ügyfél két teljes értékű kulccsal távozott.",
    sections: [
      {
        heading: "CASCO-hoz két kulcs kell",
        paragraphs: [
          "Ha CASCO biztosítást szeretne kötni az autójára, két kulcsnak " +
            "kell lennie hozzá. A kulcsok számát a szerződéskötésnél " +
            "megkérdezik, a hiányzó kulcs pedig ott azonnal fennakad.",
          "Ezt a gyakorlatban nap mint nap látjuk. Sorra jönnek hozzánk " +
            "azok az autósok, akiket a biztosításkötés küldött el a második " +
            "kulcsért. Jellemzően ekkor derül ki, hogy a régi kulcs évekkel " +
            "korábban elveszett, azóta pedig elég volt az egy.",
          "Ennél a Lexusnál is pontosan ez történt. Az autó egyetlen " +
            "kulccsal jól működött, a hiány csak a CASCO-szerződés előtt " +
            "vált kérdéssé. A megoldás viszont nem bonyolult: a hiányzó " +
            "autókulcs pótolható, az elhagyott darab pedig törölhető a " +
            "jármű rendszeréből.",
        ],
      },
      {
        heading: "Az elhagyott kulcs törlése legalább olyan fontos",
        paragraphs: [
          "Amikor egy autókulcs elvész, nem csak az a baj, hogy kevesebb " +
            "kulcs maradt. A nagyobb gond az, hogy az a kulcs valahol " +
            "megvan: amíg a jármű elfogadja, addig el is indítja az autót.",
          "Ezért nálunk a pótlás soha nem merül ki abban, hogy hozzáadunk " +
            "még egy kulcsot. Az elhagyott darab jogosultságát is " +
            "megszüntetjük, tehát a munka után a jármű pontosan annyi " +
            "kulcsot fogad el, amennyi az ügyfél kezében van.",
          "Ennél a Lexusnál is így történt: két kulcs maradt érvényben, a " +
            "harmadik, elhagyott darab pedig nem indítja többé az autót.",
        ],
        image: {
          src: "/images/blog/lexus-ux-250h-kulcsprogramozas.jpg",
          alt: "A Lexus UX 250h kulcsprogramozása a járműben, a diagnosztikai csatlakozóra kötött készülékkel",
          ratio: "3/4",
        },
      },
      {
        heading: "Az okoskulcs nem másolható, programozni kell",
        paragraphs: [
          "Ez az autó kulcs nélküli indítású: a kulcsot elég a zsebben " +
            "tartani, a jármű felismeri. Ez kényelmes, ugyanakkor azt is " +
            "jelenti, hogy az ilyen kulcs nem másolható le egy " +
            "kulcsmásoló gépen.",
          "Az új kulcsnak be kell kerülnie a jármű rendszerébe, méghozzá " +
            "úgy, hogy a központi elektronika hitelesnek fogadja el. Ez " +
            "programozás, nem másolás.",
          "A munka a járműnél, a diagnosztikai csatlakozón keresztül " +
            "történt. Az autót nem kellett vontatni, szétszerelni pedig " +
            "semmit nem kellett hozzá.",
        ],
        image: {
          src: "/images/blog/lexus-ux-250h-ket-kulcs-a-muhelyben.jpg",
          alt: "A Lexus két okoskulcsa a műhelyben, a kulcskészítéshez használt felszereléssel a háttérben",
          ratio: "3/4",
        },
      },
      {
        heading: "A szerviz kulcs lemarása",
        paragraphs: [
          "A Lexus okoskulcsában van egy rejtett, mechanikus kulcs, ami " +
            "kihúzható a kulcsházból. Ezt hívják szerviz kulcsnak vagy " +
            "vészkulcsnak.",
          "Akkor van rá szükség, ha a kulcs eleme lemerül vagy az " +
            "elektronika valamiért nem nyitja az ajtót. Ilyenkor ezzel a " +
            "kis kulccsal lehet mechanikusan kinyitni a vezetőoldali zárat.",
          "Az új kulcsba ez a darab üresen kerül bele, tehát a zárba még " +
            "nem illik. Le kell marni az adott jármű zárjához. Ennél a " +
            "Lexusnál ez is megtörtént, így a pótkulcs minden funkciója " +
            "működik.",
        ],
      },
      {
        heading: "30 perc alatt kész, két kulccsal állt odébb",
        paragraphs: [
          "A teljes munka körülbelül 30 percet vett igénybe: az új kulcs " +
            "programozása, az elhagyott kulcs törlése, a szerviz kulcs " +
            "lemarása, a végén pedig a kipróbálás.",
          "Mindkét kulcsot leteszteltük: nyit, zár, indít. Az ügyfél " +
            "innentől nem csak a biztosítás miatt van rendben, hanem azért " +
            "is, mert van tartalék kulcsa.",
          "Ez a lényeges különbség: amíg van egy működő kulcs, addig a " +
            "pótlás kiszámítható feladat. Ha az utolsó is elvész, a " +
            "megoldás jóval több munka.",
        ],
      },
      {
        heading: "Lexushoz és Toyotához is készítünk kulcsot",
        paragraphs: [
          "A kulcs nélküli indítású japán autók pótkulcsa rendszeres " +
            "feladat nálunk. Nem kell márkakereskedésbe vinni az autót, a " +
            "munka a helyszínen is elvégezhető.",
          "Ha CASCO-kötés előtt áll vagy eladná az autót, a hiányzó kulcs " +
            "pótlásával érdemes kezdeni. Hívjon fel és mondja meg a pontos " +
            "típust, az évjáratot és azt, hogy hány kulcsa van. Megmondjuk, " +
            "mi a megoldás, mennyi idő és mibe kerül, még a munka " +
            "megkezdése előtt.",
        ],
      },
    ],
    faqs: [
      {
        q: "A CASCO-hoz tényleg két kulcs kell?",
        a:
          "Igen, két kulcsra szükség van. A kulcsok számát a " +
          "szerződéskötésnél megkérdezik, ezért érdemes előbb pótolni a " +
          "hiányzó autókulcsot. A pótlás ennél a Lexusnál 30 perc volt, " +
          "tehát nem ez tartja fel a biztosításkötést.",
      },
      {
        q: "Mi történik az elhagyott kulccsal?",
        a:
          "Töröljük a jármű rendszeréből, tehát onnantól nem indítja az " +
          "autót. Ez ugyanolyan fontos, mint maga a pótlás, hiszen az " +
          "elveszett kulcs valahol megvan.",
      },
      {
        q: "Le lehet másolni egy ilyen okoskulcsot?",
        a:
          "Nem. A kulcs nélküli indítású autóknál a kulcsot a jármű " +
          "elektronikájába kell beprogramozni. Kulcsmásoló gépen ez a " +
          "művelet nem végezhető el.",
      },
      {
        q: "Mennyi idő egy Lexus pótkulcs?",
        a:
          "Ennél a 2021-es UX 250h-nál körülbelül 30 perc volt a teljes " +
          "munka, a törléssel és a teszteléssel együtt. A pontos időt a " +
          "típus és az évjárat dönti el.",
      },
      {
        q: "Mi az a szerviz kulcs?",
        a:
          "A kulcsházba rejtett mechanikus kulcs, ami kihúzható belőle. " +
          "Akkor használja, ha a kulcs eleme lemerül vagy az elektronika " +
          "nem nyitja az ajtót. Az új kulcsban üresen van, ezért a jármű " +
          "zárjához le kell marni.",
      },
    ],
    relatedServices: [
      "elveszett-autokulcs",
      "autokulcs-programozas",
      "autokulcs-keszites",
      "autokulcs-masolas",
    ],
  },

  /**
   * Az esetet és a három fotót a tulajdonos adta, egy valódi munkáról.
   * Amit ő mondott el, tehát szerepelhet a cikkben:
   *   • 2021-es Volkswagen Golf, az ügyfél autókereskedő
   *   • a kereskedő EGY kulccsal vette meg az autót
   *   • GYÁRI kulcsot kapott tőlünk, nem utángyártottat
   *   • az új kulcs biztonságosan fel lett programozva
   *   • a régi kulcs törölve lett
   *   • a szerviz kulcs (a kulcsházba rejtett mechanikus kulcs) le lett
   *     marva
   *   • így két gyári kulccsal tudja továbbadni az új tulajdonosnak
   *
   * A fotókról leolvasható és felhasznált tény:
   *   • fekete Golf 8, digitális műszerfal
   *   • két egyforma, gyári Golf 8 kulcs
   *
   * ⚠️ AMIT NEM ÁLLÍTUNK, mert a tulajdonos nem mondta:
   *   • mennyi ideig tartott a munka
   *   • hol készült (a fotók kültéren készültek, de ezt nem írjuk le
   *     ténynek)
   *   • hogy az autó kulcs nélküli indítású-e
   *
   * ⚠️ A „régi kulcs törölve lett” úgy szerepel a cikkben, hogy a jármű
   *    ettől már csak a kereskedőnél lévő két kulcsot fogadja el. Ez
   *    következik abból, amit a tulajdonos mondott (két gyári kulccsal
   *    adja tovább), de ha mégis mást jelentett, a mondat egy helyen
   *    javítható: „A programozás” szakasz utolsó bekezdése.
   *
   * ⚠️ FOTÓK: a tulajdonos kifejezett kérése, hogy a képeken semmit ne
   *    takarjunk ki és ne módosítsunk. Így is van: vágás, takarás és
   *    elmosás nélkül kerültek fel, csak az EXIF forgatás érvényesült
   *    és méretre lettek hozva. (Az első képen részben látszik a
   *    rendszám, a másodikon a kilométeróra állása. A tulajdonos ezt
   *    tudja és kérte, hogy maradjon érintetlenül.)
   */
  {
    slug: "vw-golf-8-potkulcs-autokereskedonek",
    title: "VW Golf 8 pótkulcs: egy kulccsal vette, kettővel adja tovább",
    excerpt:
      "Egy autókereskedő egyetlen kulccsal vásárolt 2021-es Golfot. Gyári pótkulcsot készítettünk hozzá, a régi kulcs törlésével és a szerviz kulcs lemarásával, így két gyári kulccsal adhatja tovább.",
    category: "kulcsmasolas",
    date: "2026-12-17",
    image: {
      src: "/images/blog/vw-golf-8-potkulcs-ket-gyari-kulcs.jpg",
      ratio: "3/4",
      alt: "A 2021-es Volkswagen Golf két gyári kulcsa a kész munka után, a jármű előtt",
    },
    metaTitle: "Golf 8 pótkulcs autókereskedőnek, gyári kulccsal",
    metaDescription:
      "Egy kulccsal vett 2021-es VW Golfhoz készítettünk gyári pótkulcsot: az új kulcs felprogramozva, a régi törölve, a szerviz kulcs lemarva. Két kulccsal adható tovább.",
    readingMinutes: 5,
    lead:
      "Egy autókereskedő keresett meg minket: egy 2021-es Volkswagen " +
      "Golfot vásárolt, amihez mindössze egyetlen kulcs tartozott. Gyári " +
      "pótkulcsot kapott tőlünk, amit biztonságosan felprogramoztunk a " +
      "járműbe. A régi kulcs törölve lett, a kulcsházba rejtett szerviz " +
      "kulcsot pedig lemartuk, így az is nyitja az ajtót. A kereskedő " +
      "innentől két gyári kulccsal tudja továbbadni az autót.",
    sections: [
      {
        heading: "Az egy kulcs az autó árából megy le",
        paragraphs: [
          "Használt autónál a vevő egyik első kérdése az, hogy hány kulcs " +
            "tartozik hozzá. Ha csak egy, abból rögtön alku lesz, mert a vevő " +
            "tudja, hogy a második kulcs az ő költsége lesz.",
          "Ezt a kereskedő is pontosan tudta, ezért nem várt vele. Inkább " +
            "még az értékesítés előtt megcsináltatta, hogy az autó " +
            "hiánytalan legyen.",
          "A másik ok kényelmi: egy kereskedésben az autót sokan mozgatják. " +
            "Ha egyetlen kulcs van, az előbb-utóbb pont akkor nincs kéznél, " +
            "amikor szükség lenne rá.",
        ],
      },
      {
        heading: "Gyári kulcsot kapott, nem utángyártottat",
        paragraphs: [
          "Erre a Golfra gyári kulcs került, ugyanolyan, mint amivel az autó " +
            "elhagyta a gyárat. A képen a két kulcs egymás mellett van, " +
            "megkülönböztethetetlenül.",
          "Ennek eladásnál külön jelentősége van. A vevő kézbe veszi mind a " +
            "kettőt. Nem egy másmilyen tapintású, eltérő feliratú darabot kap " +
            "a második kulcs helyett.",
          "A gyári kulcsház ráadásul pontosan illeszkedik, a gombok ugyanúgy " +
            "működnek, az elektronika pedig az a darab, amire a jármű " +
            "rendszere számít.",
        ],
        image: {
          src: "/images/blog/vw-golf-8-kulcsok-a-kormanynal.jpg",
      ratio: "3/4",
          alt: "A két gyári Volkswagen Golf kulcs a jármű kormánya előtt, a digitális műszerfallal a háttérben",
        },
      },
      {
        heading: "A programozás: az új kulcs bekerül, a régi kikerül",
        paragraphs: [
          "Egy mai Volkswagennél a kulcs nem attól működik, hogy beleillik a " +
            "zárba. A jármű elektronikájának fel kell ismernie, különben " +
            "nyitni nyit, indítani viszont nem indít.",
          "Az új autókulcsot ezért be kell írni a jármű rendszerébe. Ez " +
            "nálunk nem a kulcs tulajdonosának bizalmán múlik: a munka " +
            "végén a járműben pontosan az a kulcskészlet van, aminek lennie " +
            "kell.",
          "Ennél a Golfnál a régi kulcs törlése is megtörtént. Ettől a " +
            "jármű már csak azt a két kulcsot fogadja el, ami a kereskedőnél " +
            "van, korábbi darab nem indítja az autót.",
        ],
        image: {
          src: "/images/blog/vw-golf-8-muszerfal.jpg",
      ratio: "3/4",
          alt: "A 2021-es Volkswagen Golf digitális műszerfala a kész munka után",
        },
      },
      {
        heading: "A szerviz kulcs lemarása",
        paragraphs: [
          "A mai Golf autókulcsában van egy rejtett, mechanikus kulcs. Ezt " +
            "hívják szerviz kulcsnak vagy vészkulcsnak: a kulcsházból " +
            "húzható ki.",
          "Erre akkor van szükség, ha a kulcs eleme lemerül, vagy ha valami " +
            "miatt az elektronika nem nyitja az ajtót. Ilyenkor ezzel a kis " +
            "kulccsal lehet mechanikusan kinyitni a vezetőoldali zárat.",
          "Az új kulcsba ez a darab üresen kerül bele, tehát a zárba még nem " +
            "illik. Le kell marni az adott jármű zárjához. Ennél a Golfnál " +
            "ez is megtörtént, így a pótkulcs minden funkciója működik, nem " +
            "csak a távirányító.",
        ],
      },
      {
        heading: "Mit kap ezzel az új tulajdonos",
        paragraphs: [
          "Két gyári kulcsot, amiből mind a kettő nyit, zár és indít. Ez " +
            "nem apróság: ha az egyik elveszik, a másikkal pótolható, tehát " +
            "nem kell a legdrágább megoldáshoz nyúlni.",
          "A jármű kulcskészlete rendezett, tehát nincs a rendszerben olyan " +
            "kulcs, ami ismeretlen helyen van. Használt autó vásárlásakor " +
            "pont ez az, amit a vevő nem tud leellenőrizni.",
          "Átvételkor mindent kipróbáltunk: nyit, zár, indít, a szerviz " +
            "kulcs pedig nyitja a zárat.",
        ],
      },
      {
        heading: "Kereskedőknek és magánszemélyeknek egyaránt",
        paragraphs: [
          "Ugyanezt a munkát autókereskedésnek és magánszemélynek is " +
            "elvégezzük. A kereskedőnél az a szempont, hogy az autó " +
            "hiánytalanul álljon ki a sorba, a magánszemélynél pedig az, " +
            "hogy eladáskor ne a kulcs legyen az alku tárgya.",
          "Hívjon fel és mondja meg a pontos típust, az évjáratot és azt, " +
            "hogy hány kulcsa van. Megmondjuk, mi a megoldás, mennyi idő és " +
            "mibe kerül, még a munka megkezdése előtt.",
        ],
      },
    ],
    faqs: [
      {
        q: "Miért fontos a második kulcs az autó eladásakor?",
        a:
          "Mert a vevő rákérdez. Ha csak egy kulcs van, abból árengedmény " +
          "lesz. A második autókulcs pótlása ráadásul mindig olcsóbb, mint az " +
          "a helyzet, amikor az utolsó kulcs is elveszik.",
      },
      {
        q: "Mi az a szerviz kulcs?",
        a:
          "A kulcsházba rejtett mechanikus kulcs, ami kihúzható belőle. " +
          "Akkor van rá szükség, ha a kulcs eleme lemerül vagy az " +
          "elektronika nem nyitja az ajtót. Az új kulcsban üresen van, ezért " +
          "a jármű zárjához le kell marni.",
      },
      {
        q: "Miért kell törölni a régi kulcsot?",
        a:
          "Hogy a járművet csak azok a kulcsok indítsák, amik az ügyfélnél " +
          "vannak. Használt autónál ez a legfontosabb biztonsági lépés, mert " +
          "az előző kulcsok sorsát utólag nem lehet leellenőrizni.",
      },
      {
        q: "Gyári kulcsot kapok vagy utángyártottat?",
        a:
          "Ennél a Golfnál gyári kulcs készült. Hogy az adott járműhöz mi " +
          "érhető el, azt a típus és az évjárat ismeretében mondjuk meg " +
          "telefonon, még a munka megkezdése előtt.",
      },
      {
        q: "Mennyi idő egy ilyen pótkulcs?",
        a:
          "Ezt a típus és az évjárat dönti el. Mondja meg telefonon a " +
          "pontos adatokat, mi pedig megmondjuk, mennyi időt vegyen rá.",
      },
    ],
    relatedServices: [
      "autokulcs-masolas",
      "autokulcs-programozas",
      "autokulcs-keszites",
      "elveszett-autokulcs",
    ],
  },

  /**
   * Az esetet és a két fotót a tulajdonos adta, egy valódi munkáról.
   * Amit ő mondott el, tehát szerepelhet a cikkben:
   *   • Mercedes W210, 1997-es évjárat, pótkulcs készítés
   *   • 40 perc alatt elkészült az új INFRÁS kulcs
   *   • ezekben a korai modellekben NINCS OBD csatlakozó, ezért a
   *     gyújtáskapcsolót szét kellett szedni és abba beleírni az új
   *     kulcsot
   *   • tökéletesen működik, a távirányító is megy
   *
   * A fotókról leolvasható és felhasznált tény:
   *   • a készülék menüje: „Immo Programming / Benz / Select from
   *     system / Read Write Key / Read/Write key via IR”, tehát
   *     infravörös úton írt kulcs
   *   • a kijelzőn: az aktiváló kulcsot a gyújtáskapcsolóba (EIS) kell
   *     helyezni az aktiváláshoz
   *
   * ⚠️ NEM állítjuk, hogy a távirányító melyik jellel dolgozik (infra
   *    vagy rádió). A tulajdonos annyit mondott, hogy „a távirányító is
   *    megy”, a kulcs és az autó közötti kapcsolat pedig infravörös. A
   *    cikk csak ennyit mond, találgatás nincs benne.
   *
   * ⚠️ FOTÓK: a tulajdonos kérése, hogy a képeken ne változtassunk.
   *    Így is van: takarás, elmosás és vágás nélkül kerültek fel.
   */
  {
    slug: "mercedes-w210-potkulcs-infras-kulcs",
    title: "Mercedes W210 pótkulcs: infrás kulcs, OBD nélkül",
    excerpt:
      "Egy 1997-es Mercedes W210-hez készítettünk infrás pótkulcsot 40 perc alatt. Ezekben a modellekben nincs OBD csatlakozó, ezért a gyújtáskapcsolót kellett szétszedni.",
    category: "programozas",
    date: "2026-12-07",
    image: {
      src: "/images/blog/mercedes-w210-potkulcs.jpg",
      alt: "Az 1997-es Mercedes W210 két kulcsa a kész munka után, a jármű utasterében",
    },
    metaTitle: "Mercedes W210 pótkulcs, infrás kulcs Budapest",
    metaDescription:
      "Mercedes W210 pótkulcs készítés: az infrás kulcsot a gyújtáskapcsolóba kell beleírni, mert ezekben a modellekben nincs OBD csatlakozó. 40 perc alatt kész.",
    readingMinutes: 5,
    lead:
      "Egy 1997-es Mercedes W210 tulajdonosa jött hozzánk pótkulcsért. Az " +
      "új, infrás kulcs 40 perc alatt elkészült. Ezekben a korai " +
      "modellekben nincs olyan csatlakozó, amin keresztül a mai autóknál " +
      "dolgozunk, ezért a gyújtáskapcsolót szét kellett szedni és abba " +
      "beleírni az új kulcsot. Működik minden, a távirányító is.",
    sections: [
      {
        heading: "A régi autó nem jelent egyszerűbb munkát",
        paragraphs: [
          "Sokan abban a hitben hívnak, hogy egy harminc éves autónál a kulcs " +
            "csak egy darab fém, tehát pár perc az egész. A valóság ennek " +
            "sokszor pont az ellenkezője.",
          "Ezeknél a Mercedeseknél a kulcs már elektronikus, de még nincs meg " +
            "az a csatlakozó, amin a mai autóknál dolgozunk. Vagyis az " +
            "elektronika bonyolultsága megvan, a kényelmes hozzáférés viszont " +
            "nincs.",
          "Ettől lesz ez szerelési feladat is, nem csak programozás.",
        ],
      },
      {
        heading: "Mit jelent az, hogy infrás kulcs?",
        paragraphs: [
          "A W210 kulcsa infravörös jellel beszél az autóval, hasonlóan " +
            "ahhoz, ahogy a tévé távirányítója működik. Nem elég tehát, hogy " +
            "a kulcs illik a zárba: a jármű elektronikájának is fel kell " +
            "ismernie.",
          "Az autó ezt a gyújtáskapcsolónál ellenőrzi, oda kerül be a kulcs. " +
            "Ez az a pont, ahol az új kulcsot is aktiválni kell, miután " +
            "elkészült.",
          "Ez egyben azt is jelenti, hogy egy ilyen kulcsot nem lehet " +
            "egyszerűen lemásolni egy kulcsmásoló gépen. Az új kulcsnak nem " +
            "csak formára kell egyeznie, hanem a jármű rendszerébe is be kell " +
            "kerülnie.",
        ],
        image: {
          src: "/images/blog/mercedes-w210-infras-kulcsok.jpg",
          alt: "A Mercedes W210 régi és új infrás kulcsa a kész munka után",
        },
      },
      {
        heading: "Nincs OBD, ezért a gyújtáskapcsolót szedtük szét",
        paragraphs: [
          "A mai autóknál a diagnosztikai csatlakozóra kötjük a készüléket és " +
            "onnan dolgozunk. Ezekben a korai modellekben ez a lehetőség " +
            "nincs meg.",
          "Marad tehát az, hogy a gyújtáskapcsolóhoz férünk hozzá " +
            "közvetlenül: kiszereljük, szétszedjük, az új kulcs adata pedig oda " +
            "kerül be. Ez óvatos munka, mert egy harminc éves autóban a " +
            "műanyagok már nem olyan rugalmasak, mint újkorukban.",
          "Cserébe nem kell a járművet elvontatni és nem kell " +
            "márkakereskedésbe menni vele.",
        ],
      },
      {
        heading: "40 perc alatt kész, a távirányító is megy",
        paragraphs: [
          "A teljes munka 40 percet vett igénybe, a szétszereléssel és a " +
            "visszaszereléssel együtt. Az új kulcs a gyújtáskapcsolóban " +
            "aktiválódott, onnantól indítja az autót.",
          "A távirányító funkció is működik rajta, tehát nem egy csonka " +
            "pótkulcs lett belőle, hanem teljes értékű második kulcs. A végén " +
            "mindent kipróbáltunk: nyit, zár, indít.",
        ],
      },
      {
        heading: "Ha W210-e van és csak egy kulcsa, ne várjon sokáig",
        paragraphs: [
          "Ezeknél az autóknál az egy kulcs komolyabb kockázat, mint egy mai " +
            "járműnél. Nem csak azért, mert a kulcs maga is korosodik, hanem " +
            "azért is, mert ha elveszik az utolsó, a megoldás jóval több " +
            "munka.",
          "Amíg van egy működő kulcs, addig a pótlás kiszámítható feladat. " +
            "Ezt a tulajdonos is így gondolta, ezért jött el időben, nem " +
            "pedig akkor, amikor már baj van.",
          "Ha használt W210-et vagy hasonló korú Mercedest vásárol, érdemes " +
            "megkérdezni, hány kulcs tartozik hozzá. Ez az autó árába is " +
            "beleszámít.",
        ],
      },
      {
        heading: "Régi Mercedeshez is készítünk kulcsot",
        paragraphs: [
          "A régebbi Mercedesek nem tartoznak a könnyű munkák közé, de " +
            "megfelelő eszközzel és gyakorlattal megoldhatók. Ennél a " +
            "W210-nél is ez történt.",
          "Mondja meg telefonon a pontos típust, az évjáratot és azt, hogy " +
            "hány kulcsa van. Megmondjuk, mi a megoldás, mennyi idő és mibe " +
            "kerül, még a munka megkezdése előtt.",
        ],
      },
    ],
    faqs: [
      {
        q: "Miért bonyolultabb egy régi Mercedes kulcsa?",
        a:
          "Mert az elektronika már benne van, a kényelmes hozzáférés viszont " +
          "még nincs. Ezekben a korai modellekben nincs olyan csatlakozó, " +
          "amin a mai autóknál dolgozunk, ezért a gyújtáskapcsolóhoz kell " +
          "hozzáférni.",
      },
      {
        q: "Mit jelent az, hogy infrás kulcs?",
        a:
          "Azt, hogy a kulcs infravörös jellel beszél az autóval, hasonlóan " +
          "a tévé távirányítójához. Ezért nem elég a kulcsot lemásolni: az " +
          "újat a jármű rendszerébe is be kell írni.",
      },
      {
        q: "Ki kell szerelni valamit az autóból?",
        a:
          "Ennél a W210-nél igen, a gyújtáskapcsolót. Ez óvatos szerelési " +
          "munka, de az autó nem sérül meg tőle, a végén minden visszakerül " +
          "a helyére.",
      },
      {
        q: "Mennyi idő egy W210 pótkulcs?",
        a:
          "Ennél az 1997-es W210-nél a teljes munka 40 perc volt, a " +
          "szereléssel és a teszteléssel együtt. A pontos időt a típus és az " +
          "évjárat dönti el.",
      },
      {
        q: "A távirányító is működik az új kulcson?",
        a:
          "Ennél a kulcsnál igen, tehát teljes értékű második kulcs lett " +
          "belőle. Hogy az adott járműnél mi oldható meg, azt a típus és az " +
          "évjárat ismeretében mondjuk meg.",
      },
    ],
    relatedServices: [
      "autokulcs-keszites",
      "autokulcs-programozas",
      "autokulcs-masolas",
      "elveszett-autokulcs",
    ],
  },

  /**
   * Az esetet és a három fotót a tulajdonos adta, egy valódi munkáról.
   * Amit ő mondott el, tehát szerepelhet a cikkben:
   *   • 2019-es Toyota Corolla, pótkulcs készítés a HELYSZÍNEN
   *   • a tulajdonos épp eladta az autót. Azt kérte, hogy a VEVŐ
   *     SZEME LÁTTÁRA készüljön el az új kulcs a régi helyett
   *   • az új kulcs 20 perc alatt elkészült
   *   • a régi kulcs törölve lett
   *   • friss, újabb autónál is megoldható, biztonságosan
   *   • letesztelve átadva, a vevő két működő kulccsal vitte el az autót
   *
   * A fotókról leolvasható és felhasznált tény:
   *   • a készülék kijelzőjén „COROLLA/Blade Key/2019-”, tehát
   *     kihajtható, bicskakulcsos változat, nem kulcs nélküli indítású
   *   • „Remote control learning / Learning succeeded.”
   *
   * ⚠️ FOTÓK: a tulajdonos kifejezett kérése, hogy semmit ne takarjunk
   *    ki. Így is van: vágás, takarás és elmosás nélkül kerültek fel.
   *    (A programozó képernyőjén olvasható a jármű alvázszáma. A
   *    tulajdonos ezt tudja, többször is kérte, hogy maradjon minden
   *    érintetlenül, ezért nincs rajta takarás. Ha egyszer mégis kell,
   *    a két készülékes képen van, a bal alsó sarokban.)
   */
  {
    slug: "toyota-corolla-potkulcs-auto-eladasakor",
    title: "Toyota Corolla pótkulcs az autó eladásakor, a vevő előtt",
    excerpt:
      "Egy 2019-es Toyota Corollához a helyszínen készült pótkulcs, a vevő szeme láttára, 20 perc alatt. A régi kulcs kikerült a járműből, a vevő két működő kulccsal hajtott el.",
    category: "kulcsmasolas",
    date: "2026-12-05",
    image: {
      src: "/images/blog/toyota-corolla-potkulcs-eladaskor.jpg",
      alt: "A 2019-es Toyota Corolla két kulcsa a kész munka után, a jármű utasterében",
    },
    metaTitle: "Toyota Corolla pótkulcs az autó eladásakor",
    metaDescription:
      "Autót ad el vagy vesz? Egy 2019-es Toyota Corollánál a vevő előtt készült pótkulcs 20 perc alatt, a régi kulcs törlésével. Így lesz rendezett a kulcsok sorsa.",
    readingMinutes: 5,
    lead:
      "Egy 2019-es Toyota Corollához készítettünk pótkulcsot ott, ahol az " +
      "autó állt. A helyzet nem a megszokott volt: a tulajdonos épp eladta " +
      "a kocsit, azt kérte, hogy az új kulcs a vevő szeme láttára " +
      "készüljön el. Húsz perc alatt megvolt, a régi kulcs pedig kikerült " +
      "a járműből. A vevő két működő kulccsal hajtott el.",
    sections: [
      {
        heading: "Adásvételnél a kulcs is a megállapodás része",
        paragraphs: [
          "Az autó átadásánál mindenki a papírokra figyel. A kulcsok " +
            "jellemzően annyiban merülnek ki, hogy az eladó átnyújt egyet és " +
            "annyiban maradnak.",
          "Pedig a vevő szempontjából ez nyitott kérdés marad: hány kulcs " +
            "van betanítva a járműbe, hol vannak a többiek? Ezt kívülről " +
            "nem lehet megmondani, az autó pedig nem köti az orrára.",
          "Ennél a Corollánál a két fél ezt a kérdést együtt zárta le, még " +
            "az átadás előtt. Szerintünk ez a legjobb, ami egy adásvételnél " +
            "a kulcsokkal történhet.",
        ],
      },
      {
        heading: "Mit nyer ezzel a vevő?",
        paragraphs: [
          "Egyrészt két működő kulcsot kap egy helyett, tehát nem neki kell " +
            "majd pótkulccsal foglalkoznia az első hónapokban.",
          "Másrészt, ami még fontosabb, a régi kulcs kikerült a járműből. " +
            "Onnantól az a kulcs nem indítja az autót, akárhol is van, " +
            "akárkinél is maradt. Ez az a bizonyosság, amit egy adásvételnél " +
            "amúgy nem lehet megszerezni.",
          "A végén minden kulcsot kipróbáltunk a vevő előtt, tehát nem egy " +
            "ígéretet kapott, hanem látta működni mindkettőt.",
        ],
        image: {
          src: "/images/blog/toyota-corolla-tavriranyito-tanitas.jpg",
          alt: "A készülék visszaigazolja, hogy a Toyota Corolla betanulta az új kulcs távirányítóját",
        },
      },
      {
        heading: "Mit nyer vele az eladó?",
        paragraphs: [
          "Bizalmat, méghozzá a legjobb pillanatban. Az adásvétel az a " +
            "helyzet, ahol két idegen ember néhány óra alatt dönt egy nagy " +
            "összegről. Minden gesztus számít, ami azt mutatja, hogy az " +
            "eladónak nincs rejtegetnivalója.",
          "Ez a gesztus ráadásul nem szöveg, hanem látható tett: a vevő " +
            "végignézi, ahogy az új kulcs elkészül és ahogy a régi kikerül " +
            "az autóból.",
          "Praktikus haszna is van. Így nem marad nyitott kérdés, amin a " +
            "vevő utólag akadhat fenn. Az eladót sem keresi majd két hét " +
            "múlva egy kulcsügy miatt.",
        ],
      },
      {
        heading: "Húsz perc, a helyszínen",
        paragraphs: [
          "Az autót nem kellett elvinni sehova. A munka ott zajlott, ahol a " +
            "jármű állt, a két fél pedig végig ott volt mellette.",
          "A készülékkel azonosítottuk a járművet, elkészült az új kulcs, " +
            "majd következett a betanítás a jármű rendszerébe. Ezt követte a " +
            "régi kulcs kiléptetése, végül a tesztelés: nyit, zár, indít, " +
            "mindkét kulccsal.",
          "A teljes munka húsz percet vett igénybe. Ennyi idő alatt rendezve " +
            "lett egy olyan kérdés, ami később komoly bosszúságot okozhatott " +
            "volna.",
        ],
        image: {
          src: "/images/blog/toyota-corolla-kulcs-keszites.jpg",
          alt: "Autókulcs készítés a Toyota Corolla utasterében, a helyszínen",
        },
      },
      {
        heading: "Újabb autónál sem akadály",
        paragraphs: [
          "Sokan azt gondolják, hogy egy pár éves autóhoz csak a " +
            "márkakereskedés tud kulcsot adni. Ez nem így van.",
          "Az újabb járműveknél tényleg összetettebb a feladat, mint " +
            "régen, de megfelelő eszközzel és gyakorlattal biztonságosan " +
            "elvégezhető. Ennél a 2019-es Corollánál is ez történt, a " +
            "helyszínen, húsz perc alatt.",
          "Hogy az adott autónál mi a megoldás, azt a típus és az évjárat " +
            "dönti el. Ezért kérdezzük meg ezeket telefonon, még mielőtt " +
            "elindulnánk.",
        ],
      },
      {
        heading: "Autót ad el vagy vesz? Érdemes a kulcsokat is rendezni",
        paragraphs: [
          "Ha eladja az autóját, a kulcsok rendbetétele olcsó módja annak, " +
            "hogy a vevő bizalmát megnyerje. Ha vásárol, akkor Önnek áll " +
            "érdekében, hogy ez megtörténjen, mielőtt elhajt a kocsival.",
          "Mondja meg telefonon a pontos típust, az évjáratot és azt, hogy " +
            "hány kulcs van. Megmondjuk, mi a megoldás és mibe kerül, még a " +
            "munka megkezdése előtt. Ha kell, kimegyünk oda, ahol az átadás " +
            "zajlik.",
        ],
      },
    ],
    faqs: [
      {
        q: "Eladom az autómat, mire figyeljek a kulcsoknál?",
        a:
          "Arra, hogy a vevő tudja, hány kulcs van betanítva a járműbe. Ha " +
          "valamelyik kulcs nincs meg, azt érdemes kiléptetni az autóból, " +
          "lehetőleg még az átadás előtt. Ez a vevőnek biztonság, Önnek " +
          "pedig bizalmat épít.",
      },
      {
        q: "Vevőként mit kérjek az eladótól?",
        a:
          "Kérdezze meg, hány kulcs tartozik az autóhoz és mindegyik megvan-e. " +
          "Ha nem, érdemes még az átadás előtt pótkulcsot készíttetni és a " +
          "hiányzó kulcsot kiléptetni. Ennél a Corollánál pont ez történt, a " +
          "vevő szeme láttára.",
      },
      {
        q: "Tényleg ki lehet léptetni a régi kulcsot az autóból?",
        a:
          "Igen. A jármű kulcsmemóriája úgy állítható be, hogy csak azok a " +
          "kulcsok maradjanak benne, amik ténylegesen megvannak. A többi " +
          "onnantól nem indítja az autót.",
      },
      {
        q: "Mennyi idő egy ilyen pótkulcs készítés?",
        a:
          "Ennél a 2019-es Toyota Corollánál a teljes munka húsz perc volt, a " +
          "tesztelést is beleértve. A pontos időt a típus és az évjárat " +
          "dönti el.",
      },
      {
        q: "Újabb autóhoz is tudnak kulcsot készíteni?",
        a:
          "Igen. Az újabb járműveknél összetettebb a feladat, de megfelelő " +
          "eszközzel és gyakorlattal biztonságosan elvégezhető. Mondja meg a " +
          "típust és az évjáratot, mi pedig megmondjuk, mi a megoldás.",
      },
    ],
    relatedServices: [
      "autokulcs-masolas",
      "autokulcs-programozas",
      "autokulcs-keszites",
      "elveszett-autokulcs",
    ],
  },

  /**
   * Az esetet és a négy fotót a tulajdonos adta, egy valódi munkáról.
   * Amit ő mondott el, tehát szerepelhet a cikkben:
   *   • 2022-es Škoda Octavia, elveszett kulcs pótlása a HELYSZÍNEN
   *   • egy óra alatt elkészült
   *   • gyári kulcsot kapott, mert azt lehet megbízhatóan programozni
   *     és abban benne van a kulcs nélküli nyitás is
   *   • minden tökéletesen működik
   *   • az elveszett (régi) kulcs törölve lett
   *
   * A fotókról leolvasható és felhasznált tények:
   *   • a készülék menüje: „VW / Dismantle and read key to obtain data /
   *     MQB49(5D) Key Dismantling and Reading”, tehát az adat a kulcs
   *     paneljéről jött, kiszerelve, munkapadon
   *   • „Writing data success.”, majd „Matching completed!”
   *   • a készülék külön figyelmeztet, hogy a programozót ki kell venni
   *     az autóból, mielőtt a kulcs nélküli funkciót tesztelik, mert
   *     zavarhatja: ez a mondat bekerült a cikkbe, mert jól mutatja,
   *     hogy a munka végén a tesztelés is a feladat része
   *
   * ⚠️ A tulajdonos „(UVB)” rövidítést írt a kulcs nélküli nyitásra.
   *    Nem tudjuk biztosan, mire gondolt, ezért a cikk NEM használ
   *    rövidítést: egyszerű magyar leírás szerepel helyette, egyetlen
   *    helyen a KESSY névvel, ami a Volkswagen csoport saját elnevezése
   *    erre a rendszerre.
   *
   * ⚠️ FOTÓK: vágás, takarás és elmosás nélkül kerültek fel. Teljes
   *    felbontáson ellenőrizve: alvázszám és rendszám nincs rajtuk. A
   *    készülék sorszáma a tulajdonos saját eszközéé.
   */
  {
    slug: "skoda-octavia-elveszett-kulcs-potlasa",
    title: "Škoda Octavia elveszett kulcs pótlása a helyszínen",
    excerpt:
      "Egy 2022-es Škoda Octavia elveszett kulcsát pótoltuk a helyszínen, egy óra alatt. Gyári kulcs készült, az elveszett kulcs pedig kikerült az autóból.",
    category: "elveszett-kulcs",
    date: "2026-12-03",
    image: {
      src: "/images/blog/skoda-octavia-elveszett-kulcs.jpg",
      alt: "A 2022-es Škoda Octavia két kulcsa a kész munka után, az autó előtt",
    },
    metaTitle: "Škoda Octavia elveszett kulcs pótlása, Budapest",
    metaDescription:
      "Elveszett a Škoda Octavia kulcsa? Egy 2022-es Octaviánál a helyszínen, egy óra alatt készült gyári pótkulcs, az elveszett kulcs törlésével együtt.",
    readingMinutes: 5,
    lead:
      "Egy 2022-es Škoda Octavia tulajdonosa elvesztette az autókulcsát. A " +
      "pótlás a helyszínen, egy óra alatt elkészült. Gyári kulcsot kapott, " +
      "amiben a kulcs nélküli nyitás is működik, az elveszett kulcs pedig " +
      "kikerült a járműből. Ez utóbbi legalább olyan fontos, mint maga az " +
      "új kulcs.",
    sections: [
      {
        heading: "Az elveszett kulcsot nem elég pótolni, törölni is kell",
        paragraphs: [
          "A legtöbben csak annyit kérnek, hogy legyen új kulcs. Ez érthető, " +
            "mert az autó addig használhatatlan. A munkának viszont van egy " +
            "másik fele is, amiről kevesebb szó esik.",
          "Az elveszett kulcs ugyanis addig működik, amíg benne van a jármű " +
            "kulcsmemóriájában. Aki megtalálja, azzal ki tudja nyitni és el " +
            "tudja indítani az autót, akkor is, ha Önnek közben már van új " +
            "kulcsa.",
          "Ezért ennél az Octaviánál az elveszett kulcs kikerült az autóból. " +
            "Onnantól az a kulcs semmit nem ér, akárhol is van, akárki is " +
            "találja meg.",
        ],
      },
      {
        heading: "Kulcs nélküli nyitásnál ez még fontosabb",
        paragraphs: [
          "Ennél az autónál a kulcsot nem is kell elővenni. Elég, ha a " +
            "zsebében van: ahogy az autóhoz lép és megfogja a kilincset, a " +
            "jármű kinyílik, az indítás pedig gombnyomásra megy. A " +
            "Volkswagen csoport autóinál ezt a rendszert KESSY néven is " +
            "emlegetik.",
          "Ez kényelmes, de gondoljon bele, mit jelent ez egy elveszett " +
            "kulcsnál. Aki megtalálja, annak elég a kocsi közelébe sétálnia, " +
            "semmit nem kell tudnia hozzá, semmit nem kell előszednie.",
          "Pont ezért nem szabad annyiban hagyni egy elveszett kulcsot. A " +
            "pótlás és a törlés együtt ad megoldást, külön-külön egyik sem.",
        ],
        image: {
          src: "/images/blog/skoda-octavia-ket-kulcs.jpg",
          alt: "A Škoda Octavia két kulcsa a műszerfal előtt, a kész munka után",
        },
      },
      {
        heading: "Gyári kulcsot kapott, nem utángyártottat",
        paragraphs: [
          "Az ügyfél eredeti, gyári kulcsot kapott. Ennek két oka van. Az " +
            "egyik, hogy a gyári kulcs programozása kiszámítható és " +
            "megbízható, nem kell utólag meglepetésekre számítani.",
          "A másik az, hogy a kulcs nélküli nyitás ebben működik rendesen. " +
            "Ez az a funkció, amiért a tulajdonos annak idején fizetett. Egy " +
            "pótkulccsal se szeretné elveszíteni.",
        ],
      },
      {
        heading: "Így zajlott a munka, a helyszínen",
        paragraphs: [
          "Az autót nem kellett sehova vinni, a munkát ott végeztük el, ahol " +
            "a jármű állt. A szükséges adatot a kulcs paneljéről olvastuk ki: " +
            "a panel kiszerelve, közvetlenül bekötve került a programozóra.",
          "Ezután az adat bekerült az új, gyári kulcsba, majd következett a " +
            "betanítás a jármű rendszerébe. A készülék mindkét lépést " +
            "visszaigazolta.",
          "A végén a programozó külön figyelmeztet, hogy ki kell venni az " +
            "autóból, mielőtt a kulcs nélküli nyitást kipróbáljuk, mert a " +
            "közelében lévő eszköz zavarhatja a mérést. Ez a tesztelés is a " +
            "munka része: csak akkor adjuk át a kulcsot, ha nyit, zár, indít " +
            "és a kulcs nélküli nyitás is működik.",
        ],
        image: {
          src: "/images/blog/skoda-octavia-kulcs-adatiras.jpg",
          alt: "A Škoda kulcs panelje a munkapadon, az adat írása közben",
        },
      },
      {
        heading: "Egy óra alatt kész, az autó a helyén maradt",
        paragraphs: [
          "A teljes munka egy óra alatt elkészült, a kiolvasástól a " +
            "tesztelésig. Az autót nem kellett elvontatni, a tulajdonosnak " +
            "nem kellett sehova mennie és várakoznia.",
          "Ez az, amiért az ilyen munkát érdemes helyszíni szakemberre " +
            "bízni: a jármű ott indul el, ahol áll.",
        ],
        image: {
          src: "/images/blog/skoda-octavia-kulcs-betanitas.jpg",
          alt: "A programozó visszaigazolja, hogy a Škoda Octavia betanulta az új kulcsot",
        },
      },
      {
        heading: "Elveszett a Škoda kulcsa?",
        paragraphs: [
          "Škodához is készítünk kulcsot, a kulcs nélküli nyitású " +
            "modellekhez is, akkor is, ha a kulcs elveszett. Ha van még " +
            "működő kulcsa, az a könnyebb eset, de ha egy sem maradt, az sem " +
            "zsákutca.",
          "Mondja meg telefonon a pontos típust, az évjáratot és azt, hogy " +
            "hány kulcsa van. Megmondjuk, mi a megoldás és mibe kerül, még a " +
            "munka megkezdése előtt.",
        ],
      },
    ],
    faqs: [
      {
        q: "Elveszett a kulcsom, elég egy újat csináltatni?",
        a:
          "Önmagában nem. Az elveszett kulcs addig működik, amíg benne van a " +
          "jármű kulcsmemóriájában, tehát aki megtalálja, használni tudja. " +
          "Ezért a pótlás mellett az elveszett kulcsot ki is kell léptetni " +
          "az autóból.",
      },
      {
        q: "El kell vinnem az autót a kulcspótláshoz?",
        a:
          "A legtöbb esetben nem. Ennél a Škoda Octaviánál is a helyszínen " +
          "készült el a kulcs, az autó végig ott maradt, ahol állt.",
      },
      {
        q: "Mennyi idő egy ilyen kulcspótlás?",
        a:
          "Ennél a 2022-es Octaviánál a teljes munka egy óra volt, a " +
          "kiolvasástól a tesztelésig. A pontos időt a típus, az évjárat és " +
          "az dönti el, hogy maradt-e működő kulcs.",
      },
      {
        q: "Gyári vagy utángyártott kulcsot kapok?",
        a:
          "Ennél az Octaviánál eredeti, gyári kulcs készült. A gyári kulcs " +
          "programozása megbízható, a kulcs nélküli nyitás pedig rendesen " +
          "működik benne. Hogy az adott járműhöz mi a jó megoldás, azt a " +
          "típus és az évjárat alapján mondjuk meg.",
      },
      {
        q: "Mennyibe kerül egy Škoda Octavia kulcspótlás?",
        a:
          "Az ár a típustól, az évjárattól és attól függ, hogy maradt-e " +
          "működő kulcs. Pontos árat telefonon, WhatsAppon vagy Viberen " +
          "mondunk, még a munka megkezdése előtt.",
      },
    ],
    relatedServices: [
      "elveszett-autokulcs",
      "autokulcs-keszites",
      "autokulcs-programozas",
      "autokulcs-masolas",
    ],
  },

  /**
   * Az esetet és a fotókat a tulajdonos adta, egy valódi munkáról.
   * Amit ő mondott el, tehát szerepelhet a cikkben:
   *   • Audi A6, 2015-ös évjárat, keyless kulcs programozása
   *   • biztonságos programozás, az autó hibakód nélkül zárta
   *   • 25 perc alatt elkészült
   *   • az ügyfél úgy vette az autót, hogy EGY kulcsot kapott, ezért
   *     külön kérésre a másik, nála nem lévő kulcs törölve lett
   *   • így most két kulcs van a járműben: a sajátja és az új
   *   • a kulcsban lévő mechanikus szervizkulcs is kimarva
   *   • minden tesztelve, mindkét kulcs működik
   *
   * ⚠️ A HARMADIK FOTÓ (műszerfal közeli) KIMARADT. Három
   *    figyelmeztető lámpa világít rajta (kormányzár, légzsák, fék),
   *    ami gyújtás ráadott, nem járó motor mellett megszokott, de a
   *    cikk épp azt mondja, hogy az autó hibakód nélkül zárt. A kettő
   *    együtt zavaró lenne az olvasónak. A „L3 2/2” kijelzésről pedig
   *    nem tudjuk biztosan, mit jelent, ezért nem is állítunk róla
   *    semmit. A tulajdonos jelezve lett: ha a kép mond valamit, amit
   *    nem veszünk észre, visszatehető.
   *
   * ⚠️ FOTÓK: vágás, takarás és elmosás nélkül kerültek fel. Teljes
   *    felbontáson ellenőrizve: alvázszám és rendszám nincs rajtuk.
   *    A készülék képernyőjén a tulajdonos saját felhasználóneve és a
   *    készülék sorszáma látszik, az az ő eszköze, nem ügyféladat.
   */
  {
    slug: "audi-a6-keyless-potkulcs-regi-kulcs-torlese",
    title: "Audi A6 keyless pótkulcs: a régi kulcsot is töröltük",
    excerpt:
      "Egy 2015-ös Audi A6 keyless pótkulcsa 25 perc alatt elkészült. A tulajdonos egy kulccsal vette az autót, ezért a járműből kikerült az a kulcs, ami nem nála van.",
    category: "programozas",
    date: "2026-11-30",
    image: {
      src: "/images/blog/audi-a6-keyless-potkulcs.jpg",
      alt: "A 2015-ös Audi A6 két keyless kulcsa a kész munka után, a jármű utasterében",
    },
    metaTitle: "Audi A6 keyless pótkulcs, kulcstörlés Budapest",
    metaDescription:
      "Audi A6 keyless pótkulcs 25 perc alatt, a régi kulcs törlésével. Használt autót vett egyetlen kulccsal? Megmutatjuk, miért érdemes ezzel foglalkozni.",
    readingMinutes: 5,
    lead:
      "Egy 2015-ös Audi A6-hoz készítettünk keyless pótkulcsot. A munka 25 " +
      "perc alatt elkészült, az autó hibakód nélkül zárta a műveletet. A " +
      "tulajdonos egy kulccsal vette meg az autót, ezért külön kérte azt is, " +
      "hogy a járműből kerüljön ki az a kulcs, ami nem nála van. Most két " +
      "kulcs működik az autóhoz: a sajátja és az új.",
    sections: [
      {
        heading: "Használt autó, egyetlen kulccsal: a leggyakoribb eset",
        paragraphs: [
          "Nagyon sok használt autó egyetlen kulccsal cserél gazdát. Az " +
            "eladó azt mondja, csak ez az egy van, a vevő pedig elfogadja, " +
            "mert az autó indul és működik.",
          "A kérdés viszont nem az, hogy hány kulcsot kapott, hanem hogy hány " +
            "kulcs van betanítva a járműbe. Ha korábban volt egy másik is, az " +
            "attól még nyitja és indítja az autót, akárhol is van ma.",
          "Ez nem feltételezés senkiről. Egyszerűen arról van szó, hogy az új " +
            "tulajdonos nem tudhatja, hol van az a kulcs és kinél. Egy " +
            "autónál, ami az utcán parkol, ez nem jelentéktelen kérdés.",
        ],
      },
      {
        heading: "Ezért töröltük a régi kulcsot a járműből",
        paragraphs: [
          "Ennél az A6-nál a tulajdonos külön kérte, hogy ez rendeződjön. A " +
            "jármű kulcsmemóriáját úgy állítottuk be, hogy csak az a két kulcs " +
            "maradjon benne, ami nála van: a sajátja és az új, amit most " +
            "készítettünk.",
          "A korábbi kulcs ezzel kikerült az autóból. Attól kezdve az a kulcs " +
            "nem indítja a járművet, hiába van meg valahol. Ez a munka " +
            "legfontosabb része, még ha nem is ez a látványos.",
          "Ha Ön is úgy vett autót, hogy egyetlen kulcsot kapott hozzá, akkor " +
            "ez a lépés Önnek is ugyanennyire szól. A pótkulcs készítése amúgy " +
            "is esedékes, ezt pedig ugyanazon az alkalmon el lehet intézni.",
        ],
        image: {
          src: "/images/blog/audi-a6-keyless-ket-kulcs.jpg",
          alt: "A tulajdonos saját kulcsa és az új Audi A6 keyless kulcs a kész munka után",
        },
      },
      {
        heading: "25 perc, hibakód nélkül",
        paragraphs: [
          "A teljes munka 25 perc alatt elkészült. Ide tartozik az új keyless " +
            "kulcs betanítása, a régi kulcs kiléptetése a járműből és a " +
            "kulcsban lévő mechanikus szervizkulcs kimarása is.",
          "Az autó a művelet után hibakód nélkül zárt, tehát nem hagytunk a " +
            "rendszerben semmit, amit egy későbbi szervizben magyarázni " +
            "kellene. A végén mindkét kulcsot kipróbáltuk: nyit, zár, indít.",
        ],
      },
      {
        heading: "A kis szervizkulcs sem maradt ki",
        paragraphs: [
          "A keyless kulcsban van egy kis mechanikus kulcs is. Ez nyitja az " +
            "ajtót akkor, ha a kulcs eleme lemerül, vagy ha a kulcs valamiért " +
            "nem kommunikál a járművel.",
          "Ha ez a pótkulcsba nem készül el, akkor a kulcs csak addig ér " +
            "teljes értékű kulcsot, amíg minden rendben működik. Ennél az " +
            "A6-nál ezért ezt is kimartuk.",
        ],
      },
      {
        heading: "Mit jelent a keyless kulcs?",
        paragraphs: [
          "A kulcs nélküli indítású autóknál nincs kulcs, amit el kell " +
            "fordítani. Elég a kulcsot a zsebben tartani: az autó felismeri, " +
            "nyit, az indítás pedig gombnyomásra megy.",
          "Ez kényelmes, a pótkulcs viszont több munka, mint egy hagyományos " +
            "kulcsnál, mert az új kulcsot a jármű rendszerébe is be kell " +
            "tanítani. Ettől még kiszámítható feladat, ha van működő kulcs.",
        ],
      },
      {
        heading: "Audi pótkulcsra van szüksége?",
        paragraphs: [
          "Audihoz is készítünk pótkulcsot, a kulcs nélküli indítású " +
            "modellekhez is. Ha használt autót vett és csak egy kulcsot " +
            "kapott, kérdezze meg azt is, hogy a többi kulcs kiléptethető-e a " +
            "járműből.",
          "Mondja meg telefonon a pontos típust, az évjáratot és azt, hogy " +
            "hány kulcsa van. Megmondjuk, mi a megoldás és mibe kerül, még a " +
            "munka megkezdése előtt.",
        ],
      },
    ],
    faqs: [
      {
        q: "Használt autót vettem, egy kulcsot kaptam. Baj ez?",
        a:
          "Önmagában nem, de érdemes tudni, hogy a járműbe korábban betanított " +
          "kulcsok attól még működnek, hogy Ön nem kapta meg őket. Ezek " +
          "kiléptethetők a járműből, ezzel pedig a kérdés le is zárul.",
      },
      {
        q: "Tényleg ki lehet törölni a korábbi kulcsot az autóból?",
        a:
          "Igen. A jármű kulcsmemóriáját úgy lehet beállítani, hogy csak az a " +
          "kulcs maradjon benne, ami Önnél van. Ennél az Audi A6-nál is ez " +
          "történt, a tulajdonos külön kérésére.",
      },
      {
        q: "Honnan tudom, hány kulcs van betanítva az autómba?",
        a:
          "Ezt diagnosztikai eszközzel lehet megnézni. Ha bizonytalan, hívjon " +
          "minket: megnézzük, majd ha kell, rendet teszünk a járműbe betanított " +
          "kulcsok között.",
      },
      {
        q: "Mennyi idő egy Audi keyless pótkulcs?",
        a:
          "Ennél a 2015-ös A6-nál a teljes munka 25 perc volt, a régi kulcs " +
          "kiléptetésével és a szervizkulcs marásával együtt. A pontos időt a " +
          "típus és az évjárat dönti el.",
      },
      {
        q: "Mennyibe kerül egy Audi keyless pótkulcs?",
        a:
          "Az ár a típustól, az évjárattól és a kulcs fajtájától függ. Pontos " +
          "árat telefonon, WhatsAppon vagy Viberen mondunk, még a munka " +
          "megkezdése előtt.",
      },
    ],
    relatedServices: [
      "autokulcs-programozas",
      "autokulcs-masolas",
      "autokulcs-keszites",
      "elveszett-autokulcs",
    ],
  },

  /**
   * Az esetet és a három fotót a tulajdonos adta, egy valódi munkáról.
   * Amit ő mondott el, tehát szerepelhet a cikkben:
   *   • Volkswagen Golf 7, új kulcs programozása, biztonságosan
   *   • az adatot a MEGLÉVŐ KULCSBÓL olvasta ki, mert ezeknél a
   *     modelleknél vagy a műszerfalból, vagy a kulcsból lehet, az
   *     autó maga nem tárolja
   *   • ezért nagy baj, ha az utolsó kulcs is elveszik
   *   • a munka sikeresen elkészült
   *
   * ⚠️ ÉVJÁRAT: a tulajdonos „kb. 2017 körül” adta meg. Kérte, hogy
   *    fix évszámmal szerepeljen. A Golf 7-et 2012 és 2020 között
   *    gyártották, tehát a 2017 belefér, ezért a cikkben 2017-es Golf 7
   *    szerepel. Ha mégis más az évjárat, itt kell átírni.
   *
   * A fotókról leolvasható és felhasznált tények:
   *   • a készülék menüje: „VW / MQB instrument immo system /
   *     Instrument-MQB48”, tehát MQB rendszerű jármű
   *   • a visszaigazolás: „All keys successfully learned.”
   *   • a kulcs panelje egy MQB adapterre fektetve, bekötve: innen jött
   *     az adat, az autóból nem kellett kiszerelni semmit
   *
   * ⚠️ FOTÓK: a tulajdonos kifejezett kérése, hogy ne takarjunk ki
   *    semmit. Így is van: vágás és takarás nélkül kerültek fel. A
   *    készülék saját sorszáma látszik, az a tulajdonos eszköze, nem
   *    ügyféladat.
   */
  {
    slug: "golf-7-potkulcs-adat-a-kulcsban",
    title: "Golf 7 pótkulcs: a kulcsadat nem az autóban van",
    excerpt:
      "Egy 2017-es Golf 7-hez készítettünk új autókulcsot. Az ehhez szükséges adat nem az autóban van, hanem a műszerfalban vagy a meglévő kulcsban. Ezért nagy baj, ha az utolsó kulcs is elveszik.",
    category: "programozas",
    date: "2026-11-30",
    image: {
      src: "/images/blog/golf-7-potkulcs.jpg",
      alt: "A Volkswagen Golf 7 két kulcsa a kész munka után, a jármű utasterében",
    },
    metaTitle: "Golf 7 pótkulcs, kulcsprogramozás Budapest",
    metaDescription:
      "Egy 2017-es Golf 7 pótkulcsa a meglévő kulcsból kiolvasott adattal készült el. Miért sürgősebb a pótkulcs, mint hinné? Mi történik, ha nem marad kulcs?",
    readingMinutes: 6,
    lead:
      "Egy 2017-es Volkswagen Golf 7-hez készítettünk új autókulcsot. A " +
      "munka érdekessége az, hogy a kulcs elkészítéséhez szükséges adatot " +
      "nem az autóból szedtük ki, hanem a tulajdonos meglévő kulcsából. " +
      "Ezeknél a modelleknél ez a szokásos út, pont ebből érthető meg, " +
      "miért kerül sokkal többe, ha valaki az utolsó kulcsát is elveszíti.",
    sections: [
      {
        heading: "A Golf 7 nem az autóban őrzi a kulcsadatot",
        paragraphs: [
          "Sokan azt hiszik, hogy az autóhoz tartozó kulcsadat valahol a " +
            "kocsiban van, a szakember pedig egyszerűen lekérdezi. Ezeknél a " +
            "modelleknél nem így van.",
          "Az új kulcs elkészítéséhez szükséges adat két helyen érhető el: " +
            "a műszerfalban, vagy magában a meglévő kulcsban. Az autó külön " +
            "nem tárolja olyan helyen, ahonnan csak úgy le lehetne kérni.",
          "Ez a gyakorlatban azt jelenti, hogy a munka attól függ, van-e még " +
            "működő kulcs. Ha van, abból dolgozunk. Ha nincs, marad a " +
            "műszerfal, az pedig már szerelés.",
        ],
      },
      {
        heading: "Ezért a meglévő kulcsból dolgoztunk",
        paragraphs: [
          "Ennél a Golf 7-nél volt működő kulcs, tehát a könnyebbik utat " +
            "választhattuk. A kulcs panelje került a programozó adapterére, " +
            "onnan olvastuk ki a szükséges adatot.",
          "Így az autóban semmit nem kellett megbontani. A műszerfalhoz nem " +
            "nyúltunk, a burkolat a helyén maradt, a kocsi ugyanúgy nézett ki " +
            "a munka után, mint előtte.",
          "A kulcs a művelet után is ugyanúgy működik, tehát a tulajdonos a " +
            "végén két jó kulccsal állt fel.",
        ],
        image: {
          src: "/images/blog/golf-7-kulcs-adatkiolvasas.jpg",
          alt: "A Golf 7 kulcsának panelje a programozó adapterén, adatkiolvasás közben",
        },
      },
      {
        heading: "A betanítás sikerült",
        paragraphs: [
          "A kiolvasott adatokkal készült el az új kulcs, majd következett a " +
            "betanítás a jármű rendszerébe. A készülék a végén visszaigazolta, " +
            "hogy minden kulcs sikeresen betanult.",
          "Ilyenkor mindig kipróbálunk minden kulcsot: nyit, zár, indít. Csak " +
            "akkor adjuk át a munkát, ha mindegyik hibátlanul működik.",
        ],
        image: {
          src: "/images/blog/golf-7-kulcs-betanitas-kesz.jpg",
          alt: "A programozó visszaigazolja, hogy a Golf 7 minden kulcsa sikeresen betanult",
        },
      },
      {
        heading: "Ha az utolsó kulcs is elveszik, ott kezdődik a baj",
        paragraphs: [
          "Most jön az, amiért ezt a munkát érdemes volt megírni. Amíg van egy " +
            "működő kulcs, addig van miből kiolvasni az adatot, a pótkulcs pedig " +
            "kiszámítható, gyors munka.",
          "Amikor viszont az utolsó kulcs is elveszik, ez a forrás eltűnik. " +
            "Onnantól egyetlen út marad: a műszerfal. Az pedig már nem " +
            "programozás, hanem szerelés is, mert hozzá kell férni.",
          "Ez több időt, több munkát és nagyobb költséget jelent. Ugyanaz az " +
            "autó, ugyanaz a kulcs, csak azért kerül többe, mert nem maradt " +
            "semmi, amiből dolgozni lehetne.",
        ],
      },
      {
        heading: "Mire figyeljen, ha csak egy kulcsa van?",
        paragraphs: [
          "A legtöbb ilyen hívás ugyanabból a helyzetből indul: valaki használt " +
            "autót vett, amihez egyetlen kulcsot kapott, ez pedig eddig nem " +
            "zavarta. Addig nem is gond, amíg nem történik valami.",
        ],
        list: [
          "Egyetlen kulccsal minden apróság kockázat: a lemerült elem, a törött kulcsház, az elhagyott kulcs",
          "A pótkulcs készítése nyugodt helyzetben olcsóbb, mint sürgősségiben",
          "A két kulcsot ne tartsa egy karikán és ne is egy helyen",
          "Használt autó vásárlásakor kérdezze meg, hány kulcs van hozzá",
          "Ha a meglévő kulcs már akadozik, azzal is érdemes foglalkozni, amíg működik",
        ],
      },
      {
        heading: "Golf 7 pótkulcsra van szüksége?",
        paragraphs: [
          "A Golf 7 az egyik leggyakoribb autó az utakon, ezért ez nálunk " +
            "megszokott munka. Ha van még működő kulcsa, az a legegyszerűbb " +
            "eset. Nem kell megvárni, amíg baj lesz.",
          "Mondja meg telefonon a pontos típust, az évjáratot és azt, hogy hány " +
            "kulcsa van. Megmondjuk, mi a megoldás és mibe kerül, még a munka " +
            "megkezdése előtt.",
        ],
      },
    ],
    faqs: [
      {
        q: "Hol tárolja a Golf 7 a kulcsadatot?",
        a:
          "Az új kulcs elkészítéséhez szükséges adat a műszerfalban vagy a " +
          "meglévő kulcsban érhető el. Az autó külön nem tárolja úgy, hogy " +
          "egyszerűen le lehetne kérdezni belőle.",
      },
      {
        q: "Ki kell szerelni valamit az autóból a pótkulcshoz?",
        a:
          "Ha van még működő kulcs, akkor jellemzően nem. Ennél a Golf 7-nél " +
          "sem bontottunk meg semmit: az adat a meglévő kulcsból jött, a " +
          "műszerfalhoz nem nyúltunk.",
      },
      {
        q: "Elveszett az összes Golf kulcsom, van megoldás?",
        a:
          "Van, de ez a nehezebb eset. Ilyenkor nincs kulcs, amiből dolgozni " +
          "lehetne, marad a műszerfal, ahhoz pedig hozzá kell férni. Ez több " +
          "munka és nagyobb költség, mint egy sima pótkulcs.",
      },
      {
        q: "Miért olcsóbb a pótkulcs, amíg van működő kulcsom?",
        a:
          "Mert megvan az a forrás, amiből az adat kiolvasható, a műszerfalhoz " +
          "pedig nem kell hozzáférni. Kevesebb munka, kevesebb idő, kisebb " +
          "kockázat. Ezért éri meg időben pótkulcsot csináltatni.",
      },
      {
        q: "Mennyibe kerül egy Golf 7 pótkulcs?",
        a:
          "Az ár a típustól, az évjárattól és attól függ, hogy van-e még " +
          "működő kulcs. Pontos árat telefonon, WhatsAppon vagy Viberen " +
          "mondunk, még a munka megkezdése előtt.",
      },
    ],
    relatedServices: [
      "autokulcs-masolas",
      "autokulcs-programozas",
      "autokulcs-keszites",
      "elveszett-autokulcs",
    ],
  },

  /**
   * Az esetet és a négy fotót a tulajdonos adta, egy valódi munkáról.
   * Amit ő mondott el, tehát szerepelhet a cikkben:
   *   • 2021-es Toyota, pótkulcs készítés a HELYSZÍNEN
   *   • hibátlanul, biztonságosan ment
   *   • a kulcsban lévő kis szervizkulcs is elkészült
   *
   * ⚠️ TÍPUSNÉV: a tulajdonos AURISKÉNT adta meg. Rákérdezés után
   *    megerősítette: „Auris nem Corolla”. A cikk ezért végig Aurisként
   *    hivatkozik rá. A fotón látható készülék kijelzőjén azért
   *    szerepel a Corolla név, mert a diagnosztikai adatbázis ezeket a
   *    Toyota smart key kulcsokat ott tartja nyilván: erről egy
   *    magyarázó mondat van a cikkben, hogy a kép és a szöveg ne
   *    mondjon ellent egymásnak. NE írd vissza Corollára.
   *
   * ⚠️ FOTÓK: a tulajdonos kifejezett kérése, hogy semmit ne töröljünk
   *    és ne homályosítsunk, maradjon minden úgy, ahogy van. Így is van:
   *    vágás, takarás és elmosás nélkül kerültek fel.
   *    Megjegyzés: a programozó képernyőjén OLVASHATÓ a jármű
   *    alvázszáma (VIN). A tulajdonos tudtával maradt rajta, jelezve
   *    lett neki. (A Mazda cikknél ő kérte a letakarását, itt viszont
   *    azt kérte, hogy maradjon minden érintetlenül.) Ha egyszer mégis
   *    takarni kell, a betanítást mutató képen van, a bal alsó sarokban.
   */
  {
    slug: "toyota-auris-potkulcs-helyszinen",
    title: "Toyota Auris pótkulcs a helyszínen, szervizkulccsal együtt",
    excerpt:
      "Egy 2021-es Toyota Aurishoz készítettünk pótkulcsot ott, ahol az autó állt. A smart key betanítása mellett a kulcsban lévő kis mechanikus szervizkulcs is elkészült.",
    category: "programozas",
    date: "2026-11-04",
    image: {
      src: "/images/blog/toyota-auris-potkulcs.jpg",
      alt: "A 2021-es Toyota Auris két kulcsa a kész munka után, az autó előtt",
    },
    metaTitle: "Toyota Auris pótkulcs a helyszínen, Budapest",
    metaDescription:
      "Toyota Auris pótkulcs a helyszínen, a kulcsban lévő kis szervizkulcs marásával együtt. Mire figyeljen egy kulcs nélküli indítású Toyota pótkulcsánál?",
    readingMinutes: 5,
    lead:
      "Egy 2021-es Toyota Aurishoz kellett pótkulcs. A munkát ott végeztük " +
      "el, ahol az autó állt: a smart key betanítása mellett a kulcsban lévő " +
      "kis mechanikus szervizkulcsot is elkészítettük. Minden rendben ment, " +
      "az autó pedig a helyén maradt.",
    sections: [
      {
        heading: "Mit jelent a pótkulcs egy kulcs nélküli indítású Toyotánál?",
        paragraphs: [
          "Ezeknél a modelleknél nincs hagyományos kulcs, amit el kell fordítani. " +
            "A kulcsot elég a zsebben tartani: az autó felismeri, kinyit, az " +
            "indítás pedig gombnyomásra megy.",
          "A pótkulcs ezért nem egy egyszerű másolat. Az új kulcsot be kell " +
            "tanítani a jármű rendszerébe, hogy az autó a sajátjaként fogadja el. " +
            "Ez az, amit a készülékkel, a jármű elektronikájához csatlakozva " +
            "végzünk el.",
          "A jó hír az, hogy amíg van működő kulcs, ez kiszámítható munka. A " +
            "nehéz eset az, amikor már egyetlen kulcs sem maradt.",
        ],
      },
      {
        heading: "A munka ott zajlott, ahol az autó állt",
        paragraphs: [
          "Az autót nem kellett sehova vinni. A szükséges eszköz nálunk van, a " +
            "munkához pedig elég volt beülni a vezetőülésbe.",
          "Ez főleg akkor számít, ha a jármű nem tud elindulni, vagy ha a " +
            "tulajdonosnak nincs ideje bevinni valahova és megvárni. Ilyenkor a " +
            "kiszállás nem kényelmi kérdés, hanem azért kell, mert az autó ott " +
            "van, ahol van.",
        ],
        image: {
          src: "/images/blog/toyota-auris-kulcsprogramozas-helyszinen.jpg",
          alt: "Toyota Auris kulcsprogramozás a helyszínen, a vezetőülésből",
        },
      },
      {
        heading: "A smart key betanítása",
        paragraphs: [
          "A készüléket a jármű diagnosztikai csatlakozójára kötöttük, majd " +
            "kiolvastuk azokat az adatokat, amik az új kulcs betanításához " +
            "kellenek. Ezután következett maga a tanítás.",
          "A végén a készülék visszaigazolta, hogy sikerült. Ilyenkor mindig " +
            "kipróbáljuk az összes kulcsot: nyit, zár, indít. Csak akkor " +
            "pakolunk el, ha mindegyik hibátlanul működik.",
          "A képen a készülék kijelzőjén Corolla név szerepel. Ez nem " +
            "tévedés: a diagnosztikai adatbázis ezeket a Toyota smart key " +
            "kulcsokat ott tartja nyilván, maga az eljárás ugyanaz.",
        ],
        image: {
          src: "/images/blog/toyota-auris-smart-key-betanitas.jpg",
          alt: "A készülék visszaigazolja, hogy a Toyota Auris betanulta az új smart key kulcsot",
        },
      },
      {
        heading: "A kis szervizkulcs is elkészült, ez pedig fontosabb, mint hinné",
        paragraphs: [
          "A kulcs nélküli indítású Toyota kulcsában van egy kis mechanikus " +
            "kulcs is. Ezt a legtöbben soha nem veszik elő, sokan nem is tudják, " +
            "hogy ott lapul.",
          "Pedig ez nyitja ki az autót akkor, ha a kulcs eleme lemerül, vagy ha " +
            "a kulcs valamiért nem kommunikál a járművel. Ha a pótkulcsba ez nem " +
            "készül el, akkor a pótkulcs csak félig pótkulcs: amíg minden " +
            "működik, jó, de pont a bajban nem segít.",
          "Ennél az Aurisnál ezért a kis szervizkulcsot is kimartuk, tehát a " +
            "két kulcs mindenben egyenértékű.",
        ],
        image: {
          src: "/images/blog/toyota-auris-ket-kulcs-kesz.jpg",
          alt: "A Toyota Auris két kulcsa a kész munka után, az autó utasterében",
        },
      },
      {
        heading: "Toyota pótkulcsra van szüksége?",
        paragraphs: [
          "Toyotához is készítünk pótkulcsot, a kulcs nélküli indítású " +
            "modellekhez is. Ha van még működő kulcsa, ez a legegyszerűbb és " +
            "legolcsóbb eset, érdemes nem megvárni, amíg az is elvész.",
          "Mondja meg telefonon a pontos típust, az évjáratot és azt, hogy hány " +
            "kulcsa van. Megmondjuk, mi a megoldás, mennyi idő és mibe kerül, " +
            "még a munka megkezdése előtt.",
        ],
      },
    ],
    faqs: [
      {
        q: "Be kell vinnem valahova az autót a Toyota pótkulcshoz?",
        a:
          "A legtöbb esetben nem. Ennél az Aurisnál is ott készült el a kulcs, " +
          "ahol az autó állt. Ha Önnek a műhelyünk a kényelmesebb, az is jó, ezt " +
          "telefonon beszéljük meg.",
      },
      {
        q: "Mire jó a kulcsban lévő kis szervizkulcs?",
        a:
          "Ezzel lehet kinyitni az autót akkor, ha a kulcs eleme lemerül, vagy " +
          "ha a kulcs nem kommunikál a járművel. Ezért érdemes a pótkulcsba is " +
          "elkészíttetni, különben pont a bajban nem tud vele ajtót nyitni.",
      },
      {
        q: "Melyik Toyota típusokhoz tudnak kulcsot készíteni?",
        a:
          "A legtöbbhöz, a kulcs nélküli indítású modellekhez is. Hogy az adott " +
          "járműhöz melyik a jó megoldás, azt a típus és az évjárat alapján " +
          "mondjuk meg telefonon, még a munka megkezdése előtt.",
      },
      {
        q: "Mennyi idő egy kulcs nélküli indítású Toyota pótkulcsa?",
        a:
          "Ez a típustól és az évjárattól függ, ezért telefonon egyeztetjük. " +
          "Amíg van működő kulcs, a munka kiszámítható. Az autót nem kell " +
          "hozzá elvinni.",
      },
      {
        q: "Mi van akkor, ha már egyetlen Toyota kulcsom sincs meg?",
        a:
          "Az összetettebb eset, de nem zsákutca. Ilyenkor a járműből kell " +
          "előállítani mindent, ami az új kulcshoz kell. Hívjon minket és mondja " +
          "el, milyen autóról van szó, megmondjuk, mire számítson.",
      },
    ],
    relatedServices: [
      "autokulcs-masolas",
      "autokulcs-programozas",
      "autokulcs-keszites",
      "elveszett-autokulcs",
    ],
  },

  /**
   * Az esetet és a négy fotót a tulajdonos adta, egy valódi munkáról.
   * Amit ő mondott el, tehát szerepelhet a cikkben:
   *   • Volvo XC70, pótkulcs készítés
   *   • az ügyfél elmondása szerint már több szakembernél járt, nem
   *     tudtak segíteni (konkrét céget NEM nevezünk meg)
   *   • a CEM modult ki kellett szerelni, komoly szerelési munka
   *   • körülbelül egy órán belül elkészült
   *   • minden rendben ment, az ügyfél elégedetten távozott
   *
   * A fotókról leolvasható és felhasznált tények:
   *   • a modul Volvo gyári darab, a műszerfal alól szerelve ki
   *   • a készülék kijelzőjén „IMMO DATA, CEM Type A (2009-2016)”,
   *     tehát ehhez az évjárathoz tartozó eljárás
   *   • a kiolvasás a kiszerelt modulon, munkapadon zajlott
   *   • a végén két kulcs van a kézben
   *
   * ⚠️ FOTÓK: semmit nem takartunk ki és nem vágtunk le. Teljes
   *    felbontáson ellenőrizve: alvázszám és rendszám nincs rajtuk, a
   *    modul matricáján csak gyári alkatrészszámok vannak, az nem
   *    köthető az ügyfélhez. A légzsák-címke olvashatatlanul életlen.
   *
   * ⚠️ Nem állítjuk, hogy minden Volvónál ki kell szerelni a modult: a
   *    cikk végig „ezeknél a modelleknél” és „gyakran” megfogalmazást
   *    használ, mert a megoldás típustól és évjárattól függ.
   */
  {
    slug: "volvo-xc70-potkulcs-cem-modul",
    title: "Volvo XC70 pótkulcs, amikor a CEM modulhoz kell nyúlni",
    excerpt:
      "Egy Volvo XC70 tulajdonosa sorra kapta az elutasításokat: több helyen sem vállalták el a pótkulcs elkészítését. Nálunk megoldódott, a CEM modul kiszerelésével, egy órán belül.",
    category: "programozas",
    date: "2026-11-01",
    image: {
      src: "/images/blog/volvo-xc70-potkulcs.jpg",
      alt: "A Volvo XC70 két kulcsa a kész munka után, a jármű utasterében",
    },
    metaTitle: "Volvo XC70 pótkulcs, CEM modul: Budapest",
    metaDescription:
      "Volvo XC70 pótkulcs több elutasítás után: nálunk megoldódott, a CEM modul kiszerelésével, egy órán belül. Mit tegyen, ha máshol nem vállalták el a munkát?",
    readingMinutes: 5,
    lead:
      "Egy Volvo XC70 tulajdonosa pótkulcsot szeretett volna. Elmondása " +
      "szerint több helyen is járt vele, mindenhol ugyanazt a választ " +
      "kapta: ezt nem vállalják. Hozzánk már a sokadik elutasítás után " +
      "érkezett. Nálunk megoldódott: a munkához ki kellett szerelni a jármű " +
      "központi elektronikai modulját, a CEM-et. Az új kulcs körülbelül egy " +
      "órán belül elkészült.",
    sections: [
      {
        heading: "Miért nehezebb eset egy Volvo pótkulcs?",
        paragraphs: [
          "A legtöbb autónál a pótkulcs készítése a diagnosztikai csatlakozón " +
            "keresztül megy: a készüléket rákötjük, kiolvassuk a szükséges " +
            "adatokat, betanítjuk az új kulcsot.",
          "Ezeknél a Volvo modelleknél ez gyakran nem elég. A kulcsokhoz tartozó " +
            "adatok a jármű központi elektronikai moduljában, a CEM-ben vannak, " +
            "és ahhoz sok esetben csak úgy lehet hozzáférni, ha a modult " +
            "kiszereljük a kocsiból és közvetlenül azon dolgozunk.",
          "Ez már nem csak programozás, hanem szerelés is. Kell hozzá szerszám, " +
            "gyakorlat és türelem, mert a modul a műszerfal alatt ül, több " +
            "csatlakozóval és kábelköteggel körülvéve.",
        ],
        image: {
          src: "/images/blog/volvo-xc70-cem-modul-helye.jpg",
          alt: "A Volvo XC70 CEM modulja a műszerfal alatt, a kábelkötegek között",
        },
      },
      {
        heading: "A sokadik elutasítás után jött hozzánk",
        paragraphs: [
          "Ez a tulajdonos nem elsőre talált meg minket. Elmondása szerint " +
            "több helyen is próbálkozott a pótkulccsal, sorra kapta a " +
            "nemleges válaszokat: nem vállalták el a munkát. Mire hozzánk " +
            "ért, már abban sem volt biztos, hogy egyáltalán megoldható.",
          "Ez ezeknél az autóknál nem ritka. Aki csak a diagnosztikai " +
            "csatlakozón keresztül dolgozik, annak itt tényleg elfogynak a " +
            "lehetőségei, mert a kulcsadatokhoz úgy nem lehet hozzáférni.",
          "Nem arról van szó, hogy az előzőek nem értettek hozzá. Arról van szó, " +
            "hogy ez a feladat szereléssel jár. Nem mindenki vállalja, hogy " +
            "hozzányúl egy ilyen autó műszerfalához és elektronikájához. Ez a " +
            "döntésük teljesen érthető, mi viszont elvállaljuk.",
          "Ha Önnek is azt mondták máshol, hogy a Volvójához nem lehet kulcsot " +
            "csinálni, attól még lehet, hogy lehet. Hívjon minket és mondja el, " +
            "milyen autóról van szó.",
        ],
      },
      {
        heading: "Így készült el: a modul kiszerelése",
        paragraphs: [
          "Először hozzáfértünk a modulhoz. Ehhez a műszerfal alsó részét kellett " +
            "megbontani, óvatosan, hogy a burkolat és a kábelezés ne sérüljön. " +
            "A modul ezután kiemelhető volt a helyéről.",
          "Ez a munka nagyobb része. A programozás maga gyorsabb, mint ahogy " +
            "hozzá lehet férni a járműben.",
        ],
        image: {
          src: "/images/blog/volvo-xc70-cem-modul.jpg",
          alt: "A kiszerelt Volvo CEM modul, a gyári alkatrészszámokkal",
        },
      },
      {
        heading: "Az adatok kiolvasása és az új kulcs",
        paragraphs: [
          "A kiszerelt modulon már közvetlenül dolgoztunk: kiolvastuk belőle az " +
            "indításgátlóhoz tartozó adatokat, amikből az új autókulcs " +
            "elkészíthető. A készülék a kiolvasás alatt végig mutatja, hol tart a " +
            "folyamat.",
          "Ezután a modul visszakerült a helyére, mindent visszaszereltünk, az új " +
            "kulcsot pedig betanítottuk a járműbe.",
        ],
        image: {
          src: "/images/blog/volvo-xc70-cem-adatkiolvasas.jpg",
          alt: "Adatkiolvasás a kiszerelt Volvo CEM modulról a munkapadon",
        },
      },
      {
        heading: "Egy órán belül kész, az autó sértetlen",
        paragraphs: [
          "A teljes munka, a szereléssel együtt, körülbelül egy órán belül " +
            "elkészült. Minden rendben ment, az autó sértetlen maradt, a kulcs " +
            "pedig működik.",
          "Az ügyfél elégedetten távozott. Láthatóan megkönnyebbült: amire " +
            "addig több helyen is nemet kapott, az itt egy óra alatt megoldódott. " +
            "Ezek a munkák a legjobbak.",
        ],
      },
      {
        heading: "Volvo pótkulcsra van szüksége?",
        paragraphs: [
          "Volvóhoz is készítünk autókulcsot, akkor is, ha a megoldáshoz " +
            "szerelni kell. Mondja meg telefonon a pontos típust, az évjáratot " +
            "és azt, hogy van-e még működő kulcsa.",
          "Ebből megmondjuk, mi a megoldás, mennyi idő és mibe kerül, még a " +
            "munka megkezdése előtt.",
        ],
      },
    ],
    faqs: [
      {
        q: "Miért kell kiszerelni a modult egy Volvónál?",
        a:
          "Mert ezeknél a modelleknél a kulcsokhoz tartozó adatok a jármű " +
          "központi elektronikai moduljában (CEM) vannak, sok esetben pedig csak " +
          "közvetlenül azon lehet hozzájuk férni. A diagnosztikai csatlakozó " +
          "ilyenkor nem elég.",
      },
      {
        q: "Nem sérül meg az autó a szereléstől?",
        a:
          "Nem. A burkolatot a rögzítési pontjainál bontjuk meg, a modult pedig " +
          "a saját helyéről emeljük ki. A munka végén minden visszakerül a " +
          "helyére. Ennél az XC70-nél is sértetlen maradt az autó.",
      },
      {
        q: "Mennyi idő egy ilyen Volvo pótkulcs?",
        a:
          "Ennél az XC70-nél a teljes munka, a szereléssel együtt, körülbelül " +
          "egy órán belül elkészült. A pontos időt a típus és az évjárat dönti " +
          "el, ezért ezt telefonon egyeztetjük.",
      },
      {
        q: "Máshol nem vállalták el a Volvóm pótkulcsát. Mit tegyek?",
        a:
          "Hívjon minket és mondja el, milyen autóról van szó. Ennél az XC70-nél " +
          "is több elutasítás után jött hozzánk a tulajdonos, mégis megoldódott. " +
          "Ezeknél a modelleknél gyakori, hogy a megoldás szereléssel jár: aki " +
          "ezt nem vállalja, annak tényleg nem megoldható. Attól még lehet, hogy " +
          "van rá mód.",
      },
      {
        q: "Mennyibe kerül egy Volvo pótkulcs?",
        a:
          "Az ár a típustól, az évjárattól és attól függ, hogy kell-e hozzá " +
          "szerelés. Pontos árat telefonon, WhatsAppon vagy Viberen mondunk, " +
          "még a munka megkezdése előtt.",
      },
    ],
    relatedServices: [
      "autokulcs-keszites",
      "autokulcs-programozas",
      "autokulcs-masolas",
      "elveszett-autokulcs",
    ],
  },

  /**
   * Az esetet és az öt fotót a tulajdonos adta, egy valódi munkáról:
   * egy 2017-es Mazda CX-5-re korábban valaki nem megfelelő kulcsot
   * programozott, ettől maradt bent a „Keyless system malfunction”
   * figyelmeztetés. A 25-30 perces időtartam a tulajdonos saját
   * állítása a saját munkájáról, ezért szerepelhet a cikkben.
   *
   * ⚠️ A cikkhez utánanéztünk, mert a tulajdonos kérte. Amit a külső
   *    forrásokból felhasználtunk:
   *      • a gyári kezelési útmutató szerint az üzenet akkor jelenik
   *        meg, ha a kulcs nélküli nyitás és indítás rendszerében hiba
   *        van. Ilyenkor ki kell vizsgáltatni (előfordulhat, hogy a motor
   *        nem indul el)
   *      • szakmai leírásokban és fórumokon visszatérő eset, hogy a
   *        figyelmeztetés egy nem pontosan a járműhöz illő (eltérő
   *        azonosítójú vagy gombszámú) kulcs betanítása után jelenik
   *        meg, miközben a kulcsok egyébként működnek
   *    Ez utóbbi nem gyári állásfoglalás, ezért a cikk sem állítja
   *    kizárólagos okként: „gyakori ok” és „nem az egyetlen ok”
   *    megfogalmazással szerepel. Külön szakasz szól arról, mikor
   *    nem a kulcs a hibás.
   *
   * ⚠️ FOTÓK: mind az öt kép vágás nélkül került fel, az álló fotók
   *    teljes egészükben látszanak a 16:9 helyen, mellettük ugyanannak
   *    a képnek az elmosott, sötétített nagyítása.
   *
   *    Egyetlen takarás van rajtuk, a tulajdonos döntése alapján:
   *    a programozó képernyőjén olvasható volt a jármű ALVÁZSZÁMA
   *    (VIN), ezt vékony csík fedi két képen. A „helyszínen” képen
   *    a sor ferdén áll, ezért a csík is elforgatva került rá. A
   *    készülék sorszáma és a típussor szándékosan látszik.
   *
   *    ⚠️ A kulcsokon lévő Mazda logó SZÁNDÉKOSAN maradt rajta.
   *       2026-10-29-én megpróbáltuk az egyik kulcsról retusálással
   *       eltüntetni (a logó helyére ugyanannak a kulcsnak a felülete
   *       került), de a tulajdonosnak nem tetszett az eredmény, ezért
   *       visszaállt a logó. Ne próbáld újra, csak ha ő kéri.
   */
  {
    slug: "mazda-keyless-system-malfunction",
    title: "Keyless system malfunction a Mazdán: mi a hiba oka?",
    excerpt:
      "A Mazda műszerfalán megjelenő „Keyless system malfunction” felirat mögött gyakran egy nem megfelelő, korábban betanított autókulcs áll. Egy 2017-es CX-5-nél pontosan ez történt. Megmutatjuk, mi a megoldás.",
    category: "programozas",
    date: "2026-10-29",
    image: {
      src: "/images/blog/mazda-cx5-keyless-system-malfunction.jpg",
      alt: "A Mazda CX-5 műszerfalán a Keyless system malfunction figyelmeztetés",
    },
    metaTitle: "Keyless system malfunction Mazda: mi a megoldás?",
    metaDescription:
      "Kiírja a Mazda, hogy Keyless system malfunction? Gyakran egy nem megfelelő, korábban betanított kulcs okozza. Így szüntethető meg, egy valódi CX-5 esetén.",
    readingMinutes: 6,
    lead:
      "Egy 2017-es Mazda CX-5 műszerfalán ott világított a „Keyless system " +
      "malfunction” felirat. Az autó közben mindent tudott: nyílt, indult, " +
      "ment. A hibát egy korábbi kulcsprogramozás hagyta maga után, amikor " +
      "nem a járműhöz való kulcs került az autóba. Az ilyen figyelmeztetés " +
      "magától nem tűnik el, de megszüntethető.",
    sections: [
      {
        heading: "Mit jelent a „Keyless system malfunction” felirat?",
        paragraphs: [
          "A felirat magyarul annyit tesz: hiba a kulcs nélküli rendszerben. A " +
            "gyári kezelési útmutató szerint akkor jelenik meg, ha a kulcs nélküli " +
            "nyitás és indítás rendszerében a jármű valamit nem talál rendben. " +
            "Ilyenkor ki kell vizsgáltatni, mert olyan hiba is előfordulhat, aminél a " +
            "motor nem indul el.",
          "Az üzenet tehát nem mondja meg, mi a baj, csak azt, hogy a rendszerrel " +
            "van valami. Ezért ugyanaz a felirat nagyon különböző okokra is " +
            "megjelenhet, a lemerült kulcselemtől a betanított kulcsok hibájáig.",
          "Egy dolog viszont közös bennük: a figyelmeztetés magától nem tűnik el. " +
            "Addig marad, amíg a kiváltó okot meg nem szüntetik.",
        ],
      },
      {
        heading: "A gyakori ok, amire kevesen gondolnak: nem megfelelő kulcs",
        paragraphs: [
          "Ha valaki olyan autókulcsot programoz a járműre, ami nem pontosan ahhoz " +
            "az autóhoz való, a kulcs akár működhet is: nyit, zár, indít. A jármű " +
            "viszont látja, hogy a memóriájában lévő kulcs nem olyan, amilyet várna, " +
            "és ezt hibaként jelzi.",
          "A különbség sokszor apróság: más gombszám, más azonosító, más cikkszám. " +
            "Az autó ezt mégis észreveszi. Ez a Mazda modelleknél visszatérő eset, " +
            "szakmai leírásokban és külföldi tulajdonosi fórumokon is ugyanezt írják " +
            "le: a kulcsok működnek, a figyelmeztetés mégis ott marad.",
          "A lényeg ebben az, hogy a hiba oka nem valamelyik alkatrész, hanem az, " +
            "ami a jármű kulcsmemóriájában van. Amíg a nem odavaló kulcs benne van, " +
            "addig a felirat sem megy sehova.",
        ],
      },
      {
        heading: "Így nézett ki ez a 2017-es Mazda CX-5",
        paragraphs: [
          "Ennél az autónál korábban valaki felprogramozott egy kulcsot, ami nem " +
            "ehhez a járműhöz való. A tulajdonos ebből annyit látott, hogy a " +
            "műszerfalon megjelent a figyelmeztetés és ott is maradt.",
          "A jármű működését ez nem akadályozta: a kocsi ugyanúgy nyílt és indult, " +
            "mint azelőtt. Ettől még nem szerencsés így hagyni, mert a jelzés " +
            "elfedi a valódi hibákat is: ha később tényleg baj lenne a rendszerrel, " +
            "a tulajdonos ugyanezt a feliratot látná és nem tudná, hogy ez már egy " +
            "másik gond.",
          "Hibakód törlésével ilyenkor nem lehet elintézni a dolgot. A törlés után " +
            "a figyelmeztetés visszajön, mert az ok változatlanul ott van az autó " +
            "memóriájában.",
        ],
        image: {
          src: "/images/blog/mazda-cx5-kulcsprogramozas-helyszinen.jpg",
          alt: "Mazda CX-5 kulcsprogramozás a helyszínen, a két kulccsal és a diagnosztikai készülékkel",
        },
      },
      {
        heading: "A megoldás: a kulcsmemória törlése és a jó kulcsok betanítása",
        paragraphs: [
          "A helyes megoldás az, hogy a jármű kulcsmemóriáját töröljük. Ezzel a nem " +
            "odavaló kulcs is kikerül az autóból, nem marad utána semmi. Ezután a " +
            "járműhöz illő kulcsokat tanítjuk be.",
          "Fontos tudni, hogy a törlés minden korábbi kulcsot érvénytelenít. Ezért " +
            "minden kulcsot be kell tanítani, amit a tulajdonos használni szeretne. " +
            "Ennél a CX-5-nél két kulcs került vissza az autóba, mindkettő a " +
            "járműhöz való.",
          "A folyamatot a programozó készülék vezeti végig, a végén pedig vissza is " +
            "igazolja, hogy a tanítás sikerült. Ez nálunk jellemzően 25-30 perc.",
        ],
        image: {
          src: "/images/blog/mazda-cx5-ket-gyari-kulcs.jpg",
          alt: "A Mazda CX-5-höz való két kulcs a betanítás után",
        },
      },
      {
        heading: "A munka után nincs több figyelmeztetés",
        paragraphs: [
          "A betanítás után a műszerfalon nincs ott többé a felirat, az autó pedig " +
            "mindkét kulccsal ugyanúgy működik. A hiba nem elrejtve van, hanem " +
            "megszűnt, mert a kiváltó oka került ki az autóból.",
          "Mindig ki is próbáljuk az összes kulcsot, mielőtt elpakolunk: nyit, zár, " +
            "indít, a műszerfalon pedig nem marad semmi.",
        ],
        image: {
          src: "/images/blog/mazda-cx5-kulcs-betanitas-sikeres.jpg",
          alt: "A diagnosztikai készülék visszaigazolja, hogy a Mazda CX-5 betanulta a kulcsot",
        },
      },
      {
        heading: "Mikor nem a kulcs a hibás?",
        paragraphs: [
          "Nem minden „Keyless system malfunction” felirat mögött rossz kulcs van. " +
            "A leggyakoribb ártalmatlan ok a kulcsban lévő lemerült elem, de okozhatja " +
            "sérült kulcs vagy a rendszer valamelyik másik eleme is.",
          "Az sem mindegy, hogy az autó közben működik-e. Ha minden rendben megy és " +
            "csak a felirat zavaró, az más eset, mint amikor a jármű nem indul el. " +
            "Az utóbbi komolyabb eset, a gyári útmutató is kivizsgálást javasol.",
          "Ezért telefonban nem mondunk rá biztosat. Mondja el, mikor jelent meg a " +
            "felirat, történt-e előtte kulcsprogramozás és hogyan viselkedik az autó. " +
            "Ebből már jó eséllyel megmondjuk, mire számítson.",
        ],
        image: {
          src: "/images/blog/mazda-cx5-muszerfal-hiba-nelkul.jpg",
          alt: "A Mazda CX-5 műszerfala a munka után, figyelmeztetés nélkül",
        },
      },
      {
        heading: "Kiírja a Mazdája, hogy Keyless system malfunction?",
        paragraphs: [
          "Ha a műszerfalon megjelent ez a felirat és korábban készült az autóhoz " +
            "kulcs valahol máshol, jó eséllyel pont ez a helyzet áll fent. Ezt meg " +
            "tudjuk oldani.",
          "Mondja meg telefonon a pontos típust, az évjáratot és azt, hogy hány " +
            "kulcsa van. Megmondjuk, mi a megoldás és mibe kerül, még a munka " +
            "megkezdése előtt.",
        ],
      },
    ],
    faqs: [
      {
        q: "Mit jelent a Keyless system malfunction felirat a Mazdán?",
        a:
          "Azt jelzi, hogy a kulcs nélküli nyitás és indítás rendszerében a jármű " +
          "talált valamit, ami nem megfelelő. A felirat magától nem tűnik el, a " +
          "kiváltó okot kell megszüntetni.",
      },
      {
        q: "Okozhatja ezt egy rosszul felprogramozott autókulcs?",
        a:
          "Igen, ez a gyakori esetek egyike. Ha olyan kulcs került az autóba, ami " +
          "nem pontosan ahhoz a járműhöz való, a kulcs működhet, a jármű mégis " +
          "hibát jelez. Ennél a Mazda CX-5-nél is ez volt a háttérben.",
      },
      {
        q: "Elég, ha letörlik a hibakódot?",
        a:
          "Nem. A törlés után a figyelmeztetés visszajön, mert az ok ott marad a " +
          "jármű kulcsmemóriájában. A megoldás az, hogy a nem odavaló kulcs kikerül " +
          "az autóból és a megfelelő kulcsok kerülnek be helyette.",
      },
      {
        q: "Vezethetem addig az autót?",
        a:
          "Ennél a CX-5-nél a jármű mindent tudott, a felirat a működését nem " +
          "akadályozta. A gyári útmutató viszont kivizsgálást javasol, mert a " +
          "rendszer hibájának más oka is lehet. Olyan eset is előfordul, amikor " +
          "a motor nem indul el. Ezért érdemes megnézetni.",
      },
      {
        q: "Mennyi idő megszüntetni ezt a hibát?",
        a:
          "Ha a nem megfelelő kulcs okozza, nálunk jellemzően 25-30 perc. Ennyi " +
          "idő alatt kikerül az autóból a rossz kulcs, betanulnak a jó kulcsok és " +
          "a figyelmeztetés is eltűnik a műszerfalról.",
      },
      {
        q: "Az összes kulcsomat újra kell tanítani?",
        a:
          "Igen. A kulcsmemória törlése minden korábbi kulcsot érvénytelenít, ezért " +
          "minden kulcsot be kell tanítani, amit használni szeretne. Hozza magával " +
          "az összes meglévő kulcsot.",
      },
    ],
    relatedServices: [
      "autokulcs-programozas",
      "autokulcs-keszites",
      "autokulcs-masolas",
    ],
  },

  /**
   * A négy fotót a tulajdonos adta, egy valódi munkáról. Hozzá szöveget
   * nem küldött, csak annyit, hogy egy 2007-es Nissan Cabstar összes
   * kulcsa elveszett. A cikk ezért CSAK azt állítja, ami a fotókon
   * látszik vagy általános szakmai tudnivaló: nincs benne kitalált
   * időtartam, ár vagy olyan lépés, amit nem tudunk alátámasztani.
   *
   * A fotókról leolvasható és felhasznált tények:
   *   • Nissan Cabstar, a diagnosztikai készülék kijelzőjén
   *     „Nissan/CABSTAR/2006/09-2009/02”
   *   • a munka a jármű vezetőülésében, a helyszínen zajlott
   *   • a készülék lépései: PIN kiolvasás, PIN ellenőrzés, kulcstanítás
   *   • a visszaigazolás: „Learning completed”
   *   • az elkészült kulcs kihajtható, bicskakulcs kivitelű
   *
   * ⚠️ FOTÓK: a tulajdonos kifejezett kérése, hogy CSAK az első képen
   *    lévő rendszámot takarjuk ki, a többi képen semmit. Így is van:
   *    a rendszám elmosva, teljes felbontáson ellenőrizve olvashatatlan,
   *    minden más változatlan. Vágás egyik képen sincs, az álló fotók
   *    teljes egészükben látszanak a 16:9 helyen, mellettük ugyanannak
   *    a képnek az elmosott, sötétített nagyítása.
   */
  {
    slug: "nissan-cabstar-elveszett-osszes-kulcs",
    title: "Nissan Cabstar, elveszett az összes kulcs: új kulcs a helyszínen",
    excerpt:
      "Egy 2007-es Nissan Cabstar teherautóhoz hívtak minket, miután az összes kulcs elveszett. Nem kellett elvontatni: a helyszínen készült el az új autókulcs és a jármű be is tanulta.",
    category: "elveszett-kulcs",
    date: "2026-10-29",
    image: {
      src: "/images/blog/nissan-cabstar-elveszett-kulcs.jpg",
      alt: "Az elkészült új autókulcs a 2007-es Nissan Cabstar teherautó előtt",
    },
    metaTitle: "Nissan Cabstar kulcs: elveszett az összes kulcs",
    metaDescription:
      "Egy 2007-es Nissan Cabstar összes kulcsa elveszett. Új autókulcs készült a helyszínen, a jármű rendszerébe betanítva, vontatás nélkül. Így zajlik egy ilyen munka.",
    readingMinutes: 5,
    lead:
      "Egy 2007-es Nissan Cabstar tulajdonosa keresett meg minket: a " +
      "teherautóhoz egyetlen használható autókulcs sem maradt. Ez a legrosszabb " +
      "eset, amivel találkozni lehet, mégsem zsákutca. Az autót nem kellett " +
      "elvontatni, a helyszínen készült el az új kulcs és a jármű be is " +
      "tanulta. Megmutatjuk, mi történik ilyenkor lépésről lépésre.",
    sections: [
      {
        heading: "Egy haszongépjárműnél az állás a legnagyobb költség",
        paragraphs: [
          "Egy magánautónál az elveszett kulcs bosszantó. Egy dolgozó " +
            "teherautónál viszont minden óra pénzbe kerül: állnak a fuvarok, áll a " +
            "rakomány és áll a munka.",
          "Ezért az ilyen hívásokat soron kívül kezeljük. A cél az, hogy a jármű " +
            "ott induljon el, ahol áll, ne tréleren kelljen elvinni.",
        ],
      },
      {
        heading: "Mit jelent az, hogy elveszett az összes autókulcs?",
        paragraphs: [
          "Ha van még egy működő kulcs, a munka egyszerűbb: arról készül másolat. " +
            "Ha viszont egy sem maradt, nincs miről másolni, tehát mindent a " +
            "járműből kell előállítani.",
          "Ilyenkor két dolgot kell megoldani. Az egyik a mechanikus rész: olyan " +
            "kulcsszárat kell készíteni, ami nyitja az autó zárját. A másik az " +
            "elektronika: a Cabstar indításhoz nem elég a jó kulcsszár, a jármű " +
            "rendszerének fel is kell ismernie a kulcsot.",
          "Ha az autó zárva van, akkor előbb sérülésmentesen ki kell nyitni, hogy " +
            "a járműhöz hozzá lehessen férni. Az autó ebből nem sérül meg.",
        ],
        image: {
          src: "/images/blog/nissan-cabstar-uj-kulcs-kormanynal.jpg",
          alt: "Az új, kihajtható autókulcs a Nissan Cabstar kormányánál",
        },
      },
      {
        heading: "Így készült el az új kulcs a Nissan Cabstarhoz",
        paragraphs: [
          "A munkát a helyszínen végeztük, a jármű vezetőülésében. A készülékünket " +
            "a Cabstar diagnosztikai csatlakozójára kötöttük, ezután következett a " +
            "kulcs betanítása a jármű rendszerébe.",
          "Az eljárás három lépésből állt: előbb a járműhöz tartozó biztonsági kód " +
            "kiolvasása, majd annak ellenőrzése, végül maga a kulcstanítás. Ez a " +
            "sorrend nem átugorható, ettől fogadja el a jármű az új autókulcsot.",
          "A végén a készülék visszaigazolta, hogy a tanítás befejeződött. Ilyenkor " +
            "minden kulcsot kipróbálunk az autóban, hogy biztosan induljon vele a " +
            "jármű, mielőtt elpakolunk.",
        ],
        image: {
          src: "/images/blog/nissan-cabstar-kulcsprogramozas-helyszinen.jpg",
          alt: "Autókulcs programozás a Nissan Cabstar vezetőülésében, diagnosztikai készülékkel",
        },
      },
      {
        heading: "Az évjárat többet számít, mint a típusnév",
        paragraphs: [
          "A Cabstar hosszú ideig készült, több kulcs és indításgátló megoldással. " +
            "Ezért a típusnév önmagában kevés: a megoldást az évjárat és a jármű " +
            "felszereltsége dönti el.",
          "Ez a konkrét autó a 2006 és 2009 közötti sorozatból való. Egy korábbi " +
            "vagy későbbi Cabstarnál más eljárás kellhet, ugyanúgy, ahogy a " +
            "személyautóknál is.",
          "Ezért kérdezzük meg telefonon a pontos típust és az évjáratot. Ebből " +
            "derül ki, mi a megoldás, mennyi idő a munka és mibe kerül.",
        ],
        image: {
          src: "/images/blog/nissan-cabstar-kulcs-betanitas-kesz.jpg",
          alt: "A diagnosztikai készülék visszaigazolja, hogy a Nissan Cabstar betanulta az új kulcsot",
        },
      },
      {
        heading: "Amíg van kulcsa, addig olcsóbb",
        paragraphs: [
          "Az ilyen munkákból mindig ugyanaz a tanulság. Amíg van egy működő " +
            "autókulcs, addig a pótkulcs készítése egyszerűbb, gyorsabb és " +
            "olcsóbb. Amikor az utolsó kulcs is elveszik, akkor már sürgősségi " +
            "helyzet van, ami többe kerül.",
          "Ez a haszongépjárműveknél hatványozottan igaz, mert ott a jármű állása " +
            "is pénzbe kerül. Ha a cégénél egyetlen kulcs van egy autóhoz, érdemes " +
            "idejében tartalékot csináltatni hozzá.",
        ],
      },
      {
        heading: "Elveszett az összes autókulcsa? Hívjon minket",
        paragraphs: [
          "Személyautóhoz és haszongépjárműhöz egyaránt készítünk autókulcsot, " +
            "akkor is, ha egyetlen kulcs sem maradt. A hét minden napján elérhetők " +
            "vagyunk, Budapesten és a környékén.",
          "Mondja meg telefonon a jármű típusát és évjáratát, megmondjuk, mi a " +
            "megoldás és mibe kerül, még a kiszállás előtt.",
        ],
      },
    ],
    faqs: [
      {
        q: "El kell vontatni az autót, ha az összes kulcs elveszett?",
        a:
          "A legtöbb esetben nem. Ennél a Nissan Cabstarnál is a helyszínen " +
          "készült el az új autókulcs és ott is tanítottuk be a jármű " +
          "rendszerébe. A vontatás így megspórolható.",
      },
      {
        q: "Teherautóhoz, haszongépjárműhöz is készítenek kulcsot?",
        a:
          "Igen. A Nissan Cabstarhoz hasonló haszongépjárművekhez ugyanúgy " +
          "készítünk új autókulcsot és programozzuk be, mint a személyautókhoz. " +
          "A megoldás a típustól és az évjárattól függ.",
      },
      {
        q: "Honnan tudják, milyen kulcs kell a járműhöz?",
        a:
          "A típus és az évjárat alapján. Ezekből derül ki, milyen kulcs tartozik " +
          "a járműhöz, milyen indításgátló rendszerrel működik és milyen eljárással " +
          "tanítható be az új autókulcs.",
      },
      {
        q: "Kinyitják az autót, ha a kulcs bent maradt vagy elveszett?",
        a:
          "Igen, sérülésmentes autónyitással. A zárat és a nyílászárót nem " +
          "roncsoljuk, így az autó a nyitás után ugyanúgy használható, mint előtte.",
      },
      {
        q: "Mennyibe kerül, ha az összes autókulcs elveszett?",
        a:
          "Ez a legösszetettebb eset, ezért drágább, mint egy sima pótkulcs. A " +
          "pontos ár a járműtől függ, ezért telefonon, WhatsAppon vagy Viberen " +
          "mondunk konkrét árat, még a munka megkezdése előtt.",
      },
    ],
    relatedServices: [
      "elveszett-autokulcs",
      "autokulcs-keszites",
      "autokulcs-programozas",
      "serulesmentes-autonyitas",
    ],
  },

  /**
   * A szöveget és négy fotót a tulajdonos adott, egy valódi munkáról.
   * A tartalmi állításokhoz nem nyúltunk.
   *
   * ⚠️ FOTÓK: a tulajdonos kifejezett kérése, hogy a beküldött képekből
   *    semmit ne vágjunk le, mert nincs rajtuk zavaró adat. Ezért mind a
   *    három kép TELJES EGÉSZÉBEN látszik: az álló fotó a 16:9 helyre
   *    illesztve, a mellette maradó sávban ugyanannak a képnek az elmosott,
   *    sötétített nagyítása. Így semmi nem esik ki a képből.
   *
   * ⚠️ ADATVÉDELEM: két helyen van finom elmosás, vágás nincs.
   *    1. A fejlécképen a navigáció célpont-listája látszott, olvasható
   *       otthoni távolsággal. Ez az ügyfél lakhelyére utal, ezért a
   *       kártya el van mosva. Teljes felbontáson ellenőrizve:
   *       olvashatatlan, a kijelző maga és a térkép megmaradt.
   *    2. A programozó készülék saját sorszáma elmosva, szintén
   *       olvashatatlan.
   *    A negyedik fotó (közeli a fedélzeti számítógép memóriájáról)
   *    kimaradt: a kulcsmunkáról nem mutat semmit, az adatai pedig a
   *    műszerfalas képen amúgy is látszanak.
   *
   * Megfogalmazás: a beküldött szöveg végéről lekerült a weboldal neve és
   *    címe, mert ez maga a weboldal. Audiból egyelőre EZ AZ EGYETLEN
   *    cikkünk, ezért márkaoldal nem készült hozzá (a szabály három
   *    valódi munka, lásd `config/brands.ts`).
   */
  {
    slug: "audi-a4-mlb-kulcsprogramozas",
    title: "Audi A4 MLB kulcsprogramozás, gyári kulcs egy óra alatt",
    excerpt:
      "Egy 2019-es Audi A4 érkezett hozzánk új autókulcsért. Az autó MLB immobilizer rendszerrel működik, ahol a programozáshoz szükséges adatok a meglévő kulcsban is ott vannak. Az ügyfél gyári kulcsot kapott, a munka egy órát vett igénybe.",
    category: "programozas",
    date: "2026-10-13",
    image: {
      src: "/images/blog/audi-a4-mlb-kulcsprogramozas.jpg",
      alt: "A 2019-es Audi A4 két gyári kulcsa a kész munka után, az autó utasterében",
    },
    metaTitle: "Audi A4 MLB kulcsprogramozás, gyári kulcs Budapest",
    metaDescription:
      "Egy 2019-es Audi A4 MLB immobilizer rendszeréhez készítettünk gyári pótkulcsot, egy óra alatt. Miért érdemes pótkulcsot csináltatni, amíg van működő kulcs?",
    readingMinutes: 5,
    lead:
      "Egy 2019-es Audi A4 érkezett hozzánk új autókulcs készítésére. Az autó a " +
      "Volkswagen és Audi csoport egyik korszerű, MLB immobilizer rendszerével " +
      "működik, ahol a kulcsprogramozás komoly szakértelmet és megfelelő " +
      "diagnosztikai eszközöket igényel. Az ügyfél eredeti, gyári Audi kulcsot " +
      "kapott, amit sikeresen hozzátanítottunk a járműhöz. A teljes folyamat " +
      "mindössze egy órát vett igénybe.",
    sections: [
      {
        heading: "Miért más egy MLB rendszerű Audi autókulcsa?",
        paragraphs: [
          "Az MLB rendszer egyik sajátossága, hogy a kulcsprogramozáshoz szükséges " +
            "fontos immobilizeradatok nem csak a jármű elektronikájában vannak meg, " +
            "hanem a működő kulcsban is.",
          "Ez a gyakorlatban azt jelenti, hogy amíg legalább egy jó kulcs megvan, a " +
            "pótkulcs készítése kiszámítható, jól végigvihető munka. Ennél az A4-esnél " +
            "is pontosan ez volt a helyzet, ezért sikerült egy óra alatt végezni.",
          "Ha viszont egyetlen működő kulcs sem marad, akkor a munka nehezebbé válik, " +
            "mert az az adatforrás is eltűnik, ami a kulcsban volt.",
        ],
      },
      {
        heading: "Mi történik, ha az utolsó Audi kulcs is elveszik?",
        paragraphs: [
          "Ilyenkor a kulcskészítés rendkívül bonyolulttá válhat. A megszokott " +
            "autókulcs-programozási eljárások már nem feltétlenül alkalmazhatók. " +
            "Akár márkaszervizes megoldásra is szükség lehet.",
          "Ez pedig jellemzően együtt jár ezekkel:",
        ],
        list: [
          "Az autó nem indítható, ezért tréleres szállításra lehet szükség",
          "A márkaszervizes kulcspótlás jelentős költséget jelenthet",
          "Az ügyintézés és a kulcs beszerzése hosszabb időt vehet igénybe",
        ],
      },
      {
        heading: "Ezért érdemes időben pótkulcsot csináltatni",
        paragraphs: [
          "Az ilyen típusú Audiknál különösen ajánlott pótkulcsot készíttetni, amíg " +
            "legalább egy működő kulcs rendelkezésre áll. Ez a legegyszerűbb és " +
            "legolcsóbb eset, nem sürgősségi helyzetben, hanem kényelmesen, előre " +
            "egyeztetett időpontban.",
          "A legtöbb ügyfél akkor jön, amikor már baj van. Az MLB rendszerű " +
            "autóknál viszont pont az a különbség a nyugodt és a nehéz eset között, " +
            "hogy a meglévő kulcs megvan-e még.",
        ],
        image: {
          src: "/images/blog/audi-a4-virtualis-muszerfal.jpg",
          alt: "A 2019-es Audi A4 műszerfala a kulcsprogramozás alatt",
        },
      },
      {
        heading: "Gyári Audi kulcs, nem utángyártott",
        paragraphs: [
          "Az ügyfél nem utángyártott, hanem eredeti Audi kulcsot kapott. A gyári " +
            "kulcs előnye a kiváló minőség, a megbízható működés és az, hogy a jármű " +
            "rendszeréhez tervezték.",
          "A kulcsot a saját programozó készülékünkkel tanítottuk hozzá az autóhoz. " +
            "A képen látható lépésnél adjuk meg, hány kulcsot tanítunk be a járműbe: " +
            "ennél az Audinál kettőt, a meglévőt és az újat.",
        ],
        image: {
          src: "/images/blog/audi-a4-mlb-kulcs-programozas-keszulek.jpg",
          alt: "Az MLB kulcsprogramozás a programozó készülék képernyőjén, az Audi A4 utasterében",
        },
      },
      {
        heading: "Az MLB kulcsprogramozás nem egyszerű feladat",
        paragraphs: [
          "Ezeknél a modern Audi modelleknél a kulcsprogramozás jóval összetettebb, " +
            "mint a régebbi járműveknél. Egy hibásan elvégzett művelet akár az " +
            "immobilizer működésképtelenségét is okozhatja, aminek a következménye " +
            "az, hogy az autó nem indul.",
          "Ezért dolgozunk ezeken a rendszereken megfelelő szakmai tapasztalattal, " +
            "professzionális eszközökkel és körültekintően, hogy a beavatkozás " +
            "kockázata a lehető legkisebb legyen.",
        ],
      },
      {
        heading: "Audi pótkulcs Budapesten",
        paragraphs: [
          "A 2019-es Audi A4 tulajdonosa mindössze egy óra alatt, sikeresen " +
            "felprogramozott, eredeti gyári kulccsal távozott.",
          "Ne várja meg, amíg az utolsó Audi kulcsa is elveszik. Egy időben " +
            "elkészített pótkulccsal jelentős költséget, időt és kellemetlenséget " +
            "takaríthat meg. Mondja meg telefonon a pontos típust és az évjáratot, " +
            "ebből derül ki, mennyi idő a munka és mibe kerül.",
        ],
      },
    ],
    faqs: [
      {
        q: "Mi az az MLB rendszer?",
        a:
          "A Volkswagen és Audi csoport egyik korszerű immobilizer rendszere. A " +
          "kulcsprogramozáshoz szükséges fontos adatok itt a működő kulcsban is " +
          "megtalálhatók, ezért más eljárás kell hozzá, mint a régebbi autóknál.",
      },
      {
        q: "Mennyi idő egy Audi pótkulcs elkészítése?",
        a:
          "Ennél a 2019-es A4-esnél a teljes munka egy óra volt, a meglévő kulcs " +
          "mellett. A pontos időt a típus és az évjárat dönti el, ezért ezt telefonon " +
          "egyeztetjük, még a munka megkezdése előtt.",
      },
      {
        q: "Elveszett az összes Audi kulcsom, van megoldás?",
        a:
          "Ez a nehezebb eset, mert az MLB rendszernél a meglévő kulcs is adatforrás. " +
          "Ilyenkor a megoldás a típustól és az évjárattól függ. Akár " +
          "márkaszervizes útra is szükség lehet. Hívjon minket, mondja el, milyen " +
          "autóról van szó és megmondjuk, mit tudunk tenni.",
      },
      {
        q: "Gyári vagy utángyártott kulcsot kapok?",
        a:
          "Ennél az Audinál eredeti, gyári kulcs került az autóhoz. A gyári kulcs " +
          "minősége és a jármű rendszeréhez tervezett illeszkedése megbízhatóbb " +
          "működést ad.",
      },
      {
        q: "Mennyibe kerül egy Audi autókulcs programozása?",
        a:
          "Az ár a típustól, az évjárattól és a kulcs fajtájától függ, ezért " +
          "felelősen csak az autó ismeretében lehet megmondani. Telefonon, " +
          "WhatsAppon vagy Viberen konkrét árat mondunk, még a munka megkezdése előtt.",
      },
    ],
    relatedServices: [
      "autokulcs-programozas",
      "autokulcs-keszites",
      "autokulcs-masolas",
    ],
  },

  /**
   * A szöveget és a két fotót a tulajdonos adta, egy valódi munkáról.
   * A tartalmi állításokhoz nem nyúltunk.
   *
   * ⚠️ ADATVÉDELEM: mindkét fotó vágáson kívül módosítás nélkül bekerült.
   *    Ellenőrizve teljes felbontáson: nincs rajtuk rendszám, alvázszám
   *    vagy kulcsazonosító. A kulcsszáron lévő „3579” a nyers kulcs gyári
   *    profilkódja, nem az ügyfélhez köthető adat. A háttérben a saját
   *    alkatrésztárolói látszanak.
   *
   * Megfogalmazás: a beküldött szöveg végéről lekerült a weboldal címe és
   *    a hangulatjel, mert ez maga a weboldal.
   *
   * ⚠️ Ez a cikk a KULCSHÁZ CSERE szolgáltatás oldalát támasztja alá, ezért
   *    oda linkel elsőként. Az ár a `business.ts`-ből jön, nincs kézzel
   *    beírva sehol.
   */
  {
    slug: "opel-bicskakulcs-javitas",
    title: "Kitört az Opel bicskakulcs szára? Nem kell új kulcs",
    excerpt:
      "Egy Opel tulajdonosának bicskakulcsából kitört a fém kulcsszár. Nem új kulcs készült: az eredeti elektronika átkerült egy új házba, a kulcsszárat pedig a régi mintájára marta ki.",
    category: "kulcsmasolas",
    date: "2026-10-12",
    image: {
      src: "/images/blog/opel-bicskakulcs-javitas.jpg",
      alt: "Az elkészült Opel bicskakulcs új házban, mellette a régi mintájára elkészített kulcsszár",
    },
    metaTitle: "Opel bicskakulcs javítás, kulcsház csere Budapest",
    metaDescription:
      `Kitört a kulcsszár az Opel bicskakulcsból? Sok esetben elég a kulcsház csere: az eredeti elektronika marad, nem kell újraprogramozni. ${kulcshazAr}.`,
    readingMinutes: 4,
    lead:
      "Az Opel bicskakulcsoknál gyakori, hogy a fém kulcsszár idővel meglazul, " +
      "megsérül, vagy teljesen kitörik a kulcsházból. Ilyenkor a kulcs " +
      "használhatatlanná válik, hiába működik benne az elektronika tökéletesen. " +
      "Egy ilyen kulccsal keresett meg minket egy Opel tulajdonosa.",
    sections: [
      {
        heading: "Kitört a kulcsszár, akkor most új kulcs kell?",
        paragraphs: [
          "A legtöbben erre számítanak, pedig a válasz általában nem. A bicskakulcs " +
            "két külön dologból áll. Az egyik a ház a kulcsszárral, a másik a benne " +
            "lévő elektronika, ami az autóval kommunikál.",
          "Amikor a szár kitörik, a ház ment tönkre, nem az elektronika. Ha az " +
            "utóbbi ép, akkor nem kell új autókulcsot készíteni és programozni, elég " +
            "a házat kicserélni alatta. Ez lényegesen olcsóbb.",
        ],
      },
      {
        heading: "Így javítottuk meg a törött Opel bicskakulcsot",
        paragraphs: [
          "Először átnéztük a sérült kulcsot, majd óvatosan felnyitottuk a gyárilag " +
            "összeillesztett kulcsházat. Az eredeti elektronikai panelt sérülésmentesen " +
            "kiemeltük belőle és áthelyeztük egy vadonatúj Opel bicskakulcsházba.",
          "Ezután az eredeti kulcsszár mintájára elkészítettük az új szárat, ami " +
            "pontosan illeszkedik az autó zárszerkezetéhez.",
          "A végeredmény kívülről egy teljesen új Opel bicskakulcs, amiben továbbra " +
            "is az autóhoz tartozó eredeti elektronika dolgozik. Mivel ez megmaradt, " +
            "nem kellett sem immobilizer-tanítás, sem távirányító-programozás.",
        ],
        image: {
          src: "/images/blog/opel-bicskakulcs-kulcsszar.jpg",
          alt: "Az új kulcsszár beillesztése az Opel bicskakulcs új házába",
        },
      },
      {
        heading: "Miért ne szedje szét otthon az Opel bicskakulcsot?",
        paragraphs: [
          "Sokan azt gondolják, hogy egy törött kulcsház cseréje egyszerű otthoni " +
            "feladat. Az Opel gyári bicskakulcsainál ez komoly kockázat.",
          "Bizonyos Opel kulcsházak gyárilag össze vannak hegesztve, ezért nem lehet " +
            "őket egyszerűen szétpattintani. A felnyitáshoz megfelelő szerszám, " +
            "precizitás és gyakorlat kell.",
          "Gyakran kerül hozzánk olyan kulcs, amit a tulajdonos előtte otthon próbált " +
            "szétszedni. A késsel vagy csavarhúzóval való feszegetés közben könnyen " +
            "megsérül a belső elektronikai panel. Egy egyszerű házcseréből így lesz " +
            "teljes kulcscsere, utána pedig újraprogramozás, ami lényegesen többe kerül.",
        ],
      },
      {
        heading: "Mikor elég a kulcsház csere?",
        paragraphs: [
          "Ha az autókulcs elektronikája rendben működik, sok esetben nincs szükség " +
            "teljesen új kulcsra. Házcserével jellemzően ezek javíthatók:",
        ],
        list: [
          "A bicskakulcsból kitört vagy kiesett kulcsszár",
          "A törött, repedt vagy szétnyílt kulcsház",
          "A kopott, beszakadt nyomógombok",
          "A sérült vagy nehezen működő bicskamechanika",
          "Az elhasználódott, esztétikailag rossz állapotú kulcsburkolat",
        ],
      },
      {
        heading: "Eltört az Opel bicskakulcsa? Keressen minket",
        paragraphs: [
          "Ha az Opel autókulcsából kitört a kulcsszár, megsérült a kulcsház, vagy " +
            "akadozik a bicskamechanika, nem feltétlenül kell drága új autókulcsot " +
            "csináltatnia.",
          "A célunk az, hogy lehetőség szerint megőrizzük az eredeti, működő " +
            "elektronikát, Ön pedig egy újszerű, megbízható autókulcsot kapjon vissza. " +
            "Opel bicskakulcs javítás, kulcsház csere és kulcsszár marás Budapesten, " +
            "a hét minden napján.",
        ],
      },
    ],
    faqs: [
      {
        q: "Kitört a kulcsszár, kell új autókulcsot csináltatni?",
        a:
          "A legtöbb esetben nem. Ha az elektronika ép, elég a kulcsházat kicserélni " +
          "alatta és a kulcsszárat a régi mintájára kimarni. Ez lényegesen olcsóbb " +
          "egy új, felprogramozott autókulcsnál.",
      },
      {
        q: "Újra kell programozni a kulcsot a házcsere után?",
        a:
          "Nem. A régi kulcs elektronikája kerül át az új házba, tehát az autó " +
          "ugyanazt a kulcsot látja, mint eddig. Ennél az Opelnél sem kellett sem " +
          "immobilizer-tanítás, sem távirányító-programozás.",
      },
      {
        q: "Miért nem lehet otthon szétszedni az Opel bicskakulcsot?",
        a:
          "Bizonyos Opel kulcsházak gyárilag össze vannak hegesztve, ezért nem " +
          "pattinthatók szét. Otthoni feszegetésnél könnyen megsérül a belső " +
          "elektronikai panel, onnantól pedig már új kulcsot kell készíteni.",
      },
      {
        q: "Mennyibe kerül egy Opel kulcsház csere?",
        a:
          `A kulcsház csere ${kulcshazAr}, amiben benne van a munkadíj, az új ` +
          "kulcsház és az új kulcsszár marása is. A pontos árat telefonon, " +
          "WhatsAppon vagy Viberen egyeztetjük, még a munka megkezdése előtt.",
      },
    ],
    relatedServices: [
      "kulcshaz-csere",
      "autokulcs-masolas",
      "autokulcs-keszites",
    ],
  },

  /**
   * A szöveget és öt fotót a tulajdonos adott, egy valódi munkáról.
   * A tartalmi állításokhoz nem nyúltunk.
   *
   * ⚠️ ADATVÉDELEM: az öt fotóból négy került be, kettőn takarással.
   *    1. A programozó képernyőjén OLVASHATÓAN látszott az ügyfél
   *       járművének ALVÁZSZÁMA (VIN), alatta a készülék sorszámával.
   *       A kép úgy van vágva, hogy ez a sáv teljesen kimarad, az
   *       „Add Smart Key” menü viszont látszik.
   *    2. Az új kulcson lévő sárga gyári matricán „Identifier AES”
   *       felirat, cikkszámok és egy beolvasható kód volt. Ez a kulcs
   *       azonosítója, nyilvános oldalra nem való, ezért elmosással
   *       ki van takarva. Teljes felbontáson ellenőrizve: olvashatatlan.
   *    3. Az ötödik fotó (maróba fogott kulcsszár) tartalmilag ugyanazt
   *       mutatja, mint a bent maradt marós kép, ezért kimaradt.
   *
   * Megfogalmazás: a beküldött szöveg végén a weboldal címe és egy
   *    hangulatjel szerepelt. Mindkettő kimaradt, mert ez maga a
   *    weboldal, és az oldalon sehol nincs hangulatjel.
   *
   * ⚠️ A versenytársakról szóló állítás a tulajdonos saját tapasztalata,
   *    és ugyanúgy feltételes módban maradt, ahogy ő írta („kérhetnek”).
   *    Konkrét céget nem nevezünk meg.
   */
  {
    slug: "peugeot-5008-keyless-kulcsprogramozas",
    title: "Peugeot 5008 gyári keyless pótkulcs 25 perc alatt",
    excerpt:
      "Egy 2022-es Peugeot 5008 tulajdonosa gyári keyless pótkulcsot szeretett volna. A kulcs programozása és a benne lévő mechanikus szervizkulcs marása együtt körülbelül 25 perc alatt elkészült.",
    category: "programozas",
    date: "2026-10-10",
    image: {
      src: "/images/blog/peugeot-5008-keyless-kulcsprogramozas.jpg",
      alt: "Két Peugeot keyless autókulcs a 2022-es Peugeot 5008 kormánya előtt, az elkészült munka után",
    },
    metaTitle: "Peugeot 5008 kulcsprogramozás, keyless pótkulcs",
    metaDescription:
      "Egy 2022-es Peugeot 5008-hoz készítettünk gyári keyless pótkulcsot. A programozás és a mechanikus szervizkulcs marása együtt 25 perc alatt elkészült.",
    readingMinutes: 4,
    lead:
      "Egy 2022-es Peugeot 5008 tulajdonosa keresett meg minket, aki gyári keyless " +
      "pótkulcsot szeretett volna az autójához. A munka elkészült, a teljes " +
      "kulcskészítés és programozás körülbelül 25 percet vett igénybe, beleértve a " +
      "mechanikus szervizkulcs marását is.",
    sections: [
      {
        heading: "Miért más egy modern Peugeot keyless kulcsa?",
        paragraphs: [
          "A 2022-es Peugeot 5008 korszerű indításgátlóval és intelligens kulcsrendszerrel " +
            "működik. Az ilyen autóknál a kulcskészítés már jóval többet jelent annál, mint " +
            "hogy lemásolunk egy kulcsszárat.",
          "A megfelelő kulcs kiválasztása mellett az új kulcsot elektronikusan illeszteni " +
            "kell a járműhöz, utána pedig le kell ellenőrizni, hogy minden funkciója " +
            "működik-e. Ebben az esetben eredeti, gyári Peugeot keyless kulcsot programoztunk " +
            "az autóhoz.",
        ],
        image: {
          src: "/images/blog/peugeot-5008-gyari-keyless-potkulcs.jpg",
          alt: "Az elkészült gyári Peugeot keyless pótkulcs a meglévő kulcs mellett",
        },
      },
      {
        heading: "Így készült a Peugeot 5008 gyári keyless pótkulcsa",
        paragraphs: [
          "A munkát a típushoz való céleszközökkel végeztük el, az autó elektronikai " +
            "rendszerének felesleges megbontása nélkül. A programozó készülék a jármű saját " +
            "rendszerén keresztül vette fel az új kulcsot.",
          "A kulcsprogramozás sikeresen lezárult, a tulajdonos pedig körülbelül 25 perc " +
            "elteltével már át is vehette az új pótkulcsát.",
        ],
        image: {
          src: "/images/blog/peugeot-5008-kulcsprogramozas-keszulek.jpg",
          alt: "A programozó készülék a Peugeot 5008 utasterében, az új keyless kulcs felvétele közben",
        },
      },
      {
        heading: "A szervizkulcs marása nálunk benne van a munkában",
        paragraphs: [
          "Sokan nem tudják, hogy a modern Peugeot keyless kulcsokban egy hagyományos, " +
            "mechanikus kulcsszár is lapul. Ezt hívják szervizkulcsnak vagy vészkulcsnak.",
          "Akkor lesz belőle fontos darab, amikor lemerül az autó akkumulátora és az " +
            "elektronikus központi zár nem működik. Ilyenkor a mechanikus kulccsal lehet " +
            "kinyitni a járművet.",
          "Nálunk a szervizkulcsot is elkészítjük és méretre marjuk az új kulcshoz. Ez nem " +
            "magától értetődő: a mechanikus kulcsszár marásáért máshol külön díjat is " +
            "kérhetnek. Mi nem szeretünk félkész megoldást átadni, ezért ennél a Peugeot " +
            "5008-nál sem számoltunk fel érte külön marási díjat.",
        ],
        image: {
          src: "/images/blog/peugeot-5008-szervizkulcs-marasa.jpg",
          alt: "A Peugeot kulcs mechanikus szervizkulcsának marása a kulcsmásoló gépen",
        },
      },
      {
        heading: "Modern autóhoz is készíthető pótkulcs",
        paragraphs: [
          "Sokan tartanak attól, hogy az újabb autók kulcsprogramozása bonyolult vagy " +
            "kockázatos beavatkozás. A modern járművek elektronikája valóban körültekintést " +
            "igényel, ezért számít a megfelelő eszközpark, a típusismeret és a szakszerű " +
            "munkavégzés.",
          "A régebbi autók mellett keyless rendszerrel felszerelt, modern járművek " +
            "kulcskészítésével is foglalkozunk. Ez a Peugeot 5008 is jól mutatja, hogy " +
            "megfelelő felszereléssel egy korszerű autóhoz is elkészíthető az új pótkulcs, " +
            "rövid idő alatt.",
        ],
      },
      {
        heading: "Peugeot pótkulcsra van szüksége?",
        paragraphs: [
          "Peugeot 5008 kulcsmásolás, Peugeot keyless pótkulcs készítés vagy más modern autó " +
            "kulcsprogramozása: forduljon hozzánk bizalommal. Gyári és megfelelő utángyártott " +
            "autókulcsok készítése, programozása, mechanikus kulcsszárak marása, modern " +
            "eszközökkel.",
          "Mondja meg telefonon az autó típusát és évjáratát, mi pedig még a munka megkezdése " +
            "előtt konkrét árat mondunk. Budapesten és környékén, a hét minden napján, a nap " +
            "24 órájában.",
        ],
      },
    ],
    faqs: [
      {
        q: "Mennyi idő alatt készül el egy Peugeot 5008 pótkulcs?",
        a:
          "Ebben a munkában körülbelül 25 perc volt. Ebbe a mechanikus szervizkulcs " +
          "marása is beletartozott. A reális időt a jármű típusa és évjárata alapján " +
          "telefonon tudjuk megmondani.",
      },
      {
        q: "Mi az a szervizkulcs és mire jó?",
        a:
          "A modern Peugeot keyless kulcsokban van egy hagyományos, mechanikus kulcsszár is, " +
          "ezt hívják szervizkulcsnak vagy vészkulcsnak. Akkor van rá szükség, ha lemerül az " +
          "autó akkumulátora és az elektronikus központi zár nem működik.",
      },
      {
        q: "Külön kell fizetni a mechanikus kulcsszár marásáért?",
        a:
          "Nálunk nem. A szervizkulcsot elkészítjük és méretre marjuk az új kulcshoz, külön " +
          "marási díj nélkül. Máshol ezért kérhetnek külön díjat, ezért érdemes rákérdezni, " +
          "hogy az ajánlatban benne van-e.",
      },
      {
        q: "Gyári kulcsot használnak vagy utángyártottat?",
        a:
          "Mindkettő előfordul. Ennél a Peugeot 5008-nál eredeti, gyári keyless kulcsot " +
          "programoztunk. Hogy az adott autóhoz melyik a jó megoldás, azt a típus és az " +
          "évjárat alapján mondjuk meg.",
      },
      {
        q: "Mennyibe kerül egy Peugeot keyless pótkulcs?",
        a:
          "Az ár az autó márkájától, típusától, évjáratától és a kulcs fajtájától függ. " +
          "A pontos árat telefonon, WhatsAppon vagy Viberen egyeztetjük, még a munka " +
          "megkezdése előtt.",
      },
    ],
    relatedServices: [
      "autokulcs-programozas",
      "autokulcs-keszites",
      "autokulcs-masolas",
    ],
  },

  /**
   * A szöveget és a négy fotót a tulajdonos adta, egy valódi munkáról.
   * A tartalmi állításokhoz nem nyúltunk.
   *
   * ⚠️ ADATVÉDELEM: mind a négy fotó bekerült, vágáson kívül nem kellett
   *    rajtuk módosítani. Ellenőrizve teljes felbontáson: nincs rajtuk
   *    rendszám (a Passat hátulja a képkivágáson kívül esik), a háttérben
   *    álló autókon sem látszik tábla, és az utastéri fotón lévő épületen
   *    nincs utcanévtábla vagy házszám.
   *
   * Megfogalmazás: a beküldött szöveg tegezett és két hangulatjelet is
   *    tartalmazott. Az oldal végig magázódik és sehol nincs hangulatjel,
   *    ezért mindkettőt az oldal stílusához igazítottuk. A könyvek címe
   *    (Szabó Ervin történeti írásai) a fotóról olvasható le, nem találtuk ki.
   *
   * ⚠️ Amit a tulajdonos NEM állított, azt nem írtuk bele: nem szerepel,
   *    hogy az autót ki kellett volna nyitni, mert erről nem beszélt.
   */
  {
    slug: "passat-elveszett-autokulcs-konyveken",
    title: "Könyveken állt a Passat: elveszett az egyetlen autókulcs",
    excerpt:
      "Egy Volkswagen Passat tulajdonosa elvesztette az autó egyetlen kulcsát és attól tartott, hogy valaki megtalálta. Leszerelte a hátsó kerekeket, az autót pedig könyvekre állította. Az új autókulcs még aznap este elkészült.",
    category: "elveszett-kulcs",
    date: "2026-10-06",
    image: {
      src: "/images/blog/passat-elveszett-autokulcs-konyveken.jpg",
      alt: "Volkswagen Passat leszerelt hátsó kerékkel, az autó egy halom könyvre felpolcolva",
    },
    metaTitle: "Elveszett Passat autókulcs pótlása a helyszínen",
    metaDescription:
      "Egy Passat tulajdonosa elvesztette az egyetlen autókulcsát és félt, hogy megtalálják. Leszerelte a kerekeket, könyvekre állította az autót. Új kulcs aznap este.",
    readingMinutes: 3,
    lead:
      "Esténként ritkán ér minket meglepetés, ezt a hívást viszont nem felejtjük el egyhamar. " +
      "Egy Volkswagen Passat tulajdonosa elvesztette az autó egyetlen kulcsát. Nem csak azért " +
      "keresett minket, mert nem tudta használni az autót, hanem mert attól tartott, hogy a " +
      "kulcsot valaki megtalálta és később visszajön vele a kocsiért.",
    sections: [
      {
        heading: "Mi a baj azzal, ha elveszett az egyetlen autókulcs?",
        paragraphs: [
          "Az első gond kézenfekvő: nem lehet elindulni. Van viszont egy második is, amire " +
            "kevesebben gondolnak. Ha nem tudja, hol és milyen körülmények között tűnt el a " +
            "kulcs, akkor azt sem tudhatja biztosan, kinek a kezébe került.",
          "Ebben az esetben pontosan ez nyugtalanította a tulajdonost. A Passat az utcán állt, " +
            "a kulcs pedig valahol odakint volt. Nem akart arra ébredni, hogy az autó már nincs " +
            "ott, ahol hagyta.",
        ],
      },
      {
        heading: "Leszerelt kerekek, könyvekre állított Passat",
        paragraphs: [
          "A megoldás, amit választott, nem szerepel egyetlen kézikönyvben sem. Leszerelte a " +
            "Passat hátsó kerekeit, az autót pedig jobb híján könyvekkel polcolta fel. Így hiába " +
            "lett volna meg valakinek a kulcs, elhajtani nem tudott volna az autóval.",
          "Mire kiérkeztünk, elég különleges látvány fogadott minket. A féktárcsa alatt gondosan " +
            "egymásra pakolt könyvek, köztük Szabó Ervin történeti írásai. Mondjuk ki: aki ezt " +
            "kitalálta, az nem tétlenül várta, hogy történjen valami.",
        ],
        image: {
          src: "/images/blog/passat-elveszett-autokulcs-konyvek.jpg",
          alt: "A Passat féktárcsája egy gondosan egymásra pakolt könyvhalmon pihen a kerék helyén",
        },
      },
      {
        heading: "Új autókulcs a helyszínen, még aznap este",
        paragraphs: [
          "A munka innen a szokásos menetet követte, csak épp este és egy felpolcolt autó " +
            "mellett. A helyszínen elkészítettük az új autókulcsot a Volkswagen Passathoz, majd " +
            "betanítottuk a jármű rendszerébe, hogy ne csak nyissa az autót, hanem el is " +
            "indítsa.",
          "Így a tulajdonosnak nem kellett autómentőt hívnia és nem kellett szervizbe " +
            "szállíttatnia a Passatot. Az autó ott maradt, ahol állt, a munkát pedig ugyanott " +
            "elvégeztük.",
        ],
        image: {
          src: "/images/blog/passat-elveszett-autokulcs-uj-kulcs.jpg",
          alt: "Az elkészült új Volkswagen autókulcs a régi mellett, a háttérben a felpolcolt Passat",
        },
      },
      {
        heading: "A kerekek visszakerültek, a könyvek a polcra",
        paragraphs: [
          "Amikor az új autókulcs elkészült és működött, az autó újra indítható lett. A " +
            "tulajdonos visszaszerelhette a hátsó kerekeket, a könyvek pedig visszakerülhettek " +
            "oda, ahová valók.",
          "A tanulság nem az, hogy mindenki szerelje le a kerekeit. Az viszont igen, hogy ha " +
            "egyetlen autókulcsa van, akkor annak elvesztése egyszerre két problémát okoz. " +
            "Mindkettőt érdemes még aznap megoldani.",
        ],
        image: {
          src: "/images/blog/passat-elveszett-autokulcs-kormany.jpg",
          alt: "Az új és a régi Volkswagen autókulcs a Passat kormánya előtt, a munka végeztével",
        },
      },
      {
        heading: "Elveszett az autókulcsa? Ne várjon vele",
        paragraphs: [
          "Ha elveszett az egyetlen autókulcsa, sok esetben a helyszínen is tudunk segíteni. Nem " +
            "feltétlenül kell az autót márkaszervizbe vinni vagy autómentővel elszállíttatni.",
          "Érdemes viszont minél hamarabb intézkedni, különösen akkor, ha nem tudja, hol és " +
            "milyen körülmények között tűnt el a kulcs. Volkswagen Passat kulcskészítés, " +
            "autókulcs programozás és elveszett autókulcs pótlása Budapesten és környékén, a hét " +
            "minden napján, a nap 24 órájában.",
        ],
      },
    ],
    faqs: [
      {
        q: "Elveszett az egyetlen autókulcsom, ki tudnak jönni a helyszínre?",
        a:
          "Sok esetben igen. Ebben a munkában is a helyszínen készült el az új autókulcs és ott " +
          "tanítottuk be a jármű rendszerébe, az autót nem kellett elszállíttatni.",
      },
      {
        q: "Mit tegyek, ha attól tartok, hogy valaki megtalálta a kulcsomat?",
        a:
          "Ilyenkor érdemes minél hamarabb intézkedni, főleg ha nem tudja, hol és milyen " +
          "körülmények között tűnt el a kulcs. Hívjon minket és beszéljük át a lehetőségeket, " +
          "az elveszett autókulcs a legtöbb járműnél törölhető is az autó rendszeréből.",
      },
      {
        q: "El kell szállíttatni az autót szervizbe?",
        a:
          "A legtöbb esetben nem. Ebben az esetben sem kellett: a Passat ott maradt, ahol állt, " +
          "az új autókulcs pedig a helyszínen készült el, még aznap este.",
      },
      {
        q: "Mennyibe kerül egy elveszett Passat autókulcs pótlása?",
        a:
          "Az ár az autó márkájától, típusától, évjáratától és a kulcs fajtájától függ. A pontos " +
          "árat telefonon, WhatsAppon vagy Viberen egyeztetjük, még a kiszállás előtt.",
      },
    ],
    relatedServices: [
      "elveszett-autokulcs",
      "autokulcs-keszites",
      "autokulcs-programozas",
    ],
  },

  /**
   * A szöveget és a fotókat a tulajdonos adta, egy 2026 szeptemberi valódi
   * munkáról. A tartalmi állításokhoz nem nyúltunk.
   *
   * ⚠️ ADATVÉDELEM: a négy beküldött fotóból három került be.
   *    1. A fejlécképen OLVASHATÓAN látszott az ügyfél autójának
   *       RENDSZÁMA. A kép azért nem lett átvágva, mert akkor kimaradt
   *       volna a bikakábel és a hordozható áramforrás, vagyis éppen a
   *       cikk lényege. Helyette a rendszám elmosással ki van takarva.
   *    2. Az utastérről készült fotó infotainment kijelzőjén a jármű
   *       tartózkodási helye (településnév) is látszott. A kép úgy van
   *       vágva, hogy ez a sáv kimaradjon.
   *    3. A programozó képernyőjén nincs alvázszám, jelszó vagy
   *       kulcsazonosító, az a fotó vágás nélkül használható.
   *    A negyedik fotó (kulcs a kormány előtt) tartalmilag ugyanazt
   *    mutatja, mint a bent maradt utastéri kép, ezért kimaradt.
   *
   * Megfogalmazás: a beküldött szöveg helyenként tegezett, az oldal
   * viszont végig magázódik, ezért magázóra írtuk át.
   */
  {
    slug: "kia-sportage-keyless-kulcs-keszites",
    title: "Elveszett az összes Kia Sportage autókulcs: új keyless kulcs",
    excerpt:
      "Egy 2021-es Kia Sportage összes autókulcsa elveszett, az autó pedig hosszabb ideje állt lezárva, teljesen lemerült akkumulátorral. Sérülésmentes nyitás, majd új keyless autókulcs, mindez a helyszínen.",
    category: "elveszett-kulcs",
    date: "2026-09-23",
    image: {
      src: "/images/blog/kia-sportage-keyless-kulcs-keszites.jpg",
      alt: "Az új keyless autókulcs a 2021-es Kia Sportage előtt, a motorháztető nyitva, a hordozható áramforrás bekötve",
    },
    metaTitle: "Kia Sportage keyless autókulcs készítés a helyszínen",
    metaDescription:
      "Egy 2021-es Kia Sportage összes autókulcsa elveszett, az autó hetek óta állt lemerült akkumulátorral. Sérülésmentes nyitás és új keyless kulcs a helyszínen.",
    readingMinutes: 4,
    lead:
      "Ez a munka a nehezebb fajtából való volt. Egy 2021-es Kia Sportage tulajdonosa " +
      "keresett meg minket: az autó összes kulcsa elveszett, a jármű pedig lezárva, " +
      "hosszabb ideje használaton kívül állt. Nem volt tehát mihez nyúlni, se kulcs, se " +
      "működő akkumulátor.",
    sections: [
      {
        heading: "Mi a teendő, ha az összes autókulcs elveszett?",
        paragraphs: [
          "Ha egyetlen kulcs sem marad, az sokkal többet jelent annál, mint hogy nem lehet " +
            "elindulni. Az autót kinyitni sem lehet, a jármű rendszerében pedig nem áll " +
            "rendelkezésre egy meglévő kulcs sem, amiről az újat le lehetne másolni.",
          "Ilyenkor két külön feladatot kell megoldani. Először be kell jutni az autóba " +
            "úgy, hogy közben semmi ne sérüljön meg, utána pedig a jármű saját " +
            "immobilizer-rendszerébe kell betanítani egy teljesen új autókulcsot.",
          "Ennél a Kia Sportage-nál egy harmadik nehézség is adódott. Az autó " +
            "hosszabb ideje állt egy helyben, az akkumulátora pedig ezalatt teljesen " +
            "lemerült.",
        ],
      },
      {
        heading: "Sérülésmentes autónyitás egyetlen kulcs nélkül",
        paragraphs: [
          "Az első lépés a bejutás volt. A Kia Sportage-t sérülésmentesen nyitottuk ki, " +
            "tehát nem tört ablak, nem feszített ajtó és nem sérült zár árán.",
          "Ez azért fontos, mert egy modern SUV-nál a durva nyitás következménye sokszor " +
            "drágább, mint maga a kulcskészítés. Egy megsérült zárszerkezet, egy elgörbült " +
            "ajtókeret vagy egy betört ablak külön javítás, külön költség, ráadásul a " +
            "nyomai megmaradnak az autón.",
        ],
      },
      {
        heading: "Lemerült akkumulátor: kell hozzá új akkumulátor?",
        paragraphs: [
          "A tulajdonos a munka előtt pontosan ezt kérdezte: hozzon-e új akkumulátort, " +
            "vagy készítsen-e oda valamilyen szerszámot. A válasz nem véletlenül nyugtatta " +
            "meg: nem kellett semmit beszereznie.",
          "A hosszú állás után az akkumulátor teljesen lemerült, a kulcskészítéshez viszont " +
            "áram kell a jármű elektronikájában. A szervizautónk ezért hordozható " +
            "áramforrást is visz magával, a fotón is ez van bekötve a motortérben. Így a " +
            "Kia Sportage elektronikája végig stabil tápellátást kapott, a programozás " +
            "pedig nem szakadt meg félúton.",
          "Egy ilyen helyzetben tehát nem az ügyfél feladata beszerezni az akkumulátort " +
            "vagy a szerszámot. Az egész munkához szükséges felszerelés velünk érkezik.",
        ],
        image: {
          src: "/images/blog/kia-sportage-helyszini-kulcsprogramozas.jpg",
          alt: "Az elkészült keyless autókulcs a Kia Sportage utasterében, bekapcsolt műszerfal mellett",
        },
      },
      {
        heading: "Keyless autókulcs készítés és programozás a helyszínen",
        paragraphs: [
          "A 2021-es Kia Sportage keyless rendszerrel működik, tehát a kulcsot nem kell " +
            "elővenni: elég, ha a sofőrnél van, az autó pedig felismeri és indítógombbal " +
            "indul. Egy ilyen kulcsot nem lehet egyszerűen lemásolni, mert titkosított " +
            "kapcsolatban áll a jármű immobilizer-rendszerével.",
          "Az új kulcsot ezért a jármű saját rendszerébe kellett betanítani. A programozó " +
            "készülék visszaigazolta, hogy a kulcs tanítása sikeresen lezajlott, ezután " +
            "pedig a helyszínen ellenőriztük a működést is: a központi zár, a távirányító " +
            "és az indítás egyaránt rendben volt.",
          "A teljes munka, a nyitástól az elkészült, működő autókulcsig, a helyszínen " +
            "zajlott. Az autót nem kellett elvontatni, a tulajdonosnak pedig nem kellett " +
            "külön szervizbe időpontot kérnie.",
        ],
        image: {
          src: "/images/blog/kia-sportage-smart-key-programozas.jpg",
          alt: "A programozó készülék visszaigazolja, hogy a Kia Sportage keyless kulcsának tanítása sikeres volt",
        },
      },
      {
        heading: "Elveszett az összes autókulcsa? Ilyenkor is van megoldás",
        paragraphs: [
          "Sokan azt hiszik, hogy ha egyetlen autókulcs sem maradt, akkor már csak a " +
            "márkaszerviz és a trélerezés marad. A gyakorlatban ez ritkán van így. Az " +
            "Autókulcs Doki helyszíni autókulcs-készítéssel ilyen helyzetekben is tud " +
            "segíteni, még akkor is, ha az autó hetek óta áll és az akkumulátora lemerült.",
          "Kia Sportage kulcsmásolás, keyless autókulcs programozás és elveszett autókulcs " +
            "pótlása Budapesten és környékén, a hét minden napján, a nap 24 órájában. " +
            "Hívjon minket, a lehetőségeket még a kiszállás előtt átbeszéljük.",
        ],
      },
    ],
    faqs: [
      {
        q: "Ki lehet nyitni az autót, ha egyetlen kulcs sincs meg?",
        a:
          "Igen. Ebben a munkában is így kezdtük: a Kia Sportage-t sérülésmentesen " +
          "nyitottuk ki, tehát nem tört ablak és nem sérült zár árán, utána következett " +
          "az új autókulcs elkészítése.",
      },
      {
        q: "Mi van akkor, ha az autó régóta áll és lemerült az akkumulátora?",
        a:
          "Ez önmagában nem akadály. A szervizautónk hordozható áramforrást is visz " +
          "magával, ezért a jármű elektronikája a programozás alatt végig kap áramot. " +
          "Ebben az esetben is teljesen lemerült akkumulátorral indultunk neki.",
      },
      {
        q: "Kell nekem bármit beszereznem a munka előtt?",
        a:
          "Nem. A tulajdonos itt is rákérdezett, hogy hozzon-e új akkumulátort vagy " +
          "szerszámot, de erre nem volt szükség. A munkához szükséges felszerelés a " +
          "szervizautóval együtt érkezik.",
      },
      {
        q: "Keyless autókulcsot is lehet a helyszínen készíteni?",
        a:
          "Igen. Ennél a 2021-es Kia Sportage-nál az új keyless kulcs elkészítése és " +
          "betanítása is a helyszínen történt, az autót nem kellett elszállítani.",
      },
      {
        q: "Mennyibe kerül egy Kia Sportage autókulcs pótlása?",
        a:
          "Az ár az autó márkájától, típusától, évjáratától és a kulcs fajtájától függ. " +
          "A pontos árat telefonon, WhatsAppon vagy Viberen egyeztetjük, még a kiszállás " +
          "előtt.",
      },
    ],
    relatedServices: [
      "elveszett-autokulcs",
      "serulesmentes-autonyitas",
      "autokulcs-keszites",
    ],
  },

  /**
   * A szöveget és a fotókat a tulajdonos adta, egy 2026 szeptemberi valódi
   * munkáról. A tartalmi állításokhoz nem nyúltunk.
   *
   * ⚠️ ADATVÉDELEM: a négy beküldött fotóból három került be. A programozó
   *    képernyőjét mutató fotó alján OLVASHATÓAN látszott az ügyfél
   *    járművének alvázszáma (VIN). A kép úgy van vágva, hogy a „Remote
   *    control learning finished” üzenet látszik, az alvázszám nem.
   *
   * Megfogalmazás: a záró bekezdés tegezett volt („szeretnél”), az oldal
   * viszont végig magázódik, ezért magázóra írtuk át.
   */
  {
    slug: "passat-b6-kulcsprogramozas",
    title: "Passat B6 kulcsprogramozás hajnali 1-kor, 20 perc alatt",
    excerpt:
      "Hajnali 1 óra körül csörgött a telefon: egy Volkswagen Passat B6 autókulcsán elromlott a záró gomb, az autót nem lehetett bezárni éjszakára. Javítás helyett új kulcs készült, 20 perc alatt.",
    category: "programozas",
    date: "2026-09-21",
    image: {
      src: "/images/blog/passat-b6-kulcsprogramozas.jpg",
      alt: "Két Volkswagen Passat B6 autókulcs a műhelyben, a régi kopott és az új kulcs egymás mellett",
    },
    metaTitle: "Passat B6 kulcsprogramozás és új autókulcs Budapesten",
    metaDescription:
      "Hajnali 1-kor hívtak: a Passat B6 autókulcsán elromlott a záró gomb. Javítás helyett új kulcsot készítettünk és programoztunk, 20 perc alatt.",
    readingMinutes: 3,
    lead:
      "Hajnali 1 óra körül csörgött a telefonunk. Egy Volkswagen Passat B6 tulajdonosa " +
      "keresett minket, mert váratlanul elromlott az autókulcsán a záró gomb. Az autó " +
      "működött, viszont éjszakára már nem tudta rendesen bezárni.",
    sections: [
      {
        heading: "Hajnali 1 óra, az autó pedig nem záródik",
        paragraphs: [
          "Ez az a helyzet, amit nem lehet reggelig halasztani. Az autó a közterületen áll, " +
            "nyitva, a tulajdonos pedig nem tud mit kezdeni vele. Ilyenkor nem az a kérdés, " +
            "hogy kényelmes-e éjszaka telefonálni, hanem hogy van-e, aki felveszi.",
          "A műszerfal kijelzőjén jól látszik a helyzet: 1 óra 13 perc, a jármű pedig nyitott " +
            "állapotot jelez.",
        ],
        image: {
          src: "/images/blog/passat-b6-muszerfal-hajnalban.jpg",
          alt: "A Passat B6 műszerfali kijelzője hajnali 1 óra 13 perckor, nyitott jármű jelzéssel",
        },
      },
      {
        heading: "Miért nem érdemes javítani a Passat B6 autókulcsát?",
        paragraphs: [
          "A Passat B6 kulcsoknál viszonylag gyakori probléma, hogy hosszú használat után " +
            "valamelyik nyomógomb meghibásodik. Ezeknél a kulcsoknál a javítás ráadásul nem " +
            "mindig jó megoldás.",
          "A gyári kulcsház össze van rögzítve, ezért a szétszedéséhez meg kell bontani a " +
            "házat, ami közben akár a belső elektronika is megsérülhet. Egy hajnali " +
            "helyzetben pedig különösen rossz ötlet olyan megoldást választani, ami tovább " +
            "ronthat az állapoton.",
        ],
      },
      {
        heading: "Új Passat B6 autókulcs 20 perc alatt",
        paragraphs: [
          "Mivel az ügyfélnek azonnali és megbízható megoldásra volt szüksége, még az " +
            "éjszaka folyamán eljött hozzánk. A régi kulcs kockázatos javítása helyett új " +
            "autókulcsot készítettünk és programoztunk a Passat B6-hoz.",
          "Körülbelül 20 perc alatt elkészültünk. Az új kulccsal működött a központi zár, a " +
            "távirányító és természetesen az autó indítása is. Így a hajnali telefonhívástól " +
            "számítva rövid időn belül megoldódott a probléma, a tulajdonos pedig már " +
            "nyugodtan, bezárva hagyhatta az autóját éjszakára.",
        ],
        image: {
          src: "/images/blog/passat-b6-taviranyito-tanitas.jpg",
          alt: "A programozó készülék a Passat B6 utasterében, a távirányító tanítása után",
        },
      },
      {
        heading: "Ne várja meg, amíg az utolsó autókulcs is felmondja",
        paragraphs: [
          "Ha egy Passat B6 autókulcs meghibásodik, vagy szeretne még időben pótkulcsot " +
            "készíttetni, érdemes nem megvárni, amíg az egyetlen működő kulcs is felmondja a " +
            "szolgálatot. Egy kopott gomb előbb-utóbb végleg abbahagyja.",
          "Amíg van működő autókulcs, a pótlás egyszerűbb feladat. Volkswagen Passat B6 " +
            "kulcsprogramozás, pótkulcs készítés és elveszett autókulcs pótlása Budapesten " +
            "és környékén, a hét minden napján, a nap 24 órájában.",
        ],
      },
    ],
    faqs: [
      {
        q: "Tényleg hívhatom Önöket éjszaka is?",
        a:
          "Igen, a hét minden napján, a nap 24 órájában. Ez a munka is hajnali 1 óra körüli " +
          "telefonhívással indult, még aznap éjjel elkészült az új autókulcs.",
      },
      {
        q: "Meg lehet javítani a Passat B6 kulcs elromlott gombját?",
        a:
          "Nem mindig éri meg. A gyári kulcsház össze van rögzítve, a szétszedéshez meg kell " +
          "bontani, közben pedig a belső elektronika is megsérülhet. Ezért ebben a munkában is " +
          "új kulcs készült a bizonytalan javítás helyett.",
      },
      {
        q: "Mennyi idő alatt készül el egy Passat B6 autókulcs?",
        a:
          "Ebben az esetben körülbelül 20 perc volt, a programozással és a működés " +
          "ellenőrzésével együtt. A reális időt a jármű típusa és évjárata alapján telefonon " +
          "tudjuk megmondani.",
      },
      {
        q: "Mennyibe kerül egy Passat B6 pótkulcs?",
        a:
          "Az ár az autó márkájától, típusától, évjáratától és a kulcs fajtájától függ. " +
          "A pontos árat telefonon, WhatsAppon vagy Viberen egyeztetjük, még a munka " +
          "megkezdése előtt.",
      },
    ],
    relatedServices: [
      "autokulcs-programozas",
      "autokulcs-masolas",
      "autokulcs-keszites",
    ],
  },

  /**
   * A szöveget és a fotókat a tulajdonos adta, egy 2026 szeptemberi valódi
   * munkáról. A tartalmi állításokhoz nem nyúltunk.
   *
   * ⚠️ ADATVÉDELEM: a beküldött három fotóból kettő került be. A harmadikon,
   *    és a bent maradt fotó alsó részén is, OLVASHATÓAN látszott az ügyfél
   *    autójának immobilizer-jelszava és a kulcsazonosítói (Password, Key 1
   *    ID, Key 2 ID). Ez az ügyfél járművének biztonsági adata, nyilvános
   *    oldalra nem kerülhet. A bent maradt fotó úgy van vágva, hogy csak a
   *    készülék fejléce („Read immobilizer data”) látszik, a számok nem.
   *    Ha új munkafotó érkezik, ezt mindig ellenőrizni kell.
   *
   * Megfogalmazás: a „-e” kérdőszócska kötőjelet kapott („meg lehet-e
   * javítani”), mert a magyar helyesírás így írja.
   */
  {
    slug: "fiat-500-potkulcs-keszites",
    title: "Fiat 500 pótkulcs készítés egy mosógépben járt autókulcs után",
    excerpt:
      "Egy Fiat 500 pótkulcsa a mosógépben kötött ki, és utána már csak néha működött. Megmutatjuk, miért nem javítunk kimosott autókulcsot és hogyan készült helyette új, felprogramozott pótkulcs.",
    category: "kulcsmasolas",
    date: "2026-09-20",
    image: {
      src: "/images/blog/fiat-500-potkulcs-keszites.jpg",
      alt: "Két Fiat 500 autókulcs a jármű utasterében, az új pótkulcs elkészítése után",
    },
    metaTitle: "Fiat 500 pótkulcs készítés és kulcs programozás Budapesten",
    metaDescription:
      "Kimosott Fiat 500 autókulcs helyett új pótkulcsot készítettünk és programoztunk a helyszínen. A hibás régi kulcsot töröltük az autó rendszeréből.",
    readingMinutes: 4,
    lead:
      "Egy Fiat 500 tulajdonosa azzal keresett meg minket, hogy a pótkulcsa véletlenül a " +
      "ruhákkal együtt bekerült a mosógépbe. A mosás után az autókulcs nem ment teljesen " +
      "tönkre: volt, amikor működött, máskor viszont egyáltalán nem reagált. Ez különösen " +
      "kellemetlen helyzet, hiszen egy ilyen kulcsra már nem lehet biztosan számítani.",
    sections: [
      {
        heading: "Meg lehet-e javítani a kimosott Fiat 500 autókulcsot?",
        paragraphs: [
          "A tulajdonos első kérdése természetesen ez volt. Bár egy beázott vagy kimosott " +
            "autókulcs tisztítás után akár ismét működhet is, mi ilyen esetben nem javasoljuk " +
            "a javítást.",
          "A probléma nem feltétlenül azonnal jelentkezik. A kulcs belsejébe került víz és " +
            "mosószer károsíthatja az elektronikai alkatrészeket, illetve idővel korrózió " +
            "alakulhat ki. Emiatt előfordulhat, hogy a kulcs a javítás után napokig vagy akár " +
            "hosszabb ideig megfelelően működik, majd később ismét meghibásodik.",
          "Egy autókulcsnál pedig a megbízhatóság különösen fontos. Nem sokat ér egy " +
            "megjavított pótkulcs, ha pont akkor mondja fel a szolgálatot, amikor szükség " +
            "lenne rá. Ezért ebben az esetben is egy új Fiat 500 kulcs elkészítését " +
            "javasoltuk.",
        ],
      },
      {
        heading: "Fiat 500 kulcs programozás a helyszínen",
        paragraphs: [
          "A munkát ezúttal is helyszíni kiszállással végeztük el. A Fiat 500 immobilizer " +
            "rendszeréből kiolvastuk a szükséges adatokat, majd az új autókulcsot " +
            "hozzáprogramoztuk az autóhoz.",
          "A programozás után természetesen ellenőriztük az indítást és a távirányító " +
            "megfelelő működését is. A fotón maga a programozási folyamat látható, a " +
            "fejlécképen pedig a végeredmény: az elkészült új Fiat 500 pótkulcs a meglévő " +
            "kulcs mellett.",
        ],
        image: {
          src: "/images/blog/fiat-500-kulcs-programozas-helyszinen.jpg",
          alt: "Diagnosztikai készülék a Fiat 500 utasterében, az immobilizer adatainak kiolvasása közben",
        },
      },
      {
        heading: "A bizonytalan régi autókulcsot töröltük az autóból",
        paragraphs: [
          "A kimosott és már kiszámíthatatlanul működő kulcsot nem hagytuk aktívként az autó " +
            "rendszerében. Az új kulcs programozása során a régi, problémás autókulcsot " +
            "töröltük az autóból, így az immobilizer szempontjából már nem használható az " +
            "autó indítására.",
          "Ez a kulcsprogramozásnak akkor is fontos része lehet, amikor egy kulcs nem " +
            "meghibásodik, hanem például elveszik vagy ellopják. Ilyenkor az elveszett " +
            "autókulcs törlésével jelentősen csökkenthető annak kockázata, hogy a korábbi " +
            "kulccsal később elindítsák az autót.",
        ],
      },
      {
        heading: "Mit tegyen, ha víz éri az autókulcsot?",
        paragraphs: [
          "Ha egy autókulcs vízbe esik vagy bekerül a mosógépbe, érdemes minél hamarabb " +
            "kivenni belőle az elemet és nem folyamatosan próbálgatni, hogy működik-e még. " +
            "Attól, hogy a kulcs közvetlenül a beázás után működik, még nem biztos, hogy " +
            "hosszú távon megbízható marad.",
          "Ennél a Fiat 500-nál ezért nem egy bizonytalan javítást választottunk. A " +
            "tulajdonos végül egy új, felprogramozott és működő pótkulccsal használhatta " +
            "tovább az autót.",
        ],
        list: [
          "Vegye ki az elemet, amilyen hamar csak tudja.",
          "Ne próbálgassa folyamatosan, hogy működik-e még.",
          "Ne bízzon abban, hogy ami ma működik, az fél év múlva is fog.",
          "Amíg van egy megbízható autókulcs, készíttessen mellé egy másikat.",
        ],
      },
      {
        heading: "Fiat 500 pótkulcs készítés Budapesten és környékén",
        paragraphs: [
          "Fiat 500 kulcs másolásra, pótkulcs készítésre vagy elveszett autókulcs pótlására " +
            "van szüksége? Forduljon hozzánk bizalommal. A legtöbb munkát a XI. kerületi " +
            "műhelyünkben végezzük, ahol nincs kiszállási díj, de ha az autó nem tud " +
            "eljönni, helyszíni kiszállással is tudunk segíteni.",
        ],
      },
    ],
    faqs: [
      {
        q: "Meg lehet javítani a kimosott autókulcsot?",
        a:
          "Műszakilag előfordul, hogy tisztítás után ismét működik, mi mégsem javasoljuk. A " +
          "kulcs belsejébe került víz és mosószer károsíthatja az elektronikát, idővel pedig " +
          "korrózió alakulhat ki, tehát a kulcs napok vagy hónapok múlva újra meghibásodhat. " +
          "Egy autókulcsnál a megbízhatóság a lényeg, ezért inkább újat készítünk.",
      },
      {
        q: "Miért fontos törölni a régi autókulcsot?",
        a:
          "Mert amíg benne van a jármű rendszerében, addig elindítható vele az autó. Ebben a " +
          "munkában a kimosott, kiszámíthatatlanul működő kulcsot töröltük, így az " +
          "immobilizer szempontjából már nem használható. Ugyanez a lépés elveszett vagy " +
          "ellopott kulcsnál is fontos.",
      },
      {
        q: "Mit tegyek, ha az autókulcs vízbe esett?",
        a:
          "Vegye ki belőle az elemet, amilyen hamar csak tudja. Ne próbálgassa " +
          "folyamatosan, hogy működik-e még. Attól, hogy közvetlenül a beázás után működik, " +
          "még nem biztos, hogy hosszú távon megbízható marad.",
      },
      {
        q: "Mennyibe kerül egy Fiat 500 pótkulcs?",
        a:
          "Az ár az autó márkájától, típusától, évjáratától és a kulcs fajtájától függ. " +
          "A pontos árat telefonon, WhatsAppon vagy Viberen egyeztetjük, még a kiszállás " +
          "előtt. Készítse elő a típust és az évjáratot, ebből tudunk pontos árat mondani.",
      },
    ],
    relatedServices: [
      "autokulcs-masolas",
      "autokulcs-programozas",
      "autokulcs-keszites",
    ],
  },

  /**
   * A szöveget és a fotókat a tulajdonos adta, egy 2026 szeptemberi valódi
   * munkáról. A tartalmi állításokhoz nem nyúltunk, csak a megfogalmazáson
   * és a szerkezeten:
   *
   *  • A cím és a címsorok a tényleges keresési kifejezésekre épülnek. A
   *    cikk két keresési szándékot fed le: a márkásat („Kia kulcs
   *    programozás”) és a problémásat („használt autót vettem egy
   *    kulccsal”), ezért mindkettő szerepel benne.
   *  • A gyakori kérdések kizárólag a tulajdonos fentebbi állításait
   *    fogalmazzák újra. Az árra vonatkozó válasz az oldal egységes
   *    megfogalmazását használja (config/business.ts).
   *  • A négy beküldött fotóból kettő került be. A másik kettő szintén a
   *    diagnosztikai kijelzőt mutatja, de erős tükröződéssel és ferdén,
   *    ezért kimaradtak.
   */
  {
    slug: "kia-ceed-kulcs-programozas",
    title: "Kia Ceed pótkulcs készítés egy kulccsal vásárolt autóhoz",
    excerpt:
      "Egy ügyfelünk egyetlen kulccsal vásárolt Kia Ceedet. A helyszínen elkészítettük és felprogramoztuk a második autókulcsot, a meg nem kapott korábbi kulcsot pedig töröltük a jármű rendszeréből.",
    category: "kulcsmasolas",
    date: "2026-09-18",
    image: {
      src: "/images/blog/kia-ceed-potkulcs-keszites.jpg",
      alt: "Két Kia autókulcs a Ceed utasterében, a második kulcs elkészítése és programozása után",
    },
    metaTitle: "Kia Ceed kulcs programozás és pótkulcs Budapesten",
    metaDescription:
      "Használt Kia Ceedet vett egyetlen kulccsal? A helyszínen készítünk és programozunk pótkulcsot, a hiányzó korábbi autókulcsot pedig töröljük a rendszerből.",
    readingMinutes: 3,
    lead:
      "Használt autó vásárlásakor gyakori, hogy csak egyetlen autókulcs kerül az új " +
      "tulajdonoshoz. Ilyenkor két kérdés merül fel egyszerre: hogyan legyen tartalék " +
      "kulcs, és mi lesz azzal a kulccsal, ami nem került át. Egy friss Kia Ceed " +
      "munkánkon keresztül megmutatjuk, hogyan oldható meg mindkettő.",
    sections: [
      {
        heading: "Egy kulccsal vásárolt Kia Ceed",
        paragraphs: [
          "Egy ügyfelünk nemrég vásárolt egy Kia Ceed gépjárművet, amelyhez mindössze " +
            "egyetlen autókulcsot kapott. Szeretett volna egy második, teljes értékű " +
            "kulcsot, ezért Kia Ceed kulcs programozás és pótkulcs készítés miatt keresett " +
            "meg minket.",
          "A munkát helyszíni kiszállással végeztük. Elkészítettük az autóhoz megfelelő " +
            "második autókulcsot, felprogramoztuk a járműhöz, majd minden szükséges " +
            "funkció működését ellenőriztük. Az új kulcs tökéletesen működött, így az " +
            "ügyfél ismét két használható kulccsal rendelkezett.",
        ],
        image: {
          src: "/images/blog/kia-ceed-kulcs-programozas-kijelzo.jpg",
          alt: "A programozó készülék kijelzője a Kia Ceed munkánál, sikeresen felprogramozott két autókulccsal",
        },
      },
      {
        heading: "Mi lett a meg nem kapott kulccsal?",
        paragraphs: [
          "Az ügyfélnek volt egy külön kérése is. Mivel az autót csak egy kulccsal " +
            "vásárolta, nem tudta, hogy a korábbi második autókulcs hol lehet és kinél " +
            "maradhatott.",
          "Érthető módon nyugtalanította a gondolat, hogy valahol létezhet egy korábban " +
            "az autóhoz programozott kulcs. Ezért azt kérte tőlünk, hogy a meg nem kapott " +
            "kulcsot töröljük az autó rendszeréből.",
          "A programozás során ezt is elvégeztük, így a hiányzó korábbi autókulcs már nem " +
            "maradt használható kulcsként az autó rendszerében. Ez a lépés az, ami egy " +
            "egyszerű pótkulcs készítésnél még nem történik meg.",
        ],
      },
      {
        heading: "Használt autót vásárolt egyetlen kulccsal?",
        paragraphs: [
          "Használt autó vásárlásakor érdemes arra is figyelni, hogy hány autókulcsot " +
            "kapunk a járműhöz. Ha csak egyetlen kulcs áll rendelkezésre, célszerű még " +
            "annak elvesztése vagy meghibásodása előtt elkészíttetni a pótkulcsot.",
          "Ha pedig nem ismert, hogy a korábban meglévő másik kulcs hol található, érdemes " +
            "foglalkozni annak biztonsági kérdésével is. Nemcsak egy új autókulcs " +
            "elkészítése lehet fontos, hanem szükség esetén a hiányzó kulcs törlése is.",
        ],
        list: [
          "Vásárlás előtt kérdezze meg, hány autókulcs tartozik a járműhöz.",
          "Ha csak egy kulcs van, készíttessen pótkulcsot, amíg az az egy működik.",
          "Ha a korábbi kulcs hollétét nem tudni, kérje annak törlését a jármű rendszeréből.",
        ],
      },
      {
        heading: "Kia Ceed kulcs programozás gyorsan és professzionálisan",
        paragraphs: [
          "Ebben az esetben pontosan ezt tettük. Az ügyfél egy kulccsal vásárolta meg a " +
            "Kia Ceedjét, mi pedig a helyszínen elkészítettük és felprogramoztuk a második " +
            "autókulcsot, valamint kérésére töröltük a meg nem kapott korábbi kulcsot.",
          "Ha Kia Ceed autójához pótkulcsot szeretne, csak egy kulcsot kapott az autó " +
            "megvásárlásakor, vagy elveszett valamelyik autókulcsa, forduljon hozzánk " +
            "bizalommal.",
          "Kia Ceed kulcs programozás, Kia pótkulcs készítés, elveszett autókulcs pótlása " +
            "és helyszíni autókulcs készítés Budapesten és környékén.",
        ],
      },
    ],
    faqs: [
      {
        q: "Lehet pótkulcsot készíteni, ha csak egy autókulcsom van?",
        a:
          "Igen. Amíg van egy működő autókulcs, a második elkészítése és programozása " +
          "egyszerűbb feladat. Ebben a munkában is így történt: az ügyfél egyetlen " +
          "kulccsal vásárolta az autót, mi pedig a helyszínen elkészítettük és " +
          "felprogramoztuk a másodikat.",
      },
      {
        q: "Törölhető az a kulcs, amit nem kaptam meg az autóval?",
        a:
          "Ebben a munkában igen: a programozás során a meg nem kapott korábbi kulcsot " +
          "töröltük, így az már nem maradt használható kulcsként az autó rendszerében. " +
          "Hogy az Ön autójánál mi a helyzet, azt a típus és az évjárat alapján telefonon " +
          "tudjuk megmondani.",
      },
      {
        q: "Ki kell vinnem az autót valahová?",
        a:
          "Ezt a munkát helyszíni kiszállással végeztük. Hogy az Ön esetében a XI. " +
          "kerületi telephelyünk vagy a kiszállás a jobb megoldás, azt a hívásnál " +
          "egyeztetjük.",
      },
      {
        q: "Mennyibe kerül egy Kia pótkulcs?",
        a:
          "Az ár az autó márkájától, típusától, évjáratától és a kulcs fajtájától függ. " +
          "A pontos árat telefonon, WhatsAppon vagy Viberen egyeztetjük, még a kiszállás " +
          "előtt. Készítse elő a típust és az évjáratot, ebből tudunk pontos árat mondani.",
      },
    ],
    relatedServices: [
      "autokulcs-masolas",
      "autokulcs-programozas",
      "autokulcs-keszites",
    ],
  },

  /**
   * A szöveget és a fotókat a tulajdonos adta, egy 2026 szeptemberi valódi
   * munkáról. A tartalmi állításokhoz nem nyúltunk, csak a megfogalmazáson:
   *
   *  • A szakzsargon („MQB 5C”) az eredetiben 12-szer, illetve 10-szer
   *    szerepelt. Laikus olvasónak ez érthetetlen, ezért a szövegben most
   *    „a legújabb Volkswagen, Škoda és Seat modellek” szerepel. A szakmai
   *    megnevezés egyszer, elmagyarázva maradt bent, mert keresőszóként
   *    hasznos.
   *  • A címsorok úgy vannak megfogalmazva, ahogy az emberek rákeresnek.
   *  • A gyakori kérdések kizárólag a tulajdonos saját, fentebbi állításait
   *    fogalmazzák újra, új ígéret nincs köztük. Az árra vonatkozó válasz az
   *    oldal egységes megfogalmazását használja (config/business.ts).
   */
  {
    /**
     * Az URL szándékosan maradt a régi, pedig a cím azóta változott: a cikk
     * már élt a weboldalon, és a GitHub Pages nem tud átirányítani, tehát az
     * URL cseréje 404-et hagyna maga után.
     */
    slug: "volkswagen-mqb-keyless-kulcsprogramozas",
    title: "Elveszett Volkswagen, Škoda vagy Seat autókulcs pótlása",
    excerpt:
      "A legújabb Volkswagen, Škoda és Seat modellek kulcsát programozni is kell az autóhoz. Egy friss munkánkon mutatjuk meg, hogyan készül gyári autókulcs elveszett kulcs helyett, és miért fontos a régi kulcs törlése.",
    category: "programozas",
    date: "2026-09-17",
    image: {
      src: "/images/blog/volkswagen-keyless-autokulcs-programozas.jpg",
      alt: "Két gyári Volkswagen kulcs nélküli indítású autókulcs a jármű utasterében, a programozás után",
    },
    metaTitle: "Volkswagen, Škoda, Seat autókulcs pótlása Budapesten",
    metaDescription:
      "Elveszett a Volkswagen, Škoda vagy Seat autókulcsa? Gyári kulcsot készítünk és programozunk, a régit töröljük a jármű rendszeréből. Budapest és környéke, 0–24.",
    readingMinutes: 4,
    lead:
      "Egy mai autókulcs elvesztése már nem ugyanaz a feladat, mint néhány éve egy " +
      "egyszerű kulcsmásolás. A legújabb Volkswagen, Škoda és Seat modelleknél az " +
      "autókulcs az autó elektronikus biztonsági rendszerének a része, ezért új kulcs " +
      "csak megfelelő eszközzel és programozással készülhet. Egy friss munkánkon " +
      "keresztül megmutatjuk, mit jelent ez a gyakorlatban.",
    sections: [
      {
        heading: "Miért bonyolultabb ma egy autókulcs pótlása?",
        paragraphs: [
          "A legújabb Volkswagen, Škoda és Seat modellek rokon felépítésű kulcsrendszert " +
            "használnak. Ezekben az autókulcsokban nem csupán egy chip van: a kulcs " +
            "folyamatosan kommunikál az autó indításgátlójával, vagyis az immobilizerrel. " +
            "A kulcs nélküli indítású, úgynevezett keyless autóknál pedig elég a kulcsot a " +
            "zsebben tartani, az autó magától felismeri.",
          "A szakmában ezt a kulcsrendszert MQB 5C néven ismerik, de laikusként elég ennyit " +
            "tudni róla: ezekhez az autókhoz nem elég kulcsot vágni, a kulcsot programozni " +
            "is kell a járműhöz. Ehhez professzionális eszköz, naprakész szakmai tudás és " +
            "megfelelő programozási eljárás kell.",
        ],
      },
      {
        heading: "Gyári autókulcs, nem utángyártott",
        paragraphs: [
          "Nemrég egy ügyfelünk pontosan ilyen problémával keresett meg minket: Volkswagen " +
            "gépjárművéhez elveszett az egyik kulcs nélküli indítású autókulcs. Nem " +
            "egyszerűen másolatot szeretett volna, hanem teljes értékű, az autóhoz " +
            "megfelelő gyári kulcsot, valamint azt, hogy az elveszett autókulcs többé ne " +
            "legyen használható a járműhöz.",
          "Az adott autóhoz gyári kulcsot tudtunk biztosítani és felprogramozni. Ez azért " +
            "fontos, mert az ügyfél így nem gyengébb minőségű utángyártott megoldást kapott, " +
            "hanem olyan autókulcsot, amely minőségében, működésében és használati " +
            "élményében megfelel az eredetinek.",
          "A kulcs nélküli indítás, a távirányítás és az immobilizer megfelelő működése " +
            "egyaránt megmaradt. Az elkészült autókulcs tehát nem csupán elindítja az autót: " +
            "teljes értékű kulcsként működik a járművel. Mindezt úgy, hogy a teljes folyamat " +
            "jóval kedvezőbb költséget jelentett, mint egy hagyományos márkakereskedési " +
            "kulcsrendelés.",
        ],
      },
      {
        heading: "Mi történik az elveszett autókulccsal?",
        paragraphs: [
          "Kulcselvesztésnél számunkra nem csak az a fontos, hogy az új autókulcs működjön. " +
            "Az elveszett kulcsot a programozás során töröltük a járműhöz engedélyezett " +
            "kulcsok közül, így az már nem maradt aktív, használható kulcsként az autó " +
            "rendszerében.",
          "Ez biztonsági szempontból különösen fontos. Ha valaki később megtalálja az " +
            "elveszett autókulcsot, ne maradjon ugyanolyan jogosultsága az autóhoz, mint " +
            "korábban.",
          "A művelet után a jármű kulcskezelési szempontból is rendezett állapotban marad: " +
            "nem egyszerűen hozzáadunk még egy autókulcsot, hanem szakszerűen kezeljük a " +
            "korábbi és az új kulcsok jogosultságát is. A műszerfal kijelzése a munka után " +
            "a ténylegesen meglévő kulcsok számát mutatja.",
        ],
        image: {
          src: "/images/blog/volkswagen-muszerfal-key-mode.jpg",
          alt: "A Volkswagen műszerfali kijelzője a programozás után, a Key mode 2-2 kijelzéssel",
        },
      },
      {
        heading: "CASCO-hoz két kulcs kell",
        paragraphs: [
          "Ha CASCO biztosítást szeretne kötni az autójára, két kulcsnak kell lennie " +
            "hozzá. A kulcsok számát a szerződéskötésnél megkérdezik, a hiányzó kulcs " +
            "pedig ott azonnal fennakad. Nap mint nap jönnek hozzánk olyan autósok, " +
            "akiket pont a biztosításkötés küldött el a második kulcsért.",
          "Egy elveszett autókulcs tehát nem csak kényelmi kérdés. Ezért fontos, hogy " +
            "kulcselvesztés esetén ne csak készüljön új autókulcs, hanem az elveszett " +
            "kulcs jogosultságát is megfelelően kezeljük, szükség esetén pedig a " +
            "munkavégzés dokumentálható legyen.",
          "Szakszerű kulcspótlással az autó tényleges kulcsállománya rendezhető, az " +
            "elveszett autókulcs pedig törölhető a rendszerből. Ez jelentős különbség " +
            "egy egyszerű kulcsmásoláshoz képest.",
        ],
      },
      {
        heading: "Miért gyorsabb és olcsóbb, mint a márkakereskedés?",
        paragraphs: [
          "Sokan úgy gondolják, hogy egy újabb Volkswagen, Škoda vagy Seat kulcsának " +
            "elvesztése esetén kizárólag a márkaszerviz tud segíteni. Ez nem feltétlenül " +
            "igaz. Mi napi szinten foglalkozunk autókulcsokkal, immobilizer-rendszerekkel " +
            "és elveszett kulcsok pótlásával, ezért az ügyfélnek nem kell heteket töltenie " +
            "azzal, hogy különböző megoldásokat keressen.",
        ],
        list: [
          "Gyári autókulcs, nem utángyártott másolat.",
          "A kulcs nélküli indítás és a távirányítás szakszerű programozása.",
          "Az elveszett autókulcs törlése a jogosult kulcsok közül.",
          "Az eredeti funkciók megtartása.",
          "Gyorsabb ügyintézés, nem kell hetekig várni a kulcsrendelésre.",
          "Kedvezőbb ár a márkakereskedési megoldáshoz képest.",
        ],
      },
      {
        heading: "Elveszett a Volkswagen, Škoda vagy Seat autókulcsa?",
        paragraphs: [
          "Akár egyetlen kulcs veszett el, akár pótkulcsot szeretne, akár teljes " +
            "kulcsvesztés történt, érdemes először minket keresnie. Nem univerzális kulcsot " +
            "próbálunk ráprogramozni az autóra: az adott járműhöz megfelelő megoldást " +
            "választjuk, szakszerűen programozzuk és a kulcsrendszert rendezett állapotban " +
            "adjuk át.",
          "Elveszett autókulcs pótlása, pótkulcs készítése és autókulcs-programozás " +
            "Budapesten és a vonzáskörzetében, a hét minden napján. Hívjon minket még " +
            "azelőtt, hogy heteket várna egy márkakereskedési kulcsrendelésre.",
        ],
      },
    ],
    faqs: [
      {
        q: "Gyári autókulcsot kapok, vagy utángyártottat?",
        a:
          "Ebben a munkában gyári kulcsot tudtunk biztosítani és felprogramozni, tehát az " +
          "ügyfél nem gyengébb minőségű utángyártott megoldást kapott. Hogy az Ön autójához " +
          "mi a megfelelő megoldás, azt a típus és az évjárat alapján telefonon tudjuk " +
          "megmondani.",
      },
      {
        q: "Az elveszett autókulcs használható marad?",
        a:
          "Nem, ha szakszerűen járunk el. Az elveszett kulcsot a programozás során töröljük " +
          "a járműhöz engedélyezett kulcsok közül, így az nem marad aktív kulcs az autó " +
          "rendszerében. Ez a legfontosabb különbség egy egyszerű kulcsmásoláshoz képest.",
      },
      {
        q: "Működik a kulcs nélküli indítás az új autókulccsal?",
        a:
          "Ebben az esetben igen: a kulcs nélküli indítás, a távirányítás és az immobilizer " +
          "megfelelő működése egyaránt megmaradt, tehát az új autókulcs teljes értékű " +
          "kulcsként működik a járművel.",
      },
      {
        q: "Csak a márkakereskedés tud új kulcsot készíteni?",
        a:
          "Nem feltétlenül. Megfelelő szakmai háttérrel és technológiával számos esetben " +
          "gyári minőségű, teljes értékű megoldást tudunk biztosítani, ráadásul " +
          "lényegesen gyorsabban és kedvezőbb áron.",
      },
      {
        q: "Mennyibe kerül egy Volkswagen, Škoda vagy Seat autókulcs pótlása?",
        a:
          "Az ár az autó márkájától, típusától, évjáratától és a kulcs fajtájától függ. " +
          "A pontos árat telefonon, WhatsAppon vagy Viberen egyeztetjük, még a kiszállás " +
          "előtt. Készítse elő a típust és az évjáratot, ebből tudunk pontos árat mondani.",
      },
    ],
    relatedServices: [
      "autokulcs-programozas",
      "elveszett-autokulcs",
      "autokulcs-keszites",
    ],
  },

  /**
   * Ez a cikk 2026-09-17-én már élt a weboldalon, de a forráskódba nem
   * került be: csak a legenerált gh-pages ágra volt feltöltve. Emiatt a
   * következő élesítés letörölte volna. A szöveget szó szerint, változtatás
   * nélkül emeltük vissza az élő oldalról. A tömbben azért áll elöl, mert a
   * tudásbázis listaoldala az első elemet mutatja kiemelt cikként.
   */
  {
    slug: "bent-maradt-az-autokulcs",
    title: "Bent maradt az autókulcs a kocsiban: mit tegyen és mit ne?",
    excerpt:
      "A kulcs az ülésen, az ajtó zárva. Végigvesszük, mit érdemes elsőként végigpróbálni, mikor kell azonnal segítséget hívni, és melyek azok a „házi” módszerek, amik többe kerülnek, mint a nyitás.",
    category: "autonyitas",
    date: "2026-09-17",
    image: {
      src: "/images/autonyitas.jpg",
      alt: "Nyitott ajtajú autó az utcán, mellette kiterített nyitószerszámok",
    },
    metaTitle: "Bent maradt az autókulcs a kocsiban: mi a teendő?",
    metaDescription:
      "Bezárta az autókulcsot a kocsiba? Elmondjuk, mit próbáljon meg elsőként, mikor hívjon azonnal segítséget, és mit ne csináljon semmiképp.",
    readingMinutes: 4,
    lead:
      "Ez néhány másodperc alatt megtörténik: becsapja az ajtót, és abban a pillanatban " +
      "megpillantja az autókulcsot az ülésen. A helyzet kellemetlen, de önmagában nem " +
      "veszélyes és jellemzően úgy megoldható, hogy az autón nyoma sem marad. A sorrend " +
      "viszont számít.",
    sections: [
      {
        heading: "Először nyugodjon meg, és nézzen körbe",
        paragraphs: [
          "Mielőtt bárkit hív, érdemes végigpróbálni néhány dolgot. Nem ritka, hogy az autó " +
            "mégsem teljesen zárt: próbálja meg mind a négy ajtót és a csomagtartót külön-külön. " +
            "Egy kombinál vagy ferdehátúnál a csomagtér felől a hátsó ülés ledönthető, és így " +
            "hozzá lehet jutni a kulcshoz.",
          "Gondolja át azt is, hol van a második autókulcs. Ha otthon, a munkahelyén vagy egy " +
            "családtagnál megvan, sokszor egyszerűbb érte menni vagy elkérni, mint bármi más. " +
            "Ha viszont nincs második kulcs, vagy megvan, de messze van, akkor jön a hívás.",
          "Amit érdemes még a hívás előtt tisztázni: hol áll pontosan az autó, mi a márkája, " +
            "a típusa és az évjárata. Ezekből a telefonban meg tudjuk mondani, mire számíthat.",
        ],
      },
      {
        heading: "Van, amikor nem szabad várni",
        paragraphs: [
          "Egy eset van, ahol nem a nyitási módszer a kérdés, hanem az idő: ha gyerek vagy házi " +
            "állat maradt a lezárt autóban. Zárt autó belseje napsütésben rövid idő alatt is " +
            "életveszélyesen felmelegszik, és ez nem csak nyáron igaz.",
          "Ilyenkor azonnal hívja a 112-es segélyhívót. Ez nem szakmai kérdés és nem kényelmi " +
            "kérdés: ilyen helyzetben a katasztrófavédelem és a mentők érkeznek elsőként, és ők " +
            "döntenek arról, hogyan nyitják ki a járművet. A gyors nyitás ilyenkor mindennél " +
            "előbbre való, akkor is, ha kár keletkezik.",
        ],
      },
      {
        heading: "Amit semmiképp ne tegyen",
        paragraphs: [
          "Az interneten és a videómegosztókon keringő „házi” módszerek modern autókon nem " +
            "működnek, viszont könnyen kárt okoznak. A leggyakoribb következmény a meggyűrődött " +
            "ajtókeret, a felsértett lakk, a szakadt ajtótömítés és a megsérült " +
            "ablakemelő-mechanika.",
          "A dolog kellemetlen része az, hogy a kár nem mindig derül ki rögtön. A szakadt " +
            "ajtótömítés első esőben vagy autópályán jelentkezik: beázik az ajtó, fütyül a " +
            "menetszél. Ennek a javítása jóval többe kerül, mint maga a szakszerű nyitás.",
        ],
        list: [
          "Ne feszítsen éket, vonalzót vagy csavarhúzót az ajtó és a keret közé.",
          "Ne próbálkozzon dróttal vagy akasztóval a gumitömítés alatt.",
          "A teniszlabdás „trükk” nem működik, ilyen módon egyetlen központi zár sem nyílik.",
          "Ne törjön ablakot, amíg nem életveszélyes a helyzet: az üveg cseréje és a szilánkok " +
            "eltakarítása sokkal nagyobb munka, mint gondolná.",
          "Ne engedje, hogy egy arra járó „ismerős szakember” feszegetni kezdje az autót.",
        ],
      },
      {
        heading: "Mi történik, amikor kiérkezünk?",
        paragraphs: [
          "A nyitás erre a célra fejlesztett szerszámokkal, roncsolásmentesen történik: nem törik " +
            "ablak, nem feszül ki az ajtókeret, és nem kell zárat cserélni. Maga a nyitás " +
            "általában néhány perc, a teljes időt nagyrészt a kiérkezés adja. Ennek pontos " +
            "idejét a hívásnál mondjuk meg, az aktuális forgalom ismeretében.",
          "Ha a helyszínen az derül ki, hogy a jármű zárja már a hívás előtt hibás volt, vagy " +
            "valaki korábban megpróbálta felfeszíteni, azt munka előtt elmondjuk. Nem kezdünk " +
            "bele úgy, hogy Ön ne tudná, mire számíthat.",
          "Dolgozunk éjjel és hétvégén is, a hét minden napján. A bezárt autókulcs jellemzően " +
            "nem munkaidőben történik meg.",
        ],
      },
      {
        heading: "Bent maradt kulcs vagy elveszett kulcs?",
        paragraphs: [
          "Ez a két helyzet kívülről hasonlít, de nem ugyanaz. Ha a kulcs bent van és jó, akkor " +
            "a nyitással a történet véget ér: kinyitjuk az autót, Ön elveszi a kulcsot, és mehet " +
            "tovább.",
          "Ha viszont a kulcs elveszett vagy eltört, a nyitás csak az első lépés. Utána jön a zár " +
            "adatainak kiolvasása, az új autókulcs elkészítése és a programozás, ezt jellemzően " +
            "ugyanabban a kiszállásban meg tudjuk oldani, ha a hívásnál jelzi.",
          "Külön eset a keyless rendszer: ott előfordul, hogy a kulcs az autóban van, a jármű " +
            "mégis bezárja magát. Ilyenkor gyakran a kulcs elemével van a gond, nem magával a " +
            "kulccsal. Erről is érdemes szólni telefonban.",
        ],
      },
      {
        heading: "Hogy ne fordulhasson elő újra",
        paragraphs: [
          "A bezárt autókulcs azért kellemetlen, mert mindig rosszkor történik. Két egyszerű " +
            "dolog van, ami szinte teljesen kiveszi a képletből.",
          "Az első: legyen egy második, működő autókulcs, és ne ugyanabban a zsebben vagy " +
            "táskában hordja, mint az elsőt. A pótkulcs mindig olcsóbb addig, amíg van egy " +
            "működő kulcs, amiről másolni lehet.",
          "A második: szokja meg, hogy mindig a kulccsal a kezében csapja be az ajtót, nem " +
            "azután. Apróság, de ez az a pillanat, ahol a baj megtörténik.",
        ],
      },
    ],
    faqs: [
      {
        q: "Be kell törni az ablakot, ha bent maradt az autókulcs?",
        a:
          "A szokásos esetekben nem. A járművek túlnyomó részénél a nyitás roncsolásmentesen " +
          "megoldható, erre a célra készült szerszámokkal. Ablaktörésre csak akkor kerül sor, " +
          "ha életveszély áll fenn, például gyerek vagy állat maradt a lezárt autóban. " +
          "Ilyenkor a 112-t kell hívni.",
      },
      {
        q: "Éjjel vagy hétvégén is kijönnek?",
        a:
          "Igen, a hét minden napján, a nap 24 órájában. Hívja a megadott számot, vagy írjon " +
          "WhatsAppon vagy Viberen.",
      },
      {
        q: "Mit kérdeznek majd telefonban?",
        a:
          "Azt, hogy hol áll az autó, mi a márkája, a típusa és az évjárata, és hogy a kulcs " +
          "bent maradt-e, vagy elveszett. Ebből tudunk időt és árat mondani még a kiszállás " +
          "előtt.",
      },
      {
        q: "Igazolnom kell, hogy az enyém az autó?",
        a:
          "Igen, és ez az Ön érdeke. A munka előtt megkérjük a forgalmi engedélyt és a " +
          "személyazonosító okmányát, pontosan azért, hogy ne lehessen más autójához így " +
          "hozzájutni.",
      },
    ],
    relatedServices: ["serulesmentes-autonyitas", "elveszett-autokulcs", "autokulcs-masolas"],
  },

  {
    slug: "elveszett-osszes-autokulcs",
    title: "Elveszett az összes autókulcs: mi történik ilyenkor?",
    excerpt:
      "Ha egyetlen kulcs sem maradt, az autót előbb ki kell nyitni, majd a zár adataiból új kulcsot építeni. Végigvesszük, mi zajlik lépésről lépésre és mit érdemes előkészíteni.",
    category: "elveszett-kulcs",
    date: "2026-09-07",
    image: {
      src: "/images/blog/elveszett-autokulcs.jpg",
      alt: "Új autókulcs készítése és programozása elveszett kulcs pótlásakor",
    },
    metaTitle: "Elveszett az összes autókulcs: mi a teendő?",
    metaDescription:
      "Nincs meg egyetlen autókulcsa sem? Elmagyarázzuk, hogyan készül új kulcs meglévő kulcs nélkül, mennyi ideig tart és mit vigyen magával.",
    readingMinutes: 4,
    lead:
      "Ez az a helyzet, amitől mindenki tart: nincs meg a kulcs és nincs pótkulcs sem. " +
      "A jó hír az, hogy ez megoldható és jellemzően anélkül, hogy az autót el kellene vontatni. " +
      "Nézzük meg, mi történik valójában.",
    sections: [
      {
        heading: "Először ki kell nyitni az autót",
        paragraphs: [
          "Amíg nem lehet bejutni a járműbe, semmilyen kulcskészítés nem indulhat el. " +
            "A nyitás erre a célra készült szerszámokkal, roncsolásmentesen történik: nem törik " +
            "ablak, nem feszül ki az ajtó és nem kell zárat cserélni.",
          "Fontos: ilyenkor a legrosszabb, amit tehet, hogy saját maga próbálkozik. A neten " +
            "keringő ékes-drótos módszerek modern autókon nem működnek, viszont könnyen " +
            "megsértik az ajtótömítést vagy az ablakemelő-mechanikát, aminek a javítása " +
            "többe kerül, mint maga a nyitás.",
        ],
      },
      {
        heading: "Ezután jön a zár adatainak kiolvasása",
        paragraphs: [
          "Meglévő kulcs nélkül nincs miről másolni. Ezért a következő lépés az autó zárjának " +
            "kiolvasása: ebből derül ki, milyen mintázattal kell kimarni az új kulcsszárat.",
          "Ez a lépés az, ami miatt az elveszett kulcs pótlása mindig több munka, mint egy " +
            "egyszerű másolás. Ha van még egy működő kulcsa, ez a szakasz teljesen kimarad.",
        ],
      },
      {
        heading: "A kulcs elkészítése és programozása",
        list: [
          "A kiolvasott adatokból elkészül az új kulcsszár.",
          "Kipróbáljuk, hogy elfordul-e az ajtóban és a gyújtáskapcsolóban.",
          "A jármű rendszerének megfelelő eljárással, jellemzően az OBD-csatlakozón keresztül megtanítjuk a kulcsot az autó indításgátlójához.",
          "Beállítjuk a távirányító gombjait a központi zárhoz.",
          "Végül közösen kipróbáljuk, hogy minden funkció működik-e.",
        ],
      },
      {
        heading: "Mit készítsen elő?",
        paragraphs: [
          "Új kulcs készítéséhez igazolni kell, hogy Ön jogosult a járműhöz, ez az Ön autójának " +
            "védelmét szolgálja. Készítse elő a forgalmi engedélyt és a személyazonosító okmányát.",
          "Segít, ha tudja az autó pontos típusát és évjáratát is: ebből már a telefonban meg " +
            "tudjuk mondani, mire számíthat.",
        ],
      },
      {
        heading: "És ha a kulcs nem elveszett, hanem eltört?",
        paragraphs: [
          "A zárba tört kulcsdarab eltávolítása külön feladat, de rutinmunka. A darabot kiszedjük, " +
            "majd elkészítjük az új kulcsot, a zárat jellemzően nem kell cserélni.",
        ],
      },
    ],
    faqs: [
      {
        q: "El kell vontatni az autót?",
        a:
          "Az esetek nagy részében nem. A nyitás, a kiolvasás, a kulcskészítés és a programozás " +
          "jellemzően a helyszínen elvégezhető.",
      },
      {
        q: "Mennyi ideig tart?",
        a:
          "Ez a jármű márkájától, évjáratától és a kulcs típusától függ. A nyitás percek kérdése, " +
          "a kulcs elkészítése és programozása ennél hosszabb. Reális időbecslést telefonon tudunk " +
          "adni, ha megmondja az autó típusát.",
      },
      {
        q: "A régi kulcs letiltható?",
        a:
          "A jármű típusától függ, hogy a korábbi kulcs érvényteleníthető-e a rendszerben. Ha ez " +
          "fontos, például mert a kulcs idegen kézbe kerülhetett, jelezze a hívásnál.",
      },
    ],
    relatedServices: ["elveszett-autokulcs", "autokulcs-keszites", "serulesmentes-autonyitas"],
  },

  {
    slug: "potkulcs-mielott-elveszik",
    title: "Miért a pótkulcs a legolcsóbb autókulcs, amit valaha csináltat?",
    excerpt:
      "Amíg van egy működő kulcsa, a másolás egyszerű művelet. Ha az utolsó is elvész, nulláról kell felépíteni a kulcsot: több munka, több idő, magasabb költség.",
    category: "kulcsmasolas",
    date: "2026-09-07",
    image: {
      src: "/images/blog/potkulcs-keszites.jpg",
      alt: "Frissen elkészített pótkulcs az eredeti autókulcs mellett",
    },
    metaTitle: "Pótkulcs: miért érdemes időben elkészíttetni?",
    metaDescription:
      "Amíg van működő autókulcsa, a másolás gyors és egyszerű. Elveszett kulcsnál előbb nyitni és a zárat kiolvasni kell. Megmutatjuk a különbséget.",
    readingMinutes: 3,
    lead:
      "Ez a leggyakoribb tanácsunk és pénzben is ez hozza a legnagyobb különbséget. " +
      "Mégis a legtöbb ember csak akkor gondol a pótkulcsra, amikor már késő.",
    sections: [
      {
        heading: "Két teljesen különböző munka",
        paragraphs: [
          "Kívülről mindkettő ugyanannak látszik: „kell egy autókulcs”. A gyakorlatban viszont " +
            "két külön feladatról van szó.",
          "Ha van egy működő kulcsa, arról tudunk másolatot készíteni: kimarjuk a szárat és " +
            "beprogramozzuk a chipet. Ha viszont egyetlen kulcs sem maradt, előbb ki kell nyitni " +
            "az autót, ki kell olvasni a zár adatait és onnan kell felépíteni a kulcsot. Ez " +
            "lényegesen több lépés.",
        ],
      },
      {
        heading: "Mi történik, ha csak egy kulcsa van?",
        paragraphs: [
          "Egyetlen kulccsal az autó folyamatosan egy hajszálon lóg. Ha az a kulcs elvész, " +
            "eltörik, vagy egyszerűen tönkremegy benne az elektronika, azonnal a drágább " +
            "forgatókönyvben találja magát, jellemzően a legrosszabbkor.",
          "Egy kopott kulcsszár ráadásul figyelmeztet is: ha egyre nehezebben fordul, ha " +
            "„keresgélni” kell vele a zárban, az annak a jele, hogy hamarosan eltörik.",
        ],
      },
      {
        heading: "Miért nem elég a sarki kulcsmásolás?",
        paragraphs: [
          "Egy modern autókulcs két külön dolgot tud. A szár mechanikusan nyitja az ajtót és " +
            "elfordul a gyújtáskapcsolóban. A benne lévő chip pedig az indításgátlóval kommunikál.",
          "Ha csak a szárat másolják le, a kulcs kinyitja az ajtót, de az autó nem indul el, vagy " +
            "beindul, majd pár másodperc után leáll. A chipet is programozni kell a járműhöz.",
        ],
      },
      {
        heading: "Mit vigyen magával?",
        list: [
          "A meglévő, működő autókulcsot",
          "A forgalmi engedélyt",
          "Személyazonosító okmányt",
          "Ha tudja: az autó pontos típusát és évjáratát",
        ],
      },
    ],
    faqs: [
      {
        q: "Mennyibe kerül egy pótkulcs?",
        a:
          "Az autó márkájától, típusától, évjáratától és a kulcs fajtájától függ: egy egyszerű " +
          "kulcs és egy chipes, távirányítós kulcs között jelentős a különbség. Hívjon minket, " +
          "mondja meg az autó típusát és évjáratát és konkrét árat mondunk.",
      },
      {
        q: "A helyszínen is elkészíthető?",
        a:
          "A másolás és a programozás jelentős része a helyszínen elvégezhető, így az autót nem " +
          "kell sehová elvinni.",
      },
    ],
    relatedServices: ["autokulcs-masolas", "autokulcs-keszites", "autokulcs-programozas"],
  },

  {
    slug: "immobilizer-mit-jelent",
    title: "Az autó nem indul a másolt kulccsal: az immobilizer a magyarázat",
    excerpt:
      "A kulcs elfordul, a motor forog, de az autó mégsem indul be. A hiba jellemzően nem a kulcsszárral van, hanem a benne lévő chippel és az indításgátlóval.",
    category: "programozas",
    date: "2026-09-07",
    image: {
      src: "/images/blog/immobilizer-programozas.jpg",
      alt: "Diagnosztikai eszköz csatlakoztatva az autó OBD-portjához immobilizer tanítás közben",
    },
    metaTitle: "Immobilizer: miért nem indul az autó a másolt kulccsal?",
    metaDescription:
      "A kulcs elfordul, de az autó nem indul? Elmagyarázzuk, mi az immobilizer, miért kell a chipet programozni és mikor elég a távirányító újratanítása.",
    readingMinutes: 3,
    lead:
      "Ha a kulcs mechanikusan tökéletesen működik, kinyitja az ajtót, elfordul a " +
      "gyújtáskapcsolóban, de az autó mégsem indul el, akkor szinte biztosan az " +
      "elektronikával van dolgunk, nem a fémmel.",
    sections: [
      {
        heading: "Mi az az immobilizer?",
        paragraphs: [
          "Az immobilizer az autó gyári indításgátlója. A feladata egyszerű: csak akkor engedi " +
            "elindítani a motort, ha felismeri a kulcsban lévő chip kódját. Ez a lopás elleni " +
            "védelem egyik legfontosabb eleme, ezért nem lehet egy autókulcsot " +
            "egyszerűen „lemásolni”.",
          "Amikor elfordítja a kulcsot, a jármű és a chip néhány ezredmásodperc alatt " +
            "kommunikál egymással. Ha a kód nem stimmel, a motorvezérlő nem engedi az indítást.",
        ],
      },
      {
        heading: "Tipikus tünetek",
        list: [
          "A motor forog, de nem kap gyújtást vagy üzemanyagot.",
          "Az autó beindul, majd 2–3 másodperc után magától leáll.",
          "A műszerfalon villog vagy égve marad az indításgátló jelzőfénye.",
          "A kulcs kinyitja az ajtót, de a gyújtáskapcsolóban nem történik semmi érdemi.",
        ],
      },
      {
        heading: "Hogyan lehet megoldani?",
        paragraphs: [
          "A programozás a legtöbb autónál az OBD-csatlakozón keresztül, diagnosztikai eszközzel " +
            "történik. Van olyan típus, ahol más eljárás kell, ezt az autó ismeretében tudjuk " +
            "megmondani. A művelet során a kulcsban lévő chip és a jármű indításgátlója " +
            "„megtanulják” egymást.",
          "Ezután állítjuk be a távirányító funkciókat is. A munka végén nem elég, hogy a szoftver " +
            "sikert jelez: kipróbáljuk, hogy a kulcs elfordul-e az ajtóban, beindítja-e a motort " +
            "és működik-e vele a központi zár.",
        ],
      },
      {
        heading: "Mikor elég csak a távirányítót újratanítani?",
        paragraphs: [
          "Ha az autó elindul a kulccsal, de a gombok nem működtetik a központi zárat, akkor " +
            "jellemzően nem az immobilizerrel van baj. Ez gyakran elemcsere után fordul elő: " +
            "egyes kulcsoknál ilyenkor újra kell szinkronizálni a távirányítót a járművel. " +
            "Ez rövid művelet és a helyszínen elvégezhető.",
        ],
      },
      {
        heading: "Használt autóhoz kapott második kulcs",
        paragraphs: [
          "Gyakori eset: az autóvásárláskor kapott második kulcs fizikailag illeszkedik, de nem " +
            "indítja a járművet. Ilyenkor szinte mindig a chip programozása hiányzik, a kulcsot " +
            "egyszerűen nem tanították meg ehhez az autóhoz. Ez pótolható.",
        ],
      },
    ],
    faqs: [
      {
        q: "Minden autónál megoldható a programozás?",
        a:
          "A gyakorlatban az autók nagy részénél igen, de a márka, a típus és az évjárat " +
          "meghatározza, milyen eljárás szükséges. Ezért kérjük mindig az autó típusát és " +
          "évjáratát a telefonban, így őszintén meg tudjuk mondani, mit tudunk vállalni.",
      },
      {
        q: "Elemcsere után elromlott a távirányítóm. Javítható?",
        a:
          "Legtöbbször igen: újra kell szinkronizálni a távirányítót a járművel. Ez rövid művelet.",
      },
    ],
    relatedServices: ["autokulcs-programozas", "autokulcs-masolas", "elveszett-autokulcs"],
  },
];

/* ------------------------------------------------------------------ */

export function getArticle(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug);
}

/** Legfrissebb elöl. */
export function articlesByDate(): Article[] {
  return [...articles].sort((a, b) => b.date.localeCompare(a.date));
}

/** A kezdőoldal „friss tartalmak” blokkjához. */
export function latestArticles(count = 3): Article[] {
  return articlesByDate().slice(0, count);
}

/** Egy cikkhez kapcsolódó további cikkek (azonos kategória előnyben). */
export function relatedArticles(article: Article, count = 2): Article[] {
  const others = articles.filter((a) => a.slug !== article.slug);
  const sameCategory = others.filter((a) => a.category === article.category);
  const rest = others.filter((a) => a.category !== article.category);
  return [...sameCategory, ...rest].slice(0, count);
}

/**
 * Egy szolgáltatás-oldalhoz tartozó cikkek, legfrissebb elöl.
 *
 * A párosítás forrása a cikkek `relatedServices` mezője, tehát külön
 * nyilvántartást nem kell vezetni: ha egy új cikkbe felveszed a
 * szolgáltatás slugját, a cikk magától megjelenik annak az oldalnak az
 * alján is. Így a belső linkelés mindkét irányban működik, ami a
 * keresőnek is jelzi, hogy a két oldal összetartozik.
 */
export function articlesForService(serviceSlug: string, count = 2): Article[] {
  return articlesByDate()
    .filter((a) => a.relatedServices.includes(serviceSlug))
    .slice(0, count);
}

/** Magyar dátumformátum, pl. „2026. szeptember 7.” */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("hu-HU", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
