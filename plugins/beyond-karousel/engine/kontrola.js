// Porovná text na slidech se zadáním klienta (osascript -l JavaScript kontrola.js <projekt> <zprava.json>).
// Hlídá, že na slidech není nic, co klient nenapsal, a ukáže, co ze zadání na slidech není.
// Jediné povolené rozdíly jsou opravy pravopisu v opravy.txt, řádek po řádku: „bylo => je“.
ObjC.import('Foundation'); ObjC.import('AppKit');
function cti(p) { const s = $.NSString.stringWithContentsOfFileEncodingError(p, $.NSUTF8StringEncoding, null); return s.isNil() ? null : ObjC.unwrap(s); }
function norma(s) {
  return s.normalize('NFC').replace(/<br\s*\/?>/gi, ' ').replace(/<\/?[a-z][^>]*>/gi, ' ').replace(/\*\*|==|\\(?=[^\w\s])/g, '')
    .replace(/(^|[^*])\*([^*\n]+?)\*/g, '$1$2').replace(/[\s\u00a0]+/g, ' ').trim();
}
const KLIENT = ['titul', 'ukazky', 'dukaz', 'cesta', 'rozhovor', 'popisky', 'poznamky'];
const PISMENO = /[\p{L}\p{N}]/u;
function vzdalenost(a, b) { // kolik znaků se liší
  let r = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(r[j] + 1, n[j - 1] + 1, r[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); r = n; }
  return r[b.length];
}
function nahradCela(Z, a, b) { // jen celá slova, ať „by“ neopraví „byl“
  let i = 0, n = 0, v = '';
  for (;;) {
    const k = Z.indexOf(a, i); if (k < 0) return { text: v + Z.slice(i), n };
    const pred = k > 0 && PISMENO.test(a[0]) && PISMENO.test(Z[k - 1]), za = PISMENO.test(a[a.length - 1]) && PISMENO.test(Z[k + a.length] || '');
    if (pred || za) { v += Z.slice(i, k + 1); i = k + 1; } else { v += Z.slice(i, k) + b; i = k + a.length; n++; }
  }
}
function pouzijOpravy(Z, txt, out) {
  let zle = 0; const hotove = [];
  txt.split('\n').map(r => r.trim()).filter(r => r && r[0] !== '#').forEach(r => {
    const d = r.split(/\s*=>\s*/), a = norma(d[0]), b = norma(d[1] || '');
    if (d.length !== 2 || !a || !b || a === b) { zle++; out.push('OPRAVA má špatný zápis, patří „bylo => je“: ' + r); return; }
    if (vzdalenost(a, b) > Math.max(4, Math.ceil(a.length * .3))) { zle++; out.push('OPRAVA je přepsaný text, ne pravopis, vrať klientova slova: „' + a + '“ => „' + b + '“'); return; }
    const v = nahradCela(Z, a, b); if (!v.n) { zle++; out.push('OPRAVA nesedí, v zadání není: „' + a + '“'); return; }
    Z = v.text; hotove.push('  - „' + a + '“ → „' + b + '“');
  });
  if (hotove.length) { out.push('OPRAVENO ' + hotove.length + '× (celý seznam ukaž klientovi):'); hotove.forEach(x => out.push(x)); }
  return { Z, zle };
}
const ZKRATKY = /(^|[^\p{L}])(např|tzv|atd|apod|tj|resp|popř|cca|č|str|hod|min|r|sv|st|ml|dr|ing|mgr|bc|kč|tis|mil|mld|p|s|vs)\.$/iu;
function podezrele(t) { // co se dá poznat bez rozumění větě
  const v = [], h = (re, proc) => { let m; while ((m = re.exec(t))) { if (proc === 'malé písmeno po tečce' && ZKRATKY.test(t.slice(0, m.index + 1))) continue; v.push('„' + t.slice(Math.max(0, m.index - 14), m.index + m[0].length + 14).replace(/\n/g, ' ').trim() + '“ ' + proc); } };
  h(/(?:^|[^.])\.\.(?!\.)/g, 'dvě tečky'); h(/ [,.;:!?](?!\.)/g, 'mezera před znaménkem'); h(/[,;!?]\p{L}|\p{Ll}\.\p{Lu}/gu, 'chybí mezera');
  h(/[.!?] \p{Ll}/gu, 'malé písmeno po tečce'); h(/(?:^| )(\p{L}+) \1(?= |[,.!?]|$)/giu, 'slovo dvakrát'); h(/\d(?:ti|mi|ma)(?!\p{L})/gu, 'koncovka za číslem'); h(/\p{L} …\p{L}/gu, 'zbytek po úpravě?'); h(/"/g, 'rovné uvozovky');
  return v;
}
function neznama(t) { // český slovník z macOS
  const c = $.NSSpellChecker.sharedSpellChecker, cs = $('cs'), ns = $(t), v = []; let i = 0;
  for (let n = 0; n < 400 && i < t.length; n++) {
    const r = c.checkSpellingOfStringStartingAtLanguageWrapInSpellDocumentWithTagWordCount(ns, i, cs, false, 0, null), k = Number(r.location), d = Number(r.length);
    if (!d || k >= t.length) break; i = k + d; const w = t.slice(k, i);
    const g = c.guessesForWordRangeInStringLanguageInSpellDocumentWithTag($.NSMakeRange(0, w.length), $(w), cs, 0), navrh = g.isNil() ? [] : ObjC.deepUnwrap(g).slice(0, 2);
    v.push(w + (navrh.length ? ' (' + navrh.join(', ') + '?)' : ''));
  }
  return v;
}
function pravopis(slidy, out) {
  const slov = slidy.join(' ').split(/\s+/).length; let N = [];
  slidy.forEach((t, i) => podezrele(t).forEach(x => out.push('PODEZŘELÉ slide ' + (i + 1) + ': ' + x)));
  try { if (ObjC.deepUnwrap($.NSSpellChecker.sharedSpellChecker.availableLanguages).indexOf('cs') < 0) throw 0; N = slidy.map(neznama); }
  catch (e) { out.push('SLOVNÍK na tomhle Macu češtinu nemá, projdi překlepy očima'); return; }
  const kolik = N.reduce((s, x) => s + x.length, 0); if (kolik > 8 && kolik > slov * .2) { out.push('SLOVNÍK přeskočen, text nejspíš není česky, projdi překlepy očima'); return; }
  N.forEach((x, i) => { if (x.length) out.push('NEZNÁ SLOVNÍK slide ' + (i + 1) + ': ' + Array.from(new Set(x)).join(', ')); });
}
function run(a) {
  const proj = a[0], out = []; let zle = 0;
  const syr = cti(proj + '/obsah.js'); if (!syr) return 'CHYBA: chybí obsah.js';
  let K; try { K = JSON.parse(syr.replace(/^[\s\S]*?window\.KAROUSEL\s*=\s*/, '').replace(/;\s*$/, '')); } catch (e) { return 'CHYBA: obsah.js není platný JSON (' + e.message + ')'; }
  const zad = cti(proj + '/zadani.txt');
  if (!zad || !zad.trim()) { out.push('CHYBA: chybí zadani.txt s původním textem klienta, nejde ověřit, že text sedí'); zle++; }
  else {
    let Z = norma(zad); const op = cti(proj + '/opravy.txt'), slidy = [];
    if (op === null) { zle++; out.push('CHYBA: chybí opravy.txt, zkontroluj pravopis a zapiš do něj opravy (když žádné nejsou, stačí řádek „# bez oprav“)'); }
    else { const r = pouzijOpravy(Z, op, out); Z = r.Z; zle += r.zle; }
    let zbytek = Z;
    K.slidy.forEach((s, i) => {
      const t = [], bloky = s.bloky && (!s.text || (K.styl || 'cisla') === 'cisla'); // stejně jako engine: Čísla berou bloky, ostatní varianty text
      if (!bloky) (s.text || []).forEach(p => t.push(typeof p === 'string' ? p : p.t));
      if (i === 0 && K.cesta) t.push(String(K.cesta.od), String(K.cesta.do)); if (s.stav != null) t.push(String(s.stav)); if (s.kruh && s.kruh.t) t.push(s.kruh.t);
      if (bloky) s.bloky.forEach(b => { if (b.t && !b.vlastni) t.push(b.t); (b.polozky || []).forEach(p => { if (typeof p === 'string') t.push(p); else ['t', 'h', 'p'].forEach(k => p[k] && t.push(p[k])); }); });
      slidy.push(t.filter(Boolean).map(norma).join('\n'));
      t.filter(x => x && x.trim()).forEach(x => {
        const n = norma(x);
        if (Z.indexOf(n) < 0) { zle++; out.push('JINÝ TEXT než v zadání po opravách, slide ' + (i + 1) + ': „' + n.slice(0, 110) + (n.length > 110 ? '…' : '') + '“'); }
        else { const k = zbytek.indexOf(n); if (k >= 0) zbytek = zbytek.slice(0, k) + ' ¦ ' + zbytek.slice(k + n.length); }
      });
    });
    pravopis(slidy, out);
    const kusy = zbytek.split('¦').map(x => x.trim()).filter(x => x.replace(/[^\p{L}\p{N}]/gu, '').length > 2);
    if (kusy.length) { out.push('MIMO SLIDY zůstalo ze zadání (musí to být jen poznámky a nadpisy slidů):'); kusy.forEach(x => out.push('  - ' + x.slice(0, 1500) + (x.length > 1500 ? '… (+' + (x.length - 1500) + ' znaků, dočti v zadani.txt)' : ''))); }
  }
  const zp = a[1] ? cti(a[1]) : null;
  if (zp) {
    let R; try { R = JSON.parse(zp); } catch (e) { return out.concat('CHYBA: náhled se nepodařilo změřit').join('\n') + '\nVYSLEDEK: 1'; }
    R.chyby.forEach(c => { zle++; out.push('CHYBA: ' + c); });
    R.slidy.forEach(s => {
      if (s.presahuje) { zle++; out.push('NEVEJDE SE slide ' + s.slide + ': text přesahuje o ' + Math.ceil(s.presahuje * 100) + ' %'); }
      else if (s.pismo && s.pismo < (KLIENT.indexOf(s.rozlozeni) < 0 ? 32 : 38) && s.rozlozeni !== 'bloky') out.push('HUSTÝ slide ' + s.slide + ': text se vejde, ale písmo má jen ' + s.pismo + ' px a na mobilu bude drobné, nabídni rozdělení na dva');
      s.fotky.filter(f => f.zvetseni > 1.7).forEach(f => out.push('MALÁ FOTKA slide ' + s.slide + ': ' + f.f + ' je zvětšená ' + f.zvetseni + '×, bude rozmazaná, chtěj originál'));
    });
    const p = R.slidy.map(s => s.pismo).filter(Boolean); if (p.length) out.push('Slidů ' + R.slidu + ', písmo ' + Math.min.apply(null, p) + ' až ' + Math.max.apply(null, p) + ' px, rozložení: ' + R.slidy.map(s => s.slide + ' ' + s.rozlozeni).join(', '));
    if (R.slidu > 20) { zle++; out.push('CHYBA: Instagram bere nejvýš 20 slidů, tady je ' + R.slidu); }
  }
  return out.concat('VYSLEDEK: ' + (zle ? 1 : 0)).join('\n');
}
