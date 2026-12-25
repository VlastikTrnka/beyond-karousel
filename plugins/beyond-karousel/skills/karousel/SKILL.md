---
name: karousel
description: Vyrobí karousel na Instagram z hotového textu, fotek, screenshotů nebo videa a vydá obrázky 1080x1350 (videoslidy jako MP4). Umí Můj příběh (syrový, bez brandu, šest stylů na výběr), příběh klienta neboli případovku (devět variant na výběr, i s videoodpověďmi klienta), příspěvek, který rozbíjí limitující přesvědčení, a podcastový karousel. Text nepřepisuje, jen v něm opraví překlepy a pravopis, jinak řeší vzhled a rozmístění fotek. Použij, když někdo napíše /karousel, "udělej karousel", "karusel", "carousel", "můj příběh post", "zpracuj příběh do slidů", "případovka do karouselu", "příběh klienta", "klientský příběh", "karousel z rozhovoru s klientem", "limitující přesvědčení", "rozbij přesvědčení", "podcastový karousel", nebo pošle text rozdělený na slidy, případně odkaz na Notion se slidy, a chce z něj obrázky.
---

# Karousel

Klient dodá text slidů a fotky, u příběhu klienta i screenshoty nebo video. Ty z toho uděláš hotové slidy. Mluv česky, krátce a bez technických slov: klient nemusí vědět nic o souborech, kódu ani příkazech.

**Slova jsou klientova, pravopis hlídáš ty.** Nepřepisuj, nezkracuj, nepřidávej hook, výzvu ani čísla slidů. Jediné, co v textu měníš, jsou překlepy a pravopisné chyby (krok 3). Na slidu nesmí zůstat ani jedna, a klient vždycky uvidí seznam toho, co jsi opravil.

Nástroj: `K="${CLAUDE_PLUGIN_ROOT}/engine/karousel.sh"` (kdyby cesta nebyla doplněná, je to `engine/karousel.sh` dvě úrovně nad složkou tohoto skillu). Zápis slidů popisuje [reference/obsah.md](reference/obsah.md), přečti ho před krokem 4.

## 0. Když klient nic nepřiložil

Napiš mu jen tohle a počkej:

> Pošli mi text rozdělený na slidy a k tomu fotky (přetáhni je sem, nebo napiš, v jaké jsou složce). Ke každému slidu můžeš připsat, jakou chceš fotku nebo pozadí, stačí normálně do závorky: „(foto: já v kuchyni, černé pozadí)“. Co z toho bude: **Můj příběh**, **příběh klienta**, **limitující přesvědčení**, nebo **podcast**?
>
> Když je to příběh klienta, přihoď i to, co máš po ruce: screenshot jeho zprávy nebo výsledku, ukázky toho, co jste spolu udělali, nebo video, kde o tom sám mluví. Nemusíš mít všechno.

Co už víš, na to se neptej. Osobní příběh v první osobě je Můj příběh, co se změnilo někomu, komu autor pomohl, je příběh klienta (v zápisu `pripadovka`), věta, které lidi mylně věří, a proč neplatí, je limitující přesvědčení (v zápisu taky `pripadovka`), dvojice krátkých titulků k záběrům z rozhovoru jsou podcast.

## 1. Pochop vstup

Text přijde jakkoli: vložený do zprávy, odkaz na Notion, dokument, screenshot. Slidy můžou být „Slide 1“, „1.“, „---“, nadpisy, nebo jen odstavce s mezerou. Poznej, co patří na slide a co je pokyn:

