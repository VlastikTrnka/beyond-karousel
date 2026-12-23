/* Skládá slidy z obsah.js. Text nemění, jen hledá největší písmo a rozložení, do kterého se celý vejde.
   Adresy: index.html                 náhled všech slidů
           index.html?slide=3         jeden slide 1080x1350 (z toho se dělá PNG)
           index.html?styly=1&slidy=1,4   stejné slidy ve všech stylech
           index.html?fotky=1         přehled fotek se jmény
   Výsledek měření je v <script id="zprava">. */
(() => {
const K = window.KAROUSEL || { slidy: [] };
const Q = new URLSearchParams(location.search);
const STYLY = { denik: 'Deník', kronika: 'Kronika', album: 'Album', rukopis: 'Rukopis', fotka: 'Fotka', film: 'Film' };
const POPISY = { denik: 'tučný text, fotky rozházené kolem', kronika: 'obyčejný text, velké fotky, roky', album: 'jedna fotka, nadpis, text',
  rukopis: 'psané rukou přes fotku', fotka: 'fotka přes celý slide', film: 'fotka jako okénko, málo slov' };
const W = 1080, H = 1350;
const stul = document.getElementById('stul');
const mereni = document.createElement('div'); mereni.id = 'mereni'; document.body.appendChild(mereni);
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const obrazky = {};

/* ---------- text ---------- */
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// jen vzhled: předložky na konci řádku, tučně, kurzíva, barva
const sazba = s => esc(s)
  .replace(/(?<=^|[\s(„"])([ksvzouaiKSVZOUAI])\s(?=\S)/g, '$1\u00a0')
  .replace(/(\d)\s(?=\d{3}\b)/g, '$1\u00a0')
  .replace(/\*\*(.+?)\*\*/gs, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+?)\*/g, '$1<i>$2</i>')
  .replace(/==(.+?)==/gs, '<span class="akc">$1</span>');
const cisty = s => s.replace(/\*\*|==/g, '');

function odstavce(slide, styl, uvod) {
  let P = (slide.text || []).map(p => typeof p === 'string' ? { t: p } : { ...p }).filter(p => p.t && p.t.trim());
  P.forEach(p => { if (/^\s*(19|20)\d\d\.?\s*$/.test(p.t)) p.rok = true; });
  const chceNadpis = ['album', 'fotka', 'rukopis'].includes(styl) && slide.nadpis !== false && !P.some(p => p.nadpis);
  if (chceNadpis && P.length && !P[0].rok && !P[0].mensi) {
    const max = styl === 'rukopis' ? 42 : 95;
    if (P.length > 1 && cisty(P[0].t).length <= max) P[0].nadpis = true;
    else if (styl !== 'rukopis') {
      const m = P[0].t.match(/^([\s\S]{8,95}?[.!?…])\s+(\S[\s\S]*)$/);
      if (m && !/\*\*|==/.test(m[1])) P.splice(0, 1, { ...P[0], t: m[1], nadpis: true }, { ...P[0], t: m[2] });
      else if (P.length === 1 && P[0].t.length <= 95) P[0].nadpis = true;
    }
  }
  return P;
}
const pEl = p => el('p', [p.nadpis && 'nadpis', p.mensi && 'mensi', p.rok && 'rok'].filter(Boolean).join(' '), sazba(p.t));

/* ---------- fotky ---------- */
const seznamFotek = s => (s.fotky || []).map(f => typeof f === 'string' ? { f } : f).filter(f => f && f.f);
const url = f => 'fotky/' + f.split('/').map(encodeURIComponent).join('/');
const pomer = f => { const i = obrazky[f.f]; return i && i.w ? i.w / i.h : 1; };
function fotoEl(f, w, h, css) {
  const d = el('div', 'foto'); d.style.cssText = `width:${w}px;height:${h}px;${css || ''}`;
  const i = new Image(); i.src = obrazky[f.f] && obrazky[f.f].ok ? url(f.f) : ''; i.style.objectPosition = f.vyrez || '50% 38%';
  if (f.priblizit) { i.style.transform = `scale(${f.priblizit})`; i.style.transformOrigin = f.vyrez || '50% 38%'; }
  d.appendChild(i); d.dataset.f = f.f; d.dataset.w = w; d.dataset.h = h; d.dataset.z = f.priblizit || 1; return d;
}
const stredX = f => parseFloat((f.vyrez || '50%').split(' ')[0]) || 50;
const meze = (x, a, b) => Math.max(a, Math.min(b, x));

/* ---------- jednotlivá rozložení: vrátí seznam možností, měřič vybere nejlepší ---------- */
const OK = 'ok';
function plocha(slide) { let a = 0; slide.querySelectorAll('.foto').forEach(f => a += f.dataset.w * f.dataset.h); return a / (W * H); }

// text a kolem něj shluk fotek, který text obtéká
function kolaz(P, F, ix) {
  const v = [], S = W - 184, n = F.length, strana = ix % 2 ? 'left' : 'right';
  const shluk = m => {
    const nasir = F.filter(f => pomer(f) > 1.1).length > n / 2;
    let bw, kusy = [], g = 0;
    if (n === 1) { bw = S * (nasir ? .56 : .45) * m; kusy = [[F[0], 0, 0, bw, bw / meze(pomer(F[0]), .6, 1.8)]]; }
    else if (n === 2) {
      bw = S * (nasir ? .58 : .56) * m; const a = bw * (nasir ? .8 : .6);
      const h0 = a / meze(pomer(F[0]), .66, 1.8), h1 = a / meze(pomer(F[1]), .66, 1.8);
      kusy = nasir ? [[F[0], 0, 0, a, h0], [F[1], bw - a, h0 * .86, a, h1]] : [[F[0], 0, h1 * .27, a, h0], [F[1], bw - a * .76, 0, a * .76, h1 * .76]];
      if (!nasir && stredX(F[0]) > 55) kusy.reverse(); // obličej první fotky je u kraje, kde se překrývají, tak ji dej navrch
    } else {
      bw = S * .56 * m; const a = bw * .515; let y = [bw * .1, 0];
      F.slice(0, 6).forEach((f, i) => {
        const s = i % 2, sir = nasir ? bw * .78 : a, h = sir / meze(pomer(f), .7, 1.8);
        if (nasir) { kusy.push([f, s ? bw - sir : 0, g, sir, h]); g += h * .88; }
        else { kusy.push([f, s ? bw - a : 0, y[s], a, h]); y[s] += h + 9; }
      });
    }
    const bh = Math.max(...kusy.map(k => k[2] + k[4]));
    const d = el('div', 'shluk'); // pozdější fotka leží navrchu
    d.style.cssText = `width:${bw}px;height:${bh}px;position:relative`;
    kusy.forEach(k => { const e = fotoEl(k[0], k[3], k[4], `position:absolute;left:${k[1]}px;top:${k[2]}px`); d.appendChild(e); });
    return d;
  };
  // odstavce nad shlukem (přes celou šířku), vedle něj a pod ním; žádný odstavec se neláme kolem fotky
  for (const m of [1.12, 1, .88, .76, .64]) for (let k = 0; k <= P.length; k++) for (let j = k; j <= P.length; j++) {
    if (j === k && k !== P.length && k !== 0) continue; // samotná fotka uprostřed textu ne, jen na začátku nebo na konci
    if (P.length > 6 && j - k < 2) continue;
    if ((k && P[k - 1].rok) || (j < P.length && j && P[j - 1].rok)) continue; // rok drží u svého odstavce
    v.push(o => {
      const s = shluk(m), cast = (z, d) => { const e = el('div'); P.slice(z, d).forEach(p => e.appendChild(pEl(p))); return e; };
      const A = cast(0, k), B = cast(k, j), C = cast(j, P.length), r = el('div'), sb = parseFloat(s.style.width), tw = S - sb - 46;
      o.style.cssText += ';display:flex;flex-direction:column;gap:1.15em';
      if (k) o.appendChild(A);
      r.style.cssText = `display:flex;gap:46px;align-items:${k ? 'flex-start' : 'center'};justify-content:${j === k && strana === 'right' ? 'flex-end' : 'flex-start'}`; s.style.flex = 'none'; B.style.cssText = `width:${tw}px;flex:none`;
      if (j > k) strana === 'right' ? r.append(B, s) : r.append(s, B); else r.appendChild(s);
      o.appendChild(r); if (j < P.length) o.appendChild(C);
      return () => {
        let x = m * 74; const h = B.offsetHeight, sh = s.offsetHeight, zn = P.slice(k, j).map(p => p.t).join('').length;
        if (j > k) { x -= h > sh ? (h - sh) * .11 : (sh - h) * .05; if (tw < 400 && zn > 110) x -= (400 - tw) * .28; if (B.scrollWidth > tw + 1) x -= 200; } else x -= 24;
        if (k === 0 && P.length > 1) x -= 8;
        return x;
      };
    });
  }
  return v;
}

// dva sloupce, text a fotky se střídají jako šachovnice
function cikcak(P, F, ix) {
  const v = [], S = W - 144, g = 40, a = (S - g) / 2, n = F.length;
  const kus = (f, m, w = a) => fotoEl(f, w, Math.min(w / meze(pomer(f), .62, 1.8), 640) * m);
  if (n === 1 || P.length === 1) {
    for (const pf of [.5, .56, .62, .44]) for (const m of [1.2, 1, .85, .7, .55]) for (const zr of [0, 1]) for (let j = Math.min(1, P.length); j <= P.length; j++) if ((!zr || j === P.length) && !(j < P.length && j && P[j - 1].rok)) v.push(o => { // zrcadlově jen když je text v jednom sloupci, jinak není jasné pořadí čtení
      const fw = (S - g) * pf, tw = S - g - fw, A = el('div'), B = el('div'); P.slice(0, j).forEach(p => A.appendChild(pEl(p)));
      F.forEach((f, i) => { const e = kus(f, m, fw); e.style.marginTop = i ? '22px' : 0; B.appendChild(e); });
      const T = el('div'); T.style.marginTop = '.9em'; P.slice(j).forEach(p => T.appendChild(pEl(p))); if (j < P.length) B.appendChild(T);
      o.style.cssText += `;display:grid;grid-template-columns:${zr ? fw : tw}px ${zr ? tw : fw}px;gap:${g}px;align-items:${j < P.length ? 'start' : 'center'}`;
      zr ? o.append(B, A) : o.append(A, B);
      return () => Math.min(plocha(o), .42) * 230 - Math.abs(A.offsetHeight - B.offsetHeight) * .05 - (zr === ix % 2 ? 0 : 6) - (tw < 400 ? (400 - tw) * .1 : 0);
    });
    if (n === 1 && pomer(F[0]) > 1.15) for (const m of [1, .85, .7]) for (let j = 0; j <= Math.min(1, P.length - 1); j++) v.push(o => {
      const t = el('div'), u = el('div'); P.slice(0, j).forEach(p => t.appendChild(pEl(p))); P.slice(j).forEach(p => u.appendChild(pEl(p)));
      if (j) o.appendChild(t); const f = fotoEl(F[0], S, S / meze(pomer(F[0]), .8, 1.8) * m); o.append(f, u); o.style.cssText += ';display:flex;flex-direction:column;gap:38px';
      return () => Math.min(plocha(o), .42) * 230 - 14;
    });
  } else {
    for (const m of [1.1, 1, .88, .76, .64, .5, .4]) for (let j = 1; j < P.length; j++) if (!P[j - 1].rok || P.length === 2) v.push(o => {
      const A = el('div'), B = el('div'), TA = el('div'), TB = el('div');
      P.slice(0, j).forEach(p => TA.appendChild(pEl(p))); P.slice(j).forEach(p => TB.appendChild(pEl(p)));
      A.appendChild(TA); B.appendChild(kus(F[0], m)); A.appendChild(kus(F[1], m)); B.appendChild(TB);
      F.slice(2, 6).forEach((f, i) => (i % 2 ? A : B).appendChild(kus(f, m)));
      [A, B].forEach(s => s.style.cssText = `display:flex;flex-direction:column;gap:${n > 2 ? 24 : 38}px`);
      o.style.cssText += `;display:grid;grid-template-columns:${a}px ${a}px;gap:${g}px;align-items:start`;
      o.append(A, B);
      return () => m * 90 - Math.abs(A.offsetHeight - B.offsetHeight) * .09;
    });
  }
  return v;
}

// řady fotek přesně na šířku
function rady(F, S, pocetRad, m, g = 10) {
  const d = el('div'), na = Math.ceil(F.length / pocetRad); d.style.cssText = `display:flex;flex-direction:column;gap:${g}px`;
  for (let i = 0; i < F.length; i += na) {
    const r = F.slice(i, i + na), sum = r.reduce((s, f) => s + meze(pomer(f), .62, 1.9), 0), h = Math.min((S - g * (r.length - 1)) / sum, 900) * m;
    const e = el('div'); e.style.cssText = `display:flex;gap:${g}px`;
    r.forEach(f => e.appendChild(fotoEl(f, (S - g * (r.length - 1)) * meze(pomer(f), .62, 1.9) / sum, h))); d.appendChild(e);
  }
  return d;
}
const mezera = '46px';
function nahore(P, F, ix, dole) {
  const v = [], S = W - 184;
  for (const r of F.length > 2 ? [1, 2] : [1]) for (const m of [1, .92, .84, .74, .62, .5]) v.push(o => {
    const f = rady(F, S, r, m), t = el('div'); P.forEach(p => t.appendChild(pEl(p)));
    if (dole) { f.style.marginTop = mezera; o.append(t, f); } else { t.style.marginTop = mezera; o.append(f, t); }
    return () => Math.min(plocha(o), .5) * 150 - (1 - m) * 30;
  });
  return v;
}
function vedle(P, F, ix, strana) {
  const v = [], S = W - 184, g = 58, zr = strana ? strana === 'vlevo' : ix % 2 === 0;
  for (const pod of [.5, .45, .4]) for (const m of [1, .85, .7]) v.push(o => {
    const a = S * pod - g / 2, b = S - a - g, f = el('div'); f.style.cssText = 'display:flex;flex-direction:column;gap:10px';
    F.forEach(x => f.appendChild(fotoEl(x, a, Math.min(a / meze(pomer(x), .6, 1.8), 960) * m)));
    const t = el('div'); P.forEach(p => t.appendChild(pEl(p)));
    o.style.cssText += `;display:grid;grid-template-columns:${zr ? a : b}px ${zr ? b : a}px;gap:${g}px;align-items:center`;
    zr ? o.append(f, t) : o.append(t, f);
    return () => Math.min(plocha(o), .5) * 170 - (1 - m) * 30 - Math.max(0, f.offsetHeight - 1150);
  });
  return v;
}
const jenText = (P, sirka) => [o => { if (sirka) o.style.maxWidth = sirka; P.forEach(p => o.appendChild(pEl(p))); return () => 0; }];
function okenko(P, F) {
  const v = [];
  for (const m of [1, .88, .76, .64, .52]) v.push(o => {
    const f = rady(F, W, 1, m, 6); f.style.margin = '0 -92px 44px'; const t = el('div'); P.forEach(p => t.appendChild(pEl(p))); o.append(f, t);
    return () => m * 60;
  });
  return v;
}

/* ---------- měřič: největší písmo a nejlepší rozložení, které se vejde ---------- */
const PISMO = { denik: [42, 27], kronika: [38, 27], album: [38, 26], rukopis: [54, 33], fotka: [38, 27], film: [46, 32] };
function sloz(s, varianty, [max, min], nahoreDole, kotva) {
  let nej = null; const vys = H - 2 * nahoreDole;
  for (let fs = max; fs >= min; fs -= fs > 60 ? 4 : 2) {
    varianty.forEach(v => {
      const o = el('div', 'obal'); s.style.setProperty('--fs', fs + 'px'); s.appendChild(o); const skore = v(o), h = o.offsetHeight, sir = o.scrollWidth - o.clientWidth;
      if (h <= vys && sir <= 200) { const b = skore() + fs * 5.2; if (!nej || b > nej.b) nej = { b, v, fs, h }; }
      s.removeChild(o);
    });
    if (nej && nej.fs - fs >= 8) break;
  }
  let pretek = 0;
  if (!nej) { // nevejde se ani nejmenší: ukaž nejmenší variantu a řekni o kolik
    varianty.forEach(v => { const o = el('div', 'obal'); s.style.setProperty('--fs', min + 'px'); s.appendChild(o); v(o); const h = o.offsetHeight; if (!nej || h < nej.h) nej = { v, fs: min, h }; s.removeChild(o); });
    pretek = nej.h / vys - 1;
  }
  s.style.setProperty('--fs', nej.fs + 'px'); const o = el('div', 'obal'); s.appendChild(o); nej.v(o);
  o.style.top = kotva === 'dole' ? `${H - nahoreDole - nej.h}px` : pretek ? `${nahoreDole}px` : `${(H - nej.h) / 2}px`;
  return { pismo: nej.fs, pretek, obal: o };
}

/* ---------- fotka přes celý slide ---------- */
function podklad(s, F, zavoj) {
  const p = el('div', 'podklad'), n = F.length, sl = n === 1 ? 1 : n === 2 ? (pomer(F[0]) > 1.1 ? 1 : 2) : 2, r = Math.ceil(n / sl);
  p.style.gridTemplateColumns = `repeat(${sl},1fr)`;
  F.forEach((f, i) => { const siroka = n % 2 && sl === 2 && i === 0; const e = fotoEl(f, siroka ? W : W / sl, H / r); if (siroka) e.style.gridColumn = '1/3'; p.appendChild(e); });
  s.appendChild(p); const z = el('div', 'zavoj'); z.style.background = zavoj; s.appendChild(z); return z;
}
const spodek = (y, sila = .86) => { const a = meze((y - 210) / H * 100, 0, 88), b = meze((y + 40) / H * 100, 8, 96); return `linear-gradient(180deg,rgba(0,0,0,0) ${a}%,rgba(0,0,0,${sila * .72}) ${b}%,rgba(0,0,0,${sila}) 100%)`; };

function pres(s, P, F, styl, uvod, vyslovne) {
  s.classList.remove('bg-bila', 'bg-papir');
  if (styl === 'rukopis') {
    podklad(s, F, uvod ? 'rgba(0,0,0,.42)' : 'rgba(0,0,0,.62)');
    return sloz(s, jenText(P), uvod ? [78, 40] : PISMO.rukopis, 110);
  }
  const z = podklad(s, F, 'none');
  const m = uvod ? { denik: [72, 36], kronika: [52, 32], album: [44, 30], fotka: [40, 28], film: [50, 32] }[styl] : PISMO[styl];
  const r = sloz(s, jenText(P), m, 120, 'dole'), y = r.obal.offsetTop;
  if (!vyslovne && y < 840 && y > 260) { // hodně textu: fotka jen nahoře a plynule do černé, ať text nezakryje obličej
    const v = y + 190, pk = s.querySelector('.podklad'), jedna = F.length > 1 && v / Math.ceil(F.length / 2) < 420, rad = jedna ? 1 : Math.ceil(F.length / (pk.style.gridTemplateColumns.includes('repeat(1') ? 1 : 2));
    if (jedna) { pk.style.gridTemplateColumns = `repeat(${F.length},1fr)`; pk.querySelectorAll('.foto').forEach(f => { f.style.gridColumn = 'auto'; f.style.width = W / F.length + 'px'; f.dataset.w = W / F.length; }); }
    s.style.setProperty('--bg', '#000'); pk.style.cssText += `;bottom:auto;height:${v}px`; pk.querySelectorAll('.foto').forEach(f => { f.style.height = v / rad + 'px'; f.dataset.h = v / rad; });
    z.style.background = `linear-gradient(180deg,rgba(0,0,0,0) ${(y - 200) / H * 100}%,rgba(0,0,0,.7) ${y / H * 100}%,#000 ${(v - 6) / H * 100}%)`;
  } else z.style.background = spodek(y);
  return r;
}

/* ---------- jeden slide příběhu ---------- */
function pribeh(slide, ix, styl) {
  const F = seznamFotek(slide), uvod = ix === 0 && slide.uvod !== false, P = odstavce(slide, styl, uvod);
  const s = el('section', `slide s-${styl}${uvod ? ' uvod' : ''}`); if (slide.pozadi && slide.pozadi !== 'cerna') { if (/^#/.test(slide.pozadi)) s.style.setProperty('--bg', slide.pozadi); else s.classList.add('bg-' + slide.pozadi); }
  mereni.appendChild(s);
  const [mx, mn] = PISMO[styl], vel = slide.pismo || 1, pis = [Math.round(mx * vel), Math.round(Math.min(mn, mn * vel))];
  let roz = slide.rozlozeni || 'auto', r;
  if (!F.length) roz = 'text';
  if (roz === 'auto') roz = uvod || styl === 'rukopis' || styl === 'fotka' ? 'cela' : styl === 'denik' ? 'kolaz' : styl === 'kronika' ? 'cikcak' : styl === 'film' ? 'okenko' : (F.length === 1 && pomer(F[0]) < .95 ? 'vedle' : 'nahore');
  if (!P.length && F.length) { podklad(s, F, 'none'); r = { pismo: 0, pretek: 0 }; }
  else if (roz === 'cela') r = pres(s, P, F, styl, uvod, slide.rozlozeni === 'cela');
  else {
    const V = { text: () => jenText(P), kolaz: () => kolaz(P, F, ix), cikcak: () => cikcak(P, F, ix), nahore: () => nahore(P, F, ix), dole: () => nahore(P, F, ix, true),
      vedle: () => vedle(P, F, ix), vlevo: () => vedle(P, F, ix, 'vlevo'), vpravo: () => vedle(P, F, ix, 'vpravo'), okenko: () => okenko(P, F) }[roz];
    if (!V) { chyby.push(`slide ${ix + 1}: neznámé rozložení „${roz}“`); r = sloz(s, jenText(P), pis, 110); }
    else {
      const zn = P.map(p => p.t).join('').length, velky = roz !== 'text' ? (zn < 130 ? [Math.round(pis[0] * 1.14), pis[1]] : pis) : [Math.round(pis[0] * (zn < 90 ? 1.5 : zn < 280 ? 1.24 : 1)), pis[1]];
      r = sloz(s, V(), velky, roz === 'cikcak' ? 80 : 100);
      if (roz === 'cikcak') { r.obal.style.left = r.obal.style.right = '72px'; }
    }
  }
  return { s, ...r, roz };
}

/* ---------- podcast ---------- */
function podcast(slide, ix) {
  const F = seznamFotek(slide), T = (slide.text || []).map(p => typeof p === 'string' ? p : p.t), n = Math.max(1, Math.min(3, T.length)), h = H / n;
  const s = el('section', 'slide s-podcast'); mereni.appendChild(s); let fs = 58, pretek = 0;
  const kusy = T.slice(0, 3).map((t, i) => {
    const z = el('div', 'zaber'); z.style.cssText = `top:${i * h}px;height:${h}px`;
    let f = F[i] || (F.length ? { ...F[F.length - 1], priblizit: (F[F.length - 1].priblizit || 1) * 1.28 } : null); if (f) z.appendChild(fotoEl(f, W, h));
    z.appendChild(el('div', 'zavoj')); const p = el('p', 'titulek', sazba(t)); z.appendChild(p); s.appendChild(z); return p;
  });
  const radku = () => { s.style.setProperty('--fs', fs + 'px'); return Math.max(...kusy.map(p => p.offsetHeight / (fs * 1.16))); };
  while (kusy.length && radku() > 2.2 && fs > 40) fs -= 2;
  if (kusy.length && radku() > 3.2) pretek = radku() / 3 - 1;
  if (T.length > 3) chyby.push(`slide ${ix + 1}: podcast má na slidu nejvýš 3 titulky, tady je jich ${T.length}`);
  return { s, pismo: fs, pretek, roz: 'podcast' };
}

/* ---------- případovka z bloků ---------- */
function naAkcentu(h) { const m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return '#fff'; const c = [0, 2, 4].map(i => parseInt(m[1].substr(i, 2), 16) / 255); return .299 * c[0] + .587 * c[1] + .114 * c[2] > .62 ? '#000' : '#fff'; }
const BLOKY = {
  cislo: b => el('div', 'b-cislo', sazba(b.t)), ramecek: b => el('div', 'b-ramecek', sazba(b.t)), nadpis: b => el('div', 'b-nadpis', sazba(b.t)), obri: b => el('div', 'b-obri', sazba(b.t).replace(/\n/g, '<br>')),
  text: b => el('div', 'b-text', sazba(b.t).replace(/\n/g, '<br>')), citat: b => el('div', 'b-citat', sazba(b.t)), vyzva: b => el('div', 'b-vyzva', sazba(b.t)),
  seznam: b => el('ul', 'b-seznam', b.polozky.map(p => `<li>${sazba(p)}</li>`).join('')),
  cisla: b => el('div', 'b-cisla', b.polozky.map((c, i) => (i && b.sipka ? '<div class="sip">→</div>' : '') + `<div class="c${c.z ? ' z' : ''}"><b>${sazba(c.h)}</b>${c.p ? `<span>${sazba(c.p)}</span>` : ''}</div>`).join('')),
  kroky: b => el('div', 'b-kroky', b.polozky.map((k, i) => { const o = typeof k === 'string' ? { t: k } : k; return `<div class="kr${o.z ? ' z' : ''}"><i>${o.z ? '✓' : i + 1}</i><span>${sazba(o.t)}</span></div>`; }).join('')),
  osa: b => el('div', 'b-osa', b.polozky.map((t, i) => `<div><i>${String(i + 1).padStart(2, '0')}</i>${sazba(t)}</div>`).join('')),
  stitky: b => el('div', 'b-stitky', b.polozky.map(k => { const o = typeof k === 'string' ? { t: k } : k; return `<span class="${o.z ? 'z' : ''}">${sazba(o.t)}</span>`; }).join('')),
  sloupce: b => el('div', 'b-sloupce', b.polozky.map((k, i, a) => { const o = typeof k === 'string' ? { t: k } : k; return `<div class="${o.z ? 'z' : ''}" style="height:${45 + 55 * (a.length > 1 ? i / (a.length - 1) : 1)}%">${sazba(o.t)}</div>`; }).join('')),
  pruhy: b => el('div', 'b-pruhy', b.polozky.map((k, i) => { const o = typeof k === 'string' ? { t: k } : k; return `<div class="${o.z ? 'z' : ''}" style="width:${100 - i * Math.min(10, 45 / b.polozky.length)}%">${sazba(o.t)}</div>`; }).join('')),
  mezera: () => el('div', 'b-mezera'),
};
function pripadovka(slide, ix) {
  const F = seznamFotek(slide), B = slide.bloky || (slide.text || []).map((t, i) => ({ typ: i ? 'text' : 'nadpis', t: typeof t === 'string' ? t : t.t })), posledni = ix === K.slidy.length - 1;
  const cela = F.length && (slide.rozlozeni === 'cela' || (!slide.rozlozeni && ix === 0)), bg = slide.pozadi || (cela || ix === 0 || posledni || B.some(b => b.typ === 'osa') ? 'cerna' : 'bila');
  const s = el('section', 'slide s-pripadovka bg-' + bg); s.style.setProperty('--akcent', K.akcent || '#FF0E00'); s.style.setProperty('--naakc', naAkcentu(K.akcent || '#FF0E00')); mereni.appendChild(s);
  let zav; if (cela) zav = podklad(s, F, 'none');
  const o = el('div', 'bloky'); s.appendChild(o);
  if (K.zahlavi) o.appendChild(el('div', 'zahlavi', `<span>${sazba(K.zahlavi)}</span><span>${String(ix + 1).padStart(2, '0')}/${String(K.slidy.length).padStart(2, '0')}</span>`));
  if (F.length && !cela) { const f = fotoEl(F[0], W, slide.vyskaFotky || 600); f.classList.add('b', 'b-foto', 'kraj'); if (K.zahlavi) f.style.marginTop = 0; o.appendChild(f); }
  if (cela) o.appendChild(el('div', 'b-mezera'));
  let prvni;
  B.forEach(b => { if (!BLOKY[b.typ]) { chyby.push(`slide ${ix + 1}: neznámý blok „${b.typ}“`); return; } const e = BLOKY[b.typ](b); e.classList.add('b'); if (b.dole) e.classList.add('dole'); o.appendChild(e); prvni = prvni || e; });
  const spod = () => { const l = o.lastElementChild; return l ? l.offsetTop + l.offsetHeight : 0; }, osa = o.querySelector('.b-osa');
  let k = 1, dost = () => spod() <= o.clientHeight + 1 && !(osa && [...osa.children].reduce((a, e) => a + Math.max(e.offsetHeight, 78), 0) > osa.offsetHeight) && ![...o.querySelectorAll('.c b,.b-nadpis,.b-obri,.b-sloupce div,.b-pruhy div')].some(e => e.scrollWidth > e.clientWidth + 1);
  while (!dost() && k > .62) { k -= .03; s.style.setProperty('--k', k.toFixed(2)); }
  if (cela && prvni) zav.style.background = spodek(prvni.offsetTop + 84, .94);
  return { s, pismo: Math.round(42 * k), pretek: dost() ? 0 : Math.max(.01, spod() / o.clientHeight - 1), roz: 'bloky' };
}

/* ---------- sestavení ---------- */
const chyby = [];
function slozSlide(i, styl) {
  const d = K.slidy[i], f = K.format || 'pribeh';
  const r = f === 'podcast' ? podcast(d, i) : f === 'pripadovka' ? pripadovka(d, i) : pribeh(d, i, styl || K.styl || 'denik');
  const fotky = [...r.s.querySelectorAll('.foto')].map(e => { const o = obrazky[e.dataset.f] || {}; return { f: e.dataset.f, chybi: !o.ok, zvetseni: o.ok ? +(Math.max(e.dataset.w / o.w, e.dataset.h / o.h) * e.dataset.z).toFixed(2) : 0 }; });
  mereni.removeChild(r.s);
  return { ...r, fotky, i };
}
function karta(r, m, popis) {
  const k = el('div', 'karta' + (r.pretek ? ' chyba' : '')); k.style.setProperty('--m', m); const o = el('div', 'okno'); o.appendChild(r.s); k.appendChild(o);
  k.appendChild(el('div', 'popis', popis != null ? popis : `${r.i + 1}${r.pretek ? ` <em>text se nevejde, přesahuje o ${Math.ceil(r.pretek * 100)} %</em>` : ''}`)); return k;
}
function zprava(R) {
  const z = el('script'); z.type = 'application/json'; z.id = 'zprava';
  z.textContent = 'ZPRAVA>>' + JSON.stringify({ slidu: K.slidy.length, chyby, slidy: R.map(r => ({ slide: r.i + 1, rozlozeni: r.roz, pismo: r.pismo, presahuje: +r.pretek.toFixed(3), fotky: r.fotky })) }).replace(/</g, '\\u003c') + '<<ZPRAVA';
  document.body.appendChild(z);
}
async function start() {
  if (Q.has('fotky')) {
    (window.FOTKY || []).forEach(f => { const k = el('div', 'fotokarta'), i = new Image(); i.src = url(f); k.append(i, el('div', '', esc(f))); i.onload = () => k.appendChild(el('small', '', `${i.naturalWidth}×${i.naturalHeight}`)); stul.appendChild(k); });
    return;
  }
  const jmena = [...new Set(K.slidy.flatMap(seznamFotek).map(f => f.f))];
  await Promise.all(jmena.map(f => new Promise(ok => { const i = new Image(); i.onload = () => { obrazky[f] = { ok: true, w: i.naturalWidth, h: i.naturalHeight }; ok(); }; i.onerror = () => { obrazky[f] = { ok: false }; chyby.push(`chybí fotka „${f}“`); ok(); }; i.src = url(f); })));
  await document.fonts.ready;
  if (Q.has('slide')) { document.body.classList.add('jeden'); const r = slozSlide(+Q.get('slide') - 1); stul.appendChild(r.s); return; }
  if (Q.has('styly')) {
    const vyber = (Q.get('slidy') || '1').split(',').map(x => +x - 1).filter(i => K.slidy[i]);
    Object.keys(STYLY).forEach((st, n) => {
      const d = el('div', 'karta'); d.appendChild(el('div', 'skupina', `${n + 1}. ${STYLY[st]}<small>${POPISY[st]}</small>`)); const dv = el('div', 'dvojice'); dv.style.marginTop = '12px';
      vyber.forEach(i => { const r = slozSlide(i, st); dv.appendChild(karta(r, .3, r.pretek ? '<em>text se sem nevejde</em>' : '')); }); d.appendChild(dv); stul.appendChild(d);
    });
    return;
  }
  const R = K.slidy.map((_, i) => slozSlide(i)); const m = +(Q.get('m') || .3); R.forEach(r => stul.appendChild(karta(r, m))); zprava(R);
}
start().catch(e => { chyby.push('chyba skládání: ' + e.message); zprava([]); });
})();
