/* Aircraft pages: pins matched to their list, clips that play only on screen, exploded views scrubbed by scroll or slider. */
(() => {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-bd]").forEach((bd) => {
    const all = [...bd.querySelectorAll("[data-n]")];
    const mark = (n) => all.forEach((e) => e.classList.toggle("on", e.dataset.n === n));
    all.forEach((e) => { e.addEventListener("pointerenter", () => mark(e.dataset.n)); e.addEventListener("focus", () => mark(e.dataset.n)); e.addEventListener("click", () => mark(e.dataset.n)); });
  });
  const clips = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: 0.25 });
  document.querySelectorAll("video.clip").forEach((v) => { if (reduced) { v.controls = true; } else clips.observe(v); });

  /* Exploded views. Scroll (or the slider, or a part name) sets a target; the picture eases toward it.
     Each frame is stored cropped, with its place in the render, so the "camera" below can keep the aircraft filling the stage. */
  document.querySelectorAll("[data-explode]").forEach((sec) => {
    const M = JSON.parse(sec.querySelector("script").textContent), N = M.count, phone = innerWidth <= 860, base = sec.dataset.explode + (phone ? "m/" : "d/");
    const canvas = sec.querySelector("canvas"), ctx = canvas.getContext("2d"), range = sec.querySelector("input"), caps = [...sec.querySelectorAll("li")];
    const A = 0.05, B = 0.86; // scroll before A holds it assembled, after B holds it apart
    const clamp = (x) => Math.min(1, Math.max(0, x)), frames = new Array(N);
    let goal = 0, now = 0, raf = 0, last = 0, started = false, shown = "";
    // camera: the widest box around each moment, then averaged, so it pulls back before parts reach the edge and never jitters
    const wide = M.box.map((_, i) => { let x0 = 1, y0 = 1, x1 = 0, y1 = 0; for (let k = Math.max(0, i - 7); k <= Math.min(N - 1, i + 7); k++) { const b = M.box[k]; x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); } return [x0, y0, x1, y1]; });
    const cam = wide.map((_, i) => { const r = [0, 0, 0, 0]; let n = 0; for (let k = i - 7; k <= i + 7; k++) { const b = wide[Math.min(N - 1, Math.max(0, k))]; for (let j = 0; j < 4; j++) r[j] += b[j]; n++; } return r.map((v) => v / n); });
    // scroll runs slower where one group has settled and the next begins, quicker in between
    const stops = [...new Set([0, ...caps.map((c) => +c.dataset.at), 1])];
    const warp = (u) => { u = clamp(u); let k = 0; while (k < stops.length - 2 && u > stops[k + 1]) k++; const a = stops[k], w = stops[k + 1] - a, x = (u - a) / w; return a + w * (x - 0.6 * Math.sin(2 * Math.PI * x) / (2 * Math.PI)); };
    const unwarp = (v) => { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (warp(m) < v) a = m; else b = m; } return (a + b) / 2; };
    const pad = (i) => String(i).padStart(4, "0");
    const nearest = (t) => { for (let r = 0; r < N; r++) { if (frames[t - r]) return t - r; if (frames[t + r]) return t + r; } return -1; };
    function draw() {
      const f = now * (N - 1), i = nearest(Math.round(f)), cw = canvas.width, ch = canvas.height; if (i < 0 || !cw) return;
      const key = [i, f.toFixed(2), cw, ch].join(); if (key === shown) return; shown = key;
      const lo = Math.floor(f), hi = Math.min(N - 1, lo + 1), c = cam[lo].map((v, j) => v + (cam[hi][j] - v) * (f - lo)), b = M.box[i], W = M.w, H = M.h;
      // the free area: right of the parts list on wide screens, between heading and caption on phones
      const d = cw / canvas.clientWidth, tall = cw < ch || canvas.clientWidth <= 860;
      const x = tall ? 14 * d : cw * 0.27, y = (tall ? 140 : 92) * d, w = tall ? cw - 28 * d : cw * 0.7, h = ch - y - (tall ? 215 : 110) * d;
      const s = Math.min(w / ((c[2] - c[0]) * W), h / ((c[3] - c[1]) * H));
      const ox = x + w / 2 - ((c[0] + c[2]) / 2) * W * s, oy = y + h / 2 - ((c[1] + c[3]) / 2) * H * s;
      ctx.clearRect(0, 0, cw, ch); ctx.imageSmoothingQuality = "high";
      ctx.drawImage(frames[i], ox + b[0] * W * s, oy + b[1] * H * s, (b[2] - b[0]) * W * s, (b[3] - b[1]) * H * s);
      canvas.dataset.frame = i;
    }
    function label() { let k = 0; caps.forEach((c, i) => { if (now >= +c.dataset.at - 0.005) k = i; }); caps.forEach((c, i) => { c.classList.toggle("on", i === k); c.firstChild.setAttribute("aria-current", i === k ? "step" : "false"); }); range.style.setProperty("--v", now); if (document.activeElement !== range || !range.matches(":active")) range.value = now * 1000; }
    function tick(t) {
      const dt = Math.min(0.05, Math.max(0.004, (t - last) / 1000)); last = t;
      now += (goal - now) * (1 - Math.exp(-dt * 9));
      if (Math.abs(goal - now) < 0.0006) now = goal;
      draw(); label(); raf = now === goal ? 0 : requestAnimationFrame(tick);
    }
    const go = (v) => { goal = clamp(v); if (reduced) now = goal; if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    function load() { // coarse to fine, so scrubbing works before every frame is in
      if (started) return; started = true;
      const order = [], seen = new Set();
      for (let st = 16; st >= 1; st >>= 1) for (let i = 0; i < N; i += st) if (!seen.has(i)) { seen.add(i); order.push(i); }
      let k = 0; const next = () => { if (k >= order.length) return; const i = order[k++], im = new Image(); im.src = base + pad(i) + ".webp"; im.decode().then(() => { frames[i] = im; shown = ""; if (!raf) draw(); next(); }, next); };
      for (let w = 0; w < 6; w++) next();
    }
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); canvas.width = canvas.clientWidth * d; canvas.height = canvas.clientHeight * d; shown = ""; draw(); };
    const span = () => sec.offsetHeight - innerHeight;
    const onScroll = () => { if (!reduced) go(warp((-sec.getBoundingClientRect().top / span() - A) / (B - A))); };
    const jump = (v, how) => { load(); if (reduced) go(v); else scrollTo({ top: sec.offsetTop + (A + unwarp(v) * (B - A)) * span(), behavior: how }); };
    range.addEventListener("input", () => jump(range.value / 1000, "instant"));
    // a part name takes you to the moment its parts are fully out
    caps.forEach((c, i) => c.firstChild.addEventListener("click", () => jump(i === 0 ? 0 : i === caps.length - 1 ? 1 : +caps[i + 1].dataset.at - 0.012, "smooth")));
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { load(); o.disconnect(); } }, { rootMargin: "100% 0px" }).observe(sec);
    addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", size); size(); label(); onScroll();
  });
})();
