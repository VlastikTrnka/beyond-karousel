#!/bin/bash
# Karousel: založení projektu, fotky, náhledy a PNG. Potřebuje jen Mac a Chrome (nebo Edge, Brave, Chromium).
#   karousel.sh novy <jmeno>                 založí ~/Documents/karousely/<jmeno> a vypíše cestu
#   karousel.sh fotky <projekt> <co...>      přidá fotky, screenshoty a videa ze souborů a složek (HEIC převede) a udělá přehled
#   karousel.sh styly <projekt> [1,4]        vybrané slidy ve všech stylech na jednom obrázku; u případovky bez čísel vybere ke každé variantě slide, který jí sedí
#   karousel.sh nahled <projekt>             zkontroluje text, pravopis a místo, udělá obrázek všech slidů
#   karousel.sh slide <projekt> <cislo>      jeden slide v plné velikosti
#   karousel.sh hotovo <projekt>             PNG 1080x1350 do složky hotovo, z videoslidů MP4
set -u
TU="$(cd "$(dirname "$0")" && pwd)"; KAM="${KAROUSELY:-$HOME/Documents/karousely}"
konec() { echo "CHYBA: $*" >&2; exit 1; }
najdi_chrome() {
  local a b
  for a in "Google Chrome" "Microsoft Edge" "Brave Browser" "Chromium"; do for b in "/Applications" "$HOME/Applications"; do
    [ -x "$b/$a.app/Contents/MacOS/$a" ] && { echo "$b/$a.app/Contents/MacOS/$a"; return 0; }; done; done; return 1
}
CH="$(najdi_chrome)" || konec "chybí Google Chrome, nainstaluj ho z google.com/chrome a zkus to znovu"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
adresa() { osascript -l JavaScript -e 'function run(a){return $.NSURL.fileURLWithPath(a[0]).absoluteString.js}' "$1/index.html"; }
fotka() { # adresa vystup sirka vyska [prepinac]; Chrome po vyfocení občas visí, proto hlídač
  local prof; prof="$(mktemp -d "$TMP/p.XXXX")"; rm -f "$2"
  "$CH" --headless=new --disable-gpu --hide-scrollbars --no-first-run --no-default-browser-check --allow-file-access-from-files --user-data-dir="$prof" --force-device-scale-factor=1 ${5:-} \
    --window-size="$3,$4" --virtual-time-budget=20000 --screenshot="$2" "$1" >/dev/null 2>&1 & local pid=$! i=0
  while kill -0 $pid 2>/dev/null; do i=$((i+1)); [ $i -gt 240 ] && kill $pid 2>/dev/null; sleep .25; done
  [ -s "$2" ]
}
projekt() { [ -n "${1:-}" ] && [ -d "$1/_system" ] || konec "tohle není složka karouselu: ${1:-}"; P="$(cd "$1" && pwd)"; URL="$(adresa "$P")"; cp "$TU/engine.js" "$TU/styl.css" "$P/_system/"; }
pocet() { grep -c . <<<"$(osascript -l JavaScript -e 'ObjC.import("Foundation");function run(a){const s=$.NSString.stringWithContentsOfFileEncodingError(a[0],4,null).js;return JSON.parse(s.replace(/^[\s\S]*?window\.KAROUSEL\s*=\s*/,"").replace(/;\s*$/,"")).slidy.map((x,i)=>i+1).join("\n")}' "$P/obsah.js" 2>/dev/null)"; }
ma_video() { grep -q '"video"[[:space:]]*:' "$P/obsah.js" 2>/dev/null; }
video() { xcode-select -p >/dev/null 2>&1 || { echo "CHYBA: na videoslidy chybí nástroje od Applu. Spusť xcode-select --install, potvrď instalaci a zkus to znovu"; return 1; }
  swift "$TU/video.swift" "$@" 2>"$TMP/swift.txt"; local v=$?; [ $v -ne 0 ] && grep -m3 'error:' "$TMP/swift.txt" | sed 's/^/CHYBA videa: /'; return $v; }
zkontroluj() {
  local vz=0; if ma_video; then video snimky "$P" || vz=1; fi
  local prof; prof="$(mktemp -d "$TMP/k.XXXX")"
  "$CH" --headless=new --disable-gpu --no-first-run --user-data-dir="$prof" --window-size=1800,1400 --virtual-time-budget=30000 --dump-dom "$URL" 2>/dev/null >"$TMP/dom.html"
  perl -0ne 'print $1 if /ZPRAVA>>(\{.*?\})<<ZPRAVA/s' "$TMP/dom.html" >"$TMP/zprava.json"
  osascript -l JavaScript "$TU/kontrola.js" "$P" "$TMP/zprava.json" | tee "$TMP/v.txt" | grep -v '^VYSLEDEK'; grep -q '^VYSLEDEK: 0' "$TMP/v.txt" && [ $vz -eq 0 ]
}
case "${1:-}" in
novy) J="$(perl -CSAD -MUnicode::Normalize -e '$_=lc NFD($ARGV[0]);s/\pM//g;s/[^a-z0-9]+/-/g;s/^-|-$//g;print' "${2:-karousel}")"; J="${J:-karousel}"; D="$KAM/$J"; n=2; while [ -e "$D" ]; do D="$KAM/$J-$n"; n=$((n+1)); done
  mkdir -p "$D/fotky" "$D/_system" && cp "$TU/index.html" "$D/" && cp "$TU/engine.js" "$TU/styl.css" "$D/_system/" && echo 'window.FOTKY = [];' >"$D/_system/fotky.js" || konec "nejde založit $D"; echo "$D";;
