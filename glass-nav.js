/* =========================================================
   Zenith Byte FH — Glassy Navigation Tabs (Modular JS)
   Link before </body>: <script src="glass-nav.js"></script>
   ========================================================= */
(function () {
  const ITEMS = [
    {
      href: "#/",
      bn: "হোম",
      en: "Home",
      icon: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/>'
    },
    {
      href: "#apps",
      bn: "অ্যাপস",
      en: "Apps",
      icon: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'
    },
    {
      href: "#services",
      bn: "সেবা",
      en: "Services",
      icon: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>'
    },
    {
      href: "#security",
      bn: "নিরাপত্তা",
      en: "Security",
      icon: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/>'
    },
    {
      href: "#contact",
      bn: "যোগাযোগ",
      en: "Contact",
      icon: '<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'
    }
  ];

  // Build dock
  const dock = document.createElement("nav");
  dock.className = "glass-nav-dock";
  dock.setAttribute("aria-label", "Quick Glass Navigation");

  const indicator = document.createElement("div");
  indicator.className = "glass-nav-indicator";
  dock.appendChild(indicator);

  const links = ITEMS.map((item, i) => {
    const a = document.createElement("a");
    a.href = item.href;
    a.className = "glass-nav-item" + (i === 0 ? " active" : "");
    a.dataset.bn = item.bn;
    a.dataset.en = item.en;
    a.innerHTML = `<svg viewBox="0 0 24 24">${item.icon}</svg><span>${item.bn}</span>`;
    a.addEventListener("click", () => setActive(a));
    dock.appendChild(a);
    return a;
  });

  document.body.appendChild(dock);

  function moveIndicator(el) {
    if (!el) return;
    const dockRect = dock.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    const x = rect.left - dockRect.left - 1;
    indicator.style.width = `${rect.width}px`;
    indicator.style.transform = `translateX(${x}px)`;
  }

  function setActive(el) {
    links.forEach(l => l.classList.remove("active"));
    el.classList.add("active");
    moveIndicator(el);
  }

  function syncFromHash() {
    const h = location.hash || "#/";
    let idx = 0;
    if (h.startsWith("#apps") || h.startsWith("#/app/")) idx = 1;
    else if (h.startsWith("#services") || h.startsWith("#/service/")) idx = 2;
    else if (h.startsWith("#security")) idx = 3;
    else if (h.startsWith("#contact")) idx = 4;
    setActive(links[idx]);
  }

  function syncLang() {
    const lang = document.documentElement.lang === "en" ? "en" : "bn";
    links.forEach(a => {
      const span = a.querySelector("span");
      if (span) span.textContent = a.dataset[lang];
    });
  }

  // Watch html[lang] changes when user clicks বাংলা / EN button
  new MutationObserver(syncLang).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"]
  });

  window.addEventListener("hashchange", syncFromHash);
  window.addEventListener("resize", () => {
    const active = dock.querySelector(".glass-nav-item.active");
    moveIndicator(active);
  });

  requestAnimationFrame(() => {
    syncLang();
    syncFromHash();
  });
})();
