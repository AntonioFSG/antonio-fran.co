/* The résumé's filter (resume/): a search box and two facets, kind of work and platform,
   the way a media library narrows a search. Without this script the whole résumé shows and the filter stays hidden.
   The filter is kept in the address (?q=, ?work=, ?platform=), so a filtered view can be shared. */
(() => {
  const xp = document.querySelector('.xp');
  const finder = xp && xp.querySelector('.finder');
  if (!finder) return;

  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const input = finder.querySelector('input');
  const tally = finder.querySelector('.tally');
  const clearTop = finder.querySelector('.clear');
  const none = xp.querySelector('.none');
  const list = xp.querySelector('.roles');
  const buttons = [...finder.querySelectorAll('.facet')];
  const roles = [...xp.querySelectorAll('.role')];
  const lines = [...xp.querySelectorAll('.line')].map(el => {
    const t = el.querySelector(':scope > .t');
    const role = el.closest('.role');
    return {
      el, t, raw: t.textContent, kids: [],
      w: el.dataset.w ? el.dataset.w.split('|') : [],
      p: el.dataset.p ? el.dataset.p.split('|') : [],
      hay: norm([t.textContent, role.dataset.who, el.dataset.w, el.dataset.p].join(' ')),
    };
  });
  lines.forEach(l => {
    const up = l.el.parentElement.closest('.line');
    if (up) lines.find(x => x.el === up).kids.push(l);
  });

  const state = { q: '', w: '', p: '' };
  const words = q => norm(q).split(/\s+/).filter(Boolean);
  const fits = (l, s) => words(s.q).every(x => l.hay.includes(x)) && (!s.w || l.w.includes(s.w)) && (!s.p || l.p.includes(s.p));

  function mark(l, q) {
    l.t.textContent = l.raw;
    const ws = words(q).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!ws.length) return;
    const parts = l.raw.split(new RegExp('(' + ws.join('|') + ')', 'gi'));
    if (parts.length < 2) return;
    l.t.textContent = '';
    parts.forEach((part, i) => {
      if (!part) return;
      if (i % 2) { const m = document.createElement('mark'); m.textContent = part; l.t.append(m); } else l.t.append(part);
    });
  }

  function update(save) {
    let shown = 0;
    lines.forEach(l => { l.ok = fits(l, state); if (l.ok) shown++; });
    lines.forEach(l => {
      const kid = l.kids.some(k => k.ok);
      l.el.classList.toggle('out', !l.ok && !kid);
      l.el.classList.toggle('ctx', !l.ok && kid);
      mark(l, l.ok ? state.q : '');
    });
    roles.forEach(r => r.classList.toggle('out', !r.querySelector('.line:not(.out)')));
    const on = Boolean(words(state.q).length || state.w || state.p);
    tally.textContent = on ? `${shown} of ${lines.length} lines` : `${lines.length} lines`;
    clearTop.hidden = !on;
    none.hidden = shown > 0;
    buttons.forEach(b => {
      const g = b.dataset.g, v = b.dataset.v;
      const n = lines.filter(l => fits(l, { ...state, [g]: v })).length;
      b.querySelector('.n').firstChild.nodeValue = n;
      b.classList.toggle('zero', n === 0);
      b.setAttribute('aria-pressed', String(state[g] === v));
    });
    if (save) {
      const u = new URL(location.href);
      [['q', 'q'], ['w', 'work'], ['p', 'platform']].forEach(([k, name]) =>
        state[k].trim() ? u.searchParams.set(name, state[k].trim()) : u.searchParams.delete(name));
      history.replaceState(null, '', u);
      // keep the top of the results in view when the list above the reader shrinks
      if (list.getBoundingClientRect().top < 0) {
        list.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
    }
  }

  const params = new URLSearchParams(location.search);
  const known = g => new Set(buttons.filter(b => b.dataset.g === g).map(b => b.dataset.v));
  state.q = input.value = params.get('q') || '';
  state.w = known('w').has(params.get('work')) ? params.get('work') : '';
  state.p = known('p').has(params.get('platform')) ? params.get('platform') : '';

  input.addEventListener('input', () => { state.q = input.value; update(true); });
  buttons.forEach(b => b.addEventListener('click', () => {
    const g = b.dataset.g;
    state[g] = state[g] === b.dataset.v ? '' : b.dataset.v;
    update(true);
  }));
  xp.querySelectorAll('.clear').forEach(c => c.addEventListener('click', () => {
    state.q = state.w = state.p = '';
    input.value = '';
    update(true);
    input.focus();
  }));

  finder.hidden = false;
  update(false);
})();