| V textu je | Co s tím |
|---|---|
| „Slide 4 (foto 12)“, „[fotka z kuchyně]“, „foto: já a brácha“ | pokyn: která fotka |
| „foto chybí“, „bez fotky“ | slide bez fotky. U „foto chybí“ na konci připomeň, že ji může doplnit |
| „foto 7 nebo 9“ | vyber tu, která k větě sedí líp, a řekni kterou |
| o fotce ani slovo | slide bez fotky, na konci nabídni, která by se hodila |
| stejná fotka u dvou slidů | udělej to tak a jednou větou na to upozorni |
| „Menším:“, „tučně“, „černý bg“, „přes celý slide“, „vlevo“ | pokyn ke vzhledu, samotné slovo na slide nepatří |
| věta, která autorovi radí, co napsat („popiš, jak ses u toho cítila“) | poznámka kouče, na slide nepatří |
| „Vyhozeno“, „původní verze“, „inspirace“, návod nebo šablona | vynech celé |
| „video 1:12 až 1:34“, „tady odpovídá na to, čeho se bála“ | pokyn: který úsek videa patří na slide |
| screenshot, dokument, náhled webu | ukázka (`ukazky`), ne fotka. Neořezává se a nikdy nejde pod text |
| „předtím … teď …“, „z 15 na 110 tisíc“ | text, a zároveň podklad pro varianty Předtím a teď a Cesta |
| závorka, která mluví ke čtenáři („nečti to povýšeně“) | text, patří na slide |
| barva nebo zvýraznění od toho, kdo text upravoval | ignoruj, je to značka úprav |

**Odstavce:** jsou-li mezi odstavci prázdné řádky, je samotné zalomení řádku `\n` uvnitř odstavce. Když prázdné řádky nejsou, je každý řádek odstavec, jen řádek končící dvojtečkou spoj přes `\n` s tím dalším.

Je-li na stránce víc verzí textu, ber tu poslední upravenou. Nejasnosti posbírej a zeptej se na ně **jednou, najednou**, ještě než začneš stavět. Když je všechno jasné, neptej se.

## 2. Založ karousel a fotky

```
"$K" novy "Petra příběh"          # vypíše složku karouselu
"$K" fotky "<složka>" <soubory nebo složky s fotkami, screenshoty a videi>
```

Do `<složka>/zadani.txt` ulož původní text klienta **doslova a celý, i s poznámkami a chybami**. Podle něj se kontroluje, že se nezměnilo nic kromě oprav pravopisu.
Příkaz vypíše cestu k `_system/prehled-fotek.png`. Prohlédni si ho, jsou na něm všechny fotky se jmény. Fotky přiřaď podle jména („foto 12“) nebo podle popisu („já v kuchyni“). Když popisu odpovídá víc fotek nebo žádná, zeptej se. Fotky, které klient nikam nezařadil, nepřidávej sám, jen nabídni.

## 3. Oprav pravopis

Přečti text slidů dvakrát: jednou slovo po slově (překlepy, háčky a čárky), podruhé větu po větě (čárky ve větě, shoda, velká písmena). Každou opravu zapiš do `<složka>/opravy.txt` na vlastní řádek, `bylo => je`, s pár slovy okolo, ať je jasné, kam patří:

```
Říkal jsem si že takhle => Říkal jsem si, že takhle
kluci přišly => kluci přišli
co si o mě myslí => co si o mně myslí
```

Když chyba žádná není, zapiš tam řádek `# bez oprav`. Bez toho souboru se obrázky nevyrobí.

| Oprav | Nech být |
|---|---|
| překlepy, chybějící háčky a čárky, zdvojená slova, zbytky po úpravách („jsem …své“) | výběr slov, slovosled, délku vět, opakování pro důraz |
| i/y, mě/mně, s/z, bě/vě, ú/ů, shodu podmětu s přísudkem | obecnou češtinu a slang („s klukama“, „bejt“), je to klientův hlas |
| čárky ve větě, i tu za vloženou vedlejší větou | tečku, která chybí za nadpisem nebo úderem |
| velké písmeno na začátku věty a ve jménech | jména, značky, čísla a fakta, i když ti nesedí |
| „..“ na „…“, mezery kolem znamének, české uvozovky, „19ti letech“ na „19 letech“ | anglická slova, která klient běžně používá |

Oprava nesmí změnit význam ani přidat myšlenku. Když jde věta opravit víc způsoby, nebo nevíš, co chtěl klient říct, zeptej se (společně s ostatními nejasnostmi z kroku 1). Text v jiném jazyce kontroluj podle pravidel toho jazyka.

## 4. Sestav slidy

Zapiš `<složka>/obsah.js` podle reference, už s opravami. Odstavce kopíruj, nepřepisuj zpaměti.

## 5. Nech vybrat vzhled

Podcast nemá co vybírat. Řekne-li klient styl předem, výběr přeskoč.

