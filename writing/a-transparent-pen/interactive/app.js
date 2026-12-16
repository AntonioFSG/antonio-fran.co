/* A Transparent Pen: interaction layer. Vanilla JS, no dependencies. */
(function () {
'use strict';
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const fmt = n => Math.round(n).toLocaleString('en-US');
const fmt1 = n => (Math.round(n * 10) / 10).toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1});
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};

/* =====================================================================
   1. The pen. One geometry, drawn everywhere. Units: 1000 = 149 mm.
   Local frame: axis y = 0, tip apex at x = 0. */
const G = {ballR: 3.4, tipL: 60, tipR0: 3, tipR1: 8, noseEnd: 150, barR: 28, barEnd: 930, plugL: 14, plugR: 20, tubeX: 70, tubeLen: 743, tubeR: 11, inkR: 8, capL: 268, capR: 30};
const P = {
  ball: (cls) => `<g class="part-g" data-part="ball"><circle cx="${G.ballR}" cy="0" r="${G.ballR}" class="ink-line paper-fill ${cls || ''}"/><circle cx="${G.ballR - 1}" cy="-1" r=".8" class="ink-fill"/></g>`,
  tip: () => `<g class="part-g" data-part="tip"><path d="M2 -${G.tipR0} L${G.tipL + 2} -${G.tipR1} L${G.tipL + 2} ${G.tipR1} L2 ${G.tipR0} Z" class="ink-line hatch2"/></g>`,
  barrel: () => `<g class="part-g" data-part="barrel"><path d="M${G.tipL + 2} -${G.tipR1} L${G.noseEnd} -${G.barR} H${G.barEnd} V${G.barR} H${G.noseEnd} L${G.tipL + 2} ${G.tipR1} Z" class="ink-line glass"/><path d="M${G.noseEnd} -9 H${G.barEnd} M${G.noseEnd} 9 H${G.barEnd} M${G.tipL + 2} -3 L${G.noseEnd} -9 M${G.tipL + 2} 3 L${G.noseEnd} 9" class="ink-line thin" opacity=".55"/></g>`,
  plug: () => `<g class="part-g" data-part="plug"><rect x="${G.barEnd}" y="-${G.plugR}" width="${G.plugL}" height="${G.plugR * 2}" rx="3" class="ink-line hatch2"/><circle cx="${G.barEnd + G.plugL}" cy="0" r="2" class="ink-line paper-fill"/></g>`,
  tube: () => `<g class="part-g" data-part="tube"><rect x="${G.tubeX}" y="-${G.tubeR}" width="${G.tubeLen}" height="${G.tubeR * 2}" rx="${G.tubeR}" class="ink-line thin paper-fill"/></g>`,
  ink: (f, id) => `<g class="part-g" data-part="ink"><rect ${id ? `id="${id}"` : ''} x="${G.tubeX + 2}" y="-${G.inkR}" width="${Math.max(2, (G.tubeLen - 4) * f)}" height="${G.inkR * 2}" rx="5" class="ink-fill"/></g>`,
  cap: () => `<g class="part-g" data-part="cap"><rect x="40" y="-46" width="206" height="16" rx="8" class="ink-line paper-fill"/><path d="M12 -30 H252 Q268 -30 268 -14 V14 Q268 30 252 30 H12 Q0 30 0 18 V-18 Q0 -30 12 -30 Z" class="ink-line hatch"/><path d="M0 -12 H268 M0 12 H268" class="ink-line thin" opacity=".5"/><circle cx="4" cy="0" r="2.2" class="ink-line paper-fill"/></g>`
};
function penAssembled(f, inkId) { return P.tip() + P.barrel() + P.tube() + P.ink(f, inkId) + P.plug() + P.ball(); }

/* ---------- header pen: the progress bar ---------- */
function initProgressPen() {
  const svg = $('#pen-progress-svg');
  svg.innerHTML = `<g transform="translate(25 45)">${penAssembled(1, 'hp-ink')}</g>`;
  const ink = $('#hp-ink');
  const label = $('#ink-left');
  const update = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    ink.setAttribute('width', Math.max(2, (G.tubeLen - 4) * (1 - p)));
    label.textContent = `${(3 * (1 - p)).toFixed(2)} km of ink left`;
  };
  window.addEventListener('scroll', update, {passive: true});
  window.addEventListener('resize', update);
  update();
}

/* ---------- hero pen with callouts ---------- */
function initHero() {
  const svg = $('#hero-pen');
  const co = [
    {a: [33, 120], l: [60, 196], t: ['THE BALL · 8 mg of carbide', '79% of the world\'s tungsten', 'is Chinese; 74% of its', 'cobalt is Congolese.']},
    {a: [80, 128], l: [360, 196], t: ['THE TIP · brass', 'Chilean, Congolese and', 'Peruvian copper, refined', 'mostly in China.']},
    {a: [300, 120], l: [660, 196], t: ['THE INK · 0.4 g', 'a secret recipe, milled at', 'three tonnes a day', 'east of Paris.']},
    {a: [720, 92], l: [560, 26], t: ['THE BARREL · 3.3 g polystyrene', 'cracked naphtha from Kazakh,', 'American and Norwegian crude.']},
    {a: [300, 300], l: [340, 300], t: ['THE CAP · polypropylene', 'vented since 1991 so a', 'swallowed cap still passes air.']}
  ];
  const block = (x, y, lines, cls) => `<text x="${x}" y="${y}" class="${cls || ''}">${lines.map((s, i) => `<tspan x="${x}" dy="${i ? 19 : 0}" class="${i ? '' : 'lbl-strong'}">${esc(s)}</tspan>`).join('')}</text>`;
  const callouts = co.map(c => `<g><circle class="dot" cx="${c.a[0]}" cy="${c.a[1]}" r="4"/><path class="lead" d="M${c.a[0]} ${c.a[1]} L${c.l[0] - 6} ${c.l[1] - (c.l[1] < c.a[1] ? -8 : 12)}"/>${block(c.l[0], c.l[1], c.t)}</g>`).join('');
  svg.innerHTML = `
    <g transform="translate(30 120)">${penAssembled(1)}</g>
    <g transform="translate(40 318) rotate(-2)">${P.cap()}</g>
    <g class="callouts rel">${callouts}${block(660, 300, ['ASSEMBLED by 300 people at', 'Marne-la-Vallée, or 1,050 in', 'Manaus on 12-hour shifts.', '48% owned by one family.'], 'assembled')}</g>`;
  $('#hero-callout-list').innerHTML = co.map(c => `<li><b>${esc(c.t[0])}</b> ${esc(c.t.slice(1).join(' '))}</li>`).join('') + '<li><b>ASSEMBLED</b> by 300 people at Marne-la-Vallée, or 1,050 in Manaus on 12-hour shifts. 48% owned by one family.</li>';
}

/* =====================================================================
   2. View switch: thing / relations. */
