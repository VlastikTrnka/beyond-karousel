---
name: karousel
description: Vyrobí karousel na Instagram z hotového textu a fotek a vydá PNG 1080x1350. Umí Můj příběh (syrový, bez brandu, šest stylů na výběr), případovku klienta a podcastový karousel. Text nepřepisuje, jen v něm opraví překlepy a pravopis, jinak řeší vzhled a rozmístění fotek. Použij, když někdo napíše /karousel, "udělej karousel", "karusel", "carousel", "můj příběh post", "zpracuj příběh do slidů", "případovka do karouselu", "podcastový karousel", nebo pošle text rozdělený na slidy, případně odkaz na Notion se slidy, a chce z něj obrázky.
---

# Karousel

Klient dodá text slidů a fotky. Ty z toho uděláš hotové obrázky. Mluv česky, krátce a bez technických slov: klient nemusí vědět nic o souborech, kódu ani příkazech.

**Slova jsou klientova, pravopis hlídáš ty.** Nepřepisuj, nezkracuj, nepřidávej hook, výzvu ani čísla slidů. Jediné, co v textu měníš, jsou překlepy a pravopisné chyby (krok 3). Na slidu nesmí zůstat ani jedna, a klient vždycky uvidí seznam toho, co jsi opravil.

Nástroj: `K="${CLAUDE_PLUGIN_ROOT}/engine/karousel.sh"` (kdyby cesta nebyla doplněná, je to `engine/karousel.sh` dvě úrovně nad složkou tohoto skillu). Zápis slidů popisuje [reference/obsah.md](reference/obsah.md), přečti ho před krokem 4.

## 0. Když klient nic nepřiložil

Napiš mu jen tohle a počkej:

> Pošli mi text rozdělený na slidy a k tomu fotky (přetáhni je sem, nebo napiš, v jaké jsou složce). Ke každému slidu můžeš připsat, jakou chceš fotku nebo pozadí, stačí normálně do závorky: „(foto: já v kuchyni, černé pozadí)“. Co z toho bude: **Můj příběh**, **případovka klienta**, nebo **podcast**?

Co už víš, na to se neptej. Osobní příběh v první osobě je Můj příběh, výsledky a kroky klienta jsou případovka, dvojice krátkých titulků k záběrům z rozhovoru jsou podcast.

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
| závorka, která mluví ke čtenáři („nečti to povýšeně“) | text, patří na slide |
| barva nebo zvýraznění od toho, kdo text upravoval | ignoruj, je to značka úprav |

**Odstavce:** jsou-li mezi odstavci prázdné řádky, je samotné zalomení řádku `\n` uvnitř odstavce. Když prázdné řádky nejsou, je každý řádek odstavec, jen řádek končící dvojtečkou spoj přes `\n` s tím dalším.

Je-li na stránce víc verzí textu, ber tu poslední upravenou. Nejasnosti posbírej a zeptej se na ně **jednou, najednou**, ještě než začneš stavět. Když je všechno jasné, neptej se.

## 2. Založ karousel a fotky

