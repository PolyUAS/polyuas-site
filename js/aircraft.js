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

  document.querySelectorAll("[data-explode]").forEach((sec) => {
    const N = +sec.dataset.count, base = sec.dataset.explode + (innerWidth <= 860 ? "m/" : "d/");
    const canvas = sec.querySelector("canvas"), ctx = canvas.getContext("2d"), range = sec.querySelector("input"), caps = [...sec.querySelectorAll("li")];
    const frames = new Array(N); let want = 0, started = false;
    const pad = (i) => String(i).padStart(4, "0");
    const nearest = (t) => { for (let r = 0; r < N; r++) { if (frames[t - r]) return t - r; if (frames[t + r]) return t + r; } return -1; };
    function draw() {
      const i = nearest(want); if (i < 0) return;
      const im = frames[i], cw = canvas.width, ch = canvas.height;
      // keep clear of the fixed menu (and the slider below); on tall screens zoom in as the parts spread upward
      const d = cw / canvas.clientWidth, t = 76 * d, hh = ch - t - 40 * d, w = im.naturalWidth, h = im.naturalHeight;
      const s = cw < ch ? cw / w * (1.15 + 0.35 * i / (N - 1)) : Math.min(cw / w, hh / h) * 1.06;
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(im, (cw - w * s) / 2, t + (hh - h * s) / 2, w * s, h * s);
      canvas.dataset.frame = i; sec.querySelector(".poster").style.visibility = "hidden";
    }
    function set(p) { want = Math.round(p * (N - 1)); let k = -1; caps.forEach((c, i) => { if (p >= +c.dataset.at) k = i; }); caps.forEach((c, i) => c.classList.toggle("on", i === k)); draw(); }
    function load() { // coarse to fine, so scrubbing works before every frame is in
      if (started) return; started = true;
      const order = [], seen = new Set();
      for (let st = 16; st >= 1; st >>= 1) for (let i = 0; i < N; i += st) if (!seen.has(i)) { seen.add(i); order.push(i); }
      let k = 0; const next = () => { if (k >= order.length) return; const i = order[k++], im = new Image(); im.onload = () => { frames[i] = im; draw(); next(); }; im.onerror = next; im.src = base + pad(i) + ".webp"; };
      for (let w = 0; w < 6; w++) next();
    }
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); canvas.width = canvas.clientWidth * d; canvas.height = canvas.clientHeight * d; draw(); };
    const span = () => sec.offsetHeight - innerHeight;
    const onScroll = () => { if (reduced) return; const p = Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / span())); const e = Math.min(1, p / 0.9); range.value = e * 1000; set(e); };
    range.addEventListener("input", () => { load(); const p = range.value / 1000; if (reduced) set(p); else scrollTo({ top: sec.offsetTop + p * 0.9 * span(), behavior: "instant" }); });
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { load(); o.disconnect(); } }, { rootMargin: "100% 0px" }).observe(sec);
    addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", size); size(); set(0); onScroll();
  });
})();
