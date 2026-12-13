(async () => {
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const bg = (n, url) => { n.style.backgroundImage = `url("${url}")`; return n; };

  const data = await (await fetch("data.json", { cache: "no-cache" })).json();
  const s = data.site;

  document.title = `${s.name} | Portfolio`;
  $("name").textContent = s.name;
  $("title").textContent = s.title || "";
  $("location").textContent = s.location || "";
  $("about").textContent = s.about || "";
  $("foot").textContent = `© ${new Date().getFullYear()} ${s.name}. All work shown is for viewing only.`;
  (s.skills || []).forEach((k) => $("skills").append(el("li", null, k)));

  const contact = $("contact");
  const addContact = (text, href) => {
    if (!text) return;
    const li = el("li"); const a = el("a", null, text); a.href = href; li.append(a); contact.append(li);
  };
  addContact(s.email, `mailto:${s.email}`);
  addContact(s.phone, `tel:${(s.phone || "").replace(/\s/g, "")}`);
  if (s.linkedin) addContact("LinkedIn", s.linkedin);

  if (data.cv) { const b = $("cv-btn"); b.href = data.cv; b.hidden = false; }

  // project grid
  const grid = $("grid");
  data.projects.forEach((p) => {
    const card = el("button", "card");
    card.append(bg(el("div", "img"), p.cover));
    const body = el("div", "body");
    body.append(el("h3", null, p.title || p.slug));
    body.append(el("p", "meta", [p.location, p.year].filter(Boolean).join(" · ")));
    const tags = el("div", "tags");
    Object.values(p.galleries).forEach((g) => tags.append(el("span", null, g.label)));
    body.append(tags);
    card.append(body);
    card.onclick = () => openProject(p);
    grid.append(card);
  });

  // project modal
  const modal = $("modal");
  let current = [];
  function openProject(p) {
    $("m-title").textContent = p.title || p.slug;
    $("m-meta").textContent = [p.role, p.location, p.year].filter(Boolean).join(" · ");
    $("m-desc").textContent = p.description || "";
    const tabs = $("m-tabs"); tabs.innerHTML = "";
    Object.values(p.galleries).forEach((g, i) => {
      const t = el("button", null, `${g.label} (${g.items.length})`);
      t.onclick = () => {
        [...tabs.children].forEach((c) => c.classList.remove("on"));
        t.classList.add("on");
        showGallery(g.items);
      };
      tabs.append(t);
      if (i === 0) t.click();
    });
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function showGallery(items) {
    current = items;
    const gal = $("m-gallery"); gal.innerHTML = "";
    items.forEach((it, i) => {
      const t = bg(el("button", "thumb"), it.thumb);
      t.onclick = () => openViewer(i);
      gal.append(t);
    });
  }
  const closeModal = () => { modal.hidden = true; document.body.style.overflow = ""; };
  $("modal-close").onclick = closeModal;
  modal.onclick = (e) => { if (e.target === modal) closeModal(); };

  // full-screen viewer
  const viewer = $("viewer");
  let idx = 0;
  function openViewer(i) { idx = i; viewer.hidden = false; render(); }
  function render() {
    $("v-img").src = current[idx].full;
    $("v-count").textContent = `${idx + 1} / ${current.length}`;
  }
  const step = (d) => { idx = (idx + d + current.length) % current.length; render(); };
  $("v-prev").onclick = () => step(-1);
  $("v-next").onclick = () => step(1);
  $("v-close").onclick = () => { viewer.hidden = true; };

  document.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (k === "s" || k === "p")) { e.preventDefault(); return; }
    if (!viewer.hidden) {
      if (k === "escape") viewer.hidden = true;
      else if (k === "arrowright") step(1);
      else if (k === "arrowleft") step(-1);
    } else if (!modal.hidden && k === "escape") closeModal();
  });
  // no right-click / drag on the work (the CV link stays normal)
  document.addEventListener("contextmenu", (e) => { if (!e.target.closest("#cv-btn")) e.preventDefault(); });
  document.addEventListener("dragstart", (e) => e.preventDefault());
})();