```
"$K" novy "Petra příběh"          # vypíše složku karouselu
"$K" fotky "<složka>" <soubory nebo složky s fotkami>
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

## 5. Nech vybrat styl (jen Můj příběh)

`"$K" styly "<složka>" 1,4` udělá obrázek s úvodním slidem a jedním dalším ve všech šesti stylech. Za čtyřku dosaď typický slide s fotkou a delším textem. Obrázek si prohlédni, pošli ho klientovi (SendUserFile, když ho máš, jinak `open`) a zeptej se, který chce. Doporuč jeden a jednou větou proč:

- **Deník**: tučný text a fotky rozházené kolem. Když má víc slidů dvě a více fotek.
- **Kronika**: obyčejný text a velké fotky. Příběh po letech, letopočet na vlastním řádku dostane štítek.
- **Album**: jedna fotka, první věta jako nadpis, pod ní text. Nejčitelnější. Když má většina slidů jednu fotku, doporuč tenhle.
- **Rukopis**: psané rukou přes ztmavenou fotku. Nejosobnější, kratší texty.
- **Fotka**: fotka přes celý slide, text dole. Silné fotky, krátké texty.
- **Film**: fotka jako okénko, pár slov na střed. Jen pro velmi krátké texty.

Řekne-li klient styl předem, výběr přeskoč. Případovka má jeden vzhled, zeptej se jen na jednu barvu (výchozí je červená). Podcast nemá co vybírat.

## 6. Náhled a kontrola

`"$K" nahled "<složka>"` vypíše kontrolu a udělá obrázek všech slidů. Vždycky:

1. **JINÝ TEXT**: liší se od zadání s opravami. Oprav `obsah.js` podle zadání, nikdy naopak. Je-li rozdíl oprava pravopisu, patří i do `opravy.txt`.
2. **PRAVOPIS**: projdi každý řádek PODEZŘELÉ a NEZNÁ SLOVNÍK. Skutečnou chybu oprav v `opravy.txt` i `obsah.js`, jméno, slang nebo správné slovo nech. Slovník pozná jen slova, která neexistují. „Kluci přišly“, „o mě“ místo „o mně“ ani chybějící čárku nenajde, proto si text slidů po něm přečti ještě jednou sám. **OPRAVA je přepsaný text** znamená, žes změnil víc než pravopis: vrať klientova slova.
3. **MIMO SLIDY**: projdi každý řádek. Smí tam zůstat jen nadpisy slidů, poznámky a pokyny. Je-li tam věta z příběhu, zapomněl jsi ji.
4. **NEVEJDE SE / HUSTÝ**: nic nezkracuj. Navrhni klientovi, ve kterém místě slide rozdělit na dva, nebo ubrat fotku. Rozhodne on.
5. **MALÁ FOTKA**: řekni si jednou o originály místo screenshotů nebo náhledů. Když je nemá, pokračuj.
6. Prohlédni `_system/nahled.png` slide po slidu, **než ho ukážeš klientovi**: je každý obličej celý, nezakrývá ho text ani druhá fotka, dá se všechno přečíst? Uříznutý obličej spravíš přes `vyrez` nastavený přímo na něj. Když jedna fotka zakrývá druhou, prohoď pořadí ve `fotky`, nebo dej slidu `"rozlozeni": "cikcak"`. Text přes obličej řeší jiné `rozlozeni`. Podezřelý slide si zvětši přes `"$K" slide "<složka>" 3`.

Teprve pak ukaž náhled klientovi. Napiš k němu dvě tři věty: co jsi vynechal jako poznámku, co chybí, a ať řekne, co změnit. Připoj celý seznam z řádku OPRAVENO („bylo“ → „je“). Když některou opravu nechce, smaž její řádek v `opravy.txt` a vrať původní znění do `obsah.js`.

## 7. Úpravy

Klient mluví normálně: „na trojku dej jinou fotku“, „pětku bílou“, „větší písmo“, „fotku přes celý slide“. Uprav `obsah.js` a znovu `nahled`. Když změní text, uprav nejdřív `zadani.txt`, nové věty projdi podle kroku 3 a pak uprav `obsah.js`. Změny dělej jen tam, kde o ně řekl.

Po každé úpravě si změněné slidy zase prohlédni, než je ukážeš.

U Mého příběhu nenabízej logo, barvy, číslování, šipky, rámečky ani filtry. Má vypadat, jako by to člověk složil sám v telefonu. Když si o ně řekne výslovně, vysvětli jednou větou, proč to ubírá na upřímnosti, a nech rozhodnout jeho.

## 8. Hotovo

Až řekne, že je to ono: `"$K" hotovo "<složka>"`. Vyrobí `hotovo/01.png`, `02.png` a dál, seřazené pro Instagram. Otevři složku (`open "<složka>/hotovo"`) a řekni, ať je do telefonu pošle přes AirDrop a při nahrávání zvolí formát 4:5. Instagram bere nejvýš 20 slidů.
