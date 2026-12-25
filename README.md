# beyond / karousel

Plugin pro Claude Code, který z hotového textu, fotek, screenshotů a videa vyrobí karousel na Instagram (1080×1350, obrázky PNG a videoslidy MP4). Text nepřepisuje, jen v něm opraví překlepy a pravopis a ukáže seznam oprav.

- **Můj příběh**: syrový, bez brandu, šest stylů: Deník, Kronika, Album, Rukopis, Fotka, Film
- **Příběh klienta**: devět variant na stejném textu: Čísla, Ukázky práce, Cesta, Důkaz, Rozhovor (videoslidy), Předtím a teď, Popisky, Poznámky, Vyprávění
- **Limitující přesvědčení**: varianty z příběhu klienta, dvě poloviny „Říká se“ a „Ve skutečnosti“
- **Podcast**: dva záběry s titulky na slide

Potřebuje Mac, Claude Code a Google Chrome (nebo Edge, Brave, Chromium). Nic dalšího se neinstaluje a písma jsou systémová. Videoslidy navíc používají nástroje příkazového řádku od Applu, které má každý, kdo si plugin nainstaloval přes git.

Návod pro klienty: [docs/navod-pro-klienty.md](docs/navod-pro-klienty.md)

## Jak je to postavené

| Kde | Co |
|---|---|
| `plugins/beyond-karousel/skills/karousel/SKILL.md` | postup, podle kterého Claude klienta vede |
| `…/skills/karousel/reference/obsah.md` | zápis slidů |
| `…/engine/engine.js` | skládá slidy, hledá největší písmo a rozložení, do kterého se text vejde |
| `…/engine/video.swift` | videoslidy: vystřihne úsek a vloží ho pod slide, bez instalace dalších programů |
| `…/engine/styl.css` | písma, barvy a vzhled jednotlivých stylů |
| `…/engine/karousel.sh` | příkazy: novy, fotky, styly, nahled, slide, hotovo |
| `…/engine/kontrola.js` | porovná text na slidech se zadáním slovo od slova (povolí jen opravy z `opravy.txt`) a hledá překlepy českým slovníkem z macOS |

Karousely se ukládají do `~/Documents/karousely`.
