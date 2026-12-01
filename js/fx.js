/* Page motion: scroll filled manifesto, row stagger indices, photo parallax
   and the hero letter handover. Loaded after motion.js and before main.js.
   Off for reduced motion. Content is never hidden for longer than a moment. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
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