let userToggled = false;
function setView(v, byUser) {
  document.documentElement.dataset.view = v;
  $$('#view-switch span').forEach(s => s.classList.toggle('on', s.dataset.v === v));
  const lc = $('#look-closer');
  if (lc) lc.textContent = v === 'relations' ? 'Look away' : 'Look closer';
  if (byUser) { userToggled = true; store.set('tp-view', v); }
}
function initView() {
  const saved = store.get('tp-view');
  if (saved === 'relations' || saved === 'thing') { userToggled = true; setView(saved); } else setView('thing');
  $('#view-switch').addEventListener('click', () => setView(document.documentElement.dataset.view === 'thing' ? 'relations' : 'thing', true));
  $('#look-closer').addEventListener('click', () => setView(document.documentElement.dataset.view === 'thing' ? 'relations' : 'thing', true));
  /* crossing the threshold of Plate II flips the switch once, unless the reader already chose */
  const p2 = $('#plate-2');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting && !userToggled && document.documentElement.dataset.view === 'thing') { setView('relations'); io.disconnect(); } }); }, {threshold: 0.15});
    io.observe(p2);
  }
}

/* =====================================================================
   3. Counters. */
const seen = {commodities: new Set(), people: new Set(), countries: new Set(), km: 0, chains: new Set()};
function haversine(a, b) {
  const R = 6371, r = x => x * Math.PI / 180;
  const dLat = r(b[0] - a[0]), dLon = r(b[1] - a[1]);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
function legsKm(legs) {
  let km = 0;
  legs.forEach(leg => { for (let i = 1; i < leg.length; i++) { const a = TP.PLACES[leg[i - 1]], b = TP.PLACES[leg[i]]; if (a && b) km += haversine(a.ll, b.ll); } });
  return km;
}
function updateCounters() {
  const vals = {commodities: seen.commodities.size, people: seen.people.size, countries: seen.countries.size, km: Math.round(seen.km / 100) * 100};
  $$('[data-c]').forEach(el => { el.textContent = fmt(vals[el.dataset.c]); });
}
function seeChain(key) {
  if (seen.chains.has(key)) return;
  seen.chains.add(key);
  const ch = TP.CHAINS[key];
  ch.steps.forEach(st => { seen.commodities.add(st.id); if (st.who) seen.people.add(st.id); const pl = TP.PLACES[st.place]; if (pl) seen.countries.add(pl.cc); });
  seen.km += legsKm(ch.legs);
  updateCounters();
}

/* =====================================================================
   4. Chain strips. */
const KIND_LABEL = {earth: 'the earth', process: 'process', part: 'the part', plant: 'BIC plant', transport: 'in transit', retail: 'retail'};
function fnLinks(ids) { return (ids || []).map(id => `<a class="fn" data-src="${id}"></a>`).join(''); }
function renderChain(key) {
  const host = $('#chain-' + key); if (!host) return;
  const ch = TP.CHAINS[key];
  host.innerHTML = `<div class="chain-head"><h3>Chain · ${esc(ch.title)} · from the earth to the pen</h3><span class="chain-legend">tap a card · a card that enters from the side is a branch</span></div>
    <div class="chain-strip" role="list">${ch.steps.map(st => {
      const pl = TP.PLACES[st.place];
      return `<div class="node ${st.branch ? 'branch' : ''}" role="listitem"><button class="node-card" type="button" data-step="${st.id}" aria-expanded="false">
        <span class="node-kind"><span>${st.branch ? 'branch · ' : ''}${KIND_LABEL[st.kind] || st.kind}</span><span class="tier tier-${st.tier}">${st.tier}</span></span>
        <span class="node-name">${esc(st.name)}</span>
        ${pl ? `<span class="node-place">${esc(pl.name)}, ${esc(pl.cc)}</span>` : ''}
        ${st.qty ? `<span class="node-qty">${esc(st.qty)}</span>` : '<span class="node-qty"></span>'}
      </button></div>`; }).join('')}</div>
    <div class="node-detail hidden" aria-live="polite"></div>`;
  const detail = $('.node-detail', host);
  $$('.node-card', host).forEach(btn => btn.addEventListener('click', () => {
    const st = ch.steps.find(s => s.id === btn.dataset.step);
    const open = btn.parentElement.classList.contains('open');
    $$('.node', host).forEach(n => n.classList.remove('open'));
    $$('.node-card', host).forEach(b => b.setAttribute('aria-expanded', 'false'));
    if (open) { detail.classList.add('hidden'); return; }
    btn.parentElement.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
    const pl = TP.PLACES[st.place];
    detail.innerHTML = `
      <div><h5>What happens</h5><p>${esc(st.what)}</p></div>
      ${st.who ? `<div class="rel"><h5>Who does it, for what</h5><p>${esc(st.who)}</p></div>` : ''}
      ${st.owner ? `<div class="rel"><h5>Who owns it</h5><p>${esc(st.owner)}</p></div>` : ''}
      <div class="thing-only"><h5>Relations hidden</h5><p>Switch to <b>Relations</b> in the header to see who does this work, for what, and who owns the result.</p></div>
      <div><h5>Per pen · place · sources</h5><p class="srcs">${st.qty ? esc(st.qty) + ' · ' : ''}${pl ? esc(pl.name) + ', ' + esc(pl.cc) + ' · ' : ''}tier ${st.tier} ${fnLinks(st.src)}</p></div>`;
    detail.classList.remove('hidden');
    numberFootnotes();
    seen.commodities.add(st.id); if (st.who) seen.people.add(st.id); if (pl) seen.countries.add(pl.cc); updateCounters();
  }));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) { seeChain(key); io.disconnect(); } }); }, {threshold: 0.2});
    io.observe(host);
  } else seeChain(key);
}

/* =====================================================================
   5. Plate I: knolled parts. */
function initAnatomy() {
  const svg = $('#fig-anatomy');
  const rows = [
    {n: 1, id: 'cap', y: 70, x: 200, draw: () => P.cap(), lbl: 'Cap'},
    {n: 2, id: 'tip', y: 150, x: 240, draw: () => P.tip(), lbl: 'Tip'},
    {n: 3, id: 'ball', y: 150, x: 200, draw: () => P.ball(), lbl: 'Ball'},
    {n: 4, id: 'tube', y: 220, x: 200, draw: () => P.tube(), lbl: 'Ink tube'},
    {n: 5, id: 'ink', y: 220, x: 200, draw: () => P.ink(0.92), lbl: 'Ink'},
    {n: 6, id: 'barrel', y: 300, x: 200, draw: () => P.barrel(), lbl: 'Barrel'},
    {n: 7, id: 'plug', y: 300, x: 200, draw: () => P.plug(), lbl: 'Plug'}
  ];
  const ballDetached = `<g transform="translate(200 150)">${P.ball()}</g>`;
  svg.innerHTML = `
    <line x1="150" y1="30" x2="150" y2="340" class="grid"/>
    ${rows.filter(r => r.id !== 'ball').map(r => `<g transform="translate(${r.x} ${r.y})">${r.draw()}</g>`).join('')}
    ${ballDetached}
    ${[['1', 70, 'Cap'], ['2 · 3', 150, 'Tip and ball'], ['4 · 5', 220, 'Ink tube and ink'], ['6 · 7', 300, 'Barrel and plug']].map(([n, y, t]) => `<text x="40" y="${y - 6}" class="lbl big anat-no">${n}</text><text x="40" y="${y + 16}" class="lbl muted anat-lbl">${t}</text>`).join('')}
    <text x="200" y="352" class="lbl muted">Drawn to one scale: the pen is 149 mm; the ball is 1 mm. The tip and ball are shown pulled apart.</text>`;
  const table = $('#parts-table tbody');
  table.innerHTML = TP.PARTS.map(p => `<tr data-part="${p.id}"><td class="n">${p.n}</td><td>${esc(p.name)}</td><td>${esc(p.material)} <a class="fn" data-src="${p.chain === 'ball' ? 'wiki-cristal' : 'model'}"></a></td><td class="m">${esc(p.mass)}</td></tr>`).join('');
  const parts = $$('.part-g', svg);
  const setActive = id => {
    parts.forEach(g => { g.classList.toggle('active', g.dataset.part === id); g.classList.toggle('dim-out', !!id && g.dataset.part !== id); });
    $$('tr', table).forEach(tr => tr.classList.toggle('active', tr.dataset.part === id));
    const p = TP.PARTS.find(x => x.id === id);
    $('#anatomy-readout').innerHTML = p ? `<b>${p.n} · ${esc(p.name)}</b> · ${esc(p.material)} · ${esc(p.mass)} · opens ${({ball: 'Plate III', tip: 'Plate IV', body: 'Plate V', ink: 'Plate VI'})[p.chain]}` : 'Masses are estimates that sum to the listed 5.8 g <span class="tier tier-C">C</span>';
  };
  parts.forEach(g => { g.addEventListener('mouseenter', () => setActive(g.dataset.part)); g.addEventListener('mouseleave', () => setActive(null)); g.addEventListener('click', () => { const p = TP.PARTS.find(x => x.id === g.dataset.part); if (p) location.hash = ({ball: 'plate-3', tip: 'plate-4', body: 'plate-5', ink: 'plate-6'})[p.chain]; }); });
  $$('tr', table).forEach(tr => { tr.addEventListener('mouseenter', () => setActive(tr.dataset.part)); tr.addEventListener('mouseleave', () => setActive(null)); tr.addEventListener('click', () => { const p = TP.PARTS.find(x => x.id === tr.dataset.part); location.hash = ({ball: 'plate-3', tip: 'plate-4', body: 'plate-5', ink: 'plate-6'})[p.chain]; }); });
}

