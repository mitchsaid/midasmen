/* Midas Men — site behaviour. Loaded with `defer`; no dependencies. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conn = navigator.connection || {};
  var lowData = conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');

  /* ---------- nav background once the page scrolls ---------- */
  var nav = document.querySelector('.site-nav');
  function navState() { nav.classList.toggle('solid', window.scrollY > 40); }
  addEventListener('scroll', navState, { passive: true });
  navState();

  /* ---------- hero loop: fetched only after the page has loaded, and skipped for
     reduced motion or data-saver connections (the poster frame stays instead) ---------- */
  var hv = document.querySelector('.hero-video');
  if (hv && !reduceMotion && !lowData) {
    var startLoop = function () {
      hv.querySelectorAll('source[data-src]').forEach(function (s) { s.src = s.dataset.src; s.removeAttribute('data-src'); });
      hv.muted = true;
      hv.load();
      var play = function () { var p = hv.play(); if (p && p.catch) p.catch(function () {}); };
      play();
      // some phones (e.g. iOS Low Power Mode) refuse autoplay until the visitor interacts
      ['touchstart', 'pointerdown', 'keydown'].forEach(function (t) {
        addEventListener(t, function once() { if (hv.paused) play(); removeEventListener(t, once); }, { passive: true });
      });
      document.addEventListener('visibilitychange', function () { if (!document.hidden && hv.paused) play(); });
    };
    if (document.readyState === 'complete') startLoop();
    else addEventListener('load', startLoop, { once: true });
  }

  /* ---------- light leaks ---------- */
  var heroLeak = document.querySelector('.hero .leak');
  if (heroLeak && !reduceMotion) setTimeout(function () { heroLeak.classList.add('go'); }, 1300);
  var release = document.getElementById('release');
  if (release && 'IntersectionObserver' in window) {
    var lio = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { var l = release.querySelector('.leak'); if (l) l.classList.add('go'); lio.disconnect(); }
    }, { threshold: 0.35 });
    lio.observe(release);
  }

  /* ---------- story: the headline nearest the middle of the screen picks the image.
     Positions are read on each animation frame while scrolling, so it stays in sync
     in both directions; nothing is pinned or scroll-jacked. ---------- */
  var saga = document.getElementById('story');
  if (saga) {
    var bgs = saga.querySelectorAll('.sbg'), beats = saga.querySelectorAll('.beat'), cur = 0, ticking = false;
    var show = function (i) {
      if (i === cur) return;
      bgs[cur].classList.remove('on'); bgs[i].classList.add('on'); cur = i;
    };
    var sync = function () {
      ticking = false;
      var h = innerHeight, c = h / 2, pick = 0;
      for (var i = 0; i < beats.length; i++) {
        var r = beats[i].getBoundingClientRect(), mid = (r.top + r.bottom) / 2, last = i === beats.length - 1;
        if (r.top <= c) pick = i;
        // first headline leaves early so it never crowds the nav; last one lingers while the book section arrives
        var below = h * (last ? 0.38 : 0.26), above = h * (last ? 0.24 : i === 0 ? 0.14 : 0.26);
        beats[i].classList.toggle('in', mid - c < below && c - mid < above && (i > 0 || mid < h * 0.8));
      }
      show(pick);
    };
    var req = function () { if (!ticking) { ticking = true; requestAnimationFrame(sync); } };
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    sync();
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.2 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- YouTube teaser: a poster and play button until clicked, so no YouTube
     code or cookies load with the page. Without JS the link opens YouTube. ---------- */
  document.querySelectorAll('.yt[data-id]').forEach(function (a) {
    var warmed = false;
    var warm = function () {
      if (warmed) return; warmed = true;
      ['https://www.youtube-nocookie.com', 'https://www.google.com', 'https://i.ytimg.com', 'https://s.ytimg.com'].forEach(function (h) {
        var l = document.createElement('link'); l.rel = 'preconnect'; l.href = h; l.crossOrigin = ''; document.head.appendChild(l);
      });
    };
    a.addEventListener('pointerenter', warm, { once: true });
    a.addEventListener('focus', warm, { once: true });
    a.addEventListener('click', function (ev) {
      ev.preventDefault();
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.id + '?autoplay=1&rel=0&playsinline=1&modestbranding=1';
      f.title = a.dataset.title || 'YouTube video';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.allowFullscreen = true;
      a.replaceWith(f);
      f.focus();
    });
  });
})();
