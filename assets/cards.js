/* File cards (home page, Files page, project pages). Loaded in <head>, so it is in place before a page is first shown.
   What it does, all of it optional: without it the cards are plain links.
   1. First seen in a visit: a card's number counts up, a word is drawn in, the red dots fill.
   2. Read before: the card says "Opened" (kept in this browser only, nothing is sent anywhere).
   3. Opening and closing: tells the page-to-page transition which card grows into, or shrinks back from, a project's cover.
   4. A project's cover leads back to the Files page: coming from there, it goes back to the place on the wall that was left.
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

  /* Opening and closing. The cover of a project page and one card share the name "poster", so the browser draws one growing
     into the other. Any other change of page drops the name and gets the plain fade. */
  function carry(e, other) {
    var vt = e.viewTransition; if (!vt) return;
    /* a transition the browser skips or drops is not an error */
    [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function (pr) { if (pr && pr.catch) pr.catch(function () {}); });
    var cover = document.querySelector('.cover.proj'), tone = '';
    if (cover) {
      /* on a project page: pair up only with a page of cards */
      var base = (/^(.*\/)files\/[a-z0-9-]+\/(?:index\.html)?$/.exec(location.pathname) || [])[1], to = path(other).replace(/index\.html$/, '');
      var onCards = !!base && (to === base || to === base + 'files/');
      if (!onCards) { cover.style.viewTransitionName = 'none'; vt.finished.then(function () { cover.style.viewTransitionName = ''; }, function () {}); return; }
      tone = (/\bt-(red|black|white)\b/.exec(cover.className) || [])[1] || '';
    } else {
      /* on a page of cards: name the card of the project being opened or left, if it is one of those shown */
      var p = posterFor(slugOf(other));
      if (!p || p.offsetParent === null) return;
      var art = p.querySelector('article'), box = art.getBoundingClientRect();
      if (box.bottom <= 0 || box.top >= innerHeight) return;   /* out of sight: the page just fades */
      art.style.viewTransitionName = 'poster';
      tone = (/\bp-(red|black|white)\b/.exec(p.className) || [])[1] || '';
      vt.finished.then(function () { art.style.viewTransitionName = ''; }, function () {});
    }
    if (tone) root.setAttribute('data-vt', tone);
    vt.finished.then(function () { root.removeAttribute('data-vt'); }, function () {});
  }
  addEventListener('pageswap', function (e) { carry(e, e.activation && e.activation.entry && e.activation.entry.url); });
  addEventListener('pagereveal', function (e) {
    var nav = window.navigation && navigation.activation;
    carry(e, nav && nav.from && nav.from.url);
  });

  /* The cover of a project page is a link to the Files page. If that is the page the visitor came from, go back to it instead
     of loading it afresh, so the wall returns where it was left and the cover shrinks into its card. */
  addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('.cover.proj .back');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var nav = window.navigation, cur = nav && nav.currentEntry, list = nav && nav.entries ? nav.entries() : [];
    var prev = cur && cur.index > 0 ? list[cur.index - 1] : null;
    if (prev && prev.url && path(prev.url).replace(/index\.html$/, '') === path(a.href)) { e.preventDefault(); history.back(); }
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
    mark();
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