/* =====================================================================
   6. Plate II: the shift clock and the dots. */
const CLOCK = {
  manaus: {hours: 12, out: 3.7e6 / 2, per: (3.7e6 / 2) / 262.5, sec: (1050 / 4 * 2 * 12 * 3600) / 3.7e6, outL: 'products off the line in one shift', perL: 'per worker on the shift', note: 'Four crews of about 262 rotate through two 12-hour shifts a day, 353 days a year. One shift: 1.85 million products across pens, lighters and razors, about 7,050 per worker, 6.1 seconds of on-site labour per product. Sources: BIC\'s Manaus figures; the arithmetic is ours.'},
  france: {hours: 7, out: 2.5e6, per: 2.5e6 / 300, sec: (300 * 7 * 3600) / 2.5e6, outL: 'instruments in one paid day of the site', perL: 'per employee per day', note: '300 people, seven paid hours each under the 35-hour week, and 2.5 million finished instruments a day: 3.0 seconds of on-site labour per instrument. The same site also makes 8.5 million balls and tips a day for other plants, so the true figure per Cristal is lower still.'}
};
function initClock() {
  const svg = $('#fig-clock'); svg.classList.add('clock');
  const box = $('#clock-stats');
  let mode = 'manaus', anim = null;
  const ticks = Array.from({length: 60}, (_, i) => { const a = i * 6 * Math.PI / 180, big = i % 5 === 0; const r1 = big ? 150 : 160, r2 = 170; return `<line class="tick" x1="${220 + r1 * Math.sin(a)}" y1="${220 - r1 * Math.cos(a)}" x2="${220 + r2 * Math.sin(a)}" y2="${220 - r2 * Math.cos(a)}" ${big ? '' : 'opacity=".45"'}/>`; }).join('');
  const nums = Array.from({length: 12}, (_, i) => { const a = (i + 1) * 30 * Math.PI / 180; return `<text class="lbl" text-anchor="middle" dominant-baseline="middle" x="${220 + 128 * Math.sin(a)}" y="${220 - 128 * Math.cos(a)}" font-size="15">${i + 1}</text>`; }).join('');
  svg.innerHTML = `<circle class="face" cx="220" cy="220" r="190"/>${ticks}${nums}
    <path id="shift-band" class="shiftband" d=""/>
    <text x="220" y="292" class="lbl muted" text-anchor="middle" font-size="12" id="clock-cap">12-hour shift</text>
    <line id="hand" class="hand" x1="220" y1="220" x2="220" y2="70"/><circle cx="220" cy="220" r="5" class="red-fill"/>`;
  const band = $('#shift-band'), hand = $('#hand');
  const setBand = h => { const a = h / 12 * 2 * Math.PI; const x = 220 + 182 * Math.sin(a), y = 220 - 182 * Math.cos(a); band.setAttribute('d', `M220 38 A182 182 0 ${h > 6 ? 1 : 0} 1 ${x} ${y}`); $('#clock-cap').textContent = h === 12 ? '12-hour shift' : '7-hour day'; };
  const setHand = h => { const a = h / 12 * 2 * Math.PI; hand.setAttribute('x2', 220 + 150 * Math.sin(a)); hand.setAttribute('y2', 220 - 150 * Math.cos(a)); };
  const readout = (t) => { const m = CLOCK[mode]; $('[data-r=out]', box).textContent = fmt(m.out * t); $('[data-r=per]', box).textContent = fmt(m.per * t); $('[data-r=sec]', box).textContent = m.sec.toFixed(1) + ' s'; $('[data-l=out]', box).textContent = m.outL; $('[data-l=per]', box).textContent = m.perL; $('#clock-note').textContent = m.note; };
  const setMode = m => { mode = m; $$('#clock-modes .chip').forEach(c => c.classList.toggle('on', c.dataset.mode === m)); if (anim) cancelAnimationFrame(anim); setBand(CLOCK[m].hours); setHand(0); readout(1); };
  $$('#clock-modes .chip').forEach(c => c.addEventListener('click', () => setMode(c.dataset.mode)));
  $('#run-shift').addEventListener('click', () => {
    if (anim) cancelAnimationFrame(anim);
    const m = CLOCK[mode], dur = reduced ? 1 : m.hours * 1000, t0 = performance.now();
    const step = now => { const t = Math.min(1, (now - t0) / dur); setHand(m.hours * t); readout(t); if (t < 1) anim = requestAnimationFrame(step); else anim = null; };
    anim = requestAnimationFrame(step);
  });
  setMode('manaus');
}
function initDots() {
  const svg = $('#fig-dots');
  const cell = 5, gap = 1.6, perRow = 48;
  const grid = (n, red, x0, y0) => { let s = ''; for (let i = 0; i < n; i++) { const r = Math.floor(i / perRow), c = i % perRow; s += `<rect x="${x0 + c * (cell + gap)}" y="${y0 + r * (cell + gap)}" width="${cell}" height="${cell}" class="${i < red ? 'red-fill' : 'ink-fill'}"/>`; } return s; };
  const rows1 = Math.ceil(1428 / perRow), h1 = rows1 * (cell + gap);
  svg.innerHTML = `<text x="0" y="11" class="lbl" font-size="11">Birmingham, 1861 · 1,428 steel-pen workers</text><text x="0" y="24" class="lbl red" font-size="11">1,268 of them women and girls, from age 5</text>
    ${grid(1428, 1268, 0, 32)}
    <text x="0" y="${32 + h1 + 22}" class="lbl" font-size="11">Marne-la-Vallée, 2024 · 300 workers</text>
    ${grid(300, 0, 0, 32 + h1 + 30)}`;
  svg.setAttribute('viewBox', `0 0 320 ${32 + h1 + 30 + Math.ceil(300 / perRow) * (cell + gap) + 6}`);
}

