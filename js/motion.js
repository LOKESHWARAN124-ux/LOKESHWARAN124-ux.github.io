/* Interactive motion layer.
   Preloader, smooth scroll (Lenis, MIT), live structural frame in the hero,
   cursor follower, magnetic buttons, spotlight cards, split text,
   scroll velocity marquee, command palette (Ctrl K) and back to top ring.
   Everything except the command palette is skipped for reduced motion. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- Preloader (first visit per session only) ---------- */
  var pre = document.getElementById('preloader');
  var heroReady = [];
  function whenHeroReady(fn) { if (root.classList.contains('is-loading')) heroReady.push(fn); else fn(); }
  function endLoading() {
    root.classList.remove('is-loading');
    try { sessionStorage.setItem('lv-seen', '1'); } catch (e) {}
    heroReady.splice(0).forEach(function (fn) { fn(); });
  }
  if (pre && root.classList.contains('is-loading')) {
    var count = pre.querySelector('.preloader__count');
    var pbar = pre.querySelector('.preloader__bar span');
    var t0 = performance.now(), dur = 1300;
    var tick = function (t) {
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      count.textContent = Math.round(e * 100);
      pbar.style.transform = 'scaleX(' + e + ')';
      if (p < 1) { requestAnimationFrame(tick); return; }
      pre.classList.add('is-leaving');
      endLoading();
      setTimeout(function () { pre.remove(); }, 1000);
    };
    requestAnimationFrame(tick);
  } else {
    if (pre) pre.remove();
    root.classList.remove('is-loading');
  }

  /* ---------- Smooth scroll ---------- */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ duration: 0.85, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
    var lraf = function (t) { lenis.raf(t); requestAnimationFrame(lraf); };
    requestAnimationFrame(lraf);
  }

  /* ---------- Section transition ----------
     Long jumps (menu, search, back to top) pass behind a drawing sheet
     curtain that names the destination, instead of racing down the page.
     Short jumps keep the smooth scroll. */
  var wipe = document.getElementById('wipe'), wiping = false;
  function targetTop(target) {
    return target === 0 ? 0 : target.getBoundingClientRect().top + window.scrollY - 72;
  }
  function jump(target) {
    var top = Math.max(0, targetTop(target));
    if (lenis) lenis.scrollTo(top, { immediate: true, force: true }); else window.scrollTo(0, top);
  }
  function labelFor(target) {
    if (target === 0) return { name: 'Lokeshwaran V', mark: 'LV' };
    var sec = target.closest('section') || target;
    var link = sec.id && document.querySelector('#nav-links a[href="#' + sec.id + '"]');
    var bubble = sec.querySelector('.eyebrow .bubble');
    var title = target.classList.contains('card') && target.querySelector('.card__title');
    return {
      name: title ? title.textContent.trim() : (link ? link.textContent.trim() : (sec.getAttribute('aria-label') || '')),
      mark: bubble ? bubble.textContent : ''
    };
  }
  function go(target) {
    var dist = Math.abs(targetTop(target) - window.scrollY);
    if (reduce || !wipe || dist < window.innerHeight * 1.4) {
      if (lenis) { lenis.scrollTo(target === 0 ? 0 : target, { offset: target === 0 ? 0 : -72 }); return; }
      if (target === 0) window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      return;
    }
    if (wiping) return;
    wiping = true;
    var lab = labelFor(target);  /* names the sheets that close over the page */
    wipe.querySelector('.wipe__title').textContent = lab.name;
    var mk = wipe.querySelector('.wipe__mark');
    mk.textContent = lab.mark; mk.hidden = !lab.mark;
    wipe.classList.add('is-in');
    setTimeout(function () {
      jump(target);
      setTimeout(function () { wipe.classList.add('is-out'); }, 180);
      setTimeout(function () {
        wipe.classList.add('no-t');
        wipe.classList.remove('is-in', 'is-out');
        void wipe.offsetWidth;
        wipe.classList.remove('no-t');
        wiping = false;
      }, 1000);
    }, 620);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || a.classList.contains('skip-link') || reduce) return;
    var id = a.getAttribute('href');
    var el = id === '#top' ? 0 : (id.length > 1 ? document.querySelector(id) : null);
    if (el === null) return;
    e.preventDefault();
    go(el);
    history.replaceState(null, '', id);
  });

  /* ---------- Split text ---------- */
  function splitWords(el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 1) { walk(c); return; }
        if (c.nodeType !== 3) return;
        var frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part) || /^[.,!?;:]+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          var w = document.createElement('span'); w.className = 'w';
          var inner = document.createElement('span'); inner.textContent = part;
          inner.style.setProperty('--wi', i++);
          w.appendChild(inner); frag.appendChild(w);
        });
        c.replaceWith(frag);
      });
    })(el);
    el.classList.add('split');
  }

  function splitChars(el, start) {
    var text = el.textContent, n = start || 0;
    el.textContent = '';
    el.setAttribute('aria-label', text);
    Array.prototype.forEach.call(text, function (ch) {
      var s = document.createElement('span');
      s.className = 'ch'; s.textContent = ch; s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--ci', n++);
      el.appendChild(s);
    });
    return n;
  }


  if (!reduce) {
    document.querySelectorAll('.h2, .footer__big').forEach(splitWords);

    var title = document.querySelector('.hero__title');
    if (title) {
      var n = 0;
      title.querySelectorAll('.anim-line').forEach(function (line) { n = splitChars(line, n); });
      title.addEventListener('mouseenter', function () {
        title.classList.remove('is-wave'); void title.offsetWidth; title.classList.add('is-wave');
      });
      title.addEventListener('animationend', function (e) {
        if (e.target.classList.contains('ch') && +e.target.style.getPropertyValue('--ci') === n - 1) title.classList.remove('is-wave');
      });
    }
  }

  /* ---------- Live structural frame in the hero ---------- */
  (function heroFrame() {
    var canvas = document.getElementById('hero-frame');
    if (!canvas || reduce || !canvas.getContext) return;
    var hero = canvas.closest('.hero'), ctx = canvas.getContext('2d');
    hero.classList.add('has-frame');

    var S = 56, K = 0.055, D = 0.84, R = 230, P = 3.1;
    var W = 0, H = 0, cols = 0, nodes = [], edges = [];
    var mouse = { x: 0, y: 0, on: false }, ripples = [];
    var running = false, visible = true, lastMove = 0, maxR = 1;

    function build() {
      var r = hero.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.round(r.width); H = Math.round(r.height); maxR = Math.max(W, H) * 1.1;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(W / S) + 1;
      var rows = Math.ceil(H / S) + 1, i, j;
      nodes = []; edges = [];
      for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) nodes.push({ rx: i * S, ry: j * S, x: i * S, y: j * S, vx: 0, vy: 0 });
      function id(a, b) { return b * cols + a; }
      for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) {
        if (i < cols - 1) edges.push([id(i, j), id(i + 1, j), S, 0]);
        if (j < rows - 1) edges.push([id(i, j), id(i, j + 1), S, 0]);
        if (i < cols - 1 && j < rows - 1) {
          if ((i + j) % 2 === 0) edges.push([id(i, j), id(i + 1, j + 1), S * Math.SQRT2, 1]);
          else edges.push([id(i + 1, j), id(i, j + 1), S * Math.SQRT2, 1]);
        }
      }
    }

    function step() {
      var energy = 0, k, now = performance.now();
      for (k = ripples.length - 1; k >= 0; k--) { ripples[k].r += 8; if (ripples[k].r > maxR) ripples.splice(k, 1); }
      for (var q = 0; q < nodes.length; q++) {
        var p = nodes[q];
        if (p.hold) { if (now < p.hold) { energy += 1; continue; } p.hold = 0; }
        var fx = (p.rx - p.x) * K, fy = (p.ry - p.y) * K;
        if (mouse.on) {
          var dx = p.rx - mouse.x, dy = p.ry - mouse.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
          if (d < R) { var f = 1 - d / R; f = f * f * P; fx += dx / d * f; fy += dy / d * f + f * 0.4; }
        }
        for (k = 0; k < ripples.length; k++) {
          var rp = ripples[k], ex = p.rx - rp.x, ey = p.ry - rp.y, ed = Math.sqrt(ex * ex + ey * ey) || 1, band = Math.abs(ed - rp.r);
          if (band < 44) { var s = (1 - band / 44) * rp.a * (1 - rp.r / maxR); fx += ex / ed * s; fy += ey / ed * s; }
        }
        p.vx = (p.vx + fx) * D; p.vy = (p.vy + fy) * D;
        p.x += p.vx; p.y += p.vy;
        energy += Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.x - p.rx) * 0.1 + Math.abs(p.y - p.ry) * 0.1;
      }
      return energy;
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(207, 214, 226, .95)';
      ctx.beginPath();
      var hot = [], e, a, b;
      for (e = 0; e < edges.length; e++) {
        var ed = edges[e]; a = nodes[ed[0]]; b = nodes[ed[1]];
        if (a.hold || b.hold) continue;
        var dx = b.x - a.x, dy = b.y - a.y, s = (Math.sqrt(dx * dx + dy * dy) - ed[2]) / ed[2];
        if (!ed[3]) { ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); }
        if (Math.abs(s) > 0.012) hot.push(a, b, s, ed[3]);
      }
      ctx.stroke();
      for (e = 0; e < hot.length; e += 4) {
        var st = hot[e + 2], m = Math.min(Math.abs(st) * 7, 1);
        ctx.strokeStyle = st > 0 ? 'rgba(29, 95, 214,' + (m * 0.85) + ')' : 'rgba(176, 95, 18,' + (m * 0.85) + ')';
        ctx.lineWidth = hot[e + 3] ? 1 : 1.5;
        ctx.beginPath(); ctx.moveTo(hot[e].x, hot[e].y); ctx.lineTo(hot[e + 1].x, hot[e + 1].y); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(29, 95, 214, .7)';
      for (e = 0; e < nodes.length; e++) {
        var nd = nodes[e];
        if (nd.hold) continue;
        var dd = Math.abs(nd.x - nd.rx) + Math.abs(nd.y - nd.ry);
        if (dd > 3) { var sz = Math.min(2 + dd * 0.08, 4.5); ctx.fillRect(nd.x - sz / 2, nd.y - sz / 2, sz, sz); }
      }
      if (mouse.on) {
        ctx.strokeStyle = 'rgba(29, 95, 214, .6)'; ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]); ctx.beginPath();
        ctx.moveTo(mouse.x - 30, mouse.y); ctx.lineTo(mouse.x + 30, mouse.y);
        ctx.moveTo(mouse.x, mouse.y - 30); ctx.lineTo(mouse.x, mouse.y + 30);
        ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 6, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(70, 83, 107, .85)';
        ctx.font = '600 12px "Source Sans 3", "Segoe UI", sans-serif';
        ctx.fillText('x ' + Math.round(mouse.x) + '   y ' + Math.round(mouse.y), mouse.x + 12, mouse.y - 12);
      }
    }

    function loop() {
      if (!visible || document.hidden) { running = false; return; }
      var en = step(); draw();
      if (en < 0.6 && !mouse.on && !ripples.length) { running = false; return; }
      requestAnimationFrame(loop);
    }
    function wake() { if (!running) { running = true; requestAnimationFrame(loop); } }
    function ripple(x, y, a) { ripples.push({ x: x, y: y, r: 0, a: a || 2.6 }); wake(); }
    function local(e) { var r = hero.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }

    hero.addEventListener('pointermove', function (e) {
      var p = local(e); mouse.x = p.x; mouse.y = p.y; mouse.on = true; lastMove = performance.now(); wake();
    });
    hero.addEventListener('pointerleave', function () { mouse.on = false; wake(); });
    hero.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') { mouse.on = false; wake(); } });
    hero.addEventListener('click', function (e) {
      if (e.target.closest('a, button, .frame-viewer')) return;
      var p = local(e); ripple(p.x, p.y, 3.4);
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) wake(); }).observe(hero);
    }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) wake(); });
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { build(); draw(); }, 160); });

    /* Erection sequence: nodes drop in from above, from the centre line out to both edges, and spring into place. */
    function erect() {
      var t = performance.now() + 150;
      nodes.forEach(function (p) {
        p.x = p.rx; p.y = p.ry - 140;
        p.vx = 0; p.vy = 0; p.hold = t + Math.abs(p.rx - W / 2) / S * 30 + (p.ry / S) * 12;
      });
      wake();
    }
    build();
    nodes.forEach(function (p) { p.hold = Infinity; });
    draw();
    whenHeroReady(function () { setTimeout(erect, 250); });
    setInterval(function () {
      if (visible && !mouse.on && performance.now() - lastMove > 4000) ripple(W * (Math.random() < 0.5 ? 0.03 + Math.random() * 0.12 : 0.62 + Math.random() * 0.33), H * (0.1 + Math.random() * 0.6), 2);
    }, 6500);
  })();

  /* ---------- Cursor follower ---------- */
  if (fine && !reduce) {
    var ring = document.createElement('div');
    ring.className = 'cursor'; ring.setAttribute('aria-hidden', 'true'); ring.innerHTML = '<span></span>';
    document.body.appendChild(ring);
    var mx = -100, my = -100, cx = -100, cy = -100, cOn = false;
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      if (!cOn) { cOn = true; cx = mx; cy = my; ring.classList.add('is-on'); }
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', function () { cOn = false; ring.classList.remove('is-on'); });
    document.addEventListener('pointerover', function (e) {
      var link = e.target.closest('a, button, [role="option"]');
      ring.classList.toggle('is-link', !!link);
      ring.classList.toggle('is-card', !link && !!e.target.closest('.card, .skill, .cert-group'));
      ring.classList.toggle('is-text', !!e.target.closest('input'));
    });
    window.addEventListener('pointerdown', function () { ring.classList.add('is-down'); });
    window.addEventListener('pointerup', function () { ring.classList.remove('is-down'); });
    (function f() {
      cx = lerp(cx, mx, 0.2); cy = lerp(cy, my, 0.2);
      ring.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      requestAnimationFrame(f);
    })();

    /* Magnetic controls: use the independent translate property so existing transforms keep working. */
    document.querySelectorAll('.btn, .nav-cmd, .totop, .brand__mark').forEach(function (el) {
      el.classList.add('is-magnetic');
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.translate = Math.round((e.clientX - r.left - r.width / 2) * 0.25) + 'px ' + Math.round((e.clientY - r.top - r.height / 2) * 0.35) + 'px';
      });
      el.addEventListener('pointerleave', function () { el.style.translate = ''; });
    });
  }

  /* ---------- Spotlight surfaces ---------- */
  document.querySelectorAll('.card, .skill, .cert-group, .contact__card, .stats').forEach(function (el) {
    var glow = document.createElement('span');
    glow.className = 'glow'; glow.setAttribute('aria-hidden', 'true');
    el.appendChild(glow);
    if (el.classList.contains('card--feature')) {
      var ringEl = document.createElement('span');
      ringEl.className = 'ring'; ringEl.setAttribute('aria-hidden', 'true');
      el.appendChild(ringEl);
    }
    if (!fine || reduce) return;
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      el.style.setProperty('--mx', x + 'px'); el.style.setProperty('--my', y + 'px');
    });
  });

  /* ---------- Marquee that reacts to scroll speed ---------- */
  (function marquee() {
    var wrap = document.querySelector('.marquee');
    if (!wrap) return;
    var rows = [];
    wrap.querySelectorAll('.marquee__track').forEach(function (tr) {
      var g = tr.querySelector('.marquee__group'), c = g.cloneNode(true);
      c.setAttribute('aria-hidden', 'true'); tr.appendChild(c);
      rows.push({ el: tr, g: g, x: 0, w: g.offsetWidth, dir: parseFloat(tr.getAttribute('data-dir')) || 1 });
    });
    if (reduce) return;
    var vel = 0, lastY = window.scrollY, hover = false, vis = true, flip = 1, speed = 1;
    wrap.addEventListener('pointerenter', function () { hover = true; });
    wrap.addEventListener('pointerleave', function () { hover = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }).observe(wrap);
    window.addEventListener('resize', function () { rows.forEach(function (r) { r.w = r.g.offsetWidth; }); });
    (function f() {
      var y = window.scrollY;
      vel = lerp(vel, y - lastY, 0.1); lastY = y;
      if (vel > 0.6) flip = 1; else if (vel < -0.6) flip = -1;
      speed = lerp(speed, hover ? 0.2 : 1 + Math.min(Math.abs(vel) * 0.18, 9), 0.08);
      if (vis) {
        /* Whole device pixels only, so the words stay sharp while they move. */
        var dpr = window.devicePixelRatio || 1;
        rows.forEach(function (r) {
          r.x += 0.6 * speed * r.dir * flip;
          if (r.x >= r.w) r.x -= r.w; else if (r.x < 0) r.x += r.w;
          r.el.style.transform = 'translate3d(' + (-Math.round(r.x * dpr) / dpr) + 'px,0,0)';
        });
      }
      requestAnimationFrame(f);
    })();
  })();

  /* ---------- Timeline travelling head ---------- */
  var tlEl = document.getElementById('timeline');
  if (tlEl && !reduce) {
    var head = document.createElement('li');
    head.className = 'timeline__head'; head.setAttribute('aria-hidden', 'true');
    tlEl.appendChild(head);
  }

  /* ---------- Footer name spotlight ---------- */
  var fname = document.querySelector('.footer__name');
  if (fname) {
    if (fine && !reduce) {
      fname.addEventListener('pointermove', function (e) {
        var r = fname.getBoundingClientRect();
        fname.style.setProperty('--fx', (e.clientX - r.left) + 'px');
        fname.style.setProperty('--fy', (e.clientY - r.top) + 'px');
        fname.classList.add('is-hot');
      });
      fname.addEventListener('pointerleave', function () { fname.classList.remove('is-hot'); });
    } else if ('IntersectionObserver' in window) {
      var fio = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { fname.classList.add('is-full'); fio.disconnect(); }
      }, { threshold: 0.6 });
      fio.observe(fname);
    } else fname.classList.add('is-full');
  }

  /* ---------- Back to top ring ---------- */
  var totop = document.getElementById('totop');
  if (totop) {
    var ringBar = totop.querySelector('.totop__bar'), C = 131.95, tt = false;
    var upd = function () {
      tt = false;
      var y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
      ringBar.style.strokeDashoffset = (C * (1 - (max > 0 ? y / max : 0))).toFixed(2);
      totop.classList.toggle('is-on', y > window.innerHeight * 0.8);
    };
    window.addEventListener('scroll', function () { if (!tt) { tt = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
    totop.addEventListener('click', function () { go(0); });
  }

  /* ---------- Toast ---------- */
  var toastEl = document.getElementById('toast'), toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2200);
  }

  /* ---------- Command palette ---------- */
  (function palette() {
    var dlg = document.getElementById('cmdk'), input = document.getElementById('cmdk-input'), list = document.getElementById('cmdk-list');
    if (!dlg || !input || !list) return;
    var mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    document.querySelectorAll('[data-mod]').forEach(function (el) { el.textContent = mac ? '⌘' : 'Ctrl'; });

    var items = [];
    document.querySelectorAll('#nav-links a').forEach(function (a) {
      items.push({ group: 'Sections', label: a.textContent.trim(), hint: 'Go to section', run: function () {
        /* On the case study page the menu points back to the homepage sections. */
        var h = a.getAttribute('href'), t = h.charAt(0) === '#' && document.querySelector(h);
        if (t) go(t); else window.location.href = h;
      } });
    });
    if (!root.classList.contains('case')) items.push({ group: 'Projects', label: 'AI-STP-SENTINEL case study', hint: 'Flagship project', run: function () { window.location.href = 'ai-stp-sentinel.html'; } });
    document.querySelectorAll('#projects .card').forEach(function (c) {
      var t = c.querySelector('.card__title'), cat = c.querySelector('.card__cat');
      if (!t) return;
      items.push({ group: 'Projects', label: t.textContent.trim(), hint: cat ? cat.textContent.trim() : '', run: function () {
        go(c); c.classList.remove('is-flash'); void c.offsetWidth; c.classList.add('is-flash');
      } });
    });
    document.querySelectorAll('.contact__card').forEach(function (a) {
      var k = a.querySelector('.contact__k'), v = a.querySelector('.contact__v');
      var href = a.getAttribute('href'), ext = a.getAttribute('target') === '_blank';
      items.push({ group: 'Contact', label: k.firstChild.textContent.trim(), hint: v.textContent.trim(), run: function () {
        if (ext) window.open(href, '_blank', 'noopener'); else window.location.href = href;
      } });
      if (href.indexOf('mailto:') === 0) {
        var email = href.slice(7);
        items.push({ group: 'Contact', label: 'Copy email address', hint: email, run: function () {
          if (navigator.clipboard) navigator.clipboard.writeText(email).then(function () { toast('Email address copied'); }, function () { toast(email); });
          else toast(email);
        } });
      }
    });
    items.push({ group: 'Page', label: 'Back to top', hint: 'Scroll to the start', run: function () { go(0); } });

    var sel = 0, shown = [], lastFocus = null;
    function render() {
      var terms = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      shown = items.filter(function (it) {
        var hay = (it.label + ' ' + it.hint + ' ' + it.group).toLowerCase();
        return terms.every(function (t) { return hay.indexOf(t) > -1; });
      });
      list.innerHTML = '';
      if (!shown.length) {
        list.innerHTML = '<li class="cmdk__empty" role="presentation">No matches</li>';
        input.removeAttribute('aria-activedescendant');
        return;
      }
      var lastGroup = null;
      shown.forEach(function (it, i) {
        if (it.group !== lastGroup) {
          var h = document.createElement('li');
          h.className = 'cmdk__group'; h.setAttribute('role', 'presentation'); h.textContent = it.group;
          list.appendChild(h); lastGroup = it.group;
        }
        var li = document.createElement('li');
        li.className = 'cmdk__item'; li.id = 'cmdk-' + i; li.setAttribute('role', 'option');
        li.innerHTML = '<span class="cmdk__label"></span><span class="cmdk__hint"></span>';
        li.children[0].textContent = it.label; li.children[1].textContent = it.hint;
        li.addEventListener('click', function () { choose(i); });
        li.addEventListener('pointermove', function () { if (sel !== i) { sel = i; markSel(false); } });
        list.appendChild(li);
      });
      sel = Math.min(sel, shown.length - 1);
      markSel(true);
    }
    function markSel(scroll) {
      list.querySelectorAll('.cmdk__item').forEach(function (li) {
        var on = li.id === 'cmdk-' + sel;
        li.classList.toggle('is-sel', on); li.setAttribute('aria-selected', String(on));
        if (on) { input.setAttribute('aria-activedescendant', li.id); if (scroll) li.scrollIntoView({ block: 'nearest' }); }
      });
    }
    function choose(i) { var it = shown[i]; if (!it) return; close(); setTimeout(it.run, 80); }
    function open() {
      lastFocus = document.activeElement;
      dlg.hidden = false;
      requestAnimationFrame(function () { dlg.classList.add('is-open'); });
      input.value = ''; sel = 0; render(); input.focus();
      if (lenis) lenis.stop(); else root.style.overflow = 'hidden';
    }
    function close() {
      if (dlg.hidden) return;
      dlg.classList.remove('is-open');
      setTimeout(function () { dlg.hidden = true; }, 220);
      if (lenis) lenis.start(); else root.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    document.querySelectorAll('[data-cmdk-open]').forEach(function (b) { b.addEventListener('click', open); });
    dlg.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) close(); });
    input.addEventListener('input', function () { sel = 0; render(); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' && shown.length) { e.preventDefault(); sel = (sel + 1) % shown.length; markSel(true); }
      else if (e.key === 'ArrowUp' && shown.length) { e.preventDefault(); sel = (sel - 1 + shown.length) % shown.length; markSel(true); }
      else if (e.key === 'Enter') { e.preventDefault(); choose(sel); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'Tab') { e.preventDefault(); }
    });
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (dlg.hidden) open(); else close(); return; }
      var tag = (document.activeElement && document.activeElement.tagName) || '';
      if (e.key === '/' && dlg.hidden && !/INPUT|TEXTAREA|SELECT/.test(tag)) { e.preventDefault(); open(); }
    });
  })();
})();
