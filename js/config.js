// The one place for links, nav and form endpoints. Pages read window.CLUB.
window.CLUB = {
  draft: false,
  draftText: "Preview. Not the live site yet.",
  name: "Poly UAS",
  nav: [
    { href: "index.html", label: "Home", key: "home" },
    { href: "index.html#aircraft", label: "Aircraft", key: "aircraft", also: ["shadowfax.html", "osiris.html", "munin.html"],
      sub: [{ href: "index.html#aircraft", label: "Lineup", phone: true }, { href: "shadowfax.html", label: "Shadowfax" }, { href: "osiris.html", label: "Osiris" }, { href: "munin.html", label: "Munin" }] },
    { href: "index.html#competitions", label: "Competitions", key: "competitions" },
    { href: "team.html", label: "Team" },
    { href: "sponsorship.html", label: "Sponsorship" },
  ],
  // Cal Poly Giving page for the club. Empty = the Donate button shows "link coming" (draft only).
  donate: "https://giving.calpoly.edu/college-of-engineering?desid=5520&desname=Cal%20Poly%20Unmanned%20Aircraft%20Systems%20%28PolyUAS%29&appealid=2460&campaignid=87",
  slack: "https://join.slack.com/t/poly-uas/shared_invite/zt-2rfqswxaa-qBpjd01fbF4N4KyBrEyIVA",
  social: [
    { href: "https://www.instagram.com/calpolyuas", label: "Instagram" },
    { href: "https://www.linkedin.com/company/poly-uas", label: "LinkedIn" },
  ],
  email: "polyuas@calpoly.edu",
  // GoatCounter site code (polyuas -> polyuas.goatcounter.com). Empty = no analytics at all.
  analytics: "polyuas",
  // Form endpoints. Empty = the form opens a filled-in email to the address above.
  forms: { contact: "", partner: "" },
};
