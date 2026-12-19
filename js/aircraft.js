/* Aircraft pages: pins matched to their list, clips that play only on screen, exploded views scrubbed by scroll; the aircraft tour. */
(() => {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-bd]").forEach((bd) => {
    const all = [...bd.querySelectorAll("[data-n]")];
    const mark = (n) => all.forEach((e) => e.classList.toggle("on", e.dataset.n === n));
    // the list item crossing the middle of the screen lights its number on the photo: no tapping needed
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) mark(e.target.dataset.n); }), { rootMargin: "-42% 0px -42% 0px" });
    bd.querySelectorAll("li[data-n]").forEach((li) => io.observe(li));
  });
  const clips = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: 0.25 });
  document.querySelectorAll("video.clip").forEach((v) => { if (reduced) { v.controls = true; } else clips.observe(v); });

  /* Exploded views. Scroll (or a part name) sets a target; the picture eases toward it.
     Each frame is stored cropped, with its place in the render, so the "camera" below can keep the aircraft filling the stage. */
  document.querySelectorAll("[data-explode]").forEach((sec) => {
    const M = JSON.parse(sec.querySelector("script").textContent), N = M.count, phone = innerWidth <= 860, base = sec.dataset.explode + (phone ? "m/" : "d/");
    const canvas = sec.querySelector("canvas"), ctx = canvas.getContext("2d"), caps = [...sec.querySelectorAll("li")];
    const A = 0.01, B = 0.97; // a sliver of hold at each end only, so the parts are always moving while you scroll through
    const clamp = (x) => Math.min(1, Math.max(0, x)), frames = new Array(N);
    let goal = 0, now = 0, raf = 0, last = 0, started = false, shown = "";
    // camera: the widest box around each moment, then averaged, so it pulls back before parts reach the edge and never jitters
    const wide = M.box.map((_, i) => { let x0 = 1, y0 = 1, x1 = 0, y1 = 0; for (let k = Math.max(0, i - 7); k <= Math.min(N - 1, i + 7); k++) { const b = M.box[k]; x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); } return [x0, y0, x1, y1]; });
    const cam = wide.map((_, i) => { const r = [0, 0, 0, 0]; let n = 0; for (let k = i - 7; k <= i + 7; k++) { const b = wide[Math.min(N - 1, Math.max(0, k))]; for (let j = 0; j < 4; j++) r[j] += b[j]; n++; } return r.map((v) => v / n); });
    // scroll eases only slightly around each group, so the parts keep moving with the wheel and never stop dead
    const stops = [...new Set([0, ...caps.map((c) => +c.dataset.at), 1])];
    const warp = (u) => { u = clamp(u); let k = 0; while (k < stops.length - 2 && u > stops[k + 1]) k++; const a = stops[k], w = stops[k + 1] - a, x = (u - a) / w; return a + w * (x - 0.12 * Math.sin(2 * Math.PI * x) / (2 * Math.PI)); };
    const unwarp = (v) => { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (warp(m) < v) a = m; else b = m; } return (a + b) / 2; };
    const pad = (i) => String(i).padStart(4, "0");
    const nearest = (t) => { for (let r = 0; r < N; r++) { if (frames[t - r]) return t - r; if (frames[t + r]) return t + r; } return -1; };
    function draw() {
      const f = now * (N - 1), i = nearest(Math.round(f)), cw = canvas.width, ch = canvas.height; if (i < 0 || !cw) return;
      const key = [i, f.toFixed(2), cw, ch].join(); if (key === shown) return; shown = key;
      const lo = Math.floor(f), hi = Math.min(N - 1, lo + 1), c = cam[lo].map((v, j) => v + (cam[hi][j] - v) * (f - lo)), b = M.box[i], W = M.w, H = M.h;
      // the free area: right of the parts list on wide screens, between heading and caption on phones
      const d = cw / canvas.clientWidth, tall = cw < ch || canvas.clientWidth <= 860;
      const x = tall ? 14 * d : cw * 0.27, y = (tall ? 112 : 92) * d, w = tall ? cw - 28 * d : cw * 0.7, h = ch - y - (tall ? 150 : 110) * d;
      const s = Math.min(w / ((c[2] - c[0]) * W), h / ((c[3] - c[1]) * H));
      const ox = x + w / 2 - ((c[0] + c[2]) / 2) * W * s, oy = y + h / 2 - ((c[1] + c[3]) / 2) * H * s;
      ctx.clearRect(0, 0, cw, ch); ctx.imageSmoothingQuality = "high";
      ctx.drawImage(frames[i], ox + b[0] * W * s, oy + b[1] * H * s, (b[2] - b[0]) * W * s, (b[3] - b[1]) * H * s);
      canvas.dataset.frame = i;
    }
    function label() { let k = 0; caps.forEach((c, i) => { if (now >= +c.dataset.at - 0.005) k = i; }); caps.forEach((c, i) => { c.classList.toggle("on", i === k); c.firstChild.setAttribute("aria-current", i === k ? "step" : "false"); }); }
    function tick(t) {
      const dt = Math.min(0.05, Math.max(0.004, (t - last) / 1000)); last = t;
      now += (goal - now) * (1 - Math.exp(-dt * 16));
      if (Math.abs(goal - now) < 0.0006) now = goal;
      draw(); label(); raf = now === goal ? 0 : requestAnimationFrame(tick);
    }
    const go = (v) => { goal = clamp(v); if (reduced) now = goal; if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    function load() { // coarse to fine, so scrubbing works before every frame is in
      if (started) return; started = true;
      const order = [], seen = new Set();
      for (let st = 16; st >= (phone ? 2 : 1); st >>= 1) for (let i = 0; i < N; i += st) if (!seen.has(i)) { seen.add(i); order.push(i); }
      if (!seen.has(N - 1)) order.push(N - 1); // phones take every other frame: half the data, still smooth under a thumb
      let k = 0; const next = () => { if (k >= order.length) return; const i = order[k++], im = new Image(); im.src = base + pad(i) + ".webp"; im.decode().then(() => { frames[i] = im; shown = ""; if (!raf) draw(); next(); }, next); };
      for (let w = 0; w < 6; w++) next();
    }
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2), cw = Math.round(canvas.clientWidth * d), ch = Math.round(canvas.clientHeight * d); if (canvas.width === cw && canvas.height === ch) return; /* Safari's toolbar sliding away is not a resize */ canvas.width = cw; canvas.height = ch; shown = ""; draw(); };
    const span = () => sec.offsetHeight - canvas.clientHeight; // not innerHeight: Safari changes that as its toolbar slides
    const onScroll = () => { if (!reduced) go(warp((-sec.getBoundingClientRect().top / span() - A) / (B - A))); };
    const jump = (v, how) => { load(); if (reduced) go(v); else scrollTo({ top: sec.offsetTop + (A + unwarp(v) * (B - A)) * span(), behavior: how }); };
    // a part name takes you to the moment its parts are fully out
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { load(); o.disconnect(); } }, { rootMargin: "300% 0px" }).observe(sec); // frames are in before you arrive
    addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", size); size(); label(); onScroll();
  });

  /* Tour: the lineup render fills the stage, then scroll flies the camera onto each aircraft in turn.
     A view is: image point (u, v) placed at screen point (x, y) at scale s. Views blend with scale on a log curve so the zoom feels even. */
  document.querySelectorAll("[data-tour]").forEach((sec) => {
    const stage = sec.querySelector(".stage"), img = sec.querySelector(".tour-img"), cards = [...sec.querySelectorAll(".tc")], title = sec.querySelector(".tour-title"), side = sec.querySelector(".tour-side");
    const IW = 2880, IH = 1620, boxes = cards.map((c) => c.dataset.box.split(",").map(Number));
    // views: 0 = the whole lineup, 1..3 = each aircraft. The camera never stops: it slows near each view (speed drops to 30 %) and picks up between them.
    const at = (p) => { const x = 3 * Math.min(1, Math.max(0, (p - 0.02) / 0.96)), n = Math.min(2, Math.floor(x)), f = x - n; return n + f - 0.7 * Math.sin(2 * Math.PI * f) / (2 * Math.PI); };
    let goal = 0, now = 0, raf = 0, last = 0, W = 0, H = 0, views = [];
    function layout() {
      W = stage.clientWidth; H = stage.clientHeight; const phone = W <= 860;
      const full = phone ? { s: W / (IW * 0.93), u: 0.5, v: 0.66, x: W / 2, y: H * 0.46 } : { s: Math.max(W / IW, H / IH), u: 0.5, v: 0.62, x: W / 2, y: H * 0.62 };
      // free area beside (desktop) or above (phone) the facts card
      const ax = phone ? 12 : W * 0.34, ay = phone ? 64 : 96, aw = phone ? W - 24 : W * 0.62, ah = phone ? H - ay - 250 : H - ay - 40;
      views = [full, ...boxes.map(([x0, y0, x1, y1]) => { const m = 0.04, bw = (x1 - x0 + 2 * m) * IW, bh = (y1 - y0 + 2 * m) * IH; return { s: Math.min(aw / bw, ah / bh), u: (x0 + x1) / 2, v: (y0 + y1) / 2, x: ax + aw / 2, y: ay + ah / 2 }; })];
    }
    function render() {
      const i = Math.min(2, Math.floor(now)), f = now - i, a = views[i], b = views[i + 1];
      const ls = Math.log(a.s) + (Math.log(b.s) - Math.log(a.s)) * f, s = Math.exp(ls), mix = (k) => a[k] + (b[k] - a[k]) * f;
      let tx = mix("x") - mix("u") * IW * s, ty = mix("y") - mix("v") * IH * s;
      if (W > 860 && IH * s >= H) ty = Math.min(0, Math.max(H - IH * s, ty)); // the render's sides fade into the stage, so only its top and bottom are held to the frame
      img.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${s.toFixed(5)})`;
      side.style.opacity = Math.min(1, now * 1.5).toFixed(3);
      title.style.opacity = Math.max(0, 1 - now * 2.2).toFixed(3);
      cards.forEach((c, k) => { const o = Math.max(0, 1 - Math.abs(now - (k + 1)) * 2.4); c.style.opacity = o.toFixed(3); c.style.transform = `translate3d(0, ${((now - (k + 1)) * -24).toFixed(1)}px, 0)`; c.classList.toggle("on", o > 0.6); });
      sec.dataset.view = now.toFixed(2);
    }
    function tick(t) {
      const dt = Math.min(0.05, Math.max(0.004, (t - last) / 1000)); last = t;
      now += (goal - now) * (1 - Math.exp(-dt * 13)); if (Math.abs(goal - now) < 0.0005) now = goal;
      render(); raf = now === goal ? 0 : requestAnimationFrame(tick);
    }
    const onScroll = () => { const span = sec.offsetHeight - H, p = Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / span)); goal = at(p); if (reduced) { now = goal; render(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", () => { layout(); render(); });
    layout(); now = goal = at(Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / (sec.offsetHeight - H)))); render();
  });
})();
