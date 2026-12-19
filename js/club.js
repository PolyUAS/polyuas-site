/* Shared header, footer, scroll motion and forms for the PolyUAS remake. */
(() => {
  "use strict";
  const C = window.CLUB;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const here = location.pathname.split("/").pop() || "index.html";

  // header + footer
  const head = document.createElement("header");
  head.className = "site-head";
  head.innerHTML = `<a class="brand" href="index.html"><img src="img/brand/logo-dark.webp" alt="Poly UAS: Unmanned Aircraft Systems" width="1200" height="345"></a>
    <a class="donate head-donate" data-donate href="#">Donate</a>
    <button class="menu-btn" aria-expanded="false" aria-controls="nav">Menu</button>
    <ul class="nav" id="nav">${C.nav.map((n) => { const cur = here !== "index.html" && (n.href === here || (n.also || []).includes(here));
      const sub = n.sub ? `<ul class="sub">${n.sub.map((s) => `<li${s.phone ? ' class="phone-only"' : ""}><a href="${s.href}"${s.href === here ? ' aria-current="page"' : ""}>${s.label}</a></li>`).join("")}</ul>` : "";
      return `<li${n.sub ? ' class="has-sub"' : ""}><a href="${n.href}" data-key="${n.key || ""}"${cur ? ' aria-current="page"' : ""}${n.sub ? ' aria-haspopup="true" aria-expanded="false"' : ""}>${n.label}</a>${sub}</li>`; }).join("")}<li><a class="donate" data-donate href="#">Donate</a></li></ul>`;
  document.body.prepend(head);
  // Aircraft menu: hover opens it on a mouse; on touch the first tap opens it and the list takes you there
  const touch = () => matchMedia("(hover: none), (max-width: 860px)").matches;
  head.querySelectorAll(".has-sub").forEach((li) => {
    const a = li.firstElementChild, set = (o) => { li.classList.toggle("open", o); a.setAttribute("aria-expanded", o); };
    a.addEventListener("click", (e) => { if (touch() && !li.classList.contains("open")) { e.preventDefault(); set(true); } else set(false); });
    li.addEventListener("mouseenter", () => { if (!touch()) set(true); }); li.addEventListener("mouseleave", () => { if (!touch()) set(false); });
    li.querySelectorAll(".sub a").forEach((s) => s.addEventListener("click", () => set(false)));
    document.addEventListener("click", (e) => { if (!li.contains(e.target)) set(false); });
    let y0 = 0; a.addEventListener("click", () => (y0 = scrollY));
    addEventListener("scroll", () => { if (touch() && li.classList.contains("open") && Math.abs(scrollY - y0) > 40) set(false); }, { passive: true });
    li.addEventListener("keydown", (e) => { if (e.key === "Escape") { set(false); a.focus(); } });
  });
  // one scrolling page: the tab for the part you are reading lights up
  const spies = [...document.querySelectorAll("[data-spy]")];
  if (spies.length) {
    const tabs = [...head.querySelectorAll(".nav > li > a[data-key]")];
    let cur = "";
    const spy = () => {
      let k = spies[0].dataset.spy;
      for (const s of spies) if (s.getBoundingClientRect().top - (parseFloat(getComputedStyle(s).marginTop) || 0) <= innerHeight * 0.45) /* the aircraft stage is pulled up under the mission line */ k = s.dataset.spy;
      if (k === cur) return; cur = k;
      tabs.forEach((t) => (t.dataset.key === k ? t.setAttribute("aria-current", "page") : t.removeAttribute("aria-current")));
      window.__section = k; document.dispatchEvent(new CustomEvent("section", { detail: k }));
    };
    addEventListener("scroll", spy, { passive: true }); addEventListener("load", spy); spy();
  }
  const btn = head.querySelector(".menu-btn"), nav = head.querySelector(".nav");
  btn.addEventListener("click", () => { const o = nav.classList.toggle("open"); btn.setAttribute("aria-expanded", o); });

  const foot = document.createElement("footer");
  foot.className = "site-foot";
  foot.innerHTML = `<div>© ${new Date().getFullYear()} Poly UAS · Cal Poly San Luis Obispo</div>
    <ul class="social">${C.social.map((s) => `<li><a href="${s.href}" target="_blank" rel="noopener">${s.label}</a></li>`).join("")}
    <li><a href="${C.slack}" target="_blank" rel="noopener">Slack</a></li><li><a href="mailto:${C.email}">Email</a></li></ul>${C.analytics ? '<p class="privacy">We count visits anonymously: no cookies, no personal data.</p>' : ""}`;
  document.body.append(foot);
  if (C.draft) { const d = document.createElement("div"); d.className = "draft"; d.dataset.draft = ""; d.textContent = C.draftText; document.body.append(d); }
  document.querySelectorAll("[data-slack]").forEach((a) => (a.href = C.slack));
  // Donate goes straight to Cal Poly Giving
  document.querySelectorAll("[data-donate]").forEach((a) => {
    if (C.donate) { a.href = C.donate; a.target = "_blank"; a.rel = "noopener"; }
    else { a.removeAttribute("href"); a.title = "Cal Poly Giving link coming"; a.classList.add("pending"); }
  });

  // scroll motion: --p on [data-track], --in on [data-reveal]
  const tracked = [...document.querySelectorAll("[data-track]")];
  const reveals = [...document.querySelectorAll("[data-reveal]")];
  const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  let ticking = false;
  const tabs = head.querySelector(".nav");
  const rowH = () => head.style.setProperty("--row", `${Math.max(0, tabs.offsetTop - 2)}px`); // phones: how far the header slides up so only the tabs stay
  rowH(); addEventListener("resize", rowH); addEventListener("load", rowH);
  function frame() {
    ticking = false;
    const vh = innerHeight;
    head.classList.toggle("solid", scrollY > 40);
    if (reduced) return;
    for (const el of tracked) {
      const r = el.getBoundingClientRect();
      const p = el.classList.contains("hero") ? clamp(-r.top / r.height) : clamp((vh - r.top) / (vh + r.height));
      el.style.setProperty("--p", p.toFixed(4));
    }
    for (const el of reveals) {
      const r = el.getBoundingClientRect();
      // reveal once: an element that has come in stays in when you scroll back up
      const v = Math.max(+(el.dataset.in || 0), clamp((vh - r.top) / (vh * 0.4)));
      el.dataset.in = v; el.style.setProperty("--in", v.toFixed(3));
    }
  }
  // competitions: light up the year you are reading
  const yearLinks = [...document.querySelectorAll(".years a")];
  const markYear = () => {
    let cur = yearLinks[0];
    for (const a of yearLinks) { const t = document.querySelector(a.getAttribute("href")); if (t && t.getBoundingClientRect().top < innerHeight * 0.4) cur = a; }
    yearLinks.forEach((a) => a.classList.toggle("on", a === cur));
  };
  if (yearLinks.length) { addEventListener("scroll", markYear, { passive: true }); markYear(); }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener("resize", frame);
  frame();

  // forms: POST to the configured endpoint, or say the form is not connected yet
  document.querySelectorAll("form[data-form]").forEach((f) => {
    const status = f.querySelector(".status");
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (f.querySelector(".hp input").value) return; // bot
      if (!f.checkValidity()) { f.reportValidity(); return; }
      const url = C.forms[f.dataset.form];
if (!url) { // no form service: write the email for them, they press send
        const v = Object.fromEntries(new FormData(f)), body = `Name: ${v.name}\nEmail: ${v.email}\n${v.phone ? `Phone: ${v.phone}\n` : ""}\n${v.message || ""}`;
        location.href = `mailto:${C.email}?subject=${encodeURIComponent("Sponsorship: " + v.name)}&body=${encodeURIComponent(body)}`;
        status.className = "status"; status.innerHTML = `Your email app should open with this filled in. Press send there. If nothing opens, write to <a href="mailto:${C.email}">${C.email}</a>.`; return;
      }
      status.className = "status"; status.textContent = "Sending…";
      try {
        const r = await fetch(url, { method: "POST", body: new FormData(f), headers: { Accept: "application/json" } });
        if (!r.ok) throw new Error(r.status);
        f.reset(); status.className = "status ok"; status.textContent = f.dataset.thanks || "Thank you!";
      } catch (err) { status.className = "status err"; status.textContent = "Sorry, that didn't send. Please try again or reach us on Slack."; }
    });
  });
})();