/* =====================================================================
   7. Plate III: the tip in section, and the shares. */
function initTipSection() {
  $('#fig-tipsection').innerHTML = `
    <line x1="40" y1="60" x2="560" y2="60" class="ink-line"/><text x="44" y="52" class="lbl muted">paper</text>
    <path d="M240 30 H360 M240 24 V36 M360 24 V36" class="dim"/><text x="300" y="20" class="lbl" text-anchor="middle">Ø 1.0 mm</text>
    <path d="M236 100 L222 130 L206 330 L394 330 L378 130 L364 100 Z M245 100 L236 125 V205 H278 V330 H322 V205 H364 V125 L355 100 Z" fill-rule="evenodd" class="ink-line hatch2"/>
    <path d="M236 150 V205 H278 V380 H322 V205 H364 V150 Z" class="ink-fill" opacity=".85"/>
    <path d="M278 330 V380 M322 330 V380" class="ink-line thin"/>
    <circle cx="300" cy="120" r="60" class="ink-line paper-fill"/><circle cx="300" cy="120" r="60" class="hatch" opacity=".35"/><circle cx="282" cy="102" r="6" class="paper-fill"/>
    <g class="lbl">
      <path d="M330 84 L420 72" class="dim"/><text x="424" y="76">tungsten carbide ball, 6% cobalt</text>
      <path d="M362 104 L420 118" class="dim"/><text x="424" y="122">lip, crimped over the ball</text>
      <path d="M366 160 L420 164" class="red-line thin"/><text x="424" y="168" class="lbl red">clearance ≈ 3 µm, drawn 100× too big</text>
      <path d="M382 260 L420 254" class="dim"/><text x="424" y="258">brass housing: 60% copper, 40% zinc</text>
      <path d="M300 300 L420 300" class="dim"/><text x="424" y="304">ink, under pressure of nothing but gravity</text>
      <text x="40" y="190">the ball rolls forward,</text><text x="40" y="208">films the paper with ink,</text><text x="40" y="226">and is wiped by the socket.</text>
      <text x="40" y="262" class="muted">8.5 million of these a day</text><text x="40" y="280" class="muted">from one building near Paris.</text>
      <text x="300" y="396" text-anchor="middle" class="muted">to the tube: 0.4 g of ink, 3 km of line</text>
    </g>`;
}
function initShares() {
  const bar = (y, title, segs) => {
    let x = 40; const W = 520;
    const rects = segs.map(s => { const w = W * s.v / 100; const r = `<rect x="${x}" y="${y}" width="${w}" height="52" class="ink-line thin ${s.cls}"/>` + (w > 70 ? `<text x="${x + 10}" y="${y + 32}" class="lbl" font-size="15">${esc(s.n)} ${s.v}%</text>` : ''); x += w; return r; }).join('');
    let lx = 40; const under = segs.filter(s => W * s.v / 100 <= 70).map(s => { const start = segs.slice(0, segs.indexOf(s)).reduce((a, b) => a + W * b.v / 100, 40); const w = W * s.v / 100; const t = `<path d="M${start + w / 2} ${y + 52} V${y + 66}" class="dim"/><text x="${start + w / 2}" y="${y + 80}" class="lbl muted" text-anchor="${start + w / 2 > 480 ? 'end' : 'start'}" font-size="12">${esc(s.n)} ${s.v}%</text>`; return t; }).join('');
    return `<text x="40" y="${y - 14}" class="lbl" font-size="14">${esc(title)}</text>${rects}${under}`;
  };
  $('#fig-shares').innerHTML = bar(60, 'Tungsten · world mine production 2025 · 85,000 t', [{n: 'China', v: 79, cls: 'hatch'}, {n: 'Vietnam', v: 4, cls: 'hatch2'}, {n: 'others', v: 17, cls: 'paper-fill'}]) +
    bar(220, 'Cobalt · world mine production 2025 · 310,000 t', [{n: 'Congo', v: 74, cls: 'rhatch'}, {n: 'Indonesia', v: 14, cls: 'hatch2'}, {n: 'others', v: 12, cls: 'paper-fill'}]) +
    `<text x="40" y="360" class="lbl muted" font-size="13">Both metals are in the ball. Tungsten is a 3TG conflict mineral under US and EU law.</text>
     <text x="40" y="382" class="lbl muted" font-size="13">China restricted tungsten exports in Feb 2025; Congo banned cobalt exports the same month.</text>`;
}

/* =====================================================================
   8. Plate IV: the funnel. Area is mass. */
function initFunnel() {
  const k = 11; const r = m => k * Math.sqrt(m);
  const base = 300, cx = 210;
  const items = [
    {m: 100, n: '≈ 100 g of rock moved (ore plus waste)', cls: 'hatch2'},
    {m: 25, n: '≈ 25 g of ore, 0.6% copper', cls: 'hatch'},
    {m: 0.5, n: '≈ 0.5 g of concentrate, 30% copper', cls: 'ink-fill'},
    {m: 0.15, n: '0.15 g of refined copper', cls: 'red-fill'}
  ];
  const circles = items.map(it => `<circle cx="${cx}" cy="${base - r(it.m)}" r="${r(it.m)}" class="ink-line ${it.cls}"/>`).join('');
  const labels = items.map((it, i) => { const y = 70 + i * 46; const rr = r(it.m); const ax = cx + rr * 0.7, ay = base - rr - (rr > 20 ? -rr * 0.3 : 0); return `<path d="M${cx + rr} ${base - rr} L${cx + rr + 30} ${y} L560 ${y}" class="dim"/><text x="568" y="${y + 4}" class="lbl" font-size="14">${esc(it.n)}</text>`; }).join('');
  const tipR = r(0.24), penR = r(5.8);
  $('#fig-funnel').innerHTML = `${circles}${labels}
    <circle cx="640" cy="${base - tipR}" r="${tipR}" class="ink-line hatch2"/><text x="640" y="${base + 22}" class="lbl" font-size="13" text-anchor="middle">the tip, 0.24 g</text>
    <circle cx="760" cy="${base - penR}" r="${penR}" class="ink-line glass"/><text x="760" y="${base + 22}" class="lbl" font-size="13" text-anchor="middle">the pen, 5.8 g</text>
    <line x1="40" y1="${base}" x2="860" y2="${base}" class="axis"/>
    <text x="40" y="${base + 24}" class="lbl muted" font-size="12">ground level. Everything above it was below it.</text>`;
}

/* =====================================================================
   9. Plate V: the mould and the timeline. */
