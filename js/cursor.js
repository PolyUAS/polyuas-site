/* A small gold reticle that trails the pointer: it closes in on links and buttons and opens
   over images. Fine pointers only (no touch), and off for prefers-reduced-motion. It replaces the
   system cursor (one pointer on screen) and sits exactly on the pointer, with a dot at the hot spot. */
(() => {
  if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = document.createElement("div");
  r.className = "reticle";
  r.setAttribute("aria-hidden", "true");
  r.innerHTML = "<i></i><i></i><i></i><i></i><b></b>";
  document.documentElement.classList.add("reticle-on");
  document.body.appendChild(r);
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, shown = false, raf = 0;
  const tick = () => {
    cx = x; cy = y;                                          // exactly on the pointer: no lag
    r.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    raf = 0;
  };
  addEventListener("pointermove", (e) => {
    x = e.clientX; y = e.clientY;
    if (!shown) { cx = x; cy = y; r.classList.add("on"); shown = true; }
    const t = e.target.closest ? e.target : null;
    r.classList.toggle("lock", !!(t && t.closest("a, button, summary, input, textarea, label")));
    r.classList.toggle("wide", !!(t && !t.closest("a, button") && t.closest(".media, .subteams, .shot")));
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: true });
  document.addEventListener("pointerleave", () => { r.classList.remove("on"); shown = false; });
  addEventListener("pointerdown", () => r.classList.add("press"));
  addEventListener("pointerup", () => r.classList.remove("press"));
})();
