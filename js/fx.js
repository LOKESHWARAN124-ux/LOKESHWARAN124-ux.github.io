/* Page motion: scroll filled manifesto, row stagger indices, photo parallax
   and the hero letter handover. Loaded after motion.js and before main.js.
   Off for reduced motion. Content is never hidden for longer than a moment. */
(function () {
  /* ---------- Grid bubbles on section labels, as on structural drawings ---------- */
  var gridLetters = 'ABCDEFGHJK';
  document.querySelectorAll('.section-head > .eyebrow, .manifesto .eyebrow').forEach(function (eb, i) {
    var t = document.createElement('span'); t.className = 'eyebrow__t';
    while (eb.firstChild) t.appendChild(eb.firstChild);
    var b = document.createElement('span'); b.className = 'bubble'; b.setAttribute('aria-hidden', 'true');
    b.textContent = gridLetters[i % gridLetters.length];
    eb.appendChild(b); eb.appendChild(t);
  });

  /* ---------- Sliding indicator under the active menu item ---------- */
  var navLinks = document.getElementById('nav-links');
  if (navLinks) {
    var ind = document.createElement('span'); ind.className = 'nav__ind'; ind.setAttribute('aria-hidden', 'true');
    navLinks.appendChild(ind);
    var placeOn = function (a) {
      if (!a) { ind.style.opacity = '0'; return; }
      ind.style.opacity = '1';
      ind.style.width = (a.offsetWidth - 24) + 'px';
      ind.style.transform = 'translateX(' + (a.offsetLeft + 12) + 'px)';
    };
    var active = function () { return navLinks.querySelector('a.is-active'); };
    new MutationObserver(function () { placeOn(active()); }).observe(navLinks, { subtree: true, attributes: true, attributeFilter: ['class'] });
    navLinks.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('mouseenter', function () { placeOn(a); });
    });
    navLinks.addEventListener('mouseleave', function () { placeOn(active()); });
    window.addEventListener('resize', function () { placeOn(active()); });
    navLinks.classList.add('has-ind');
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* ---------- Plotted borders: outlines trace like a CAD plotter on reveal ---------- */
  var NS = 'http://www.w3.org/2000/svg', plots = [];
  document.querySelectorAll('.card, .skill, .cert-group, .contact__card').forEach(function (el) {
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'plot'); svg.setAttribute('aria-hidden', 'true');
    var rect = document.createElementNS(NS, 'rect');
    rect.setAttribute('width', '100%'); rect.setAttribute('height', '100%');
    rect.setAttribute('rx', parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0);
    svg.appendChild(rect); el.appendChild(svg);
    plots.push(rect);
  });
  function sizePlots() {
    plots.forEach(function (r) {
      var len = r.getTotalLength ? r.getTotalLength() : 0;
      if (!len) return;
      r.style.strokeDasharray = len; r.style.strokeDashoffset = len;
      r.style.setProperty('--len', len);
    });
  }
  sizePlots();
  window.addEventListener('load', sizePlots);
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- Hero letters: hand over from fly in to hover wave ---------- */
  var htitle = document.querySelector('.hero__title');
  if (htitle) {
    var chs = htitle.querySelectorAll('.ch'), lastCh = chs[chs.length - 1];
    htitle.addEventListener('animationend', function (e) {
      if (e.animationName === 'ch-in' && e.target === lastCh) htitle.classList.add('is-built');
    });
  }

  /* ---------- Manifesto: words light up as you scroll ---------- */
  var mani = document.querySelector('.manifesto'), mWords = [], mLit = -1;
  if (mani) {
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 1) { walk(c); return; }
        if (c.nodeType !== 3) return;
        var frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          var w = document.createElement('span'); w.className = 'mw'; w.textContent = part;
          mWords.push(w); frag.appendChild(w);
        });
        c.replaceWith(frag);
      });
    })(mani.querySelector('.manifesto__text'));
    mani.classList.add('is-split');
  }

  /* ---------- Stagger indices for rows inside revealed blocks ---------- */
  document.querySelectorAll('.cert-group, .edu__side, .tl, .card').forEach(function (g) {
    g.querySelectorAll('.cert-list li, .awards li, .list li, .tl__points li, .spec li').forEach(function (li, i) {
      li.style.setProperty('--li', Math.min(i, 8));
    });
  });

  /* ---------- Scroll linked: manifesto and photo parallax ---------- */
  var photo = document.querySelector('.about__photo img');
  var ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight;
    if (mani && mWords.length) {
      var mr = mani.getBoundingClientRect();
      var mp = clamp(-mr.top / (mr.height - vh), 0, 1);
      var lit = Math.floor(mp * 1.2 * mWords.length);
      if (lit !== mLit) {
        mWords.forEach(function (w, k) { w.classList.toggle('on', k < lit); });
        mLit = lit;
      }
      mani.style.setProperty('--mp', mp.toFixed(3));
    }
    if (photo) {
      var pr = photo.parentElement.getBoundingClientRect();
      if (pr.bottom > 0 && pr.top < vh) photo.style.translate = '0 ' + (((pr.top + pr.height / 2) - vh / 2) / vh * -28).toFixed(1) + 'px';
    }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