/* Analytics (GoatCounter): page views, plus a few events. No cookies, no personal data, nothing sent if analytics is empty. */
(() => {
  const code = window.CLUB.analytics; if (!code || location.protocol === "file:") return;
  // count clean paths: no ?query (ad tags, cache-busters), no .html
  window.goatcounter = { path: () => location.pathname.replace(/\.html$/, "").replace(/\/index$/, "/") || "/" };
  const s = document.createElement("script"); s.async = true; s.src = "https://gc.zgo.at/count.js"; s.dataset.goatcounter = `https://${code}.goatcounter.com/count`; document.head.append(s);
  const page = location.pathname.split("/").pop() || "index.html";
  const q = [], send = (name, title) => { const gc = window.goatcounter, e = { path: name, title: title || name, event: true }; if (gc && gc.count) gc.count(e); else q.push(e); };
  s.addEventListener("load", () => { const gc = window.goatcounter; if (gc && gc.count) q.splice(0).forEach((e) => gc.count(e)); });
  // clicks: donate, sponsor email, Slack, socials, other sites
  addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]"); if (!a) return;
    const h = a.getAttribute("href");
    if (a.hasAttribute("data-donate")) send("click-donate", `Donate from ${page}`);
    else if (h.startsWith("mailto:")) send(h.includes("subject=Sponsoring") ? "click-sponsor-email" : "click-email", `Email from ${page}`);
    else if (/^https?:/.test(h) && !h.includes(location.host)) send("out-" + new URL(h).hostname.replace(/^www\./, ""), `Out from ${page}`);
  }, { passive: true });
  // which parts of the scrolling page people reach (home, aircraft, competitions), once each per visit
  const seen = new Set();
  const section = (k) => { if (k && k !== "none" && !seen.has(k)) { seen.add(k); send(`section-${k}`, `Reached ${k}`); } };
  document.addEventListener("section", (e) => section(e.detail)); section(window.__section);
  // how far down each page people get (25/50/75/100 %)
  const hit = new Set();
  addEventListener("scroll", () => {
    const d = document.documentElement, p = (scrollY + innerHeight) / d.scrollHeight;
    for (const m of [25, 50, 75, 100]) if (p * 100 >= m - 1 && !hit.has(m)) { hit.add(m); send(`scroll-${page.replace(".html", "")}-${m}`, `Scrolled ${m}% of ${page}`); }
  }, { passive: true });
  // time on page, sent once when the tab is hidden, rounded to a bucket
  let sent = false; const t0 = performance.now();
  addEventListener("visibilitychange", () => { if (sent || document.visibilityState !== "hidden") return; sent = true;
    const s = (performance.now() - t0) / 1000, b = s < 10 ? "0-10s" : s < 30 ? "10-30s" : s < 60 ? "30-60s" : s < 180 ? "1-3min" : "3min+";
    send(`time-${page.replace(".html", "")}-${b}`, `Time on ${page}: ${b}`); });
})();