function initMould() {
  const svg = $('#fig-mould');
  const cav = (x, y) => `M${x} ${y - 16} H${x + 480} L${x + 540} ${y - 5} L${x + 560} ${y} L${x + 540} ${y + 5} L${x + 480} ${y + 16} H${x} Z`;
  const ys = [130, 200, 270, 340];
  svg.innerHTML = `
    <rect x="60" y="80" width="680" height="300" class="ink-line hatch2" opacity=".9"/>
    <text x="180" y="104" class="lbl muted" font-size="12">lower half · hardened tool steel · cut to microns</text>
    <path d="M110 110 V360" class="ink-line thin"/><circle cx="110" cy="96" r="8" class="ink-line paper-fill"/><text x="124" y="100" class="lbl muted" font-size="11">sprue</text>
    ${ys.map(y => `<path d="M110 ${y} H140" class="ink-line thin"/><path d="${cav(140, y)}" class="ink-line paper-fill"/>`).join('')}
    <g class="mould-half mould-top"><rect x="60" y="80" width="680" height="300" class="ink-line" fill="var(--paper)" opacity=".92"/><text x="380" y="236" class="lbl" font-size="16" text-anchor="middle">upper half · closed</text><text x="380" y="258" class="lbl muted" font-size="12" text-anchor="middle">click to open the mould</text></g>
    ${ys.map(y => `<g class="mould-part"><path d="${cav(140, y)}" class="ink-line glass"/><path d="M140 ${y - 6} H620 M140 ${y + 6} H620" class="ink-line thin" opacity=".5"/></g>`).join('')}
    <text x="60" y="410" class="lbl muted" font-size="12">Shot at about 200 °C, cooled, opened, ejected. Every few seconds. For years.</text>`;
  let count = 0, busy = false;
  const cycle = () => {
    if (busy) return; busy = true; svg.classList.add('mould-open');
    setTimeout(() => { count += 4; $('#mould-count').textContent = fmt(count); seen.commodities.add('mould-cycle'); updateCounters(); }, 900);
    setTimeout(() => { svg.classList.remove('mould-open'); busy = false; }, reduced ? 300 : 2400);
  };
  $('#cycle-mould').addEventListener('click', cycle);
  svg.addEventListener('click', cycle);
}
function initTimeline() {
  const top = 40, bottom = 396, days = d => top + (bottom - top) * Math.log10(d) / Math.log10(3652500);
  const x0 = 150, w = 70;
  const bands = [
    {a: 1, b: 60, cls: 'ink-fill', op: .9, n: 'in use'},
    {a: 60, b: 365, cls: 'paper-fill', op: 1, n: 'in a drawer, then the bin'},
    {a: 365, b: 36525, cls: 'hatch2', op: 1, n: 'landfill: still a pen'},
    {a: 36525, b: 3652500, cls: 'xhatch', op: 1, n: 'still polystyrene, in pieces'}
  ];
  const ticks = [[1, '1 day'], [7, '1 week'], [30, '1 month'], [365, '1 year'], [3650, '10 years'], [36525, '100 years'], [365250, '1,000 years'], [3652500, '10,000 years']];
  $('#fig-timeline').innerHTML = `
    ${bands.map(b => `<rect x="${x0}" y="${days(b.a)}" width="${w}" height="${days(b.b) - days(b.a)}" class="ink-line thin ${b.cls}" opacity="${b.op}"/>`).join('')}
    ${ticks.map(([d, l]) => `<line x1="${x0 - 8}" y1="${days(d)}" x2="${x0}" y2="${days(d)}" class="ink-line thin"/><text x="${x0 - 14}" y="${days(d) + 4}" class="lbl muted" font-size="12" text-anchor="end">${l}</text>`).join('')}
    <g class="lbl" font-size="14">
      <path d="M${x0 + w} ${days(60)} H${x0 + w + 30}" class="dim"/><text x="${x0 + w + 36}" y="${days(60) + 5}">3 km written: about two months of daily use <tspan class="red">C</tspan></text>
      <path d="M${x0 + w} ${days(365)} H${x0 + w + 30}" class="dim"/><text x="${x0 + w + 36}" y="${days(365) + 5}">thrown away</text>
      <path d="M${x0 + w} ${days(365 * 80)} H${x0 + w + 30}" class="red-line thin"/><text x="${x0 + w + 36}" y="${days(365 * 80) + 5}" class="lbl red">your lifetime ends about here</text>
      <path d="M${x0 + w} ${days(36525 * 3)} H${x0 + w + 30}" class="dim"/><text x="${x0 + w + 36}" y="${days(36525 * 3) + 5}">no known timescale for biodegradation</text>
      <path d="M${x0 + w} ${days(3652500)} H${x0 + w + 30}" class="dim"/><text x="${x0 + w + 36}" y="${days(3652500) + 5}">the age of agriculture</text>
    </g>
    <text x="${x0}" y="24" class="lbl muted" font-size="12">time, log scale, downward</text>`;
}

/* =====================================================================
   10. Plate VI: the beaker and the sealed card. */
function initInk() {
  const bands = [{n: 'solvents', v: 55, r: '40 to 70%', i: 'benzyl alcohol, phenoxyethanol, glycol ethers', cls: 'hatch2'}, {n: 'resins', v: 22, r: '15 to 35%', i: 'ketone and rosin-ester resins', cls: 'hatch'}, {n: 'dyes', v: 18, r: '5 to 30%', i: 'crystal violet, Victoria blue, phthalocyanine', cls: 'ink-fill'}, {n: 'additives', v: 5, r: 'a few percent', i: 'oleic acid for the ball, biocides', cls: 'rhatch'}];
  const top = 90, bot = 330, H = bot - top; let y = bot;
  bands.forEach(b => { b.h = H * b.v / 100; y -= b.h; b.y = y; b.c = y + b.h / 2; });
  /* label blocks, top to bottom, spread so they never overlap */
  const order = bands.slice().sort((a, b) => a.c - b.c); let prev = 60;
  order.forEach(b => { b.ly = Math.max(prev, b.c - 18); prev = b.ly + 56; });
  const rects = bands.map(b => `<rect x="96" y="${b.y}" width="208" height="${b.h}" class="ink-line thin ${b.cls}"/><path d="M304 ${b.c} L330 ${b.ly + 6} H344" class="dim"/><text x="352" y="${b.ly + 10}" class="lbl" font-size="14">${b.n} · ${b.v}% typical</text><text x="352" y="${b.ly + 28}" class="lbl muted" font-size="12">${b.r} by weight</text><text x="352" y="${b.ly + 44}" class="lbl muted" font-size="12">${esc(b.i)}</text>`).join('');
  $('#fig-ink').innerHTML = `
    <path d="M80 40 L80 330 Q80 344 94 344 H306 Q320 344 320 330 V40" class="ink-line thick"/><path d="M70 40 H90 M310 40 H330" class="ink-line"/>
    ${rects}
    <text x="96" y="70" class="lbl muted" font-size="12">a typical oil-based ballpoint ink</text>
    <g transform="translate(660 60)">
      <rect x="0" y="0" width="220" height="260" rx="3" class="sealed ink-line"/>
      <text x="110" y="44" class="lbl" font-size="12" text-anchor="middle" letter-spacing="2">SOCIÉTÉ BIC</text>
      <text x="110" y="84" class="lbl big" text-anchor="middle">Ink formula</text>
      <line x1="30" y1="100" x2="190" y2="100" class="ink-line thin"/>
      <text x="110" y="128" class="lbl muted" font-size="13" text-anchor="middle">undisclosed since 1950</text>
      <text x="110" y="150" class="lbl muted" font-size="13" text-anchor="middle">3 tonnes a day</text>
      <text x="110" y="172" class="lbl muted" font-size="13" text-anchor="middle">Marne-la-Vallée</text>
      <g transform="translate(110 218) rotate(-11)"><rect x="-84" y="-20" width="168" height="40" rx="3" class="red-line" stroke-width="2.5"/><text x="0" y="7" class="lbl red" font-size="19" text-anchor="middle" letter-spacing="3" font-weight="700">TRADE SECRET</text></g>
    </g>`;
}

