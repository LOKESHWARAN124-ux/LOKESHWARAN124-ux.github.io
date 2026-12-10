/* Navigation, scroll reveals, counters and scroll linked motion. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav = document.getElementById('nav');
  var toggle = document.getElementById('nav-toggle');
  var links = document.getElementById('nav-links');

  /* ---------- Mobile menu ---------- */
  function setMenu(open) {
    links.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  links.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });

  /* ---------- Mark elements for reveal, with stagger inside groups ---------- */
  function mark(selector, type, step, max) {
    var groups = new Map();
    document.querySelectorAll(selector).forEach(function (el) {
      if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', type || '');
      var parent = el.parentElement;
      var n = groups.get(parent) || 0;
      el.style.setProperty('--d', Math.min(n * (step || 90), max || 450) + 'ms');
      groups.set(parent, n + 1);
    });
  }
  mark('.section-head > *', '', 90);
  mark('.group-head', 'left');
  mark('.cards > .card', '', 110);
  mark('.tl', 'left', 120);
  mark('.about__photo', 'scale');
  mark('.about__copy > p, .facts > div', '', 80, 640);
  mark('.skill', '', 70, 350);
  mark('.edu__main > .card, .edu__side', '', 120);
  mark('.cert-group', '', 120);
  mark('.contact__card', '', 90);
  mark('.levers li, .contrib li, .plan li, .sdg li, .shots figure', '', 90);

  document.querySelectorAll('.skill .chips').forEach(function (chips) {
    Array.prototype.forEach.call(chips.children, function (chip, i) {
      chip.style.setProperty('--c', i);
    });
  });

  var revealTargets = document.querySelectorAll('[data-reveal], .rule, .eyebrow, .h2, .tl');

  function show(el) {
    el.classList.add('is-in');
    if (el.classList.contains('stats')) countUp(el);
    /* Drop the stagger delay once revealed so hover effects respond instantly. */
    setTimeout(function () { el.style.removeProperty('--d'); }, 1400);
  }

  if (reduce || !('IntersectionObserver' in window)) {
    revealTargets.forEach(show);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          show(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealTargets.forEach(function (el) { io.observe(el); });
    /* Content is only hidden for animating once this line runs. */
    document.documentElement.classList.add('rv');

    /* Watchdog: anything on screen that has not been revealed yet is shown,
       so no section can ever stay blank. */
    var pending = Array.prototype.slice.call(revealTargets);
    var watch = setInterval(function () {
      var vh = window.innerHeight;
      pending = pending.filter(function (el) {
        if (el.classList.contains('is-in')) return false;
        var r = el.getBoundingClientRect();
        if (r.top < vh && r.bottom > -vh) { show(el); io.unobserve(el); return false; }
        return true;
      });
      if (!pending.length) clearInterval(watch);
    }, 900);
  }

  /* ---------- Count up numbers ---------- */
  function countUp(scope) {
    scope.querySelectorAll('[data-count]').forEach(function (el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      if (reduce) { el.textContent = target.toFixed(decimals); return; }
      var start = null, duration = 1400;
      function frame(t) {
        if (start === null) start = t;
        var p = Math.min((t - start) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 4);
        el.textContent = (target * eased).toFixed(decimals);
        if (p < 1) requestAnimationFrame(frame);
      }
      /* The real value stays in place until frames actually run */
      requestAnimationFrame(frame);
      /* Never leave a wrong number on screen if animation frames stall */
      setTimeout(function () { el.textContent = target.toFixed(decimals); }, duration + 600);
    });
  }

  /* ---------- Scroll linked: nav state, progress bar, timeline, hero grid ---------- */
  var bar = document.getElementById('progress');
  var timeline = document.getElementById('timeline');
  var grid = document.getElementById('hero-grid');
  var ticking = false;

  function update() {
    ticking = false;
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    nav.classList.toggle('is-scrolled', y > 8);
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    if (reduce) return;
    if (timeline) {
      var r = timeline.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh * 0.7 - r.top) / r.height;
      timeline.style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(3));
    }
    if (grid && y < window.innerHeight * 1.2) {
      grid.style.transform = 'translate3d(0,' + (y * 0.25).toFixed(1) + 'px,0)';
    }
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
  if (reduce && timeline) timeline.style.setProperty('--p', 1);

  /* ---------- Active section in navigation ---------- */
  if ('IntersectionObserver' in window) {
    var map = {};
    links.querySelectorAll('a[href^="#"]').forEach(function (a) {
      map[a.getAttribute('href').slice(1)] = a;
    });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var a = map[entry.target.id];
        if (a && entry.isIntersecting) {
          links.querySelectorAll('a.is-active').forEach(function (x) { x.classList.remove('is-active'); });
          a.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
