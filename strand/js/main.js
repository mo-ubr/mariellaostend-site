/* Strand portfolio: mobile menu, active nav link, reveal on scroll, lightbox. No dependencies. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- mobile menu ---- */
  var btn = document.querySelector('.menu-btn');
  var list = document.getElementById('nav-list');
  function setMenu(open) {
    list.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (btn && list) {
    btn.addEventListener('click', function () { setMenu(!list.classList.contains('open')); });
    list.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && list.classList.contains('open')) { setMenu(false); btn.focus(); }
    });
  }

  /* ---- reveal on scroll ---- */
  if (!reduce && 'IntersectionObserver' in window) {
    doc.classList.add('js');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
    /* anything already in view or jumped to by an anchor shows at once */
    window.addEventListener('hashchange', function () {
      var t = document.querySelector(location.hash);
      if (t) t.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
    });
  }

  /* ---- active section in the top bar ---- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-list a[href^="#"]'));
  if ('IntersectionObserver' in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && byId[en.target.id]) {
          navLinks.forEach(function (a) { a.classList.remove('active'); });
          byId[en.target.id].classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---- lightbox ---- */
  var box = document.getElementById('lightbox');
  if (!box) return;
  var links = Array.prototype.slice.call(document.querySelectorAll('a[data-lightbox]'));
  var img = box.querySelector('.lb-img');
  var capEl = box.querySelector('.lb-cap');
  var btnClose = box.querySelector('.lb-close');
  var btnPrev = box.querySelector('.lb-prev');
  var btnNext = box.querySelector('.lb-next');
  var current = -1, opener = null;

  function show(i) {
    current = (i + links.length) % links.length;
    var a = links[current];
    var thumb = a.querySelector('img');
    img.src = a.getAttribute('href');
    img.alt = thumb ? thumb.alt : '';
    capEl.textContent = a.getAttribute('data-caption') || '';
    var c = document.createElement('span');
    c.className = 'count';
    c.textContent = (current + 1) + ' / ' + links.length;
    capEl.appendChild(c);
    /* warm the neighbours */
    [current - 1, current + 1].forEach(function (k) {
      var n = links[(k + links.length) % links.length];
      var pre = new Image(); pre.src = n.getAttribute('href');
    });
  }
  function open(i, from) {
    opener = from || null;
    show(i);
    box.hidden = false;
    document.body.classList.add('lb-open');
    btnClose.focus();
  }
  function close() {
    box.hidden = true;
    document.body.classList.remove('lb-open');
    img.removeAttribute('src');
    if (opener) opener.focus();
  }

  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      open(i, a);
    });
  });
  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', function () { show(current - 1); });
  btnNext.addEventListener('click', function () { show(current + 1); });
  box.addEventListener('click', function (e) {
    if (e.target === box || e.target.classList.contains('lb-fig')) close();
  });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); }
    else if (e.key === 'Tab') {
      /* keep focus inside the viewer */
      var f = [btnClose, btnPrev, btnNext];
      var k = f.indexOf(document.activeElement);
      e.preventDefault();
      var next = e.shiftKey ? (k <= 0 ? f.length - 1 : k - 1) : (k + 1) % f.length;
      f[next].focus();
    }
  });
  /* simple swipe on touch screens */
  var x0 = null;
  box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
  });
})();
