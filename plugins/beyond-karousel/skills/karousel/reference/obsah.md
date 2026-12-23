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
- `styl` (jen příběh): `denik`, `kronika`, `album`, `rukopis`, `fotka`, `film`
- `text`: jeden prvek je jeden odstavec. Zalomení řádku uvnitř odstavce je `\n`.
- `fotky`: jména souborů ze složky `fotky`. Nejvíc 6 na slide, 1 až 4 vypadají nejlíp.

## Odstavec jako objekt

`{ "t": "text", "mensi": true }` menší písmo, `"nadpis": true` nadpis. Uvnitř textu jde `**tučně**` a `*kurzíva*`, ale jen když o to klient řekl.
Album, Fotka a Rukopis dělají nadpis samy z první krátké věty. Vypneš to na slidu přes `"nadpis": false`. Letopočet jako samostatný odstavec („2016“) se vysází jako štítek.

## Fotka jako objekt

`{ "f": "IMG_12.jpg", "vyrez": "46% 30%", "priblizit": 1.2 }`. `vyrez` je místo, které musí zůstat vidět (zleva, shora), typicky obličej.

## Nastavení slidu

- `rozlozeni`: `auto` (výchozí, vybere podle stylu), `cela` fotka přes celý slide, `nahore`, `dole`, `vlevo`, `vpravo` kde je fotka, `kolaz` rozházené, `cikcak` střídání, `text` bez fotky
- `pozadi`: `cerna` (výchozí), `bila`, `papir`, nebo barva `#1a1a1a`
- `pismo`: násobek velikosti, třeba `1.15`
- `uvod`: `false` na prvním slidu, když nemá být úvodní fotka přes celý slide

Velikost písma a rozložení se počítá samo, aby se text vešel. Nastavuj jen to, o co klient řekl nebo co v náhledu nevypadá dobře.

## Podcast

Slide má dva titulky a dva záběry pod sebou: `{ "text": ["horní titulek", "dolní titulek"], "fotky": ["a.jpg", "b.jpg"] }`. S jednou fotkou se použije dvakrát, podruhé přiblížená. Tři titulky jdou také. Titulek má mít nejvýš dva řádky.

## Případovka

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