fotky) projekt "${2:-}"; shift 2; pridano=0; preskoc=0
  while IFS= read -r -d '' f; do b="$(basename "$f")"; j="${b%.*}"; e="$(echo "${b##*.}" | tr 'A-Z' 'a-z')"
    case "$e" in heic|heif|tif|tiff|webp|avif|dng) sips -s format jpeg -s formatOptions 92 -Z 3000 "$f" --out "$P/fotky/$j.jpg" >/dev/null 2>&1 && pridano=$((pridano+1)) || { echo "nejde převést: $b"; preskoc=$((preskoc+1)); };;
      jpg|jpeg|png) cp "$f" "$P/fotky/$b" && pridano=$((pridano+1));;
      mp4|mov|m4v) mkdir -p "$P/videa"; { cp -c "$f" "$P/videa/$b" 2>/dev/null || cp "$f" "$P/videa/$b"; } && echo "video: $b";; esac
  done < <(for x in "$@"; do if [ -e "$x" ]; then find "$x" -type f ! -name '.*' -print0; else echo "nenašel jsem: $x" >&2; fi; done)
  osascript -l JavaScript -e 'ObjC.import("Foundation");function run(a){const l=ObjC.deepUnwrap($.NSFileManager.defaultManager.contentsOfDirectoryAtPathError(a[0]+"/fotky",null)).filter(f=>/\.(jpe?g|png)$/i.test(f)).sort((x,y)=>x.localeCompare(y,"cs",{numeric:true}));$("window.FOTKY = "+JSON.stringify(l)+";\n").writeToFileAtomicallyEncodingError(a[0]+"/_system/fotky.js",true,4,null);return l.join("\n")}' "$P" >"$TMP/seznam"
  N=$(grep -c . "$TMP/seznam"); echo "přidáno $pridano, celkem $N"; [ "$N" -gt 0 ] || { [ -d "$P/videa" ] && exit 0; exit 1; }
  R=$(( (N + 6) / 7 )); fotka "$URL?fotky=1" "$P/_system/prehled-fotek.png" 1880 $((R*290+60)) && echo "$P/_system/prehled-fotek.png";;
styly) projekt "${2:-}"; S="${3:-1}"; [ -z "${3:-}" ] && grep -q '"format"[[:space:]]*:[[:space:]]*"pripadovka"' "$P/obsah.js" && S=auto; n=$(awk -F, '{print NF}' <<<"$S"); [ "$S" = auto ] && n=2; sir=$((n*334)); sl=3; [ "$n" -ge 3 ] && sl=2; k=6; grep -q '"format"[[:space:]]*:[[:space:]]*"pripadovka"' "$P/obsah.js" && k=9; rad=$(((k+sl-1)/sl)); ma_video && video snimky "$P"
  fotka "$URL?styly=1&slidy=$S" "$P/_system/styly.png" $((sl*(sir+26)+50)) $((rad*492+46)) && echo "$P/_system/styly.png" || konec "nepodařilo se vyfotit styly";;
nahled) projekt "${2:-}"; zkontroluj; V=$?; N=$(pocet); fotka "$URL" "$P/_system/nahled.png" 1800 $(( ((N+4)/5)*466+50 )) && echo "$P/_system/nahled.png"; exit $V;;
slide) projekt "${2:-}"; ma_video && video snimky "$P"; fotka "$URL?slide=${3:-1}" "$P/_system/slide-${3:-1}.png" 1080 1350 && echo "$P/_system/slide-${3:-1}.png" || konec "nepodařilo se vyfotit slide";;
hotovo) projekt "${2:-}"; zkontroluj || konec "nejdřív oprav, co je výš, obrázky jsem nevyrobil"; N=$(pocet); rm -rf "$P/hotovo"; mkdir -p "$P/hotovo" "$TMP/masky"
  VI=" $(osascript -l JavaScript -e 'ObjC.import("Foundation");function run(a){return JSON.parse($.NSString.stringWithContentsOfFileEncodingError(a[0],4,null).js).slidy.filter(s=>s.video).map(s=>s.slide).join(" ")}' "$TMP/zprava.json") "
  for i in $(seq 1 "$N"); do J="$(printf %02d "$i")"
    if [ "${VI/ $i /}" != "$VI" ]; then fotka "$URL?slide=$i&maska=1" "$TMP/masky/$J.png" 1080 1350 --default-background-color=00000000 & else fotka "$URL?slide=$i" "$P/hotovo/$J.png" 1080 1350 & fi
    [ $((i%5)) -eq 0 ] && wait; done; wait
  if [ -n "${VI// /}" ]; then video slidy "$P" "$TMP/zprava.json" "$TMP/masky" || konec "videoslidy se nevyrobily, oprav, co je výš"; fi
  M=$(ls "$P/hotovo" | grep -cE '\.(png|mp4)$'); [ "$M" -eq "$N" ] || konec "vyrobilo se $M z $N slidů, spusť to znovu"; echo "hotovo: $M slidů v $P/hotovo (videí: $(ls "$P/hotovo" | grep -c mp4))";;
*) sed -n '2,8p' "$0"; exit 1;;
esac