/* =====================================================================
   11. Plate VII: the map. Equal Earth, hand-rolled. */
const EE = {A1: 1.340264, A2: -0.081106, A3: 0.000893, A4: 0.003796, M: Math.sqrt(3) / 2};
function project(lat, lon) {
  const l = lon * Math.PI / 180, p = lat * Math.PI / 180;
  const t = Math.asin(EE.M * Math.sin(p)), t2 = t * t, t6 = t2 * t2 * t2;
  const x = 2 * Math.sqrt(3) * l * Math.cos(t) / (3 * (EE.A1 + 3 * EE.A2 * t2 + t6 * (7 * EE.A3 + 9 * EE.A4 * t2)));
  const y = t * (EE.A1 + EE.A2 * t2 + t6 * (EE.A3 + EE.A4 * t2));
  const s = 184.7; return [500 + x * s, 258 - y * s];
}
function topoRings(topo) {
  const {scale, translate} = topo.transform;
  const arcs = topo.arcs.map(arc => { let x = 0, y = 0; return arc.map(([dx, dy]) => { x += dx; y += dy; return [x * scale[0] + translate[0], y * scale[1] + translate[1]]; }); });
  const ring = idx => { let pts = []; idx.forEach(i => { let a = i < 0 ? arcs[~i].slice().reverse() : arcs[i]; if (pts.length) a = a.slice(1); pts = pts.concat(a); }); return pts; };
  const out = []; const land = topo.objects.land;
  const geoms = land.type === 'GeometryCollection' ? land.geometries : [land];
  geoms.forEach(g => { if (g.type === 'Polygon') out.push(g.arcs.map(ring)); else if (g.type === 'MultiPolygon') g.arcs.forEach(p => out.push(p.map(ring))); });
  return out;
}
function gcPoints(a, b, n) {
  n = n || 48; const r = x => x * Math.PI / 180, d = x => x * 180 / Math.PI;
  const p1 = r(a[0]), l1 = r(a[1]), p2 = r(b[0]), l2 = r(b[1]);
  const dd = 2 * Math.asin(Math.sqrt(Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin((l2 - l1) / 2) ** 2));
  if (dd < 1e-9) return [a, b];
  const pts = [];
  for (let i = 0; i <= n; i++) { const f = i / n, A = Math.sin((1 - f) * dd) / Math.sin(dd), B = Math.sin(f * dd) / Math.sin(dd);
    const x = A * Math.cos(p1) * Math.cos(l1) + B * Math.cos(p2) * Math.cos(l2), y = A * Math.cos(p1) * Math.sin(l1) + B * Math.cos(p2) * Math.sin(l2), z = A * Math.sin(p1) + B * Math.sin(p2);
    pts.push([d(Math.atan2(z, Math.sqrt(x * x + y * y))), d(Math.atan2(y, x))]); }
  return pts;
}
function arcPath(a, b) {
  const pts = gcPoints(a, b); let dstr = '', prev = null;
  pts.forEach(p => { const [x, y] = project(p[0], p[1]); if (prev && Math.abs(p[1] - prev[1]) > 180) dstr += ` M${x} ${y}`; else dstr += (dstr ? ' L' : 'M') + `${x} ${y}`; prev = p; });
  return dstr;
}
let currentShelf = 'chicago';
function initMap() {
  const svg = $('#fig-map');
  const chips = $('#shelf-chips');
  chips.innerHTML = Object.entries(TP.SHELVES).map(([k, s]) => `<button class="chip ${k === currentShelf ? 'on' : ''}" type="button" data-shelf="${k}">${esc(s.label)}</button>`).join('');
  const state = {land: ''};
  const draw = () => {
    const legs = []; Object.values(TP.CHAINS).forEach(ch => ch.legs.forEach(l => legs.push(l)));
    const route = TP.SHELVES[currentShelf].route;
    const blue = legs.map(leg => { let s = ''; for (let i = 1; i < leg.length; i++) s += `<path class="map-arc" d="${arcPath(TP.PLACES[leg[i - 1]].ll, TP.PLACES[leg[i]].ll)}"/>`; return s; }).join('');
    let red = ''; for (let i = 1; i < route.length; i++) red += `<path class="map-arc route" d="${arcPath(TP.PLACES[route[i - 1]].ll, TP.PLACES[route[i]].ll)}"/>`;
    const used = new Set(); legs.forEach(l => l.forEach(p => used.add(p))); route.forEach(p => used.add(p));
    const labelled = new Set(['montevrain', 'manaus', 'kolwezi', 'ganzhou', 'escondida', 'tengiz', 'vapi', 'manila', 'riau', 'shanghai', 'kalama', route[route.length - 1]]);
    const pins = Array.from(used).map(k => { const p = TP.PLACES[k]; const [x, y] = project(p.ll[0], p.ll[1]); const cls = k === 'montevrain' || k === 'manaus' ? 'plant' : (k === route[route.length - 1] ? 'shelf' : ''); return `<circle class="map-pin ${cls}" cx="${x}" cy="${y}" r="${cls ? 5 : 3.2}"/>` + (labelled.has(k) ? `<text class="map-lbl" x="${x + 7}" y="${y + 4}">${esc(p.name.split(' (')[0])}</text>` : ''); }).join('');
    const total = legsKm(legs) + legsKm([route]);
    svg.innerHTML = `<g>${state.land}</g>${blue}${red}${pins}
      <text x="20" y="506" class="lbl muted" font-size="12">black, dashed: materials to the factory · red: factory to your shelf · dots: places named on this page</text>`;
    $('#map-readout').innerHTML = `<b>${fmt(total)} km</b> of straight lines, summed · it writes 3 km`;
    $('#km-title').textContent = 'at least ' + fmt(Math.round(total / 1000) * 1000);
    $('#tag-price').textContent = TP.SHELVES[currentShelf].price; $('#tag-note').textContent = 'box of 50 · ' + TP.SHELVES[currentShelf].label + ' · Sep 2026';
    $('#rs-price').textContent = TP.SHELVES[currentShelf].price;
  };
  chips.addEventListener('click', e => { const b = e.target.closest('[data-shelf]'); if (!b) return; currentShelf = b.dataset.shelf; $$('.chip', chips).forEach(c => c.classList.toggle('on', c === b)); draw(); });
  draw();
  fetch('world.json').then(r => r.json()).then(topo => {
    const polys = topoRings(topo);
    state.land = `<path class="map-land" fill-rule="evenodd" d="${polys.map(poly => poly.map(ring => 'M' + ring.map(pt => project(pt[1], pt[0]).map(v => v.toFixed(1)).join(' ')).join('L') + 'Z').join('')).join('')}"/>`;
    draw();
  }).catch(() => { state.land = `<ellipse cx="500" cy="258" rx="498" ry="243" class="map-land"/>`; draw(); });
}

/* =====================================================================
   12. Plate VIII: the split. */
