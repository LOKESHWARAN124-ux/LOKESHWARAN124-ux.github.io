/* Full page motion: scroll linked depth on every block, velocity skew,
   drifting section words, scroll filled manifesto, scatter assembling
   skill chips, cascading lists, photo parallax and click bursts.
   Loaded after motion.js and before main.js. Off for reduced motion. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ---------- Hero letters: hand over from fly in to hover wave ---------- */
  var htitle = document.querySelector('.hero__title');
  if (htitle) {
    var chs = htitle.querySelectorAll('.ch'), lastCh = chs[chs.length - 1];
    htitle.addEventListener('animationend', function (e) {
      if (e.animationName === 'ch-in' && e.target === lastCh) htitle.classList.add('is-built');
    });
  }

  /* ---------- Giant drifting words behind each section ---------- */
  var ghosts = [];
  document.querySelectorAll('#nav-links a[href^="#"]').forEach(function (a) {
    var sec = document.querySelector(a.getAttribute('href'));
    if (!sec) return;
    var g = document.createElement('div');
    g.className = 'ghost'; g.setAttribute('aria-hidden', 'true'); g.textContent = a.textContent.trim();
    sec.insertBefore(g, sec.firstChild);
    ghosts.push({ el: g, sec: sec, dir: ghosts.length % 2 ? -1 : 1 });
  });

  /* ---------- Manifesto: words light up as you scroll ---------- */
  var mani = document.querySelector('.manifesto'), mWords = [], mLit = -1;
  if (mani) {
    var mt = mani.querySelector('.manifesto__text');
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
    })(mt);
    mani.classList.add('is-split');
  }

  /* ---------- Skill chips scatter, then assemble on reveal ---------- */
  document.querySelectorAll('.skill .chips span').forEach(function (c) {
    c.style.setProperty('--sx', ((Math.random() - 0.5) * 320).toFixed(0) + 'px');
    c.style.setProperty('--sy', ((Math.random() - 0.3) * 180).toFixed(0) + 'px');
    c.style.setProperty('--sr', ((Math.random() - 0.5) * 70).toFixed(0) + 'deg');
  });

  /* ---------- Cascading list rows ---------- */
  document.querySelectorAll('.cert-group, .edu__side, .tl').forEach(function (g) {
    g.querySelectorAll('.cert-list li, .awards li, .list li, .tl__points li, .tags span').forEach(function (li, i) {
      li.style.setProperty('--li', i);
    });
  });
  document.querySelectorAll('.card').forEach(function (c) {
    c.querySelectorAll('.spec li, .tags span').forEach(function (li, i) { li.style.setProperty('--li', i); });
  });

  /* ---------- Scroll linked depth ---------- */
  var depth = Array.prototype.slice.call(document.querySelectorAll('.card, .skill, .cert-group, .contact__card, .tl, .edu__side, .stats'))
    .map(function (el) { return { el: el, e: -1 }; });
  var main = document.querySelector('main');
  var photo = document.querySelector('.about__photo img');
  var vel = 0, lastY = window.scrollY, lastSkew = 0;

  function frame() {
    var y = window.scrollY, vh = window.innerHeight;
    vel = lerp(vel, y - lastY, 0.12); lastY = y;

    /* Velocity skew on the whole page */
    var sk = clamp(vel * 0.05, -2.2, 2.2);
    if (Math.abs(sk - lastSkew) > 0.01) {
      main.style.transform = Math.abs(sk) < 0.02 ? '' : 'skewY(' + sk.toFixed(3) + 'deg)';
      lastSkew = sk;
    }

    /* Blocks lean back while entering and settle flat */
    for (var i = 0; i < depth.length; i++) {
      var d = depth[i], r = d.el.getBoundingClientRect();
      if (r.top > vh + 50 || r.bottom < -50) continue;
      var p = clamp((vh - r.top) / (vh * 0.5), 0, 1), e = 1 - p;
      e = Math.round(e * e * 1000) / 1000;
      if (e === d.e) continue;
      d.e = e;
      d.el.style.rotate = e ? 'x ' + (e * 22).toFixed(2) + 'deg' : '';
      d.el.style.scale = e ? (1 - e * 0.1).toFixed(3) : '';
    }

    /* Section words drift sideways */
    for (var g = 0; g < ghosts.length; g++) {
      var gh = ghosts[g], sr = gh.sec.getBoundingClientRect();
      if (sr.top > vh || sr.bottom < 0) continue;
      var q = clamp((vh - sr.top) / (vh + sr.height), 0, 1);
      gh.el.style.transform = 'translate3d(' + (gh.dir * lerp(18, -28, q)).toFixed(2) + 'vw,' + (q * 60).toFixed(1) + 'px,0)';
    }

    /* Manifesto progress */
    if (mani && mWords.length) {
      var mr = mani.getBoundingClientRect();
      var mp = clamp(-mr.top / (mr.height - vh), 0, 1);
      var lit = Math.floor(mp * 1.15 * mWords.length);
      if (lit !== mLit) {
        mWords.forEach(function (w, k) { w.classList.toggle('on', k < lit); });
        mLit = lit;
      }
      mani.style.setProperty('--mp', mp.toFixed(3));
    }

    /* Photo parallax */
    if (photo) {
      var pr = photo.parentElement.getBoundingClientRect();
      if (pr.bottom > 0 && pr.top < vh) photo.style.translate = '0 ' + (((pr.top + pr.height / 2) - vh / 2) / vh * -36).toFixed(1) + 'px';
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- Click burst ---------- */
  if (fine && Element.prototype.animate) {
    var colors = ['#1d5fd6', '#b05f12', '#0f1b2d'];
    window.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.pointerType !== 'mouse') return;
      for (var i = 0; i < 10; i++) {
        var s = document.createElement('i');
        s.className = 'burst';
        s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px';
        s.style.background = colors[i % 3];
        document.body.appendChild(s);
        var a = Math.PI * 2 * i / 10 + Math.random() * 0.5, dist = 34 + Math.random() * 44;
        s.animate([
          { transform: 'translate(-50%,-50%) rotate(45deg) scale(1)', opacity: 1 },
          { transform: 'translate(calc(-50% + ' + (Math.cos(a) * dist).toFixed(1) + 'px), calc(-50% + ' + (Math.sin(a) * dist).toFixed(1) + 'px)) rotate(225deg) scale(0)', opacity: 0 }
        ], { duration: 600 + Math.random() * 300, easing: 'cubic-bezier(.16,1,.3,1)' }).onfinish = (function (el) { return function () { el.remove(); }; })(s);
      }
    });
  }
})();
