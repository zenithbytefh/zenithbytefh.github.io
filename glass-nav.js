/* =========================================================
   Zenith Byte FH — Glassy UI, Topbar, Buttons & Dock (JS)
   Just replace glass-nav.js in GitHub (no index.html edit!)
   ========================================================= */
(function () {
  // Helper: attach a sliding glowing pill indicator inside any nav/tab bar
  function attachSlidingPill(container, itemSelector, activeClass) {
    if (!container) return null;
    const indicator = document.createElement("div");
    indicator.className = "glass-pill-indicator";
    container.prepend(indicator);

    function moveTo(el) {
      if (!el || container.offsetParent === null) return;
      const cRect = container.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      if (r.width === 0) return;
      const x = r.left - cRect.left - 1;
      indicator.style.width = `${r.width}px`;
      indicator.style.transform = `translateX(${x}px)`;
    }

    function getActive() {
      return container.querySelector(`${itemSelector}.${activeClass}`) ||
             container.querySelector(itemSelector);
    }

    container.querySelectorAll(itemSelector).forEach(el => {
      el.addEventListener("mouseenter", () => moveTo(el));
      el.addEventListener("click", () => {
        container.querySelectorAll(itemSelector).forEach(i => i.classList.remove(activeClass));
        el.classList.add(activeClass);
        moveTo(el);
      });
    });

    container.addEventListener("mouseleave", () => moveTo(getActive()));
    window.addEventListener("resize", () => moveTo(getActive()));
    return { moveTo, getActive };
  }

  // 1. Topbar glassy sliding pill
  const topNav = document.querySelector("header nav.links");
  const topLinks = topNav ? Array.from(topNav.querySelectorAll("a")) : [];
  if (topLinks[0]) topLinks[0].classList.add("glass-active");
  const topPill = attachSlidingPill(topNav, "a", "glass-active");

  // 2. Portfolio Filter Bar glassy sliding pill
  const filterBar = document.getElementById("filterBar");
  const filterPill = attachSlidingPill(filterBar, ".filter-btn", "active");

  // 3. Global tactile glass ripple on EVERY button & card button
  document.addEventListener("pointerdown", (e) => {
    const target = e.target.closest(".btn, .lang-btn, .menu-btn, .breadcrumb, .btn-play, button[type='submit'], .stack-row, .glass-nav-item");
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = document.createElement("span");
    ripple.className = "glass-ripple";
    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
    target.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });

  // 4. Bottom Floating Glass Dock
  const ITEMS = [
    { href: "#/", bn: "হোম", en: "Home", icon: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/>' },
    { href: "#apps", bn: "অ্যাপস", en: "Apps", icon: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>' },
    { href: "#services", bn: "সেবা", en: "Services", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>' },
    { href: "#security", bn: "নিরাপত্তা", en: "Security", icon: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/>' },
    { href: "#contact", bn: "যোগাযোগ", en: "Contact", icon: '<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>' }
  ];

  const dock = document.createElement("nav");
  dock.className = "glass-nav-dock";
  dock.setAttribute("aria-label", "Quick Glass Navigation");

  const dockIndicator = document.createElement("div");
  dockIndicator.className = "glass-nav-indicator";
  dock.appendChild(dockIndicator);

  const dockLinks = ITEMS.map((item, i) => {
    const a = document.createElement("a");
    a.href = item.href;
    a.className = "glass-nav-item" + (i === 0 ? " active" : "");
    a.dataset.bn = item.bn;
    a.dataset.en = item.en;
    a.innerHTML = `<svg viewBox="0 0 24 24">${item.icon}</svg><span>${item.bn}</span>`;
    a.addEventListener("click", () => setDockActive(a));
    dock.appendChild(a);
    return a;
  });

  document.body.appendChild(dock);

  function moveDock(el) {
    if (!el) return;
    const dockRect = dock.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    dockIndicator.style.width = `${rect.width}px`;
    dockIndicator.style.transform = `translateX(${rect.left - dockRect.left - 1}px)`;
  }

  function setDockActive(el) {
    dockLinks.forEach(l => l.classList.remove("active"));
    el.classList.add("active");
    moveDock(el);
  }

  function syncFromHash() {
    const h = location.hash || "#/";
    let dockIdx = 0;
    let topMatch = "#/";

    if (h.startsWith("#apps") || h.startsWith("#/app/")) { dockIdx = 1; topMatch = "#apps"; }
    else if (h.startsWith("#services") || h.startsWith("#/service/")) { dockIdx = 2; topMatch = "#services"; }
    else if (h.startsWith("#security")) { dockIdx = 3; topMatch = "#security"; }
    else if (h.startsWith("#about")) { dockIdx = 0; topMatch = "#about"; }
    else if (h.startsWith("#contact")) { dockIdx = 4; topMatch = "#contact"; }

    setDockActive(dockLinks[dockIdx]);

    if (topPill && topLinks.length) {
      const targetLink = topLinks.find(a => a.getAttribute("href") === topMatch) || topLinks[0];
      topLinks.forEach(a => a.classList.remove("glass-active"));
      targetLink.classList.add("glass-active");
      topPill.moveTo(targetLink);
    }
  }

  function syncLang() {
    const lang = document.documentElement.lang === "en" ? "en" : "bn";
    dockLinks.forEach(a => {
      const span = a.querySelector("span");
      if (span) span.textContent = a.dataset[lang];
    });
    // Recalculate pill widths after Bengali ↔ English text length change
    requestAnimationFrame(() => {
      if (topPill) topPill.moveTo(topPill.getActive());
      if (filterPill) filterPill.moveTo(filterPill.getActive());
      moveDock(dock.querySelector(".glass-nav-item.active"));
    });
  }

  new MutationObserver(syncLang).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"]
  });

  window.addEventListener("hashchange", syncFromHash);
  window.addEventListener("resize", () => {
    moveDock(dock.querySelector(".glass-nav-item.active"));
  });

  requestAnimationFrame(() => {
    syncLang();
    syncFromHash();
  });
})();
