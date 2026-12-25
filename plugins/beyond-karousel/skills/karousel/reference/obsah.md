# Zápis slidů: obsah.js

Soubor má jediný příkaz, za `=` je platný JSON (dvojité uvozovky, žádné komentáře, žádná čárka na konci). Uvozovky v textu piš české „takhle“, jak je má klient, rovné `"` escapuj `\"`.

```js
window.KAROUSEL = {
  "format": "pribeh",
  "styl": "denik",
  "slidy": [
    { "text": ["Deset let jsem vařila pro cizí.", { "t": "Tohle je příběh o tom, proč jsem přestala.", "mensi": true }],
      "fotky": [{ "f": "IMG_12.jpg", "vyrez": "46% 50%" }] },
    { "text": ["První směna začínala v pět ráno.", "Bylo mi devatenáct a bála jsem se zeptat."],
      "fotky": ["IMG_15.jpg", "IMG_16.jpg"] }
  ]
};
```

- `format`: `pribeh`, `pripadovka`, `podcast`
- `styl` u příběhu: `denik`, `kronika`, `album`, `rukopis`, `fotka`, `film`
- `styl` u případovky (příběh klienta): `cisla` (výchozí), `ukazky`, `cesta`, `dukaz`, `rozhovor`, `predtim`, `popisky`, `poznamky`, `vypraveni`, nebo kterýkoli styl příběhu
- `text`: jeden prvek je jeden odstavec. Zalomení řádku uvnitř odstavce je `\n`.
- `fotky`: jména souborů ze složky `fotky`. Nejvíc 6 na slide, 1 až 4 vypadají nejlíp.

## Odstavec jako objekt

`{ "t": "text", "mensi": true }` menší písmo, `"nadpis": true` nadpis. Uvnitř textu jde `**tučně**` a `*kurzíva*`, ale jen když o to klient řekl.
Album, Fotka a Rukopis dělají nadpis samy z první krátké věty. Vypneš to na slidu přes `"nadpis": false`. Letopočet jako samostatný odstavec („2016“) se vysází jako štítek.

## Fotka jako objekt

`{ "f": "IMG_12.jpg", "vyrez": "46% 30%", "priblizit": 1.2 }`. `vyrez` je místo, které musí zůstat vidět (zleva, shora), typicky obličej.

Na fotce i na screenshotu jde použít, vždy v procentech původního obrázku, „zleva shora šířka výška“:

- `"zakryt": ["12% 5% 40% 6%"]` začerní místo (jméno, telefon). Drží na svém místě při jakékoli velikosti i ořezu.
- `"orez": "0% 20% 100% 45%"` ukáže jen tuhle část, třeba jednu zprávu z celé konverzace.

## Nastavení slidu

- `rozlozeni`: `auto` (výchozí, vybere podle stylu), `cela` fotka přes celý slide, `nahore`, `dole`, `vlevo`, `vpravo` kde je fotka, `kolaz` rozházené, `cikcak` střídání, `text` bez fotky
- `pozadi`: `cerna` (výchozí), `bila`, `papir`, nebo barva `#1a1a1a`
- `pismo`: násobek velikosti, třeba `1.15`
- `uvod`: `false` na prvním slidu, když nemá být úvodní fotka přes celý slide

Velikost písma a rozložení se počítá samo, aby se text vešel. Nastavuj jen to, o co klient řekl nebo co v náhledu nevypadá dobře.

## Podcast

Slide má dva titulky a dva záběry pod sebou: `{ "text": ["horní titulek", "dolní titulek"], "fotky": ["a.jpg", "b.jpg"] }`. S jednou fotkou se použije dvakrát, podruhé přiblížená. Tři titulky jdou také. Titulek má mít nejvýš dva řádky.

## Případovka (příběh klienta)

Zápis je pro všechny varianty stejný, přepíná se jen `styl`:

```js
window.KAROUSEL = {
  "format": "pripadovka", "styl": "ukazky", "akcent": "#FF0E00",
  "cesta": { "od": "15 000 Kč", "do": "60 000 Kč" },
  "slidy": [
    { "text": ["Jak se Petra dostala na", { "t": "60 000 Kč", "velky": true }, { "t": "měsíčně, bez víkendů", "mensi": true }],
      "fotky": ["petra.jpg"], "kruh": { "f": "petra-portret.jpg", "vyrez": "50% 30%" } },
    { "text": [{ "t": "Krok 1", "stitek": true }, { "t": "Přestala ==slevovat==", "nadpis": true }, "Napsala si ceník a tři týdny ho nikomu neukázala."],
      "ukazky": ["cenik.png", { "f": "web.png", "ram": "telefon" }], "stav": "25 000 Kč" },
    { "text": [{ "t": "Každou neděli dělala faktury.", "cas": "predtim" }, { "t": "V neděli chodí na výlet.", "cas": "ted" }] },
    { "text": ["Čeho se ==nejvíc bála?==", "„Že mi všichni utečou.“"], "video": { "f": "rozhovor.mp4", "od": "1:12", "do": "1:34" } }
  ]
};
```

