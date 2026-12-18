/* File cards (home page, Files page, project pages). Loaded in <head>, so it is in place before a page is first shown.
   What it does, all of it optional: without it the cards are plain links.
   1. First seen in a visit: a card's number counts up, a word is drawn in, the red dots fill.
   2. Read before: the card says "Opened" (kept in this browser only, nothing is sent anywhere).
   3. Opening and closing: names the parts of the card that grow into, or shrink back from, a project's cover.
   4. A project's cover leads back to the Files page: coming from there, it goes back to the place on the wall that was left.
      A project opened from the Résumé page or a skill page ("See the project") leads back to that page instead, at the
      place that was left.
   The styles are in site.css ("Card states" and the last block). */
(function () {
  'use strict';
  var root = document.documentElement, OPENED = 'af-opened', ARRIVED = 'af-arrived';
  function read(store, key) { try { return JSON.parse(store.getItem(key) || '[]'); } catch (e) { return []; } }
  function add(store, key, v) { var a = read(store, key); if (a.indexOf(v) < 0) { a.push(v); try { store.setItem(key, JSON.stringify(a)); } catch (e) {} } }
  function path(url) { try { return new URL(url, location.href).pathname; } catch (e) { return ''; } }
  /* "…/files/<name>/" is a project page; "…/files/" and the home page hold the cards */
  function slugOf(url) { var m = /\/files\/([a-z0-9-]+)\/(?:index\.html)?$/.exec(path(url)); return m ? m[1] : ''; }
  function posterFor(slug) {
    var a = slug && document.querySelector('.poster .pt a[href$="files/' + slug + '/"]');
    return a ? a.closest('.poster') : null;
  }
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Opening and closing. A card and the cover of its page are the same poster at two sizes, so the browser draws one growing
     into the other. The parts that both have are named in pairs and travel: the plate ("poster"), the drawing or figure
     ("poster-art") and the title ("poster-title", when it breaks into the same lines in both). The top line ("poster-top")
     stays where it is. The cover's line under the drawing ("poster-sub"), and a title that breaks differently ("poster-head"),
     have no partner: they fade in last, in place. The card's own line under the drawing ("poster-note") has none either: it
     goes first, and comes back last, as does a card's title that breaks differently from the cover's ("poster-word"). Any other change of page gets the plain fade.
     The page being left says what it named (kept for the tab, for a few seconds), so the page that follows pairs up only
     when there is something to pair with. */
  var HAND = 'af-vt', named = [], rides = [];
  function give(el, name, width) {
    if (!el) return;
    el.style.viewTransitionName = name;
    if (width) el.style.width = width;   /* a box as wide as its words, so the small one and the large one scale alike */
    named.push(el);
  }
  function drop() {
    named.forEach(function (el) { el.style.viewTransitionName = ''; el.style.width = ''; });
    named = []; root.removeAttribute('data-vt'); root.removeAttribute('data-vt-dir'); root.removeAttribute('data-vt-glide');
    rides.forEach(function (an) { an.cancel(); }); rides = [];
  }
  /* Left to itself, the browser moves each travelling part by giving its box a new width and height at every frame. That is
     work for the page's own thread, and on a large or busy screen it stutters. glide() asks for the same movement as a scale
     of a box that already has its final size, which the graphics card does on its own. No words are reshaped by it: the
     drawing and the title grow by one figure across and down, exactly as the browser grows them, and only the plate, which
     is plain colour, changes shape. That is why a card's other words (its line under the drawing, and a title with no
     partner on the cover) are named apart from the plate: they ride with the plate's corner, at their own size.
     A browser that cannot do any of this keeps its own way of moving, untouched. */
  function glide() {
    if (!document.getAnimations) return;
    var plate = null;
    document.getAnimations().forEach(function (an) {
      var fx = an.effect, name = fx && fx.pseudoElement, m = name && /^::view-transition-group\((poster[a-z-]*)\)$/.exec(name);
      if (!m || !fx.getKeyframes || !fx.setKeyframes) return;
      var was = fx.getKeyframes(), from = was[0], w = from && parseFloat(from.width), h = from && parseFloat(from.height);
      if (!w || !h || !from.transform || from.transform === 'none') return;
      try {
        /* with nothing animated, the box reads as it will be at the end */
        fx.setKeyframes([]);
        var end = getComputedStyle(root, name), to = end.transform, sx = w / parseFloat(end.width), sy = h / parseFloat(end.height);
        /* the scale is measured from the box's top left corner, which this site's stylesheet sets: without it (an older copy
           of the stylesheet still in the visitor's browser), leave the movement alone */
        if (!/^0px 0px/.test(end.transformOrigin) || !(sx > 0 && sy > 0 && isFinite(sx) && isFinite(sy))) throw 0;
        if (m[1] !== 'poster') sy = sx;
        fx.setKeyframes([{ offset: 0, easing: from.easing, transform: from.transform + ' scale(' + sx + ',' + sy + ')' }]);
        if (m[1] === 'poster') { plate = { from: from.transform, to: to, easing: from.easing, time: fx.getComputedTiming().duration }; root.setAttribute('data-vt-glide', ''); }
      } catch (err) { try { fx.setKeyframes(was); } catch (e2) {} }
    });
    if (!plate) return;
    try {
      var a = new DOMMatrix(plate.from), b = new DOMMatrix(plate.to), by = (b.e - a.e) + 'px ' + (b.f - a.f) + 'px', back = (a.e - b.e) + 'px ' + (a.f - b.f) + 'px';
      ['poster-note', 'poster-word'].forEach(function (n) {
        rides.push(root.animate(root.getAttribute('data-vt-dir') === 'close' ? [{ translate: back }, { translate: '0px 0px' }] : [{ translate: '0px 0px' }, { translate: by }],
          { pseudoElement: '::view-transition-group(' + n + ')', duration: plate.time, easing: plate.easing, fill: 'both' }));
      });
    } catch (err) {}
  }
  /* how a title is set: its words, where they break into lines, and the width of the longest line */
  function setting(el) {
    var walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange();
    var n, i, box, count = 0, top = null, left = Infinity, right = -Infinity, breaks = [];
    while ((n = walk.nextNode())) for (i = 0; i < n.length; i++, count++) {
      r.setStart(n, i); r.setEnd(n, i + 1); box = r.getBoundingClientRect();
      if (!box.height) continue;
      if (top !== null && box.top > top + box.height / 2) breaks.push(count);
      top = box.top; left = Math.min(left, box.left); right = Math.max(right, box.right);
    }
    /* the words are measured as drawn, and a card being pressed is drawn a little smaller than it is laid out: the width is
       wanted as laid out, or the box comes out too narrow and the title breaks onto a second line */
    var drawn = el.getBoundingClientRect().width, laid = el.offsetWidth, k = laid && drawn && Math.abs(drawn - laid) > 0.5 ? drawn / laid : 1;
    return { sig: el.textContent.trim() + '|' + breaks.join(','), width: right > left ? Math.ceil((right - left) / k) + 1 + 'px' : '' };
  }
  function leave(note) { note.t = Date.now(); try { sessionStorage.setItem(HAND, JSON.stringify(note)); } catch (e) {} }
  function taken() {
    try {
      var note = JSON.parse(sessionStorage.getItem(HAND) || 'null'); sessionStorage.removeItem(HAND);
      return note && Date.now() - note.t < 4000 ? note : null;
    } catch (e) { return null; }
  }
  function carry(e, other, leaving) {
    var vt = e.viewTransition; if (!vt) return;
    /* a transition the browser skips or drops is not an error */
    [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function (pr) { if (pr && pr.catch) pr.catch(function () {}); });
    drop(); vt.finished.then(drop, drop);
    var cover = document.querySelector('.cover.proj'), note = leaving ? null : taken(), tone = '', title, set, pair;
    if (cover) {
      /* a project page pairs up only with a page of cards: the one it is leaving for, or the one that named this card */
      var slug = slugOf(location.href);
      if (leaving) {
        var base = (/^(.*\/)files\/[a-z0-9-]+\/(?:index\.html)?$/.exec(location.pathname) || [])[1], to = path(other).replace(/index\.html$/, '');
        pair = !!base && (to === base || to === base + 'files/');
      } else pair = !!note && note.from === 'cards' && note.slug === slug;
      if (!pair) { give(cover, 'none'); return; }
      title = cover.querySelector('h1'); set = setting(title);
      var art = cover.querySelector('.dots,.gfx,.bigfig');
      give(art, 'poster-art', art && art.classList.contains('bigfig') ? 'fit-content' : '');
      give(cover.querySelector('.bigsub'), 'poster-sub');
      give(cover.querySelector('.top'), 'poster-top');
      if (leaving) { give(title, 'poster-title', set.width); leave({ from: 'cover', slug: slug, sig: set.sig }); return; }
      if (note.sig === set.sig) give(title, 'poster-title', set.width); else give(title, 'poster-head');
      tone = (/\bt-(red|black|white)\b/.exec(cover.className) || [])[1] || '';
      root.setAttribute('data-vt-dir', 'open');
    } else {
      /* a page of cards: the card of the project being opened or left, if it is one of those in sight */
      if (!leaving && !(note && note.from === 'cover')) return;
      var p = posterFor(leaving ? slugOf(other) : note.slug);
      if (!p || p.offsetParent === null) return;
      var card = p.querySelector('article'), box = card.getBoundingClientRect();
      if (box.bottom <= 0 || box.top >= innerHeight) return;   /* out of sight: the page just fades */
      var fig = card.querySelector('.dots,.gfx,.fig'); title = p.querySelector('.pt'); set = setting(title);
      give(card, 'poster');
      give(fig, 'poster-art', fig && fig.classList.contains('fig') ? 'fit-content' : '');
      give(card.querySelector('.sub'), 'poster-note');
      give(document.querySelector('.top'), 'poster-top');
      if (leaving) { give(title, 'poster-title', set.width); leave({ from: 'cards', slug: slugOf(other), sig: set.sig }); return; }
      if (note.sig === set.sig) give(title, 'poster-title', set.width); else give(title, 'poster-word');
      tone = (/\bp-(red|black|white)\b/.exec(p.className) || [])[1] || '';
      root.setAttribute('data-vt-dir', 'close');
    }
    if (tone) root.setAttribute('data-vt', tone);
    vt.ready.then(function () { try { glide(); } catch (err) {} }, function () {});
  }
  addEventListener('pageswap', function (e) { carry(e, e.activation && e.activation.entry && e.activation.entry.url, true); });
  addEventListener('pagereveal', function (e) { carry(e, '', false); });

  /* On a server the next page takes a moment to arrive, and nothing moves until it has. So a page of this site is asked for
     as soon as the pointer rests on its link, or the mouse button or a finger goes down on it: the click then finds it in the
     browser's own store. Each page once every few minutes, and not on a connection that asked to save data. A request
     still on its way when the visitor leaves is dropped, so this page can be kept whole for the way back. */
  (function () {
    var conn = navigator.connection, asked = {}, wait = 0, stop = null;
    if ((conn && conn.saveData) || !window.fetch) return;
    function page(e) {
      var a = e.target && e.target.closest && e.target.closest('a[href]');
      if (!a || a.origin !== location.origin || a.target || !/\/$/.test(a.pathname) || a.pathname === location.pathname) return null;
      return Date.now() - (asked[a.pathname] || 0) > 300000 ? a : null;
    }
    function ask(a) {
      asked[a.pathname] = Date.now();
      try {
        if (!stop && window.AbortController) stop = new AbortController();
        fetch(a.origin + a.pathname + a.search, stop ? { signal: stop.signal } : {}).catch(function () {});
      } catch (err) {}
    }
    addEventListener('mouseover', function (e) { var a = page(e); clearTimeout(wait); if (a) wait = setTimeout(function () { ask(a); }, 70); }, { passive: true });
    addEventListener('mousedown', function (e) { var a = page(e); if (a) ask(a); }, { passive: true });
    addEventListener('touchstart', function (e) { var a = page(e); if (a) ask(a); }, { passive: true });
    addEventListener('pagehide', function () { clearTimeout(wait); if (stop) { stop.abort(); stop = null; } });
  })();

  /* The cover of a project page is a link to the Files page. If that is the page the visitor came from, go back to it instead
     of loading it afresh, so the wall returns where it was left and the cover shrinks into its card.
     A visitor who came from the Résumé page or a skill page (their "See the project" links) is led back there instead:
     lead() points the cover's link at that page when the project page opens, and the click then goes back to it in the same
     way. A skill page leaves its name in the browser's session storage, for the link's label. */
  function before() {
    var nav = window.navigation, cur = nav && nav.currentEntry, list = nav && nav.entries ? nav.entries() : [];
    var prev = cur && cur.index > 0 ? list[cur.index - 1] : null;
    return prev && prev.url ? path(prev.url).replace(/index\.html$/, '') : '';
  }
  function lead() {
    var here = location.pathname.replace(/index\.html$/, ''), h1 = document.querySelector('h1');
    if (/\/skills\/[a-z0-9-]+\/$/.test(here)) { try { if (h1) sessionStorage.setItem('af-name:' + here, h1.textContent.trim()); } catch (e) {} return; }
    var a = document.querySelector('.cover.proj .back'), base = (/^(.*\/)files\/[a-z0-9-]+\/$/.exec(here) || [])[1];
    if (!a || !base) return;
    var ref = '', back = '', name = '';
    try { var from = new URL(document.referrer); if (from.origin === location.origin) ref = from.pathname.replace(/index\.html$/, ''); } catch (e) {}
    /* the page before this one in the tab's history, else the page whose link was followed */
    [before(), ref].forEach(function (p) {
      var rest = !back && p.indexOf(base) === 0 ? p.slice(base.length) : '';
      if (rest === 'resume/') { back = p; name = 'R\u00e9sum\u00e9'; }
      else if (/^skills\/[a-z0-9-]+\/$/.test(rest)) { back = p; try { name = sessionStorage.getItem('af-name:' + p) || ''; } catch (e) {} name = name || 'the skill page'; }
    });
    if (!back) return;
    a.setAttribute('href', back); a.setAttribute('aria-label', 'Back to ' + name); a.setAttribute('title', 'Back to ' + name);
  }
  addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('.cover.proj .back');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (before() === path(a.href)) { e.preventDefault(); history.back(); }
  });

  function countUp(el, from, to, tail) {
    var t0 = performance.now(), dur = 900;
    (function step(t) {
      var p = Math.min(1, (t - t0) / dur), ease = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (to - from) * ease).toLocaleString('en-US') + tail;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* "Opened" under each card whose page has been read */
  function mark() {
    var opened = read(localStorage, OPENED);
    [].forEach.call(document.querySelectorAll('.poster'), function (p) {
      var a = p.querySelector('.pt a'), meta = p.querySelector('.meta');
      if (opened.indexOf(slugOf(a && a.href)) >= 0 && meta && !meta.querySelector('.st')) {
        var st = document.createElement('p'); st.className = 'st'; st.textContent = 'Opened'; meta.appendChild(st);
      }
    });
  }
  /* coming back with the Back button, the browser may show the page as it was left: mark the card just read */
  addEventListener('pageshow', function (e) { if (e.persisted) mark(); });

  function cards() {
    var here = slugOf(location.href);
    if (here) add(localStorage, OPENED, here);
    mark(); lead();
    var arrived = read(sessionStorage, ARRIVED), page = location.pathname;
    var list = [].slice.call(document.querySelectorAll('.poster')), watch = [];
    list.forEach(function (p) {
      var a = p.querySelector('.pt a'), slug = slugOf(a && a.href);
      var fig = p.querySelector('.fig'), text = fig ? fig.textContent.trim() : '', m = /^([\d,]+)(\D*)$/.exec(text);
      if (fig && !m) fig.classList.add('word');
      [].forEach.call(p.querySelectorAll('.dots i.r'), function (d, i) { d.style.setProperty('--i', i); });
      if (still || arrived.indexOf(page + slug) >= 0 || !('IntersectionObserver' in window)) return;
      p.classList.add('pre'); watch.push(p);
      if (m) {
        var to = parseInt(m[1].replace(/,/g, ''), 10), sub = p.querySelector('.sub');
        var was = sub && /up from (\d+)/.exec(sub.textContent), from = was ? parseInt(was[1], 10) : 0;
        p._count = function () { countUp(fig, from, to, m[2]); };
        p._full = text;
        fig.textContent = from.toLocaleString('en-US') + m[2];
      }
    });
    if (!watch.length) return;
    var io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var p = en.target; io.unobserve(p);
        var a = p.querySelector('.pt a');
        add(sessionStorage, ARRIVED, page + slugOf(a && a.href));
        setTimeout(function () { p.classList.remove('pre'); p.classList.add('go'); if (p._count) p._count(); }, 120 + 70 * n++);
      });
    }, { threshold: 0.45 });
    watch.forEach(function (p) { io.observe(p); });
    /* printing, or a page kept from an earlier visit: show every card finished */
    addEventListener('beforeprint', function () {
      watch.forEach(function (p) { io.unobserve(p); p.classList.remove('pre'); var f = p.querySelector('.fig'); if (f && p._full) f.textContent = p._full; p._count = null; });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cards); else cards();
})();