### Můj příběh: šest stylů

`"$K" styly "<složka>" 1,4` udělá obrázek s úvodním slidem a jedním dalším ve všech šesti stylech. Za čtyřku dosaď typický slide s fotkou a delším textem. Obrázek si prohlédni, pošli ho klientovi (SendUserFile, když ho máš, jinak `open`) a zeptej se, který chce. Doporuč jeden a jednou větou proč:

- **Deník**: tučný text a fotky rozházené kolem. Když má víc slidů dvě a více fotek.
- **Kronika**: obyčejný text a velké fotky. Příběh po letech, letopočet na vlastním řádku dostane štítek.
- **Album**: jedna fotka, první věta jako nadpis, pod ní text. Nejčitelnější. Když má většina slidů jednu fotku, doporuč tenhle.
- **Rukopis**: psané rukou přes ztmavenou fotku. Nejosobnější, kratší texty.
- **Fotka**: fotka přes celý slide, text dole. Silné fotky, krátké texty.
- **Film**: fotka jako okénko, pár slov na střed. Jen pro velmi krátké texty.

### Příběh klienta: devět variant

Slidy se zapisují pro všechny varianty stejně, mění se jen `"styl"`. Proto je klient uvidí rovnou na svém příběhu a může přeskakovat z jedné do druhé.

1. Zapiš všechny slidy tak, jak je klient poslal, a ke každému přidej jen to, co k němu patří: screenshot k tomu, o čem je, video k odpovědi, předtím a teď k dvojici vět, stav na cestě. Co klient nemá, vynech. Nic nevymýšlej ani nedávej na slide jen proto, aby se varianta ukázala.
2. `"$K" styly "<složka>"` (bez čísel). U každé varianty je úvodní slide a jeden, který jí sedí nejlíp. Screenshoty jsou jen u Ukázek práce a Důkazu. Oranžová poznámka říká, co variantě chybí. Chce-li klient porovnat jeden konkrétní slide, přidej čísla: `styly "<složka>" 1,3`.
3. Obrázek si prohlédni a pošli klientovi. **Navrhni dvě**: jednu, kterou doporučuješ, a jednu jinou. U každé jednou větou proč zrovna u tohohle příběhu. Ostatní vidí na obrázku.
4. Zeptej se zároveň na jednu barvu (výchozí je červená, u Vyprávění se nepoužije).

| Varianta (`styl`) | Kdy ji doporučit | Co potřebuje |
|---|---|---|
| **Čísla** (`cisla`) | velký měřitelný výsledek a jasné kroky | tvrdá čísla |
| **Ukázky práce** (`ukazky`) | je vidět, co jste spolu udělali: web, dokument, jídelníček, plán | 2 a víc screenshotů nebo fotek práce |
| **Cesta** (`cesta`) | výsledek rostl postupně: tržby, kila, počet klientů | číslo na začátku a na konci, fotky |
| **Důkaz** (`dukaz`) | klient sám napsal, co se stalo | screenshot jeho zprávy nebo výsledku |
| **Rozhovor** (`rozhovor`) | klient o tom umí mluvit. Nejsilnější důkaz ze všech | video a časy odpovědí |
| **Předtím a teď** (`predtim`) | změna bez čísel, malý konkrétní střípek | dvojice vět předtím a teď |
| **Popisky** (`popisky`) | dobré fotky s klientem, krátké věty | fotky |
| **Poznámky** (`poznamky`) | rychlý zápis, málo fotek nebo žádné | jen text |
| **Vyprávění** (`vypraveni`) | delší osobní příběh s fotkami | fotky. Místo `vypraveni` jde napsat i `denik`, `kronika`, `album`, `rukopis`, `fotka`, `film` |

Když klient velká čísla nemá, neřeš to jako nedostatek. Malý skutečný výsledek stačí, doporuč Důkaz, Předtím a teď nebo Vyprávění.

Chybí-li materiál k variantě, která by příběhu sedla nejlíp, řekni to jednou větou jako možnost, ne jako podmínku. Třeba: „Kdyby ti klientka nahrála čtyři krátké odpovědi, jde z toho udělat Rozhovor.“ Otázky, které na to stačí: Jak to vypadalo předtím? Čeho ses bála? Co jsme změnili? Co je teď jinak? Co bys vzkázala tomu, kdo váhá?

