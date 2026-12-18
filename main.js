// panurgos.com — all effects run locally. No tracking, no network requests.
(() => {
  // Links and the download API live in config.js.
  const CFG = window.PANURGOS || {};
  const LINKS = { instagram: CFG.instagram || '', email: CFG.email || '' };

  const HIERO = [...'𓂀𓋹𓆣𓇳𓊽𓁹𓅃𓆄𓋴𓏏𓂋𓈖𓊪𓃭𓅓𓉐𓆓𓇋𓄿𓎛𓐍𓇯𓆑𓂝𓃀𓅱𓍿𓌳𓊹𓋞'];
  const RUNES = [...'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ'];
  const NOISE = [...HIERO, ...RUNES, ...'ΣΩΨΦΔΞλπ01アカサタナハマヤラワ#*<>/'];
  const root = document.documentElement;
  root.classList.add('js');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const rand = (a, b) => a + Math.random() * (b - a);
  const store = { get(k) { try { return sessionStorage.getItem(k); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch {} } };

  // ------------------------------------------------------------------ links, OS, clock
  for (const a of $$('[data-link]')) {
    const v = LINKS[a.dataset.link];
    if (v) { a.href = a.dataset.link === 'email' ? `mailto:${v}` : v; a.hidden = false; }
  }
  const ua = navigator.userAgent;
  const os = /Mac/i.test(ua) && !/iPhone|iPad/i.test(ua) ? 'mac' : /Win/i.test(ua) ? 'win' : /Linux|X11/i.test(ua) && !/Android/i.test(ua) ? 'linux' : null;
  if (os) {
    const label = $('[data-os-label]');
    if (label) label.textContent = `Download for ${{ win: 'Windows', mac: 'macOS', linux: 'Linux' }[os]}`;
    $(`.dl-card[data-os="${os}"]`)?.classList.add('mine');
  }
  const year = $('[data-year]'); if (year) year.textContent = String(new Date().getFullYear());
  const clock = $('[data-clock]');
  const tick = () => { if (clock) clock.textContent = new Date().toISOString().slice(11, 19) + ' UTC'; };
  tick(); setInterval(tick, 1000);

  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 8);
  onScroll(); addEventListener('scroll', onScroll, { passive: true });

  // ------------------------------------------------------------------ the gate
  const gate = $('#gate');
  let started = false;
  function begin() {
    if (started) return; started = true;
    document.body.classList.remove('locked');
    startHero();
  }
  function enter(ceremony) {
    store.set('pn-awake', '1');
    if (!gate || gate.classList.contains('hidden')) return begin();
    if (ceremony && !reduced) {
      gate.classList.add('gone');
      setTimeout(() => { gate.classList.add('hidden'); }, 850);
      setTimeout(begin, 500);
    } else { gate.classList.add('hidden'); begin(); }
  }
  // After the switch: crosshairs, the glass mark and a count to 100%, then the site.
  function load() {
    const pct = $('#gate-pct');
    gate.classList.add('loading');
    const t0 = performance.now(), D = 1700;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / D), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      if (pct) pct.textContent = String(Math.round(e * 100)).padStart(3, '0') + '%';
      if (p < 1) requestAnimationFrame(step); else setTimeout(() => enter(true), 260);
    };
    requestAnimationFrame(step);
  }
  if (gate && !store.get('pn-awake') && !reduced) {
    document.body.classList.add('locked');
    const sw = $('#gate-switch');
    sw.addEventListener('click', () => {
      if (sw.getAttribute('aria-checked') === 'true') return;
      sw.setAttribute('aria-checked', 'true');
      setTimeout(load, 420);
    });
    addEventListener('keydown', function k(e) { if (e.key === 'Escape') { removeEventListener('keydown', k); enter(false); } });
    setTimeout(() => sw.focus({ preventScroll: true }), 700);
  } else {
    gate?.classList.add('hidden');
    queueMicrotask(begin); // after the rest of this script has initialised
  }

  // ------------------------------------------------------------------ reveal on scroll
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px', threshold: .06 }) : null;
  const heroReveals = $$('.hero .reveal');
  $$('.reveal').forEach((n) => { if (!heroReveals.includes(n)) io ? io.observe(n) : n.classList.add('in'); });

  function startHero() {
    heroReveals.forEach((n) => n.classList.add('in'));
    embers($('#embers'));
  }

  // ------------------------------------------------------------------ glass mark on crosshairs, with rays
  const SHIELD = 'M16 2 4 8v8c0 7 5.2 12.4 12 14 6.8-1.6 12-7 12-14V8L16 2z';
  $$('[data-mark]').forEach((m, n) => {
    m.innerHTML = `<svg viewBox="-6 -6 44 46" aria-hidden="true"><defs>
      <linearGradient id="gl-${n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".45" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#ffb07a" stop-opacity=".22"/></linearGradient></defs>
      <path d="${SHIELD}" transform="translate(3.2 3.6)" fill="none" stroke="rgba(255,255,255,.22)" stroke-width=".5"/>
      <path d="M16 2 19.2 5.6M4 8 7.2 11.6M28 8 31.2 11.6M16 30 19.2 33.6" stroke="rgba(255,255,255,.2)" stroke-width=".45"/>
      <path d="${SHIELD}" fill="url(#gl-${n})" stroke="rgba(255,255,255,.7)" stroke-width=".6"/>
      <path d="M16 9a7 7 0 1 0 0 14 5.2 5.2 0 0 1 0-14z" fill="rgba(255,255,255,.92)"/></svg>`;
  });
  const RAYS = [[-152, .62], [-118, .46], [-62, .7], [-34, .4], [24, .52], [58, .74], [124, .58], [150, .44]];
  for (const svg of $$('[data-rays]')) {
    svg.setAttribute('viewBox', '-500 -500 1000 1000');
    svg.innerHTML = RAYS.map(([deg, len], i) => {
      const a = deg * Math.PI / 180, r0 = 46, r1 = 46 + len * 420;
      const x0 = Math.cos(a) * r0, y0 = Math.sin(a) * r0, x1 = Math.cos(a) * r1, y1 = Math.sin(a) * r1;
      const hx = Math.cos(a + 2.7) * 7, hy = Math.sin(a + 2.7) * 7, kx = Math.cos(a - 2.7) * 7, ky = Math.sin(a - 2.7) * 7;
      return `<g style="--i:${i}"><line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}"/><path d="M${(x1 + hx).toFixed(1)} ${(y1 + hy).toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}L${(x1 + kx).toFixed(1)} ${(y1 + ky).toFixed(1)}"/></g>`;
    }).join('');
  }
  // The hero mark drifts a little against the cursor.
  const heroCross = $('.hero-cross');
  if (heroCross && !reduced) addEventListener('pointermove', (e) => {
    const dx = (e.clientX / innerWidth - .5), dy = (e.clientY / innerHeight - .5);
    heroCross.style.setProperty('--px', (dx * -14).toFixed(1) + 'px'); heroCross.style.setProperty('--py', (dy * -10).toFixed(1) + 'px');
  }, { passive: true });

  // ------------------------------------------------------------------ fluid strands (thousands of fine lines that flow and part around the cursor)
  function embers(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const host = canvas.parentElement;
    const B = 8; // brightness buckets: one stroke per bucket per frame
    const COL = Array.from({ length: B }, (_, i) => {
      const k = i / (B - 1);
      const r = Math.round(110 + 145 * Math.min(1, k * 1.4)), g = Math.round(26 + 70 * k + 90 * Math.max(0, k - .6) * 2.5), b = Math.round(10 + 30 * k + 120 * Math.max(0, k - .7) * 3);
      return `rgba(${r},${Math.min(225, g)},${Math.min(190, b)},${(.1 + .62 * k).toFixed(3)})`;
    });
    let w = 0, h = 0, xs = [], raf = 0, visible = true, last = 0;
    const m = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4 };
    host.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); m.tx = e.clientX - r.left; m.ty = e.clientY - r.top; if (m.x < -1e3) { m.x = m.tx; m.y = m.ty; } }, { passive: true });
    host.addEventListener('pointerleave', () => { m.tx = m.ty = -1e4; });
    function frame(now) {
      const T = now * .001;
      if (m.tx < -1e3) { m.x = m.y = -1e4; } else { m.x += (m.tx - m.x) * .08; m.y += (m.ty - m.y) * .08; }
      const paths = Array.from({ length: B }, () => new Path2D());
      const R = Math.min(260, w * .22), R2 = R * R, STEP = 12;
      ctx.clearRect(0, 0, w, h);
      for (const s of xs) {
        let px = 0, py = 0, first = true;
        for (let y = -STEP; y <= h + STEP; y += STEP) {
          const u = s.x / w, v = y / h;
          const hg = Math.sin(s.x * .0042 + T * .32 + Math.sin(y * .0032 - T * .22) * 2.3) * .62 + Math.sin(y * .0088 + s.x * .0019 - T * .46) * .38;
          let x = s.x + hg * 36 + Math.sin(y * .018 + s.ph + T * .8) * 1.6;
          const ridge = v - (.92 - u * .62) - Math.sin(u * 5.5 + T * .28) * .07;
          let b = .1 + .95 * Math.exp(-ridge * ridge * 16) * s.j * (.55 + .45 * (hg * .5 + .5)) + .22 * (hg * .5 + .5) * (.3 + v * .7) + (ridge > 0 ? .22 * Math.min(1, ridge * 2.5) : 0);
          const dx = x - m.x, dy = y - m.y, d2 = dx * dx + dy * dy;
          if (d2 < R2) { const f = 1 - d2 / R2, d = Math.sqrt(d2) + 1; x += dx / d * f * f * 46; b += f * f * .3; }
          if (!first) {
            const k = Math.max(0, Math.min(B - 1, (b * B) | 0));
            paths[k].moveTo(px, py); paths[k].lineTo(x, y);
          }
          first = false; px = x; py = y;
        }
      }
      ctx.lineWidth = .7;
      for (let k = 0; k < B; k++) { ctx.strokeStyle = COL[k]; ctx.stroke(paths[k]); }
    }
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const gap = w < 760 ? 5 : 3.4;
      xs = Array.from({ length: Math.ceil((w + 120) / gap) }, (_, i) => ({ x: -60 + i * gap + Math.random() * gap * .8, ph: Math.random() * 6.28, j: .85 + Math.random() * .3 }));
      frame(reduced ? 9000 : performance.now());
    };
    const loop = (now) => {
      if (!visible || document.hidden) { raf = 0; return; }
      raf = requestAnimationFrame(loop);
      if (now - last < 30) return; // ~33 fps is plenty for slow fluid motion
      last = now; frame(now);
    };
    size(); addEventListener('resize', size);
    if (reduced) return;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(canvas);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !raf) raf = requestAnimationFrame(loop); });
    raf = requestAnimationFrame(loop);
  }

  // ------------------------------------------------------------------ numbered rows light up at the centre of the screen
  const rows = $$('.rows .row');
  if (rows.length && 'IntersectionObserver' in window && !reduced) {
    const rio = new IntersectionObserver((es) => { for (const e of es) e.target.classList.toggle('on', e.isIntersecting); }, { rootMargin: '-38% 0px -38% 0px' });
    rows.forEach((r) => rio.observe(r));
  } else rows.forEach((r) => r.classList.add('on'));

  // ------------------------------------------------------------------ glass cards: a soft light follows the cursor
  addEventListener('pointermove', (e) => {
    const g = e.target.closest?.('.glass, .frame');
    if (!g) return;
    const r = g.getBoundingClientRect();
    g.style.setProperty('--mx', (e.clientX - r.left) + 'px'); g.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  // ------------------------------------------------------------------ manifesto: words light up with scroll
  const scrub = $('[data-scrub]');
  if (scrub) {
    const HOT = /^(own|computer|stay|with|you\.|see\.)$/i;
    scrub.innerHTML = scrub.textContent.trim().split(/\s+/).map((w) => `<span class="w${HOT.test(w) ? ' h' : ''}">${w}</span>`).join(' ');
    const words = $$('.w', scrub);
    const update = () => {
      const r = scrub.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * .82 - r.top) / (r.height + innerHeight * .35)));
      const n = reduced ? words.length : Math.round(p * words.length);
      words.forEach((w, i) => { w.classList.toggle('on', i < n); w.classList.toggle('hot', i < n && w.classList.contains('h')); });
    };
    update(); addEventListener('scroll', update, { passive: true }); addEventListener('resize', update);
  }

  // ------------------------------------------------------------------ sovereign graph (pixel field)
  const EVENTS = [
    { time: '09:12', who: 'M. REYES · LEGAL', q: '“Summarise the change-of-control risks in term sheet v7.”', ok: true, r: 'Answered on-prem in 2.4 s', tags: [['p', 'M. Reyes · Level III'], ['', 'Term sheet v7'], ['', 'Board · SECRET']], foot: '0 bytes left the network' },
    { time: '09:31', who: 'A. OKAFOR · SECURITY', q: '“Where does payments-core decrypt card numbers?”', ok: true, r: 'Traced to vault.py, line 31', tags: [['p', 'A. Okafor · Level IV'], ['', 'payments-core'], ['', 'RESTRICTED']], foot: '412k lines indexed locally' },
    { time: '09:40', who: 'UNKNOWN DEVICE · 10.4.19.77', q: '“POST /v1/chat/completions”', ok: false, r: 'Denied at the perimeter. Not cleared.', tags: [['x', 'Unmanaged device'], ['x', 'No identity']], foot: 'Logged · 0 bytes served' },
    { time: '09:52', who: 'CLOUD AI PROVIDER', q: '“Requesting conversation data for model improvement.”', ok: false, r: 'No route. There is nothing to send.', tags: [['x', 'Outside the network']], foot: 'Telemetry: none' },
    { time: '10:05', who: 'M. REYES · LEGAL', q: '“Which Q4 numbers are material before earnings?”', ok: true, r: 'Answered on-prem in 3.1 s', tags: [['p', 'M. Reyes · Level III'], ['', 'Q4 forecast'], ['', 'MNPI']], foot: '0 bytes left the network' },
    { time: '10:18', who: 'J. LINDQVIST · RESEARCH', q: '“Find adverse events in cohort Q3 over age 65.”', ok: true, r: '41 records matched. PHI stays on-site.', tags: [['p', 'J. Lindqvist · Level II'], ['', 'Cohort Q3'], ['', 'PHI']], foot: '18,204 records · never uploaded' },
    { time: '10:26', who: 'VENDOR SUPPORT', q: '“Need remote access to debug the model server.”', ok: false, r: 'Denied. Vendors hold no clearance.', tags: [['x', 'Third party'], ['x', 'Access revoked 14 Nov']], foot: 'Logged · 0 bytes served' }
  ];

  const viewport = $('#graph-viewport');
  const graph = $('#graph');
  if (viewport && graph) setupGraph();

  function setupGraph() {
    const W = 1200, H = 640, CELL = 4;
    const canvas = $('#graph-canvas'); const ctx = canvas.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const fit = () => {
      const small = innerWidth <= 760;
      const s = small ? viewport.clientHeight / H : viewport.clientWidth / W;
      graph.style.transform = `scale(${s})`;
      if (small) { graph.style.width = W + 'px'; viewport.querySelector('.graph').style.marginRight = `${W * s - W}px`; viewport.scrollLeft = (W * s - viewport.clientWidth) * .42; }
      else graph.style.marginRight = '';
    };
    fit(); addEventListener('resize', fit);

    // Cells keyed by grid position; each has a base brightness, a distance (for pulses), a kind and an owner.
    const cells = new Map();
    const put = (x, y, base, d, kind, owner = -1) => {
      const gx = Math.round(x / CELL), gy = Math.round(y / CELL);
      if (gx < 0 || gy < 0 || gx * CELL > W || gy * CELL > H) return;
      const k = gx * 1000 + gy; const c = cells.get(k);
      if (c) { c.base = Math.min(1, Math.max(c.base, base) + .06); if (owner >= 0 && c.owner < 0) c.owner = owner; return; }
      cells.set(k, { x: gx * CELL, y: gy * CELL, base, d, kind, owner });
    };

    const core = $('#g-core');
    const CX = parseFloat(core.style.getPropertyValue('--x')), CY = parseFloat(core.style.getPropertyValue('--y'));
    const PERIM = parseFloat($('.g-perimeter').style.getPropertyValue('--x'));

    // Beams: every chip streams into the core.
    const chips = $$('.g-chip', graph);
    for (const chip of chips) {
      const x0 = chip.offsetLeft + chip.offsetWidth, y0 = chip.offsetTop + chip.offsetHeight / 2;
      const tx = CX - 30, ty = CY + rand(-22, 22);
      const L = Math.hypot(tx - x0, ty - y0), steps = Math.ceil(L / CELL);
      for (let i = 0; i <= steps; i++) {
        const t = i / steps, x = x0 + (tx - x0) * t, y = y0 + (ty - y0) * t + Math.sin(t * Math.PI) * 6;
        const b = .4 + .55 * t;
        if (Math.random() < .85) put(x, y, b, i * CELL, 'beam');
        const spread = (1 - t) * 3 + 1;
        for (let k = 0; k < spread; k++) if (Math.random() < .35 * (1 - t * .6)) put(x + rand(-4, 4), y + rand(-6 * (1 - t) - 2, 6 * (1 - t) + 2), b * .5, i * CELL, 'beam');
      }
    }
    // Haze around the core where beams converge.
    for (let i = 0; i < 500; i++) {
      const a = rand(Math.PI * .5, Math.PI * 1.5), r = Math.pow(Math.random(), 1.8) * 120;
      put(CX - 30 + Math.cos(a) * r, CY + Math.sin(a) * r * .9, .5 * (1 - r / 130), 400 - r, 'beam');
    }

    // Tree: random walks from the core to every node inside the perimeter, with twigs.
    const nodes = $$('.g-node', graph);
    const walk = (x, y, tx, ty, owner, base0, thick, budget = 900) => {
      let d = 0;
      for (let s = 0; s < budget; s++) {
        const dx = tx - x, dy = ty - y, dist = Math.hypot(dx, dy);
        if (dist < CELL * 1.5) break;
        let ax = dx / dist + rand(-.9, .9), ay = dy / dist + rand(-.9, .9);
        const m = Math.hypot(ax, ay); x += ax / m * CELL; y += ay / m * CELL; d += CELL;
        const b = Math.max(.5, base0 - d / 1100);
        put(x, y, b, d, 'tree', owner);
        const th = Math.max(0, thick - d / 90);
        for (let k = 0; k < th; k++) put(x + rand(-5, 5), y + rand(-5, 5), b * .8, d, 'tree', owner);
        if (Math.random() < .07) twig(x, y, d, owner);
      }
    };
    const twig = (x, y, d0, owner) => {
      const ang = rand(-Math.PI / 2, Math.PI / 2) + (Math.random() < .2 ? Math.PI : 0); const len = rand(4, 22);
      let a = ang;
      for (let i = 0; i < len; i++) {
        a += rand(-.4, .4); x += Math.cos(a) * CELL; y += Math.sin(a) * CELL;
        put(x, y, rand(.18, .4), d0 + i * CELL, 'tree', owner);
      }
    };
    nodes.forEach((n, i) => {
      const nx = parseFloat(n.style.getPropertyValue('--x')), ny = parseFloat(n.style.getPropertyValue('--y'));
      n._xy = [nx, ny]; n._i = i;
      if (n.classList.contains('outside')) {
        // Outsiders reach for the core and die at the perimeter.
        let x = nx - 8, y = ny, d = 0;
        while (x > PERIM + 4) {
          const dx = CX - x, dy = CY - y, m = Math.hypot(dx, dy);
          x += (dx / m + rand(-.5, .5)) * CELL; y += (dy / m + rand(-.8, .8)) * CELL; d += CELL;
          if (Math.random() < .7) put(x, y, .35 + Math.random() * .15, d, 'out', i);
        }
        for (let k = 0; k < 26; k++) put(PERIM + rand(2, 10), y + rand(-14, 14), rand(.3, .8), d + 4, 'out', i);
      } else {
        walk(CX + 30, CY + rand(-12, 12), nx, ny, i, .95, 3);
        if (Math.random() < .6) walk(CX + 30, CY + rand(-20, 20), nx + rand(-30, 30), ny + rand(-30, 30), i, .7, 1, 300);
      }
    });
    for (let i = 0; i < 26; i++) walk(CX + 30, CY + rand(-20, 20), rand(620, 880), rand(90, 600), -1, .55, 1, rand(20, 70) | 0);
    // Unsorted dust across the field.
    for (let i = 0; i < 700; i++) put(rand(580, 890), rand(70, 610), rand(.05, .16), rand(0, 600), 'dust');
    for (let i = 0; i < 260; i++) put(rand(20, 520), rand(60, 610), rand(.03, .09), rand(0, 600), 'dust');

    const list = [...cells.values()];
    const linkCount = Math.round(list.filter((c) => c.kind === 'tree').length / 4.3);

    // Render loop.
    let hover = -1, raf = 0, visible = false, born = 0;
    const COLORS = { beam: [255, 106, 43], tree: [255, 120, 52], out: [255, 60, 50], dust: [190, 90, 50] };
    const draw = (now) => {
      if (!visible) { raf = 0; return; }
      raf = requestAnimationFrame(draw);
      if (!born) born = now;
      const t = (now - born) / 1000;
      const grow = reduced ? 1e9 : t * 520; // px of distance revealed per second
      ctx.clearRect(0, 0, W, H);
      for (const c of list) {
        let v = c.base;
        if (c.kind === 'beam') { if (c.d > grow) continue; v *= .72 + .5 * Math.pow(Math.max(0, Math.sin(c.d * .035 - t * 3.4)), 6) * 1.8; }
        else if (c.kind === 'tree') { if (c.d > grow - 380) continue; v *= .78 + .4 * Math.pow(Math.max(0, Math.sin(c.d * .03 - t * 2.6)), 5) * 1.9; }
        else if (c.kind === 'out') { if (grow < 900) continue; v *= .45 + .55 * Math.pow(Math.max(0, Math.sin(c.d * .05 - t * 3)), 4) * 1.6; }
        else v *= .7 + .3 * Math.sin(t * 2 + c.x * .07 + c.y * .05);
        if (hover >= 0) v = c.owner === hover ? 1 : v * .55;
        if (v <= .02) continue;
        let r, g, b;
        if (v > .82 && c.kind !== 'out') { r = 255; g = 230; b = 196; } else [r, g, b] = COLORS[c.kind];
        ctx.fillStyle = `rgba(${r},${g},${b},${Math.min(1, v)})`;
        ctx.fillRect(c.x, c.y, CELL - 1, CELL - 1);
      }
      if (grow > 1100 && !graph.classList.contains('grown')) graph.classList.add('grown');
    };

    const links = $('[data-links]');
    let counted = false;
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        graph.classList.add('live');
        if (!raf) raf = requestAnimationFrame(draw);
        if (!counted) {
          counted = true; const t0 = performance.now();
          const step = (n) => { const p = Math.min(1, (n - t0) / 2600); links.textContent = Math.round(linkCount * (1 - Math.pow(1 - p, 3))).toLocaleString(); if (p < 1) requestAnimationFrame(step); };
          requestAnimationFrame(step);
        }
      }
    }, { threshold: .15 }).observe(viewport);

    // Event card: cycles on its own, follows hover.
    const card = $('#g-card');
    let ev = 0, timer = 0;
    const show = (i, node) => {
      const e = EVENTS[i];
      card.classList.add('swap');
      setTimeout(() => {
        $('[data-c-time]', card).textContent = e.time;
        $('[data-c-who]', card).textContent = e.who;
        $('[data-c-q]', card).textContent = e.q;
        const r = $('[data-c-r]', card); r.textContent = e.r; r.className = `g-card-r ${e.ok ? 'ok' : 'no'}`;
        $('[data-c-tags]', card).innerHTML = e.tags.map(([c, s]) => `<span class="${c}">${s}</span>`).join('');
        $('[data-c-foot]', card).textContent = e.foot;
        card.classList.remove('swap');
      }, 220);
      nodes.forEach((n) => n.classList.toggle('active', n === node));
    };
    const nodeFor = (i) => nodes.find((n) => +n.dataset.ev === i && !n.classList.contains('active')) || nodes.find((n) => +n.dataset.ev === i);
    const cycle = () => { ev = (ev + 1) % EVENTS.length; const n = nodeFor(ev); hover = n ? n._i : -1; show(ev, n); };
    const auto = () => { clearInterval(timer); timer = setInterval(cycle, 4200); };
    show(0, nodeFor(0)); hover = -1;
    setTimeout(() => { const n = nodeFor(0); if (n) { hover = n._i; n.classList.add('active'); } }, 2600);
    auto();
    for (const n of nodes) {
      const on = () => { clearInterval(timer); hover = n._i; ev = +n.dataset.ev; show(ev, n); };
      n.addEventListener('mouseenter', on); n.addEventListener('focus', on); n.addEventListener('click', on);
      n.addEventListener('mouseleave', auto); n.addEventListener('blur', auto);
    }
  }

  // ------------------------------------------------------------------ the four laws (auto-cycling tabs)
  const laws = $('#laws-ui');
  if (laws) {
    const tabs = $$('.law-tab', laws), panels = $$('.law-panel', laws);
    const DUR = 7000; let cur = 0, timer = 0, inView = false;
    laws.style.setProperty('--dur', DUR / 1000 + 's');
    const select = (i, focus) => {
      cur = i;
      tabs.forEach((t, k) => {
        const on = k === i; t.classList.toggle('active', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
        const bar = $('.bar i', t); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
      });
      panels.forEach((p, k) => (p.hidden = k !== i));
      if (focus) tabs[i].focus();
      schedule();
    };
    const schedule = () => { clearTimeout(timer); if (inView && !laws.classList.contains('paused') && !reduced) timer = setTimeout(() => select((cur + 1) % tabs.length), DUR); };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => { laws.classList.add('paused'); select(i); });
      t.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); laws.classList.add('paused'); select((cur + d + tabs.length) % tabs.length, true); }
      });
    });
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) select(cur); else clearTimeout(timer); }, { threshold: .3 }).observe(laws);
  }
  // ------------------------------------------------------------------ flipping headline (languages + ciphers)
  const WORDS = [
    ['Think.', 'english · think'], ['Σκέψου.', 'ελληνικά · think'],['Guvax.', 'rot13 · think'],
    ['Create.', 'english · create'], ['創造。', '日本語 · create'], ['Xivzgv.', 'atbash · create'], ['Erschaffe.', 'deutsch · create'],
    ['Privacy.', 'english · privacy'], ['隐私。', '中文 · privacy'], ['Sulydfb.', 'caesar +3 · privacy'], ['Приватность.', 'русский · privacy'],
    ['Build.', 'english · build'],['Construye.', 'español · build'],
    ['Command.', 'english · command'], ['Impera.', 'latina · command'], ['명령.', '한국어 · command'],
    ['Own it.', 'english · own'], ['𓋹 𓂀 𓆣', 'hieroglyphs · life · sight · becoming']
  ];
  const flip = $('#flip');
  if (flip) {
    let wi = 0, timer = 0, running = false;
    const escC = (c) => (c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c);
    const fit = () => {
      flip.style.fontSize = '';
      const max = flip.parentElement.clientWidth * 0.96;
      if (flip.scrollWidth > max) flip.style.fontSize = (parseFloat(getComputedStyle(flip).fontSize) * max / flip.scrollWidth) + 'px';
    };
    const scramble = (to, done) => {
      const target = [...to]; const from = [...flip.textContent];
      const len = Math.max(target.length, from.length);
      const frames = 22; let f = 0;
      const step = () => {
        f++;
        let html = '';
        for (let i = 0; i < len; i++) {
          const settle = Math.floor((i / len) * frames * 0.7) + Math.floor(frames * 0.3);
          if (f >= settle) { if (i < target.length) html += escC(target[i]); }
          else if (i < target.length || f < settle - 3) {
            const g = NOISE[(Math.random() * NOISE.length) | 0];
            html += HIERO.includes(g) ? '<i class="g">' + g + '</i>' : escC(g);
          }
        }
        flip.innerHTML = html; fit();
        if (f < frames) setTimeout(step, 34); else { flip.textContent = to; fit(); if (done) done(); }
      };
      step();
    };
    const next = () => {
      wi = (wi + 1) % WORDS.length;
      scramble(WORDS[wi][0]);
      timer = setTimeout(next, 2600);
    };
    const still = /[?&]still\b/.test(location.search); // ?still keeps "Think." (used for the link-preview image)
    const start = () => { if (running || reduced || still) return; running = true; timer = setTimeout(next, 2200); };
    const stop = () => { running = false; clearTimeout(timer); };
    fit(); addEventListener('resize', fit);
    new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(flip);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  }

  // ------------------------------------------------------------------ hieroglyph friezes
  for (const track of $$('[data-frieze]')) {
    const line = [...HIERO].sort(() => Math.random() - 0.5).join('') + [...HIERO].sort(() => Math.random() - 0.5).join('');
    const unit = '<span>' + line + '</span><span class="sep">PANURGOS · ΠΑΝΟΥΡΓΟΣ</span>';
    track.innerHTML = unit.repeat(6);
  }
  // ------------------------------------------------------------------ signup panel (download gate)
  const dlg = $('#dlg');
  if (dlg) {
    const form = $('#dlg-form'), done = $('#dlg-done'), msg = $('#dlg-msg'), note = $('#dlg-note');
    const emailIn = $('#dlg-email'), consent = $('#dlg-consent'), notify = $('#dlg-notify'), submit = $('#dlg-submit');
    const radios = $$('input[name="platform"]', form);
    let lastFocus = null;

    if (!CFG.api) {
      // Service not live yet: keep the cards honest.
      for (const c of $$('.dl-card[data-dl-open]')) { c.classList.add('soon'); c.disabled = true; const em = $('em', c); if (em) em.textContent = 'Opening soon'; }
    }
    const setPlatform = (p) => {
      const r = radios.find((x) => x.value === p) || radios[0]; r.checked = true;
      note.hidden = r.value === 'win';
      submit.textContent = r.value === 'win' ? 'Send my link' : 'Verify my email';
    };
    radios.forEach((r) => r.addEventListener('change', () => setPlatform(r.value)));

    const open = (platform) => {
      if (!CFG.api) { location.hash = '#download'; return; }
      lastFocus = document.activeElement;
      form.hidden = false; done.hidden = true; msg.textContent = '';
      setPlatform(platform || os || 'win');
      dlg.hidden = false; document.body.classList.add('locked');
      requestAnimationFrame(() => { dlg.classList.add('open'); emailIn.focus(); });
    };
    const close = () => {
      dlg.classList.remove('open'); document.body.classList.remove('locked');
      setTimeout(() => { dlg.hidden = true; }, 250);
      lastFocus?.focus?.();
    };
    for (const b of $$('[data-dl-open]')) b.addEventListener('click', (e) => { if (!CFG.api && b.tagName === 'A') return; e.preventDefault(); open(b.dataset.os); });
    for (const b of $$('[data-dl-close]', dlg)) b.addEventListener('click', close);
    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        const f = $$('a[href], button:not([disabled]), input:not([disabled])', dlg).filter((n) => n.offsetParent);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
        else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
      }
    });

    // Google / GitHub: same panel choices, then a top-level redirect through the download service.
    const login = CFG.login || {};
    const oauthBtns = $$('[data-oauth]', dlg).filter((b) => login[b.dataset.oauth]);
    oauthBtns.forEach((b) => { b.hidden = false; });
    if (oauthBtns.length) {
      $('.oauth-or', dlg).hidden = false;
      $('.dlg-sub', form).textContent = 'Sign in with ' + oauthBtns.map((b) => (b.dataset.oauth === 'google' ? 'Google' : 'GitHub')).join(' or ') + ', or get a one-time link by email. No password, no tracking.';
    }
    for (const b of oauthBtns) b.addEventListener('click', () => {
      msg.textContent = '';
      if (!consent.checked) { msg.textContent = 'Please agree to the privacy terms to continue.'; consent.focus(); return; }
      const platform = radios.find((r) => r.checked).value;
      const q = new URLSearchParams({ platform, notify: notify.checked ? '1' : '0', consent: '1' });
      b.disabled = true; b.querySelector('span').textContent = 'Opening ' + (b.dataset.oauth === 'google' ? 'Google' : 'GitHub') + '…';
      location.href = `${CFG.api}/auth/${b.dataset.oauth}?${q}`;
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      msg.textContent = '';
      const email = emailIn.value.trim();
      if (!emailIn.checkValidity() || !email) { msg.textContent = 'Enter a valid email address.'; emailIn.focus(); return; }
      if (!consent.checked) { msg.textContent = 'Please agree to the privacy terms to continue.'; consent.focus(); return; }
      const platform = radios.find((r) => r.checked).value;
      submit.disabled = true; const label = submit.textContent; submit.textContent = 'Sending…';
      try {
        const res = await fetch(CFG.api + '/signup', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, platform, notify: notify.checked, consent: true })
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) { msg.textContent = body.message || 'Something went wrong. Please try again.'; return; }
        $('#dlg-sent-to').textContent = email;
        form.hidden = true; done.hidden = false; $('button', done).focus();
      } catch {
        msg.textContent = "Couldn't reach the download service. Check your connection and try again.";
      } finally { submit.disabled = false; submit.textContent = label; }
    });
  }
})();