const SL = [
  {k: 'retail', l: 'retail price', min: 10, max: 60, step: 1, f: v => v + '¢'},
  {k: 'retailShare', l: 'store\'s share of the price', min: 0.2, max: 0.5, step: 0.01, f: v => Math.round(v * 100) + '%'},
  {k: 'grossMargin', l: 'BIC gross margin (2025: 48.8%)', min: 0.35, max: 0.6, step: 0.005, f: v => (v * 100).toFixed(1) + '%'},
  {k: 'labourHour', l: 'labour cost per hour, all in', min: 3, max: 70, step: 1, f: v => '$' + v},
  {k: 'pensPerWorkerHour', l: 'pens per worker-hour', min: 100, max: 3000, step: 10, f: v => fmt(v)}
];
function initFlow() {
  const p = Object.assign({}, TP.MODEL.defaults);
  const host = $('#sliders'); const box = $('#flow-stats');
  host.innerHTML = SL.map(s => `<div class="slider"><label for="sl-${s.k}"><span>${s.l}</span><b id="slv-${s.k}">${s.f(p[s.k])}</b></label><input type="range" id="sl-${s.k}" min="${s.min}" max="${s.max}" step="${s.step}" value="${p[s.k]}"></div>`).join('');
  SL.forEach(s => $('#sl-' + s.k).addEventListener('input', e => { p[s.k] = parseFloat(e.target.value); $('#slv-' + s.k).textContent = s.f(p[s.k]); draw(); }));
  const svg = $('#fig-flow');
  const draw = () => {
    const m = TP.MODEL.compute(p);
    const cols = [
      [{k: 'retail', l: 'Retail price', v: p.retail, c: 'neutral'}],
      [{k: 'store', l: 'The store', v: m.store, c: 's'}, {k: 'card', l: 'Card network', v: m.card, c: 's'}, {k: 'net', l: 'BIC\'s price', v: m.net, c: 'neutral'}],
      [{k: 'mat', l: 'Materials, energy, wear', v: m.matEnergy, c: 'c'}, {k: 'wages', l: 'Factory wages', v: m.labour, c: 'v'}, {k: 'circ', l: 'Marketing, logistics, admin', v: m.circ, c: 's'}, {k: 'ebit', l: 'Operating profit', v: m.ebit, c: 's'}],
      [{k: 'tax', l: 'Tax', v: m.tax, c: 's'}, {k: 'family', l: 'Bich family, 48%', v: m.family, c: 's'}, {k: 'other', l: 'Others, retained', v: m.other, c: 's'}]
    ];
    const links = [['retail', 'store'], ['retail', 'card'], ['retail', 'net'], ['net', 'mat'], ['net', 'wages'], ['net', 'circ'], ['net', 'ebit'], ['ebit', 'tax'], ['ebit', 'family'], ['ebit', 'other']];
    const H = 300, top = 34, sc = H / p.retail, xs = [40, 270, 500, 760], nw = 30, gap = 10;
    const pos = {};
    cols.forEach((col, ci) => { let y = top; if (ci === 3) y = pos.ebit.y; col.forEach(n => { n.x = xs[ci]; n.y = y; n.h = Math.max(0.5, n.v * sc); n.off = 0; pos[n.k] = n; y += n.h + (ci === 3 ? 4 : gap); }); });
    const fillFor = c => ({c: 'hatch', v: 'ink-fill', s: 'rhatch', neutral: 'wash'})[c];
    const strokeFor = c => c === 's' ? 'var(--red)' : 'var(--ink)';
    const ribbons = links.map(([a, b]) => { const s = pos[a], t = pos[b]; const h = t.h; const sy0 = s.y + s.off, sy1 = sy0 + h; s.off += h; const ty0 = t.y, ty1 = t.y + h; const sx = s.x + nw, tx = t.x, mx = (sx + tx) / 2; return `<path class="ribbon ${t.c === 's' ? 'surplus' : ''} ${fillFor(t.c)}" d="M${sx} ${sy0} C${mx} ${sy0} ${mx} ${ty0} ${tx} ${ty0} L${tx} ${ty1} C${mx} ${ty1} ${mx} ${sy1} ${sx} ${sy1} Z" style="${t.c === 'v' ? 'opacity:.9' : ''}"/>`; }).join('');
    const nodes = [], labels = [];
    cols.forEach((col, ci) => {
      const ls = col.map(n => ({n, y: n.y + n.h / 2})); for (let i = 1; i < ls.length; i++) if (ls[i].y < ls[i - 1].y + 20) ls[i].y = ls[i - 1].y + 20;
      ls.forEach(({n, y}) => { nodes.push(`<rect x="${n.x}" y="${n.y}" width="${nw}" height="${n.h}" class="bar-node ${fillFor(n.c)}" style="stroke:${strokeFor(n.c)}"/>`); const tx = ci === 0 ? n.x : n.x + nw + 8; const ty = ci === 0 ? n.y - 12 : y; labels.push(`<text class="flow-lbl ${n.c === 's' ? 'red' : ''}" x="${tx}" y="${ty + 4}">${esc(n.l)} <tspan class="val">${fmt1(n.v)}¢</tspan></text>`); });
    });
    svg.innerHTML = `${ribbons}${nodes.join('')}${labels.join('')}
      <g class="lbl" font-size="12"><rect x="40" y="418" width="18" height="12" class="hatch" style="stroke:var(--ink)"/><text x="64" y="428">c · materials, energy, machine wear</text><rect x="290" y="418" width="18" height="12" class="ink-fill"/><text x="314" y="428">v · wages that make the pen</text><rect x="540" y="418" width="18" height="12" class="rhatch" style="stroke:var(--red)"/><text x="564" y="428">s · surplus value, wherever it ends up</text></g>`;
    $('[data-r=v]', box).textContent = fmt1(m.v) + '¢'; $('[data-r=c]', box).textContent = fmt1(m.c) + '¢'; $('[data-r=s]', box).textContent = fmt1(m.s) + '¢';
    $('[data-r=rate]', box).textContent = isFinite(m.rate) ? Math.round(m.rate * 100) + '%' : '∞'; $('[data-r=sec]', box).textContent = m.seconds.toFixed(1) + ' s';
    $('#flow-note').textContent = m.labourCapped ? 'At this wage and pace the wages would exceed what BIC spends to make the pen, so they are capped at 85% of the cost of goods. Lower the wage or raise the pace.' : `s ÷ v = ${m.rate.toFixed(1)}: for every cent paid to the people who made the pen, ${m.rate.toFixed(1)} cents are kept by someone else. Marx's rate of surplus value.`;
  };
  draw();
}
function initCollapse() {
  const panel = (y, title, unit, items, lo, hi) => {
    const x0 = 100, W = 220, sx = v => x0 + W * (Math.log10(v) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo));
    return `<text x="0" y="${y}" class="lbl" font-size="12">${title}</text>` + items.map((it, i) => { const yy = y + 16 + i * 26; return `<text x="0" y="${yy + 12}" class="lbl muted" font-size="11">${it.y}</text><rect x="${x0}" y="${yy}" width="${Math.max(2, sx(it.v) - x0)}" height="16" class="ink-line thin ${i === items.length - 1 ? 'rhatch' : 'hatch2'}"/><text x="${sx(it.v) + 6}" y="${yy + 12}" class="lbl" font-size="11">${it.l}</text>`; }).join('') + `<line x1="${x0}" y1="${y + 12}" x2="${x0}" y2="${y + 16 + items.length * 26}" class="axis"/>`;
  };
  $('#fig-collapse').innerHTML = panel(14, 'Steel pen, Birmingham · pence per pen', 'd', [{y: '1820 by hand', v: 12, l: '12 d'}, {y: '1830 manufacture', v: 0.67, l: '0.67 d'}, {y: '1860s factory', v: 0.028, l: '0.03 d'}], 0.01, 30) +
    panel(140, 'Bic Cristal · US cents per pen, 2025 money', '¢', [{y: '1959 launch', v: 320, l: '320¢'}, {y: '2026 shelf', v: 33, l: '33¢'}], 10, 1000) +
    `<text x="0" y="230" class="lbl muted" font-size="11">Log scale. Birmingham: down 99.8% in forty years.</text><text x="0" y="246" class="lbl muted" font-size="11">Cristal: down about 90% in real terms since 1959.</text>`;
}