Po výběru projdi slidy pro vybranou variantu a odeber, co neumí (kontrola to vypíše). Screenshot nech jen tam, kde ho věta na slidu potřebuje. Kde slide funguje i bez něj, dej ho pryč a řekni to klientovi.

### Limitující přesvědčení

Jedna věta, které lidi věří, a proč neplatí. Slidy jdou obvykle takhle: přesvědčení, proč tomu lidi věří, důkaz, co je pravda. Přijde-li vyplněná šablona, její nadpisy (Přesvědčení, Proč tomu věří, Proč to neplatí, Co je pravda) a rady pod nimi na slidy nepatří, jen to, co napsal klient.

Používá varianty z příběhu klienta: `"format": "pripadovka"` a k tomu `"slova": ["Říká se", "Ve skutečnosti"]`. Postup je stejný, přehled všech devíti ukáže `"$K" styly "<složka>"`. Doporuč dvě z těchhle:

| Varianta | Kdy ji doporučit |
|---|---|
| **Předtím a teď** (`predtim`) | výchozí volba. Klient má dvojici vět: čemu lidi věří a jak to je |
| **Popisky** (`popisky`) | má fotky a krátké věty |
| **Poznámky** (`poznamky`) | nemá fotky, píše to jako vzkaz |
| **Důkaz** (`dukaz`) | přesvědčení vyvrací zpráva nebo výsledek jeho klienta |
| **Čísla** (`cisla`) | vyvrací ho jedno silné číslo |
| **Vyprávění** (`vypraveni`) | vyvrací ho jeho vlastní příběh, delší text |

- Přesvědčení je titulní slide, tak jak ho klient napsal, i s uvozovkami. Kruh s portrétem sem nedávej.
- Chybí-li pro Předtím a teď dvojice vět, navrhni ji z vět, které už v textu jsou, a nech si ji schválit. Sám žádnou nepiš.
- Číslo, studii ani citát nedoplňuj. Když důkaz chybí, řekni to a zeptej se na něj.
- „Říká se“ a „Ve skutečnosti“ přidává vzhled. Řekni to klientovi, jdou změnit.
- Chce-li z toho klient radši reel, tenhle nástroj ho neumí. Řekni mu to rovnou.

### Pravda a soukromí u příběhu klienta

- Screenshot, platba, zpráva i citát musí být skutečné a od klienta. **Nikdy žádný nevyráběj, nedokresluj ani nepřepisuj**, ani jako ukázku. Když chybí, slide je bez něj.
- Než pošleš náhled, projdi každý screenshot: příjmení, telefon, e-mail, fotka cizího člověka, zdravotní údaj, částka, kterou klient nejmenoval. Začerni je přes `zakryt` a řekni, co jsi začernil. Pak si slide zvětši a ověř, že pod černou opravdu nic nevykukuje.
- Jednou se zeptej, jestli ten, o kom příběh je, se zveřejněním jména, fotky, zprávy a videa souhlasí. Když neví, nabídni verzi bez jména.
- Slova Předtím, Teď a Poznámky přidává vzhled, ne klient. Řekni mu to, první dvě jdou změnit.

### Rozhovor: jak na videoslidy

Každá odpověď je vlastní slide: nahoře otázka, pod ní video, případně jedna věta z odpovědi. Titulní slide je fotka s výsledkem.

- Video neslyšíš. Řekni si o časy („1:12 až 1:34“), nebo o přepis s časy (Fathom, Zoom, Teams) a úseky navrhni z něj. Navržené úseky dej klientovi odsouhlasit.
- Úsek má mít 10 až 30 vteřin, dovoleno je 3 až 60. Začni rovnou odpovědí, ne otázkou.
- Lidé koukají bez zvuku. Titulky plugin nedělá, proto pod video dej jednu silnou větu, kterou klient v tom úseku opravdu řekl, slovo od slova z přepisu. Patří i do `zadani.txt`.
- V náhledu je místo videa obrázek se šipkou. Před `hotovo` ho nech schválit, pak si hotová videa pusť, nebo klienta požádej, ať je projde.

