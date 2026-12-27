/* =========================================================
   Zenith Byte FH — Dynamic Features & Interactive UI Pack
   File: studio-extras.js
   Configure CONTACT_ENDPOINT below if using Formspree or
   Google Apps Script on GitHub Pages (no backend needed).
   ========================================================= */
(() => {
  "use strict";

  // Optional: paste your Formspree URL e.g. "https://formspree.io/f/xxxxxxx"
  // or Google Apps Script Web App URL to receive contact messages directly.
  const CONTACT_ENDPOINT = "";

  const isBangla = () => {
    const toggle = document.getElementById("langToggle");
    if (toggle) return /EN/i.test(toggle.textContent || "");
    return (document.documentElement.lang || "bn").startsWith("bn");
  };

  /* ---------- 1. Theme Switcher, Search & FX Toggle Toolbar ---------- */
  function initQuickToolbar() {
    if (document.querySelector(".zb-quick-fab")) return;

    const savedTheme = localStorage.getItem("zb_theme") || "cyan";
    const savedFx = localStorage.getItem("zb_fx") || "on";
    document.body.setAttribute("data-zb-theme", savedTheme);
    if (savedFx === "off") document.body.classList.add("zb-fx-off");

    const fab = document.createElement("div");
    fab.className = "zb-quick-fab";
    fab.innerHTML = `
      <button type="button" class="zb-fab-btn" id="zbSearchBtn" title="Search (Ctrl+K)" aria-label="Search">🔍</button>
      <button type="button" class="zb-fab-btn" id="zbThemeBtn" title="Theme Color" aria-label="Theme">🎨</button>
      <button type="button" class="zb-fab-btn ${savedFx === "off" ? "is-off" : ""}" id="zbFxBtn" title="Toggle Animations" aria-label="Toggle Animations">✨</button>
    `;

    const pop = document.createElement("div");
    pop.className = "zb-theme-popover";
    pop.innerHTML = ["cyan", "emerald", "gold", "light"]
      .map((t) => `<button type="button" class="zb-swatch ${t === savedTheme ? "is-active" : ""}" data-t="${t}" aria-label="${t} theme"></button>`)
      .join("");

    document.body.append(fab, pop);

    document.getElementById("zbThemeBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      pop.classList.toggle("is-open");
    });

    pop.querySelectorAll(".zb-swatch").forEach((sw) => {
      sw.addEventListener("click", () => {
        const theme = sw.getAttribute("data-t");
        document.body.setAttribute("data-zb-theme", theme);
        localStorage.setItem("zb_theme", theme);
        pop.querySelectorAll(".zb-swatch").forEach((s) => s.classList.toggle("is-active", s === sw));
        pop.classList.remove("is-open");
      });
    });

    document.addEventListener("click", (e) => {
      if (!pop.contains(e.target) && e.target.id !== "zbThemeBtn") {
        pop.classList.remove("is-open");
      }
    });

    const fxBtn = document.getElementById("zbFxBtn");
    fxBtn.addEventListener("click", () => {
      const off = document.body.classList.toggle("zb-fx-off");
      localStorage.setItem("zb_fx", off ? "off" : "on");
      fxBtn.classList.toggle("is-off", off);
    });

    document.getElementById("zbSearchBtn").addEventListener("click", openSearch);
  }

  /* ---------- 2. Quick Live Search / Command Palette ---------- */
  const SEARCH_ITEMS = [
    { name: "Love Byte", tag: "App • Live", href: "#/app/love-byte" },
    { name: "Islamic Byte", tag: "App • Live", href: "#/app/islamic-byte" },
    { name: "Pocket Paradox", tag: "Game • In Dev", href: "#/app/pocket-paradox" },
    { name: "Guti Royality (4-in-1)", tag: "Game • Blueprint", href: "#/app/guti-royality" },
    { name: "Swachha Bangla (স্বচ্ছ বাংলা)", tag: "Civic App", href: "#/app/swachha-bangla" },
    { name: "Success Byte Academy", tag: "EdTech • Live", href: "https://success-byte-academy.github.io/" },
    { name: "Apps & Projects", tag: "Section", href: "#apps" },
    { name: "Project Roadmap", tag: "Section", href: "#roadmap" },
    { name: "Services", tag: "Section", href: "#services" },
    { name: "Security", tag: "Section", href: "#security" },
    { name: "FAQ", tag: "Section", href: "#faq" },
    { name: "Contact", tag: "Section", href: "#contact" }
  ];

  let cmdBackdrop = null;
  function initSearchPalette() {
    if (document.getElementById("zbCmdBackdrop")) return;
    cmdBackdrop = document.createElement("div");
    cmdBackdrop.id = "zbCmdBackdrop";
    cmdBackdrop.className = "zb-cmd-backdrop";
    cmdBackdrop.innerHTML = `
      <div class="zb-cmd-box" role="dialog" aria-modal="true" aria-label="Quick Search">
        <input type="text" class="zb-cmd-input" id="zbCmdInput" placeholder="Search apps, games, services...">
        <div class="zb-cmd-list" id="zbCmdList"></div>
        <div class="zb-cmd-hint">
          <span>Ctrl+K</span>
          <span>ESC to close</span>
        </div>
      </div>
    `;
    document.body.appendChild(cmdBackdrop);

    const input = cmdBackdrop.querySelector("#zbCmdInput");
    const list = cmdBackdrop.querySelector("#zbCmdList");

    function render(q = "") {
      const needle = q.trim().toLowerCase();
      const hits = SEARCH_ITEMS.filter((it) =>
        (it.name + " " + it.tag).toLowerCase().includes(needle)
      );
      list.innerHTML = hits.length
        ? hits
            .map(
              (it) => `<button type="button" class="zb-cmd-item" data-href="${it.href}">
                <span>${it.name}</span>
                <span class="zb-cmd-tag">${it.tag}</span>
              </button>`
            )
            .join("")
        : `<div style="padding:14px;color:#94a3b8;font-size:0.9rem;">No matches found</div>`;

      list.querySelectorAll(".zb-cmd-item").forEach((btn) => {
        btn.addEventListener("click", () => {
          const href = btn.getAttribute("data-href");
          closeSearch();
          if (href.startsWith("http")) {
            window.open(href, "_blank", "noopener,noreferrer");
          } else {
            window.location.hash = href;
          }
        });
      });
    }

    input.addEventListener("input", () => render(input.value));
    cmdBackdrop.addEventListener("click", (e) => {
      if (e.target === cmdBackdrop) closeSearch();
    });
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
      } else if (e.key === "Escape") {
        closeSearch();
      }
    });

    render("");
  }

  function openSearch() {
    if (!cmdBackdrop) initSearchPalette();
    cmdBackdrop.classList.add("is-open");
    const input = cmdBackdrop.querySelector("#zbCmdInput");
    if (input) {
      input.placeholder = isBangla()
        ? "অ্যাপ, গেম বা সেকশন খুঁজুন..."
        : "Search apps, games, or sections...";
      input.value = "";
      input.dispatchEvent(new Event("input"));
      setTimeout(() => input.focus(), 40);
    }
  }

  function closeSearch() {
    if (cmdBackdrop) cmdBackdrop.classList.remove("is-open");
  }

  /* ---------- 3. Interactive Project Roadmap ---------- */
  function initRoadmap() {
    const appsSection = document.getElementById("apps");
    if (!appsSection || document.getElementById("roadmap")) return;

    const items = [
      {
        title: "Love Byte",
        pct: 100,
        live: true,
        badgeBn: "Play Store লাইভ",
        badgeEn: "Live on Play Store",
        descBn: "নিয়মিত পারফরম্যান্স আপডেট ও নতুন ইউআই পোলিশ চলছে।",
        descEn: "Published with ongoing performance updates and UI polish."
      },
      {
        title: "Islamic Byte",
        pct: 100,
        live: true,
        badgeBn: "Play Store লাইভ",
        badgeEn: "Live on Play Store",
        descBn: "দৈনন্দিন ইসলামিক কনটেন্ট ও নতুন ফিচার সংযোজন চলছে।",
        descEn: "Published with daily content refinements and upcoming features."
      },
      {
        title: "Pocket Paradox",
        pct: 68,
        live: false,
        badgeBn: "ডেভেলপমেন্টে",
        badgeEn: "In Development",
        descBn: "Flutter ৫-ট্যাব ওয়ার রুম, মাল্টিপ্লেয়ার স্ট্র্যাটেজি ও GPI মেকানিক্স তৈরি হচ্ছে।",
        descEn: "5-tab Flutter war room, multiplayer strategy & GPI mechanics in progress."
      },
      {
        title: "Guti Royality (4-in-1)",
        pct: 42,
        live: false,
        badgeBn: "ব্লুপ্রিন্ট রেডি",
        badgeEn: "Blueprint Ready",
        descBn: "১৬ গুটি, ১২ গুটি, বাঘ-ছাগল ও ৬ গুটি—৩-টিয়ার AI ও ১০০% অফলাইন।",
        descEn: "16 Guti, 12 Guti, Bagh-Chal & 6 Guti with 3-tier AI, 100% offline."
      },
      {
        title: "Swachha Bangla (স্বচ্ছ বাংলা)",
        pct: 48,
        live: false,
        badgeBn: "UI মকআপ সম্পন্ন",
        badgeEn: "UI Mockups Done",
        descBn: "Firebase Firestore + Cloudflare R2 ভিত্তিক প্রাইভেসি-ফার্স্ট সিভিক প্ল্যাটফর্ম।",
        descEn: "Privacy-first civic platform powered by Firebase & Cloudflare R2."
      }
    ];

    const section = document.createElement("section");
    section.id = "roadmap";
    section.className = "container zb-extras-section";
    section.innerHTML = `
      <div class="zb-extras-head">
        <div class="zb-extras-eyebrow" data-bn="লাইভ রোডম্যাপ" data-en="Live Roadmap">${isBangla() ? "লাইভ রোডম্যাপ" : "Live Roadmap"}</div>
        <h2 data-bn="আমাদের প্রজেক্টের অগ্রগতি" data-en="Project Progress & Milestones">${isBangla() ? "আমাদের প্রজেক্টের অগ্রগতি" : "Project Progress & Milestones"}</h2>
      </div>
      <div class="zb-rm-grid">
        ${items
          .map(
            (it) => `
          <div class="zb-rm-card">
            <div class="zb-rm-top">
              <strong>${it.title}</strong>
              <span class="zb-rm-badge ${it.live ? "is-live" : ""}" data-bn="${it.badgeBn}" data-en="${it.badgeEn}">${isBangla() ? it.badgeBn : it.badgeEn}</span>
            </div>
            <p class="zb-rm-desc" data-bn="${it.descBn}" data-en="${it.descEn}">${isBangla() ? it.descBn : it.descEn}</p>
            <div class="zb-rm-bar-bg">
              <div class="zb-rm-bar-fill" data-target="${it.pct}%"></div>
            </div>
            <div class="zb-rm-meta">
              <span data-bn="সম্পন্ন" data-en="Completed">${isBangla() ? "সম্পন্ন" : "Completed"}</span>
              <strong>${it.pct}%</strong>
            </div>
          </div>`
          )
          .join("")}
      </div>
    `;
    appsSection.insertAdjacentElement("afterend", section);

    const bars = section.querySelectorAll(".zb-rm-bar-fill");
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.width = entry.target.getAttribute("data-target");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    bars.forEach((b) => obs.observe(b));
  }

  /* ---------- 4. Reviews Carousel & Smooth FAQ Accordion ---------- */
  function initReviewsAndFaq() {
    const contact = document.getElementById("contact");
    if (!contact || document.getElementById("faq")) return;

    const reviews = [
      {
        stars: "★★★★★",
        bn: "Islamic Byte অ্যাপটি খুবই হালকা ও পরিচ্ছন্ন—দৈনন্দিন ব্যবহারে কোনো ঝামেলা ছাড়াই দ্রুত কাজ করে।",
        en: "Islamic Byte is lightweight and super clean—everything opens fast for daily use.",
        authorBn: "— তানভীর আহমেদ, বরগুনা",
        authorEn: "— Tanvir Ahmed, Barguna"
      },
      {
        stars: "★★★★★",
        bn: "Love Byte-এর ডিজাইন আর অভিজ্ঞতা খুব ভালো লেগেছে। প্রতিটি আপডেটেই নতুন কিছু উন্নতি দেখা যায়।",
        en: "Love Byte has a lovely, smooth interface. Every update brings thoughtful improvements.",
        authorBn: "— সাদিয়া ইসলাম, ঢাকা",
        authorEn: "— Sadia Islam, Dhaka"
      },
      {
        stars: "★★★★★",
        bn: "Success Byte Academy-এর HTML লাইভ এডিটর HSC ICT প্র্যাকটিসের জন্য দারুণ কাজে এসেছে।",
        en: "Success Byte Academy's live HTML editor makes practicing HSC ICT so much easier.",
        authorBn: "— রাফি হাসান, HSC শিক্ষার্থী",
        authorEn: "— Rafi Hasan, HSC Student"
      }
    ];

    const faqs = [
      {
        qBn: "আপনাদের অ্যাপগুলো কোথা থেকে ডাউনলোড করা যাবে?",
        qEn: "Where can I download Zenith Byte FH apps?",
        aBn: "প্রকাশিত অ্যাপগুলো (Love Byte ও Islamic Byte) সরাসরি Google Play Store থেকে ডাউনলোড করা যাবে—প্রতিটি অ্যাপের আলাদা পেজে বাটন দেওয়া আছে।",
        aEn: "Published apps (Love Byte and Islamic Byte) are available directly on Google Play Store via each app's dedicated detail page."
      },
      {
        qBn: "নতুন অ্যাপ বা ওয়েবসাইট তৈরির জন্য কীভাবে যোগাযোগ করবো?",
        qEn: "How can I request a custom app or website?",
        aBn: "নিচের যোগাযোগ ফর্মে আপনার প্রজেক্টের ধারণা ও ইমেইল লিখে পাঠিয়ে দিন—আমরা দ্রুত আপনার সাথে যোগাযোগ করবো।",
        aEn: "Fill out the contact form below with your project idea and email, and we'll get back to you promptly."
      },
      {
        qBn: "ফোনে অ্যানিমেশন ভারী মনে হলে কী করবো?",
        qEn: "What if animations feel heavy on an older phone?",
        aBn: "ডানপাশে ভাসমান ✨ বাটনে একবার ক্লিক করলেই ব্যাকগ্রাউন্ড ইফেক্ট বন্ধ হয়ে ওয়েবসাইট আরও হালকা ও দ্রুত চলবে।",
        aEn: "Tap the floating ✨ button on the right to pause heavy background effects instantly for ultra-light performance."
      }
    ];

    const wrap = document.createElement("section");
    wrap.id = "faq";
    wrap.className = "container zb-extras-section";
    wrap.innerHTML = `
      <div class="zb-extras-head">
        <div class="zb-extras-eyebrow" data-bn="মতামত ও প্রশ্নোত্তর" data-en="Feedback & FAQ">${isBangla() ? "মতামত ও প্রশ্নোত্তর" : "Feedback & FAQ"}</div>
        <h2 data-bn="ব্যবহারকারীদের অভিজ্ঞতা ও সাধারণ প্রশ্ন" data-en="What Users Say & FAQ">${isBangla() ? "ব্যবহারকারীদের অভিজ্ঞতা ও সাধারণ প্রশ্ন" : "What Users Say & FAQ"}</h2>
      </div>

      <div class="zb-review-box">
        <div class="zb-review-track" id="zbReviewTrack">
          ${reviews
            .map(
              (r) => `
            <div class="zb-review-card">
              <div class="zb-stars">${r.stars}</div>
              <p class="zb-review-text" data-bn="${r.bn}" data-en="${r.en}">${isBangla() ? r.bn : r.en}</p>
              <div class="zb-review-author" data-bn="${r.authorBn}" data-en="${r.authorEn}">${isBangla() ? r.authorBn : r.authorEn}</div>
            </div>`
            )
            .join("")}
        </div>
        <div class="zb-review-controls">
          <button type="button" class="zb-rev-btn" id="zbRevPrev">←</button>
          <button type="button" class="zb-rev-btn" id="zbRevNext">→</button>
        </div>
      </div>

      <div class="zb-faq-list" style="margin-top:26px;">
        ${faqs
          .map(
            (f, i) => `
          <div class="zb-faq-item ${i === 0 ? "is-open" : ""}">
            <button type="button" class="zb-faq-q">
              <span data-bn="${f.qBn}" data-en="${f.qEn}">${isBangla() ? f.qBn : f.qEn}</span>
              <span class="zb-faq-icon">+</span>
            </button>
            <div class="zb-faq-a" data-bn="${f.aBn}" data-en="${f.aEn}">${isBangla() ? f.aBn : f.aEn}</div>
          </div>`
          )
          .join("")}
      </div>
    `;
    contact.parentNode.insertBefore(wrap, contact);

    // Carousel
    const track = wrap.querySelector("#zbReviewTrack");
    let rIdx = 0;
    const goReview = (n) => {
      rIdx = (n + reviews.length) % reviews.length;
      track.style.transform = `translateX(-${rIdx * 100}%)`;
    };
    wrap.querySelector("#zbRevPrev").addEventListener("click", () => goReview(rIdx - 1));
    wrap.querySelector("#zbRevNext").addEventListener("click", () => goReview(rIdx + 1));
    setInterval(() => {
      if (!document.body.classList.contains("zb-fx-off")) goReview(rIdx + 1);
    }, 5200);

    // FAQ accordion
    wrap.querySelectorAll(".zb-faq-q").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".zb-faq-item");
        item.classList.toggle("is-open");
      });
    });
  }

  /* ---------- 5. No-Backend Contact Form Adapter ---------- */
  function initContactAdapter() {
    if (!CONTACT_ENDPOINT) return;
    const form = document.getElementById("contactForm");
    const status = document.getElementById("formStatus");
    if (!form) return;

    form.addEventListener(
      "submit",
      async (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (status) {
          status.textContent = isBangla() ? "বার্তা পাঠানো হচ্ছে..." : "Sending message...";
        }
        try {
          const data = new FormData(form);
          const res = await fetch(CONTACT_ENDPOINT, {
            method: "POST",
            body: data,
            headers: { Accept: "application/json" }
          });
          if (!res.ok) throw new Error("Failed");
          if (status) {
            status.style.color = "#34d399";
            status.textContent = isBangla()
              ? "ধন্যবাদ! আপনার বার্তা সফলভাবে পাঠানো হয়েছে ✓"
              : "Thank you! Your message was sent successfully ✓";
          }
          form.reset();
        } catch {
          if (status) {
            status.style.color = "#f87171";
            status.textContent = isBangla()
              ? "দুঃখিত, এই মুহূর্তে বার্তা পাঠানো যায়নি। পরে আবার চেষ্টা করুন।"
              : "Sorry, could not send right now. Please try again shortly.";
          }
        }
      },
      true
    );
  }

  /* ---------- 6. Auto Lazy Loading for All Images ---------- */
  function applyLazyLoading() {
    document.querySelectorAll("img:not([loading])").forEach((img) => {
      img.setAttribute("loading", "lazy");
      img.setAttribute("decoding", "async");
    });
  }

  /* ---------- Sync bilingual labels ---------- */
  function syncLanguage() {
    const bn = isBangla();
    document
      .querySelectorAll("#roadmap [data-bn][data-en], #faq [data-bn][data-en]")
      .forEach((el) => {
        el.textContent = bn ? el.getAttribute("data-bn") : el.getAttribute("data-en");
      });
  }

  function boot() {
    initQuickToolbar();
    initSearchPalette();
    initRoadmap();
    initReviewsAndFaq();
    initContactAdapter();
    applyLazyLoading();

    const langBtn = document.getElementById("langToggle");
    if (langBtn) {
      langBtn.addEventListener("click", () => setTimeout(syncLanguage, 40));
    }

    const mo = new MutationObserver(applyLazyLoading);
    mo.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
