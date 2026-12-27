/* =========================================================
   Zenith Byte FH — Hero Showcase & Visual Layout Pack
   File: hero-showcase.js
   Connects cleanly to index.html without modifying large code.
   ========================================================= */
(() => {
  "use strict";

  const isBangla = () => {
    const toggle = document.getElementById("langToggle");
    if (toggle) return /EN/i.test(toggle.textContent || "");
    return (document.documentElement.lang || "bn").startsWith("bn");
  };

  /* ---------- 1. Custom 1-Second Studio Preloader ---------- */
  function initPreloader() {
    if (document.getElementById("zb-preloader")) return;
    const loader = document.createElement("div");
    loader.id = "zb-preloader";
    loader.innerHTML = `
      <div class="zb-loader-ring"><span>ZB</span></div>
      <div class="zb-loader-text">Zenith Byte FH</div>
    `;
    document.body.prepend(loader);

    const hide = () => {
      loader.classList.add("is-hidden");
      setTimeout(() => loader.remove(), 550);
    };
    window.addEventListener("load", () => setTimeout(hide, 480), { once: true });
    // Safety fallback if load already fired
    setTimeout(hide, 1200);
  }

  /* ---------- 2. Morphing / Typing Hero Headline ---------- */
  function initTypingHeadline() {
    const heroH1 = document.querySelector("#home h1");
    if (!heroH1 || document.querySelector(".zb-typing-wrap")) return;

    const wrap = document.createElement("div");
    wrap.className = "zb-typing-wrap";
    wrap.innerHTML = `<span class="zb-typing-text"></span><span class="zb-typing-caret" aria-hidden="true"></span>`;
    heroH1.appendChild(wrap);

    const textEl = wrap.querySelector(".zb-typing-text");
    const phrasesEn = [
      "Mobile Apps (Flutter & Dart)",
      "Strategy & Offline Games",
      "Security-First Web Systems",
      "HSC ICT EdTech Tools"
    ];
    const phrasesBn = [
      "আধুনিক মোবাইল অ্যাপ (Flutter)",
      "স্ট্র্যাটেজি ও অফলাইন গেম",
      "নিরাপদ ওয়েব সিস্টেম ও API",
      "HSC ICT শিক্ষা প্ল্যাটফর্ম"
    ];

    let pIdx = 0;
    let cIdx = 0;
    let deleting = false;

    function tick() {
      const list = isBangla() ? phrasesBn : phrasesEn;
      const word = list[pIdx % list.length];
      if (!deleting) {
        cIdx++;
        textEl.textContent = word.slice(0, cIdx);
        if (cIdx >= word.length) {
          deleting = true;
          return setTimeout(tick, 1450);
        }
        return setTimeout(tick, 58);
      } else {
        cIdx--;
        textEl.textContent = word.slice(0, cIdx);
        if (cIdx <= 0) {
          deleting = false;
          pIdx = (pIdx + 1) % list.length;
          return setTimeout(tick, 280);
        }
        return setTimeout(tick, 32);
      }
    }
    tick();
  }

  /* ---------- 3. Floating 3D Phone Mockup Carousel ---------- */
  function initPhoneMockup() {
    const hero = document.getElementById("home");
    if (!hero || document.querySelector(".zb-phone-stage")) return;

    const slides = [
      { src: "images/love-byte-1.jpg", icon: "💖", title: "Love Byte", tagBn: "Google Play-তে প্রকাশিত", tagEn: "Live on Google Play" },
      { src: "images/islamic-byte-1.jpg", icon: "🌙", title: "Islamic Byte", tagBn: "Google Play-তে প্রকাশিত", tagEn: "Live on Google Play" },
      { src: "images/love-byte-2.jpg", icon: "✨", title: "Love Byte UI", tagBn: "মডার্ন ক্লিন ডিজাইন", tagEn: "Modern Clean Interface" },
      { src: "images/islamic-byte-2.jpg", icon: "📖", title: "Islamic Byte UI", tagBn: "প্রতিদিনের ইসলামিক সহায়ক", tagEn: "Daily Islamic Companion" }
    ];

    const stage = document.createElement("div");
    stage.className = "zb-phone-stage";
    stage.innerHTML = `
      <div class="zb-phone-frame">
        <div class="zb-phone-notch"></div>
        <div class="zb-phone-screen">
          ${slides
            .map(
              (s, i) => `
            <div class="zb-phone-slide ${i === 0 ? "is-active" : ""}">
              <div class="zb-phone-fallback">
                <div class="zb-pf-icon">${s.icon}</div>
                <div class="zb-pf-title">${s.title}</div>
                <div class="zb-pf-tag" data-bn="${s.tagBn}" data-en="${s.tagEn}">${isBangla() ? s.tagBn : s.tagEn}</div>
              </div>
              <img src="${s.src}" alt="${s.title}" loading="lazy" onerror="this.style.display='none'">
              <div class="zb-phone-caption">
                <strong>${s.title}</strong>
                <span data-bn="${s.tagBn}" data-en="${s.tagEn}">${isBangla() ? s.tagBn : s.tagEn}</span>
              </div>
            </div>`
            )
            .join("")}
        </div>
      </div>
      <div class="zb-phone-dots" role="tablist" aria-label="App previews">
        ${slides.map((_, i) => `<button type="button" class="zb-phone-dot ${i === 0 ? "is-active" : ""}" aria-label="Slide ${i + 1}"></button>`).join("")}
      </div>
    `;

    // Place cleanly inside hero grid as the visual column or replace existing right panel only if empty
    if (hero.children.length >= 2) {
      hero.appendChild(stage);
    } else {
      hero.appendChild(stage);
    }

    const slideEls = Array.from(stage.querySelectorAll(".zb-phone-slide"));
    const dotEls = Array.from(stage.querySelectorAll(".zb-phone-dot"));
    let active = 0;

    function go(idx) {
      active = (idx + slideEls.length) % slideEls.length;
      slideEls.forEach((el, i) => el.classList.toggle("is-active", i === active));
      dotEls.forEach((el, i) => el.classList.toggle("is-active", i === active));
    }

    dotEls.forEach((dot, i) => dot.addEventListener("click", () => go(i)));
    setInterval(() => {
      if (!document.body.classList.contains("zb-fx-off")) go(active + 1);
    }, 3400);
  }

  /* ---------- 4. Infinite Tech-Stack Marquee ---------- */
  function initTechMarquee() {
    const appsSection = document.getElementById("apps");
    if (!appsSection || document.querySelector(".zb-marquee-section")) return;

    const stack = [
      "Flutter",
      "Dart",
      "Firebase Firestore",
      "Cloudflare R2",
      "Python FastAPI",
      "SQLite Security",
      "HTML5 & CSS3",
      "JavaScript ES6+",
      "GitHub Actions",
      "Google Play Console",
      "Bilingual UI (বাংলা | EN)"
    ];

    const pills = [...stack, ...stack]
      .map((name) => `<span class="zb-tech-pill"><span class="zb-tech-dot"></span>${name}</span>`)
      .join("");

    const section = document.createElement("div");
    section.className = "zb-marquee-section";
    section.setAttribute("aria-label", "Technology Stack");
    section.innerHTML = `<div class="zb-marquee-track">${pills}</div>`;
    appsSection.parentNode.insertBefore(section, appsSection);
  }

  /* ---------- 5. Bento Grid Class Activation ---------- */
  function initBentoGrid() {
    const grid = document.getElementById("projectsGrid");
    if (grid) grid.classList.add("zb-bento");
  }

  /* ---------- 6. Smooth View / Hash Route Transitions ---------- */
  function initViewTransitions() {
    const views = ["homeView", "appDetailView", "serviceDetailView"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const animateVisible = () => {
      views.forEach((v) => {
        if (getComputedStyle(v).display !== "none") {
          v.classList.remove("zb-view-enter");
          void v.offsetWidth; // trigger reflow
          v.classList.add("zb-view-enter");
        }
      });
    };

    window.addEventListener("hashchange", () => setTimeout(animateVisible, 20));
  }

  /* ---------- Sync bilingual labels inside injected mockup ---------- */
  function syncLanguage() {
    const bn = isBangla();
    document.querySelectorAll(".zb-phone-stage [data-bn][data-en]").forEach((el) => {
      el.textContent = bn ? el.getAttribute("data-bn") : el.getAttribute("data-en");
    });
  }

  function boot() {
    initPreloader();
    initTypingHeadline();
    initPhoneMockup();
    initTechMarquee();
    initBentoGrid();
    initViewTransitions();

    const langBtn = document.getElementById("langToggle");
    if (langBtn) {
      langBtn.addEventListener("click", () => setTimeout(syncLanguage, 40));
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
