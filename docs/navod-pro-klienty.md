# Karousel z tvého textu a fotek

Pošleš text rozdělený na slidy a fotky. Vybereš styl podle obrázku. Dostaneš hotové slidy na Instagram.

## Instalace (jednou, na Macu)

Potřebuješ Mac, placený Claude (Pro nebo vyšší) a Google Chrome. Otevři aplikaci Claude, přepni se na **Code** a vlož tohle:

```txt
Nainstaluj mi plugin na karousely. Spusť `claude plugin marketplace add VlastikTrnka/beyond-karousel` a pak `claude plugin install beyond-karousel@beyond-karousel`. Když příkaz claude neexistuje, použij místo něj "$CLAUDE_CODE_EXECPATH". Přes `plugin details beyond-karousel@beyond-karousel` ověř, že je tam skill karousel, a zkontroluj, že mám nainstalovaný Google Chrome. Nakonec mi napiš, jestli je všechno v pořádku, a ať zavřu a znovu otevřu Claude a v nové konverzaci napíšu „udělej mi karousel“.
```

Když Claude požádá o povolení něco spustit, povol to. Když Mac nabídne instalaci „nástrojů příkazového řádku“, potvrď ji a prompt vlož znovu.

## Jak na to

1. V nové konverzaci v části **Code** napiš „udělej mi karousel“ (nebo `/beyond-karousel:karousel`).
2. Vlož text rozdělený na slidy a přetáhni fotky, u příběhu klienta i screenshoty nebo video. Nebo pošli odkaz na Notion a napiš, v jaké složce fotky máš.
3. Vyber styl z obrázku.
4. Řekni, co změnit: „na trojku dej jinou fotku“, „pětku bílou“, „větší písmo“.
5. Napiš „hotovo“. Otevře se složka s hotovými slidy, pošli si je do telefonu přes AirDrop.

## Vzor textu

Poznámky k fotkám a vzhledu piš do závorky k číslu slidu. Na slide se nedostanou.

```txt
Slide 1 (foto: já v kuchyni, přes celý slide)
Deset let jsem vařila pro cizí.
Menším: Tohle je příběh o tom, proč jsem přestala.

Slide 2 (foto: první den v práci)
První směna začínala v pět ráno.

Bylo mi devatenáct a bála jsem se zeptat.

Slide 3 (bez fotky, bílé pozadí)
Pak přišla zima a já dala výpověď.
```

## Příběh klienta

Stejný text ti Claude ukáže v devíti variantách a doporučí ti dvě. Nemusíš mít všechno, vyber si podle toho, co máš:

| Máš | Sedne ti |
|---|---|
| velká čísla a jasné kroky | Čísla |
| screenshoty toho, co jste spolu udělali | Ukázky práce |
| číslo na začátku a na konci a fotky | Cesta |
| zprávu, kterou ti klient napsal | Důkaz |
| video, kde klient odpovídá na otázky | Rozhovor |
| změnu, která se nedá spočítat | Předtím a teď |
| dobré fotky a krátké věty | Popisky |
| jen text | Poznámky |
| delší příběh s fotkami | Vyprávění |

**Rozhovor s klientem:** nahrajte si krátký hovor a zeptej se: Jak to vypadalo předtím? Čeho ses bál? Co jsme změnili? Co je teď jinak? Co bys vzkázal tomu, kdo váhá? Pak pošli video a napiš časy odpovědí, třeba „Čeho se bál: 1:12 až 1:34“. Jedna odpověď má mít 10 až 30 vteřin.

**Screenshoty posílej jen skutečné** a měj od klienta souhlas. Jména a telefony ti Claude začerní.

## Limitující přesvědčení

Příspěvek, který rozbije větu, kvůli které lidi nezačnou. Napiš čtyři věci: co si lidi říkají, proč tomu věří, důkaz, že to neplatí, a co je pravda. Claude ti ukáže stejné varianty jako u příběhu klienta. Nejčastěji sedne **Předtím a teď**: nahoře „Říká se“, dole „Ve skutečnosti“. Bez fotek vezmi **Poznámky**, s fotkami **Popisky**.

## Co je dobré vědět

- **Text ti nikdo nepřepíše.** Claude opraví jen překlepy a pravopis a ukáže ti seznam, co změnil. Slova a věty zůstanou tvoje. Když některou opravu nechceš, řekni a vrátí ji.
- **Fotky posílej v originále**, ne jako screenshot fotky. Ty z iPhonu se převedou samy.
- **Dlouhý text** se zmenší, aby se vešel. Když by byl moc drobný, Claude navrhne rozdělit slide na dva.
- Instagram bere nejvýš 20 slidů.

## Aktualizace

Když vyjde nová verze, vlož do Claude tohle:

```txt
Aktualizuj mi plugin na karousely. Spusť `claude plugin marketplace update beyond-karousel` a pak `claude plugin update beyond-karousel@beyond-karousel`. Když příkaz claude neexistuje, použij místo něj "$CLAUDE_CODE_EXECPATH". Pak mi napiš, ať Claude zavřu a znovu otevřu.
```
