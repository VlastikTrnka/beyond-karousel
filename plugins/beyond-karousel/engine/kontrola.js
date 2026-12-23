// Porovná text na slidech se zadáním klienta (osascript -l JavaScript kontrola.js <projekt> <zprava.json>).
// Hlídá, že na slidech není nic, co klient nenapsal, a ukáže, co ze zadání na slidech není.
ObjC.import('Foundation');
function cti(p) { const s = $.NSString.stringWithContentsOfFileEncodingError(p, $.NSUTF8StringEncoding, null); return s.isNil() ? null : ObjC.unwrap(s); }
function norma(s) {
  return s.normalize('NFC').replace(/<br\s*\/?>/gi, ' ').replace(/<\/?[a-z][^>]*>/gi, ' ').replace(/\*\*|==|\\(?=[^\w\s])/g, '')
    .replace(/(^|[^*])\*([^*\n]+?)\*/g, '$1$2').replace(/[\s\u00a0]+/g, ' ').trim();
}
function run(a) {
  const proj = a[0], out = []; let zle = 0;
  const syr = cti(proj + '/obsah.js'); if (!syr) return 'CHYBA: chybí obsah.js';
  let K; try { K = JSON.parse(syr.replace(/^[\s\S]*?window\.KAROUSEL\s*=\s*/, '').replace(/;\s*$/, '')); } catch (e) { return 'CHYBA: obsah.js není platný JSON (' + e.message + ')'; }
  const zad = cti(proj + '/zadani.txt');
  if (!zad || !zad.trim()) { out.push('CHYBA: chybí zadani.txt s původním textem klienta, nejde ověřit, že text sedí'); zle++; }
  else {
    const Z = norma(zad); let zbytek = Z;
    K.slidy.forEach((s, i) => {
      const t = [];
      (s.text || []).forEach(p => t.push(typeof p === 'string' ? p : p.t));
      (s.bloky || []).forEach(b => { if (b.t && !b.vlastni) t.push(b.t); (b.polozky || []).forEach(p => { if (typeof p === 'string') t.push(p); else ['t', 'h', 'p'].forEach(k => p[k] && t.push(p[k])); }); });
      t.filter(x => x && x.trim()).forEach(x => {
        const n = norma(x);
        if (Z.indexOf(n) < 0) { zle++; out.push('JINÝ TEXT než v zadání, slide ' + (i + 1) + ': „' + n.slice(0, 110) + (n.length > 110 ? '…' : '') + '“'); }
        else { const k = zbytek.indexOf(n); if (k >= 0) zbytek = zbytek.slice(0, k) + ' ¦ ' + zbytek.slice(k + n.length); }
      });
    });
    const kusy = zbytek.split('¦').map(x => x.trim()).filter(x => x.replace(/[^\p{L}\p{N}]/gu, '').length > 2);
    if (kusy.length) { out.push('MIMO SLIDY zůstalo ze zadání (musí to být jen poznámky a nadpisy slidů):'); kusy.forEach(x => out.push('  - ' + x.slice(0, 1500) + (x.length > 1500 ? '… (+' + (x.length - 1500) + ' znaků, dočti v zadani.txt)' : ''))); }
  }
  const zp = a[1] ? cti(a[1]) : null;
  if (zp) {
    let R; try { R = JSON.parse(zp); } catch (e) { return out.concat('CHYBA: náhled se nepodařilo změřit').join('\n') + '\nVYSLEDEK: 1'; }
    R.chyby.forEach(c => { zle++; out.push('CHYBA: ' + c); });
    R.slidy.forEach(s => {
      if (s.presahuje) { zle++; out.push('NEVEJDE SE slide ' + s.slide + ': text přesahuje o ' + Math.ceil(s.presahuje * 100) + ' %'); }
      else if (s.pismo && s.pismo < 32 && s.rozlozeni !== 'bloky') out.push('HUSTÝ slide ' + s.slide + ': text se vejde, ale písmo má jen ' + s.pismo + ' px a na mobilu bude drobné, nabídni rozdělení na dva');
      s.fotky.filter(f => f.zvetseni > 1.7).forEach(f => out.push('MALÁ FOTKA slide ' + s.slide + ': ' + f.f + ' je zvětšená ' + f.zvetseni + '×, bude rozmazaná, chtěj originál'));
    });
    const p = R.slidy.map(s => s.pismo).filter(Boolean); if (p.length) out.push('Slidů ' + R.slidu + ', písmo ' + Math.min.apply(null, p) + ' až ' + Math.max.apply(null, p) + ' px, rozložení: ' + R.slidy.map(s => s.slide + ' ' + s.rozlozeni).join(', '));
    if (R.slidu > 20) { zle++; out.push('CHYBA: Instagram bere nejvýš 20 slidů, tady je ' + R.slidu); }
  }
  return out.concat('VYSLEDEK: ' + (zle ? 1 : 0)).join('\n');
}