## 6. Náhled a kontrola

`"$K" nahled "<složka>"` vypíše kontrolu a udělá obrázek všech slidů. Vždycky:

1. **JINÝ TEXT**: liší se od zadání s opravami. Oprav `obsah.js` podle zadání, nikdy naopak. Je-li rozdíl oprava pravopisu, patří i do `opravy.txt`.
2. **PRAVOPIS**: projdi každý řádek PODEZŘELÉ a NEZNÁ SLOVNÍK. Skutečnou chybu oprav v `opravy.txt` i `obsah.js`, jméno, slang nebo správné slovo nech. Slovník pozná jen slova, která neexistují. „Kluci přišly“, „o mě“ místo „o mně“ ani chybějící čárku nenajde, proto si text slidů po něm přečti ještě jednou sám. **OPRAVA je přepsaný text** znamená, žes změnil víc než pravopis: vrať klientova slova.
3. **MIMO SLIDY**: projdi každý řádek. Smí tam zůstat jen nadpisy slidů, poznámky a pokyny. Je-li tam věta z příběhu, zapomněl jsi ji.
4. **NEVEJDE SE / HUSTÝ**: nic nezkracuj. Navrhni klientovi, ve kterém místě slide rozdělit na dva, nebo ubrat fotku. Rozhodne on.
5. **MALÁ FOTKA**: řekni si jednou o originály místo screenshotů nebo náhledů. Když je nemá, pokračuj.
   **CHYBA u videa**: hláška říká, co je špatně (čas mimo video, úsek delší než 60 s, chybějící soubor). Chybí-li nástroje od Applu, spusť `xcode-select --install` a popros klienta, ať instalaci potvrdí.
6. Prohlédni `_system/nahled.png` slide po slidu, **než ho ukážeš klientovi**: je každý obličej celý, nezakrývá ho text ani druhá fotka, dá se všechno přečíst? Uříznutý obličej spravíš přes `vyrez` nastavený přímo na něj. Když jedna fotka zakrývá druhou, prohoď pořadí ve `fotky`, nebo dej slidu `"rozlozeni": "cikcak"`. Text přes obličej řeší jiné `rozlozeni`. Podezřelý slide si zvětši přes `"$K" slide "<složka>" 3`.

Teprve pak ukaž náhled klientovi. Napiš k němu dvě tři věty: co jsi vynechal jako poznámku, co chybí, a ať řekne, co změnit. Připoj celý seznam z řádku OPRAVENO („bylo“ → „je“). Když některou opravu nechce, smaž její řádek v `opravy.txt` a vrať původní znění do `obsah.js`.

## 7. Úpravy

Klient mluví normálně: „na trojku dej jinou fotku“, „pětku bílou“, „větší písmo“, „fotku přes celý slide“. Uprav `obsah.js` a znovu `nahled`. Když změní text, uprav nejdřív `zadani.txt`, nové věty projdi podle kroku 3 a pak uprav `obsah.js`. Změny dělej jen tam, kde o ně řekl.

Po každé úpravě si změněné slidy zase prohlédni, než je ukážeš.

Text je vždy bílý na tmavém a černý na světlém, i ten menší a popisky. Šedý, vybledlý ani průhledný text nedělej, menší důležitost se ukazuje velikostí.

Klient smí kdykoli říct „zkus to jako Důkaz“: změň `styl` a znovu `nahled`.

U Mého příběhu nenabízej logo, barvy, číslování, šipky, rámečky ani filtry. Má vypadat, jako by to člověk složil sám v telefonu. Když si o ně řekne výslovně, vysvětli jednou větou, proč to ubírá na upřímnosti, a nech rozhodnout jeho.

## 8. Hotovo

Až řekne, že je to ono: `"$K" hotovo "<složka>"`. Vyrobí `hotovo/01.png`, `02.png` a dál, seřazené pro Instagram, z videoslidů `.mp4`. Otevři složku (`open "<složka>/hotovo"`) a řekni, ať je do telefonu pošle přes AirDrop a při nahrávání zvolí formát 4:5. Instagram bere nejvýš 20 slidů a fotky s videi jdou v jednom karouselu míchat.