/* =====================================================================
   13. Plate IX: the regress. */
function initRegress() {
  const tree = $('#tree'); let opened = 0;
  const g = $('#gauge');
  function gauge(n) {
    const f = Math.min(1, n / 36); const a = Math.PI * (1 - f); const x = 140 + 110 * Math.cos(a), y = 140 - 110 * Math.sin(a); const large = f > 0.5 ? 1 : 0;
    g.innerHTML = `<svg viewBox="0 0 280 170" role="img" aria-label="Nausea gauge at ${Math.round(f * 100)} percent"><path class="g-arc" d="M30 140 A110 110 0 0 1 250 140"/>${f > 0.005 ? `<path class="g-fill" d="M30 140 A110 110 0 ${large} 1 ${x.toFixed(1)} ${y.toFixed(1)}"/>` : ''}<line class="g-needle" x1="140" y1="140" x2="${(140 + 96 * Math.cos(a)).toFixed(1)}" y2="${(140 - 96 * Math.sin(a)).toFixed(1)}"/><circle cx="140" cy="140" r="5" class="ink-fill"/><text class="g-lbl" x="30" y="162">calm</text><text class="g-lbl" x="250" y="162" text-anchor="end">nausea</text><text class="g-big" x="140" y="128" text-anchor="middle">${Math.round(f * 100)}%</text></svg>`;
  }
  function reveal() { const rs = $('#return-shelf'); if (rs.classList.contains('hidden')) { rs.classList.remove('hidden'); updateCounters(); } }
  const kindCls = k => (k === 'care' || k === 'rent' || k === 'capital' || k === 'state') ? 'red' : '';
  const addKids = (li, kids) => { const ul = document.createElement('ul'); kids.forEach(s => { const i = s.indexOf(':'); ul.appendChild(mk(s.slice(0, i), s.slice(i + 1))); }); li.appendChild(ul); return ul; };
  function mk(kind, name, realKids) {
    const li = document.createElement('li');
    li.innerHTML = `<button class="tnode" type="button" aria-expanded="false"><span class="k ${kindCls(kind)}">${esc(kind)}</span><span class="t">${esc(name)}</span></button>`;
    const b = $('button', li);
    b.addEventListener('click', () => {
      if (b.classList.contains('opened')) { const ul = $('ul', li); if (ul) { ul.hidden = !ul.hidden; b.setAttribute('aria-expanded', String(!ul.hidden)); } return; }
      b.classList.add('opened'); b.setAttribute('aria-expanded', 'true'); opened++; $('#opened').textContent = opened;
      const kids = realKids || (TP.REGRESS.templates[kind] ? TP.REGRESS.templates[kind](name) : []);
      if (TP.REGRESS.notes[kind]) { const n = document.createElement('div'); n.className = 'tnote'; n.textContent = TP.REGRESS.notes[kind]; li.appendChild(n); }
      if (!kids.length) { b.classList.add('terminal'); b.insertAdjacentHTML('beforeend', '<span class="k">⟂ ends here</span>'); }
      else { const ul = addKids(li, kids); if (!realKids && opened > 2) { const mark = document.createElement('div'); mark.className = 'tnote'; mark.textContent = '⟂ typed from here on: the page stopped tracing; the tree did not.'; ul.appendChild(mark); } }
      if (['part', 'material', 'commodity', 'machine', 'process'].includes(kind)) seen.commodities.add('r' + opened);
      if (kind === 'people') seen.people.add('r' + opened);
      updateCounters(); gauge(opened);
      if (opened >= 36) reveal();
    });
    return li;
  }
  const root = document.createElement('ul'); const rli = mk(TP.REGRESS.root.kind, TP.REGRESS.root.name, TP.REGRESS.root.children); root.appendChild(rli); tree.appendChild(root);
  $('button', rli).click();
  gauge(opened);
  $('#skip-checkout').addEventListener('click', () => { reveal(); $('#return-shelf').scrollIntoView({behavior: reduced ? 'auto' : 'smooth', block: 'center'}); });
}

/* =====================================================================
   14. Sources drawer and footnotes. */
function numberFootnotes() {
  const order = []; $$('.fn[data-src]').forEach(a => { const id = a.dataset.src; if (!order.includes(id)) order.push(id); a.textContent = String(order.indexOf(id) + 1); a.href = '#src-' + id; a.title = (TP.SOURCES.find(s => s.id === id) || {}).title || ''; });
  return order;
}
function initSources() {
  const order = numberFootnotes();
  const list = $('#source-list');
  const sorted = order.map(id => TP.SOURCES.find(s => s.id === id)).filter(Boolean).concat(TP.SOURCES.filter(s => !order.includes(s.id)));
  list.innerHTML = sorted.map((s, i) => `<div class="src" id="src-${s.id}"><div><span class="id">[${i + 1}]</span> <span class="tier tier-${s.tier}">${s.tier}</span> <span class="t">${esc(s.title)}</span></div><div class="p">${esc(s.pub)} · ${esc(s.date)}</div><div>${esc(s.note)}</div>${s.url.startsWith('#') ? '' : `<div><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.url.replace(/^https?:\/\//, '').slice(0, 70))}${s.url.length > 78 ? '…' : ''}</a></div>`}</div>`).join('');
  const drawer = $('#drawer'), scrim = $('#scrim');
  const openDrawer = id => { drawer.classList.add('open'); scrim.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); if (id) { const el = $('#src-' + id); if (el) { $$('.src.flash').forEach(x => x.classList.remove('flash')); el.classList.add('flash'); el.scrollIntoView({block: 'center'}); } } };
  const closeDrawer = () => { drawer.classList.remove('open'); scrim.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); };
  $('#open-sources').addEventListener('click', () => openDrawer());
  $('#close-sources').addEventListener('click', closeDrawer);
  scrim.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
  document.addEventListener('click', e => { const a = e.target.closest('.fn[data-src]'); if (!a) return; e.preventDefault(); openDrawer(a.dataset.src); });
}

/* =====================================================================
   15. Plate nav. */
function initNav() {
  const links = $$('.plate-nav a');
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id)); }); }, {rootMargin: '-40% 0px -55% 0px'});
  $$('main > section').forEach(s => io.observe(s));
}

/* =====================================================================
   boot */
function boot() {
  initProgressPen(); initHero(); initView();
  initAnatomy(); initClock(); initDots(); initTipSection(); initShares(); initFunnel(); initMould(); initTimeline(); initInk();
  ['ball', 'tip', 'body', 'ink', 'road'].forEach(renderChain);
  initMap(); initFlow(); initCollapse(); initRegress(); initSources(); initNav(); updateCounters();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