- `akcent`: jedna barva pro celý karousel. `pozadi` jde nastavit i pro celý karousel najednou, vedle `akcent`.
- `==takhle==`: zdůrazněná slova, podle varianty barevně, tučně nebo podtržená rukou. Nejvýš jednou na slidu.
- Odstavec: `"stitek"` krok nebo popisek nad nadpisem, `"nadpis"` hlavní věta (jinak se jím stane první krátká věta), `"velky"` hlavní číslo na titulním slidu, `"mensi"` menší, `"cas": "predtim"` a `"cas": "ted"` rozdělí slide na dvě poloviny ve variantě Předtím a teď, jinde nic nedělá.
- `ukazky`: screenshoty a dokumenty ze složky `fotky`, nejvýš 4 na slide. `"ram": "telefon"` je dá do obrysu telefonu.
- `kruh`: portrét klienta v kroužku na titulním slidu s fotkou. Čísla, Poznámky a Vyprávění ho nemají.
- `cesta` a `stav` (jen Cesta): čára nahoře se počítá z čísel, 25 mezi 15 a 60 bude ve 22 %. Slide bez `stav` drží poslední hodnotu. Jen klientova čísla, a musí být v zadání. Bez `cesta` ukazuje čára jen pořadí slidů.
- `video` (jen Rozhovor): soubor ze složky `videa`, `od` a `do` jako `1:12` nebo vteřiny. `vyrez` a `priblizit` jako u fotky. Video na šířku je pás přes slide, na výšku přes celý slide.
- `slova`: `["Předtím", "Teď"]`, vlastní popisky polovin. U limitujícího přesvědčení `["Říká se", "Ve skutečnosti"]`.
- `rozlozeni`: na titulním slidu a v Popiscích `nahore`, `dole` (výchozí), v Popiscích i `stred`. Použij, když text zakrývá obličej.
- Cesta a Popisky nechají na slidu bez fotky běžet tu předchozí. Když ji tam klient nechce, dej slidu `pozadi`.
- Poznámky jdou i světlé: `"pozadi": "bila"`. Ukázky práce jsou výchozí bílé, sluší jim i `papir` nebo tmavá barva značky.

### Varianta Čísla: bloky

Čísla umí i obyčejný `text`, s bloky jsou ale silnější. Slide s `bloky` jde přepnout do jiné varianty, vypíše se jako text. Má-li slide `text` i `bloky`, Čísla použijí bloky a ostatní text.

Navíc `"akcent": "#FF0E00"` (jedna barva) a volitelně `"zahlavi": "Klient x Já"`, jen když ho klient dodal. Slide se skládá z bloků odshora dolů, `"dole": true` přitlačí blok ke spodku. Jen klientův text, bloky ho pouze sázejí:

| Blok | Zápis | Na co |
|---|---|---|
| obří text | `{"typ":"obri","t":"120k → ==500k=="}` | hook, výsledek. `==takhle==` je barevně |
| nadpis | `{"typ":"nadpis","t":"…"}` | hlavní věta slidu |
| číslo | `{"typ":"cislo","t":"01"}` | jen když ho má klient v textu |
| rámeček | `{"typ":"ramecek","t":"…"}` | problém, výchozí stav |
| text | `{"typ":"text","t":"…"}` | běžný odstavec |
| citát | `{"typ":"citat","t":"„…“"}` | slova klienta |
| seznam | `{"typ":"seznam","polozky":["…","…"]}` | odrážky |
| čísla | `{"typ":"cisla","sipka":true,"polozky":[{"h":"~20","p":"klientů"},{"h":"~80","p":"klientů","z":true}]}` | před a po, výsledky. `z` je barevně, `sipka` jen u před a po |
| kroky | `{"typ":"kroky","polozky":["…",{"t":"…","z":true}]}` | postup za sebou |
| osa | `{"typ":"osa","polozky":["…"]}` | přehled celé cesty, mezi `obri` nahoře a dole |
| sloupce | `{"typ":"sloupce","polozky":["15k","20k",{"t":"30k","z":true}]}` | růst, seřazené vzestupně |
| pruhy | `{"typ":"pruhy","polozky":["…"]}` | trychtýř |
| štítky | `{"typ":"stitky","polozky":["…"]}` | krátká hesla |
| výzva | `{"typ":"vyzva","t":"…"}` | co má čtenář udělat |

První slide s fotkou ji má přes celou plochu, na dalších je fotka nahoře. Pozadí je bílé, první a poslední slide a osa jsou černé, přes `pozadi` to jde změnit. Na slide dej nejvýš jeden graf nebo řadu čísel. Sloupce a pruhy kreslí jen pořadí, ne přesný poměr hodnot, a nikdy k nim nedopisuj čísla, která klient nedal.
