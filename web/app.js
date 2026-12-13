(async () => {
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const bg = (n, url) => { n.style.backgroundImage = `url("${url}")`; return n; };
  const pad = (n) => String(n).padStart(2, "0");

  const data = await (await fetch("data.json", { cache: "no-cache" })).json();
  const s = data.site;
  const projects = data.projects;

  // header + hero
  document.title = `${s.name} | ${s.title || "Portfolio"}`;
  $("brand-name").textContent = s.name;
  $("initials").textContent = s.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  $("name").textContent = s.name;
  $("title").textContent = s.title || "";
  $("tagline").textContent = s.tagline || "";
  $("location").textContent = s.location || "";
  if (s.availability) { $("avail").textContent = s.availability; $("avail").hidden = false; }
  (s.stats || []).forEach((st) => {
    const d = el("div");
    d.append(el("dt", null, st.value), el("dd", null, st.label));
    $("stats").append(d);
  });
  // CV: a live Google Docs / Drive link (always the latest version) wins over cv/*.pdf in the repo
  const liveCv = (url) => {
    if (!url) return null;
    const id = (url.match(/\/d\/([\w-]+)/) || url.match(/[?&]id=([\w-]+)/) || [])[1];
    if (!id) return url;
    if (url.includes("docs.google.com/document")) return `https://docs.google.com/document/d/${id}/export?format=pdf`;
    if (url.includes("drive.google.com")) return `https://drive.google.com/uc?export=download&id=${id}`;
    return url;
  };
  const cvHref = liveCv(s.cv_url) || data.cv;
  if (cvHref) document.querySelectorAll(".cv-btn").forEach((b) => { b.href = cvHref; b.hidden = false; });

  const top = $("top");
  const onScroll = () => top.classList.toggle("scrolled", scrollY > 20);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // about + contact
  $("about-text").textContent = s.about || "";
  (s.skills || []).forEach((k) => $("skills").append(el("li", null, k)));
  // contact cards
  const ICON = {
    mail: '<path d="M4 6h16v12H4z M4 7l8 6 8-6"/>',
    phone: '<path d="M6.6 3h3l1.5 4.5-2 1.3a11 11 0 0 0 6.1 6.1l1.3-2 4.5 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.2 2 2 0 0 1 6.6 3z"/>',
    in: '<path d="M5 9v10 M5 5.5v.01 M10 19v-6a3 3 0 0 1 6 0v6 M10 10v9"/>',
    wa: '<path d="M4.5 19.5l1.2-3.6A8 8 0 1 1 8.4 18.6z"/>',
  };
  const card = (kind, label, value, href, extra = "") => {
    const a = el("a", `c-card ${extra}`.trim()); a.href = href;
    if (href.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
    a.innerHTML = `<span class="c-ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICON[kind]}</svg></span>`;
    const txt = el("span", "c-txt");
    txt.append(el("span", "c-label", label), el("span", "c-val", value));
    a.append(txt, el("span", "c-arrow", href.startsWith("http") ? "↗" : "→"));
    $("c-grid").append(a);
  };
  const digits = (n) => n.replace(/[^\d]/g, "");
  const country = (n) => (n.startsWith("+20") ? "Egypt" : n.startsWith("+966") ? "KSA" : "");
  const waLink = (n) => `https://wa.me/${digits(n)}${s.whatsapp_message ? `?text=${encodeURIComponent(s.whatsapp_message)}` : ""}`;
  const whatsapp = [].concat(s.whatsapp || []);
  whatsapp.forEach((n) => card("wa", `WhatsApp${country(n) ? " · " + country(n) : ""}`, "Start a chat", waLink(n), "wa"));
  if (s.email) card("mail", "Email", s.email, `mailto:${s.email}`);
  [].concat(s.phone || []).forEach((ph) => card("phone", `Phone${country(ph) ? " · " + country(ph) : ""}`, ph, `tel:+${digits(ph)}`));
  if (s.linkedin) card("in", "LinkedIn", "View profile", s.linkedin);
  if (whatsapp.length) { const f = $("wa-fab"); f.href = waLink(whatsapp[0]); f.hidden = false; }
  $("foot").textContent = `© ${new Date().getFullYear()} ${s.name}. All work shown is for viewing only.`;

  // project grid
  $("count").textContent = `${pad(projects.length)} project${projects.length === 1 ? "" : "s"}`;
  projects.forEach((p, i) => {
    const card = el("button", "card reveal");
    const img = el("div", "img"); img.append(bg(el("div"), p.cover));
    const info = el("div", "info");
    const left = el("div");
    left.append(el("h3", null, p.title || p.slug));
    left.append(el("p", "meta", [p.location, p.year].filter(Boolean).join(" — ")));
    const chips = el("div", "chips");
    Object.values(p.galleries).forEach((g) => chips.append(el("span", null, g.label)));
    left.append(chips);
    info.append(left, el("span", "idx", pad(i + 1)));
    card.append(img, info);
    card.onclick = () => openProject(p, i);
    $("grid").append(card);
  });

  // reveal on scroll
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: .12 });
  document.querySelectorAll(".reveal").forEach((n) => io.observe(n));

  // project page
  const page = $("project");
  let current = [];
  function openProject(p, i) {
    $("p-crumb").textContent = p.title || p.slug;
    $("p-index").textContent = `Project ${pad(i + 1)} / ${pad(projects.length)}`;
    $("p-title").textContent = p.title || p.slug;
    $("p-desc").textContent = p.description || "";
    const facts = $("p-facts"); facts.innerHTML = "";
    [["Role", p.role], ["Location", p.location], ["Year", p.year], ["Client", p.client]]
      .filter(([, v]) => v)
      .forEach(([k, v]) => { const d = el("div"); d.append(el("dt", null, k), el("dd", null, v)); facts.append(d); });
    const tabs = $("p-tabs"); tabs.innerHTML = "";
    Object.values(p.galleries).forEach((g, j) => {
      const t = el("button", null, g.label);
      t.append(el("span", "n", g.items.length));
      t.onclick = () => {
        [...tabs.children].forEach((c) => c.classList.remove("on"));
        t.classList.add("on");
        showGallery(g.items);
      };
      tabs.append(t);
      if (j === 0) t.click();
    });
    page.hidden = false; page.scrollTop = 0;
    document.body.style.overflow = "hidden";
  }
  function showGallery(items) {
    current = items;
    const gal = $("p-gallery"); gal.innerHTML = "";
    items.forEach((it, i) => {
      const t = bg(el("button", "thumb"), it.thumb);
      t.style.animationDelay = `${Math.min(i, 12) * 40}ms`;
      t.onclick = () => openViewer(i);
      gal.append(t);
    });
  }
  const closeProject = () => { page.hidden = true; document.body.style.overflow = ""; };
  $("p-close").onclick = closeProject;

  // viewer
  const viewer = $("viewer");
  let idx = 0;
  const openViewer = (i) => { idx = i; viewer.hidden = false; render(); };
  function render() {
    const img = $("v-img");
    img.style.animation = "none"; void img.offsetWidth; img.style.animation = "";
    img.src = current[idx].full;
    $("v-count").textContent = `${pad(idx + 1)} / ${pad(current.length)}`;
    // preload neighbours
    [1, -1].forEach((d) => { new Image().src = current[(idx + d + current.length) % current.length].full; });
  }
  const step = (d) => { idx = (idx + d + current.length) % current.length; render(); };
  $("v-prev").onclick = () => step(-1);
  $("v-next").onclick = () => step(1);
  $("v-close").onclick = () => { viewer.hidden = true; };
  viewer.onclick = (e) => { if (e.target === viewer) viewer.hidden = true; };
  let touchX = null;
  viewer.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  viewer.addEventListener("touchend", (e) => {
    if (touchX == null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    touchX = null;
  });

  document.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (k === "s" || k === "p")) { e.preventDefault(); return; }
    if (!viewer.hidden) {
      if (k === "escape") viewer.hidden = true;
      else if (k === "arrowright") step(1);
      else if (k === "arrowleft") step(-1);
    } else if (!page.hidden && k === "escape") closeProject();
  });
  // no right-click / drag on the work (the CV links stay normal)
  document.addEventListener("contextmenu", (e) => { if (!e.target.closest(".cv-btn")) e.preventDefault(); });
  document.addEventListener("dragstart", (e) => e.preventDefault());
})();