/* Hero depth: as you scroll past, the hero content lifts and fades slightly so the
   next section reads as sliding over it. Visual only: content stays in the page. */
(function () {
  var inner = document.querySelector('.hero__inner');
  if (!inner || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var hero = inner.closest('.hero'), queued = false;
  function apply() {
    queued = false;
    var h = hero.offsetHeight || 1, p = Math.min(Math.max(window.scrollY / h, 0), 1);
    inner.style.translate = '0 ' + (-p * 70).toFixed(1) + 'px';
    inner.style.opacity = (1 - p * 0.55).toFixed(3);
  }
  window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(apply); } }, { passive: true });
  apply();
})();

/* Hero motion, round 2: travelling role underline, automatic letter wave,
   and a plotter scan over the profile summary. Decorative only. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = document.documentElement;
  function whenReady(fn, delay) {
    (function wait() { if (root.classList.contains('is-loading')) { setTimeout(wait, 150); return; } setTimeout(fn, delay); })();
  }

  /* Roles: underline moves from one role to the next */
  var rolesWrap = document.querySelector('.hero__roles');
  if (rolesWrap) {
    var roles = rolesWrap.querySelectorAll('span'), cur = -1;
    whenReady(function () {
      rolesWrap.classList.add('is-cycling');
      function next() {
        if (cur > -1) {
          var old = roles[cur]; old.classList.add('is-off'); old.classList.remove('is-on');
          setTimeout(function () { old.classList.remove('is-off'); }, 650);
        }
        cur = (cur + 1) % roles.length;
        roles[cur].classList.add('is-on');
      }
      next(); setInterval(next, 2800);
    }, 2200);
  }

  /* Name: a letter wave rolls through every few seconds while the pointer is away */
  var title = document.querySelector('.hero__title'), over = false;
  if (title) {
    title.addEventListener('mouseenter', function () { over = true; });
    title.addEventListener('mouseleave', function () { over = false; });
    whenReady(function () {
      setInterval(function () {
        if (over || document.hidden || window.scrollY > window.innerHeight) return;
        title.classList.add('is-built');
        title.classList.remove('is-wave'); void title.offsetWidth; title.classList.add('is-wave');
      }, 7000);
    }, 4000);
  }

  /* Profile summary: scan line sweeps down, lighting each row it crosses */
  var dl = document.querySelector('.titleblock dl');
  if (dl) {
    var scan = document.createElement('span'); scan.className = 'tb-scan'; scan.setAttribute('aria-hidden', 'true');
    dl.appendChild(scan);
    var rows = Array.prototype.slice.call(dl.children).filter(function (el) { return el !== scan; });
    var TRAVEL = 3200, PAUSE = 4200;
    function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function sweep() {
      var h = dl.offsetHeight, t0 = performance.now();
      scan.style.opacity = '1';
      (function frame(now) {
        var p = Math.min((now - t0) / TRAVEL, 1), y = -50 + (h + 50) * ease(p), edge = y + 44;
        scan.style.transform = 'translateY(' + y.toFixed(1) + 'px)';
        rows.forEach(function (r) {
          r.classList.toggle('is-hot', edge >= r.offsetTop && edge < r.offsetTop + r.offsetHeight);
        });
        if (p < 1) { requestAnimationFrame(frame); return; }
        scan.style.opacity = '0';
        rows.forEach(function (r) { r.classList.remove('is-hot'); });
        setTimeout(sweep, PAUSE);
      })(t0);
    }
    whenReady(sweep, 2600);
  }
})();

/* Hero motion, round 3: pointer depth. The text column and the profile sheet
   drift a few pixels against the pointer; the sheet tilts toward it. */
(function () {
  var hero = document.querySelector('.hero'), text = document.querySelector('.hero__text'), tb = document.querySelector('.titleblock');
  if (!hero || !text || !tb) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover) and (min-width: 1000px)').matches) return;
  var queued = false, mx = 0, my = 0;
  function apply() {
    queued = false;
    text.style.translate = (mx * -10).toFixed(1) + 'px ' + (my * -6).toFixed(1) + 'px';
    tb.style.translate = (mx * 14).toFixed(1) + 'px ' + (my * 10).toFixed(1) + 'px';
    tb.style.rotate = (my * -1).toFixed(3) + ' ' + mx.toFixed(3) + ' 0 ' + (Math.hypot(mx, my) * 6).toFixed(2) + 'deg';
  }
  hero.addEventListener('pointermove', function (e) {
    var r = hero.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width * 2 - 1;
    my = (e.clientY - r.top) / r.height * 2 - 1;
    tb.classList.add('is-tilted');
    if (!queued) { queued = true; requestAnimationFrame(apply); }
  });
  hero.addEventListener('pointerleave', function () {
    mx = 0; my = 0; tb.classList.remove('is-tilted');
    text.style.translate = ''; tb.style.translate = ''; tb.style.rotate = '';
  });
})();
