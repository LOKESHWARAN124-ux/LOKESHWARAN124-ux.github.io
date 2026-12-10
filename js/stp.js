/* AI-STP-SENTINEL scene: an illustrated sewage treatment plant in the same
   orthographic style as the hero building. Wastewater runs inlet, aeration,
   clarifier, outlet. Above it, the signal runs sensors, model, estimate, operator.
   It is an illustration of how the system is put together, not live plant data.
   Also plays the small drawings on the project cards when they scroll into view. */
(() => {
"use strict";
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const limit = v => Math.min(1, Math.max(0, v));
const smooth = v => v * v * (3 - 2 * v);
const TAU = Math.PI * 2;
const W = 640, H = 420, SCALE = 25, CX = 316, CY = 250, HOME = .46, ELEV = .53;
const STEP_TIME = 3400;

function scene(ctx, s) {
  const c = Math.cos(s.yaw), n = Math.sin(s.yaw), ce = Math.cos(ELEV), se = Math.sin(ELEV);
  const P = (x, y, z) => [CX + (x * c + y * n) * SCALE, CY + ((x * n - y * c) * se - z * ce) * SCALE];
  const grow = k => smooth(limit((s.built * 7 - k) / 1.3));
  const t = s.time / 1000;

  function path(pts, close) {
    ctx.beginPath();
    pts.forEach((p, i) => { const q = P(p[0], p[1], p[2]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
    if (close !== false) ctx.closePath();
  }
  function poly(pts, fill, stroke, w) {
    path(pts);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w || 1; ctx.stroke(); }
  }
  function line(pts, stroke, w, dash, offset) {
    path(pts, false);
    ctx.strokeStyle = stroke; ctx.lineWidth = w;
    ctx.setLineDash(dash || []); ctx.lineDashOffset = offset || 0;
    ctx.stroke(); ctx.setLineDash([]);
  }
  const rect = (x0, x1, y0, y1, z) => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];

  /* Open concrete tank. Only the front and right faces can be seen from this side. */
  function tank(x0, x1, y0, y1, h, k, water, level, inside) {
    const g = grow(k); if (!g) return;
    const z = h * g, w = .24, lv = level * smooth(limit((s.built * 7 - k - 1) / 1.2));
    ctx.globalAlpha = Math.min(1, g * 3);
    poly(rect(x0 - .25, x1 + .25, y0 - .25, y1 + .25, 0), 'rgba(8,24,32,.45)');
    poly([[x0, y0, 0], [x1, y0, 0], [x1, y0, z], [x0, y0, z]], '#7f9397');
    poly([[x1, y0, 0], [x1, y1, 0], [x1, y1, z], [x1, y0, z]], '#5f757b');
    for (let x = x0 + 1.1; x < x1 - .3; x += 1.1) line([[x, y0, .05], [x, y0, z]], 'rgba(40,62,70,.35)', .8);
    poly(rect(x0, x1, y0, y1, z), '#c0c9c4', '#dbe3dd', .8);
    ctx.save();
    path(rect(x0 + w, x1 - w, y0 + w, y1 - w, z)); ctx.clip();
    ctx.fillStyle = '#34505a'; ctx.fillRect(0, 0, W, H);
    if (lv > .05) {
      const top = rect(x0 + w, x1 - w, y0 + w, y1 - w, Math.min(lv, z));
      poly(top, water);
      path(top); ctx.clip();
      if (inside) inside(lv);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }
  function ring(x, y, z, r, fill, stroke, w) {
    const q = P(x, y, z);
    ctx.beginPath(); ctx.ellipse(q[0], q[1], Math.max(.01, r * SCALE), Math.max(.01, r * SCALE * se), 0, 0, TAU);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w || 1; ctx.stroke(); }
  }
  function ripples(x0, x1, y0, y1, z, tone, speed, count) {
    for (let i = 0; i < count; i++) {
      const y = y0 + (y1 - y0) * ((i * .381) % 1), len = .5 + (i % 3) * .35;
      const x = x0 + (x1 - x0 + len) * ((i * .618 + t * speed) % 1) - len;
      line([[x, y, z], [x + len, y, z]], tone, 1);
    }
  }
  function pipe(pts, k) {
    const g = grow(k); if (!g) return;
    ctx.globalAlpha = g; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    line(pts, '#2b4954', 8); line(pts, '#8fb0b4', 5.4);
    line(pts, '#d9f1ee', 1.8, [5, 9], -t * 26);
    ctx.globalAlpha = 1;
  }
  /* Small clad shed, a nod to the steel building at the top of the site. */
  function shed(x, y, w, d, h, k, roofA, roofB) {
    const g = grow(k); if (!g) return;
    ctx.globalAlpha = Math.min(1, g * 2);
    const x0 = x - w / 2, x1 = x + w / 2, y0 = y - d / 2, y1 = y + d / 2, z = h * g, r = (h + .65) * g;
    poly([[x1, y0, 0], [x1, y1, 0], [x1, y1, z], [x1, y, r], [x1, y0, z]], '#6f979c');
    poly([[x0, y0, 0], [x1, y0, 0], [x1, y0, z], [x0, y0, z]], '#51929b');
    for (let i = 1; i < 10; i++) line([[x0 + w * i / 10, y0, .05], [x0 + w * i / 10, y0, z]], '#3e7c86', .7);
    poly([[x0, y1, z], [x1, y1, z], [x1, y, r], [x0, y, r]], roofB);
    poly([[x0 - .1, y0 - .15, z - .05], [x1 + .1, y0 - .15, z - .05], [x1 + .1, y, r], [x0 - .1, y, r]], roofA, '#d6e6df', .7);
    for (let i = 1; i < 10; i++) { const a = x0 + w * i / 10; line([[a, y0 - .15, z - .05], [a, y, r]], 'rgba(70,110,112,.55)', .7); }
    ctx.globalAlpha = 1;
  }

  ctx.clearRect(0, 0, W, H);
  ctx.lineJoin = 'round'; ctx.lineCap = 'butt';

  for (let x = -12; x <= 12; x++) line([[x, -7, -.05], [x, 6.5, -.05]], x % 3 ? 'rgba(96,136,148,.16)' : 'rgba(120,164,176,.30)', .6);
  for (let y = -7; y <= 6; y++) line([[-12, y, -.05], [12, y, -.05]], y % 3 ? 'rgba(96,136,148,.16)' : 'rgba(120,164,176,.30)', .6);

  /* Blower house and air main */
  shed(-3.2, 4.9, 3.4, 1.7, 1.5, 2.2, '#b0cbc3', '#88aeb1');
  const air = grow(3);
  if (air) {
    ctx.globalAlpha = air;
    line([[-3.2, 4.1, .5], [-3.2, 3.2, .5], [-3.2, 3.2, 2.75]], '#e9a767', 3);
    line([[-6, 3.2, 2.75], [-.4, 3.2, 2.75]], '#e9a767', 2.4);
    ctx.globalAlpha = 1;
  }

  /* Inlet channel with a bar screen */
  tank(-11, -8, -1.1, 1.1, 1.35, 0, '#77694c', 1.02, lv => {
    ripples(-11, -8, -.8, .8, lv, 'rgba(226,206,160,.5)', .30, 7);
  });
  const scr = grow(1.2);
  if (scr) { ctx.globalAlpha = scr; for (let i = 0; i < 6; i++) line([[-9, -.75 + i * .3, .4], [-9.35, -.75 + i * .3, 1.9]], '#d8e4df', 1.2); ctx.globalAlpha = 1; }
  pipe([[-8, 0, .55], [-6.5, 0, .55]], 1);

  /* Aeration tank: bubbles break at the surface */
  const push = s.step === 3 ? limit((s.stepTime - 1500) / 900) : 0;
  tank(-6.5, 0, -3, 3, 2.7, 1, '#6d8264', 2.35, lv => {
    const live = 34 + Math.round(22 * push);
    for (let i = 0; i < live; i++) {
      const a = (i * .7548) % 1, b = (i * .5698) % 1;
      const life = (t * (.45 + (i % 5) * .09) + i * .317) % 1;
      const q = P(-6.1 + a * 5.7, -2.6 + b * 5.2, lv);
      ctx.beginPath(); ctx.ellipse(q[0], q[1], 1.2 + life * 6.5, (1.2 + life * 6.5) * se, 0, 0, TAU);
      ctx.strokeStyle = 'rgba(224,240,220,' + (.75 * (1 - life)).toFixed(3) + ')'; ctx.lineWidth = 1.1; ctx.stroke();
    }
    line([[-3.2, -2.8, lv + .1], [-3.2, 2.8, lv + .1]], 'rgba(215,226,218,.75)', 2.6);
  });
  pipe([[0, 0, .6], [1.5, 0, .6]], 2);

  /* Clarifier with a rotating scraper bridge */
  const cg = grow(2.4);
  if (cg) {
    const x = 4.3, y = 0, r = 2.85, z = 2 * cg, a = P(x, y, 0), b = P(x, y, z), rx = r * SCALE, ry = rx * se;
    ctx.globalAlpha = Math.min(1, cg * 3);
    ring(x, y, 0, r + .25, 'rgba(8,24,32,.45)');
    const side = ctx.createLinearGradient(a[0] - rx, 0, a[0] + rx, 0);
    side.addColorStop(0, '#8b9fa2'); side.addColorStop(.45, '#7f9397'); side.addColorStop(1, '#4d646b');
    ctx.beginPath(); ctx.ellipse(a[0], a[1], rx, ry, 0, 0, Math.PI); ctx.lineTo(b[0] - rx, b[1]);
    ctx.ellipse(b[0], b[1], rx, ry, 0, Math.PI, 0, true); ctx.closePath(); ctx.fillStyle = side; ctx.fill();
    ring(x, y, z, r, '#c0c9c4', '#dbe3dd', .8);
    ctx.save();
    ring(x, y, z, r - .24, '#34505a'); ctx.clip();
    const fill = smooth(limit((s.built * 7 - 3.6) / 1.2));
    if (fill) {
      ring(x, y, 1.7 * fill, r - .24, '#3c8793');
      ring(x, y, 1.7 * fill, r - .62, null, 'rgba(206,236,234,.55)', 1);
      for (let i = 0; i < 3; i++) { const l = (t * .22 + i / 3) % 1; ring(x, y, 1.7 * fill, .5 + l * 1.7, null, 'rgba(196,236,236,' + (.4 * (1 - l)).toFixed(3) + ')', 1); }
    }
    ctx.restore();
    const ang = t * .35 + .6, ex = x + Math.cos(ang) * (r - .1), ey = y + Math.sin(ang) * (r - .1);
    const ox = -Math.sin(ang) * .17, oy = Math.cos(ang) * .17;
    line([[x + ox, y + oy, z + .16], [ex + ox, ey + oy, z + .16]], '#f0b678', 1.8);
    line([[x - ox, y - oy, z + .16], [ex - ox, ey - oy, z + .16]], '#e9a767', 1.8);
    for (let i = 1; i < 7; i++) { const m = i / 7, px = x + (ex - x) * m, py = y + (ey - y) * m; line([[px + ox, py + oy, z + .16], [px - ox, py - oy, z + .16]], '#e9a767', 1); }
    ring(x, y, z + .16, .5, '#d8e4df', '#8ea4a6', 1);
    ctx.globalAlpha = 1;
  }
  pipe([[7.15, 0, .6], [8.4, 0, .6]], 3.4);

  /* Outlet tank: treated water */
  tank(8.4, 11, -1.6, 1.6, 1.6, 3.4, '#4fb0c6', 1.3, lv => {
    line([[9.25, -1.4, lv + .1], [9.25, .7, lv + .1]], 'rgba(226,240,240,.75)', 2.2);
    line([[10.1, -.7, lv + .1], [10.1, 1.4, lv + .1]], 'rgba(226,240,240,.75)', 2.2);
    ripples(8.4, 11, -1.3, 1.3, lv, 'rgba(235,252,255,.7)', .24, 9);
  });

  /* Operator cabin */
  shed(6.6, -5, 2.7, 1.9, 1.35, 4.2, '#e2eae7', '#a9bdbb');
  const cab = grow(5);
  if (cab) {
    ctx.globalAlpha = cab;
    const glow = s.step === 3 ? .75 + .25 * Math.sin(t * 5) : .45;
    poly([[5.65, -5.96, .55], [6.6, -5.96, .55], [6.6, -5.96, 1.1], [5.65, -5.96, 1.1]], 'rgba(255,219,172,' + glow.toFixed(2) + ')', '#274852', 1);
    poly([[6.95, -5.96, .03], [7.45, -5.96, .03], [7.45, -5.96, 1.1], [6.95, -5.96, 1.1]], '#2c4d57', '#d7e2dc', .7);
    ctx.globalAlpha = 1;
  }

  /* Inlet probes */
  const pr = grow(4.2), probes = [-10.4, -9.9, -8.5];
  if (pr) {
    ctx.globalAlpha = pr;
    probes.forEach((x, i) => {
      line([[x, -.35, .7], [x, -.35, 2.6]], '#f1f3eb', 2);
      const q = P(x, -.35, 2.6);
      if (s.step === 0) {
        const l = (t * .9 + i * .33) % 1;
        ctx.beginPath(); ctx.arc(q[0], q[1], 3 + l * 13, 0, TAU);
        ctx.strokeStyle = 'rgba(255,200,130,' + (1 - l).toFixed(3) + ')'; ctx.lineWidth = 1.4; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(q[0], q[1], 3.6, 0, TAU); ctx.fillStyle = '#f3b16f'; ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  /* Signal path, drawn over the plant */
  const sig = grow(5.4);
  if (!sig) return;
  const sensor = P(-9.6, -.35, 2.8), model = P(-3.4, 0, 7.4), card = P(6.4, 0, 5.4), cabin = P(6.6, -5, 2.1), tankTop = P(-1.2, -3, 2.7);
  function link(a, b, bend, on, colour) {
    const mx = (a[0] + b[0]) / 2 + bend[0], my = (a[1] + b[1]) / 2 + bend[1];
    const at = u => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * mx + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * my + u * u * b[1]];
    ctx.globalAlpha = sig * (on ? 1 : .38);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(mx, my, b[0], b[1]);
    ctx.strokeStyle = colour; ctx.lineWidth = on ? 1.8 : 1.2; ctx.setLineDash([3, 5]); ctx.lineDashOffset = -t * 18; ctx.stroke(); ctx.setLineDash([]);
    if (on) for (let i = 0; i < 4; i++) {
      const u = (t * .55 + i / 4) % 1, q = at(u);
      ctx.globalAlpha = sig * Math.sin(u * Math.PI);
      ctx.beginPath(); ctx.arc(q[0], q[1], 3.2, 0, TAU); ctx.fillStyle = colour; ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  link(sensor, [model[0] - 44, model[1] + 4], [-8, -42], s.step === 0, '#ffc98c');
  link([model[0] + 44, model[1]], [card[0], card[1] - 26], [26, -22], s.step === 2, '#8fe0e6');
  link([card[0] + 8, card[1] + 24], cabin, [34, 10], s.step === 2 || s.step === 3, '#8fe0e6');
  link([cabin[0] - 30, cabin[1] + 12], tankTop, [-30, 34], s.step === 3 && s.stepTime > 900, '#ffc98c');

  function panel(p, w, h, on) {
    ctx.beginPath(); ctx.roundRect(p[0] - w / 2, p[1] - h / 2, w, h, 8);
    ctx.fillStyle = '#0d2029'; ctx.fill();
    ctx.strokeStyle = on ? '#8fe0e6' : '#52737d'; ctx.lineWidth = on ? 1.8 : 1; ctx.stroke();
  }
  /* Model: a small network that fires layer by layer */
  ctx.globalAlpha = sig;
  panel(model, 88, 56, s.step === 1);
  const layers = [3, 4, 4, 1].map((m, i) => Array.from({length: m}, (_, j) => [model[0] - 30 + i * 20, model[1] + (j - (m - 1) / 2) * 12]));
  const wave = s.step === 1 ? (t * 1.7) % 1 * 4 : -1;
  for (let i = 0; i < 3; i++) layers[i].forEach((a, j) => layers[i + 1].forEach((b, k) => {
    const hot = wave >= i && wave < i + 1 && (j + k + Math.floor(t * 1.7)) % 2 === 0;
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
    ctx.strokeStyle = hot ? '#8fe0e6' : 'rgba(128,164,172,.34)'; ctx.lineWidth = hot ? 1.3 : .7; ctx.stroke();
  }));
  layers.forEach((l, i) => l.forEach(a => {
    ctx.beginPath(); ctx.arc(a[0], a[1], 2.7, 0, TAU);
    ctx.fillStyle = wave >= i - .2 && wave < i + .9 ? '#ffdbac' : '#8fb0b4'; ctx.fill();
  }));

  /* Estimate: four parameters, each with a range. No values, because this is a drawing. */
  panel(card, 84, 52, s.step === 2);
  const show = s.step === 2 ? smooth(limit(s.stepTime / 1300)) : 1;
  [.62, .4, .74, .5].forEach((v, i) => {
    const y = card[1] - 16 + i * 10.6, x = card[0] - 33;
    ctx.fillStyle = 'rgba(143,176,180,.25)'; ctx.fillRect(x, y - 1.5, 66, 3);
    ctx.fillStyle = '#4fb0c6'; ctx.fillRect(x, y - 1.5, 66 * v * show, 3);
    ctx.strokeStyle = '#ffdbac'; ctx.lineWidth = 1.2;
    const e = x + 66 * v * show; ctx.beginPath();
    ctx.moveTo(e - 6, y); ctx.lineTo(e + 6, y); ctx.moveTo(e - 6, y - 2.6); ctx.lineTo(e - 6, y + 2.6); ctx.moveTo(e + 6, y - 2.6); ctx.lineTo(e + 6, y + 2.6); ctx.stroke();
  });

  /* Numbered markers match the list under the drawing */
  const m = s.markerScale;
  [[sensor[0] - 20, sensor[1] - 18], [model[0] - 44, model[1] - 28], [card[0] + 42, card[1] - 26], [cabin[0] + 30, cabin[1] - 2]].forEach((p, i) => {
    const on = s.step === i, r = (on ? 11.5 : 10) * m;
    ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU);
    ctx.fillStyle = on ? '#ffdbac' : '#203f4b'; ctx.fill();
    ctx.strokeStyle = on ? '#ffdbac' : '#8fb0b4'; ctx.lineWidth = 1.2 * m; ctx.stroke();
    ctx.fillStyle = on ? '#142a36' : '#e6efec';
    ctx.font = '700 ' + (13 * m).toFixed(1) + 'px "Source Sans 3","Segoe UI",Arial,sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(i + 1, p[0], p[1] + .7 * m);
  });
  ctx.globalAlpha = 1;
}

function mount(root) {
  const canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d');
  if (!ctx || !ctx.roundRect) return;
  const buttons = Array.from(root.querySelectorAll('[data-step]')), pause = root.querySelector('.stp__pause');
  const s = {yaw: HOME, built: 1, time: 0, step: 0, stepTime: 0, markerScale: 1};
  let target = HOME, playing = !reduce.matches, held = false, visible = false, started = false, frame = 0, last = 0, drag = null;

  function setStep(i) {
    s.step = i; s.stepTime = 0;
    buttons.forEach((b, k) => { b.setAttribute('aria-pressed', String(k === i)); b.classList.toggle('is-on', k === i); });
  }
  function label() {
    pause.querySelector('span').textContent = playing ? 'Pause' : 'Play';
    pause.setAttribute('aria-label', (playing ? 'Pause' : 'Play') + ' the treatment plant animation');
    pause.dataset.action = playing ? 'pause' : 'play';
    root.classList.toggle('is-paused', !playing);
  }
  function request() { if (!frame && visible && !document.hidden) frame = requestAnimationFrame(paint); }
  function paint(now) {
    frame = 0;
    const dt = last ? Math.min(60, now - last) : 0; last = now;
    if (playing) {
      s.time += dt;
      if (s.built < 1) s.built = Math.min(1, s.built + dt / 4200);
      else {
        s.stepTime += dt;
        if (s.stepTime > STEP_TIME * (held ? 2 : 1)) { held = false; setStep((s.step + 1) % 4); }
      }
      root.style.setProperty('--step', s.built < 1 ? 0 : limit(s.stepTime / (STEP_TIME * (held ? 2 : 1))).toFixed(3));
    }
    const sway = playing && !drag ? Math.sin(s.time / 5200) * .07 : 0;
    s.yaw += (target + sway - s.yaw) * (drag || reduce.matches ? 1 : .07);
    const rect = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(1, Math.round(rect.width * d)), h = Math.max(1, Math.round(rect.height * d));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    s.markerScale = Math.min(1.75, Math.max(1, 560 / Math.max(1, rect.width)));
    ctx.setTransform(w / W, 0, 0, h / H, 0, 0);
    scene(ctx, s);
    if (playing || drag || Math.abs(target + sway - s.yaw) > .002) request(); else last = 0;
  }
  function turn(v) { target = Math.max(.12, Math.min(.86, v)); request(); }

  buttons.forEach((b, i) => b.addEventListener('click', () => {
    s.built = 1; held = true; setStep(i);
    if (!playing) s.stepTime = STEP_TIME * .6;
    request();
  }));
  pause.addEventListener('click', () => { playing = !playing; last = 0; label(); request(); });
  canvas.addEventListener('keydown', e => {
    const move = {ArrowLeft: -.1, ArrowRight: .1}[e.key];
    if (move) { e.preventDefault(); turn(target + move); }
    if (e.key === 'Home') { e.preventDefault(); turn(HOME); }
  });
  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = {id: e.pointerId, x: e.clientX, from: target}; canvas.setPointerCapture(e.pointerId); canvas.classList.add('is-dragging');
  });
  canvas.addEventListener('pointermove', e => { if (drag && e.pointerId === drag.id) turn(drag.from + (e.clientX - drag.x) * .004); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => canvas.addEventListener(n, () => { drag = null; canvas.classList.remove('is-dragging'); }));
  reduce.addEventListener('change', () => { playing = !reduce.matches; s.built = 1; label(); request(); });
  document.addEventListener('visibilitychange', () => { last = 0; request(); });

  function seen(on) {
    visible = on; last = 0;
    if (on && !started) { started = true; if (playing) s.built = 0; }
    if (on) request();
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(en => seen(en[en.length - 1].isIntersecting), {threshold: .12}).observe(root);
  else seen(true);
  if ('ResizeObserver' in window) new ResizeObserver(request).observe(canvas);

  canvas.hidden = false;
  root.querySelector('.stp__poster').hidden = true;
  root.querySelector('.stp__tools').hidden = false;
  root.classList.add('is-live');
  setStep(0); label();
  visible = true; paint(0); visible = false;   // first frame straight away, so the panel is never empty
  if (frame) { cancelAnimationFrame(frame); frame = 0; }
  last = 0;
}
document.querySelectorAll('[data-stp]').forEach(mount);

/* Project card drawings: trace once when they scroll into view, again on hover. */
const drawings = document.querySelectorAll('.project-drawing');
function trace(d) {
  if (reduce.matches) return;
  d.classList.remove('is-drawing'); void d.offsetWidth; d.classList.add('is-drawing');
}
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(en => en.forEach(e => { if (e.isIntersecting) { trace(e.target); io.unobserve(e.target); } }), {threshold: .3});
  drawings.forEach(d => io.observe(d));
}
drawings.forEach(d => d.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') trace(d); }));
})();
