/* =========================================================
   Zenith Byte FH — পড়াশোনার কর্নার (Study Corner Logic)
   File: study-corner.js
   Shows the last 15 days of tasks filtered by class & subject.
   ========================================================= */
(() => {
  "use strict";

  const DAYS_WINDOW = 15;
  const DONE_KEY = "zb_study_done_v1";

  const CLASS_GROUPS = [
    {
      id: "6-8",
      labelBn: "ক্লাস ৬ষ্ঠ - ৮ম",
      labelEn: "Class 6 - 8",
      subjects: ["ইংরেজি", "বিজ্ঞান", "গণিত", "আইসিটি"]
    },
    {
      id: "9-10",
      labelBn: "ক্লাস ৯ম - ১০ম",
      labelEn: "Class 9 - 10",
      subjects: ["ইংরেজি", "বিজ্ঞান", "গণিত", "আইসিটি", "পদার্থ বিজ্ঞান", "রসায়ন বিজ্ঞান", "উচ্চতর গণিত"]
    },
    {
      id: "11-12",
      labelBn: "ক্লাস ১১শ - ১২শ",
      labelEn: "Class 11 - 12",
      subjects: ["ইংরেজি", "আইসিটি", "পদার্থ বিজ্ঞান", "রসায়ন বিজ্ঞান", "উচ্চতর গণিত"]
    }
  ];

  const isBangla = () => {
    const toggle = document.getElementById("langToggle");
    if (toggle) return /EN/i.test(toggle.textContent || "");
    return (document.documentElement.lang || "bn").startsWith("bn");
  };

  const escapeHtml = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const safeUrl = (url) => {
    const val = String(url || "").trim();
    if (!val) return "";
    return /^https?:\/\//i.test(val) ? val : "";
  };

  const parseDateOnly = (iso) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "").trim());
    if (!m) return null;
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  };

  const todayMidnight = () => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  };

  const daysAgo = (iso) => {
    const d = parseDateOnly(iso);
    if (!d) return Infinity;
    const diffMs = todayMidnight().getTime() - d.getTime();
    return Math.floor(diffMs / 86400000);
  };

  const formatDate = (iso) => {
    const d = parseDateOnly(iso);
    if (!d) return escapeHtml(iso);
    const monthsBn = ["জানু", "ফেব্রু", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টে", "অক্টো", "নভে", "ডিসে"];
    const monthsEn = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return isBangla()
      ? `${d.getDate()} ${monthsBn[d.getMonth()]} ${d.getFullYear()}`
      : `${d.getDate()} ${monthsEn[d.getMonth()]} ${d.getFullYear()}`;
  };

  const normalizeSubject = (s) => String(s || "").trim().replace(/গনিত/g, "গণিত");

  const getDoneSet = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(DONE_KEY) || "[]");
      return new Set(Array.isArray(raw) ? raw : []);
    } catch {
      return new Set();
    }
  };

  const saveDoneSet = (set) => {
    try {
      localStorage.setItem(DONE_KEY, JSON.stringify(Array.from(set)));
    } catch {}
  };

  const taskKey = (t) => `${t.date}|${t.group}|${t.classLabel || ""}|${normalizeSubject(t.subject)}|${t.title}`;

  let activeGroup = "6-8";
  let activeSubject = "ALL";
  let sectionEl = null;

  function getFilteredTasks() {
    const all = Array.isArray(window.STUDY_TASKS) ? window.STUDY_TASKS : [];
    return all
      .filter((t) => {
        const age = daysAgo(t.date);
        return age >= 0 && age < DAYS_WINDOW;
      })
      .filter((t) => t.group === activeGroup)
      .filter((t) => activeSubject === "ALL" || normalizeSubject(t.subject) === normalizeSubject(activeSubject))
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  }

  function render() {
    if (!sectionEl) return;
    const bn = isBangla();
    const doneSet = getDoneSet();
    const groupObj = CLASS_GROUPS.find((g) => g.id === activeGroup) || CLASS_GROUPS[0];
    const tasks = getFilteredTasks();
    const doneCount = tasks.filter((t) => doneSet.has(taskKey(t))).length;

    sectionEl.querySelector(".sc-eyebrow").textContent = bn ? "দৈনিক পড়াশোনার কর্নার" : "Daily Study Corner";
    sectionEl.querySelector(".sc-title-main").textContent = bn ? "প্রতিদিনের পড়া ও অনুশীলন টাস্ক" : "Daily Study Tasks & Practice";
    sectionEl.querySelector(".sc-sub").textContent = bn
      ? "ক্লাস ও বিষয় বেছে নিয়ে গত ১৫ দিনের সব টাস্ক দেখুন এবং শেষ হলে 'সম্পন্ন' হিসেবে টিক দিন।"
      : "Pick a class group and subject to view the last 15 days of study tasks and mark them done.";
    sectionEl.querySelector(".sc-window-badge").textContent = bn ? "🗓️ গত ১৫ দিনের টাস্ক" : "🗓️ Last 15 Days";

    // Group tabs
    const groupsWrap = sectionEl.querySelector(".sc-groups");
    groupsWrap.innerHTML = CLASS_GROUPS.map(
      (g) => `<button type="button" class="sc-group-btn ${g.id === activeGroup ? "is-active" : ""}" data-group="${g.id}">
        ${bn ? g.labelBn : g.labelEn}
      </button>`
    ).join("");
    groupsWrap.querySelectorAll(".sc-group-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeGroup = btn.getAttribute("data-group");
        activeSubject = "ALL";
        render();
      });
    });

    // Subject filter pills
    const subWrap = sectionEl.querySelector(".sc-subjects");
    const allLabel = bn ? "সব বিষয়" : "All Subjects";
    subWrap.innerHTML = [
      `<button type="button" class="sc-subject-btn ${activeSubject === "ALL" ? "is-active" : ""}" data-sub="ALL">${allLabel}</button>`,
      ...groupObj.subjects.map(
        (sub) => `<button type="button" class="sc-subject-btn ${normalizeSubject(activeSubject) === normalizeSubject(sub) ? "is-active" : ""}" data-sub="${escapeHtml(sub)}">${escapeHtml(sub)}</button>`
      )
    ].join("");
    subWrap.querySelectorAll(".sc-subject-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSubject = btn.getAttribute("data-sub");
        render();
      });
    });

    // Summary bar
    const summary = sectionEl.querySelector(".sc-summary");
    summary.innerHTML = bn
      ? `<span>মোট টাস্ক: <strong>${tasks.length}</strong> টি | আপনার সম্পন্ন: <strong>${doneCount}</strong> টি</span><span>সাবজেক্ট: <strong>${activeSubject === "ALL" ? "সব বিষয়" : escapeHtml(activeSubject)}</strong></span>`
      : `<span>Tasks: <strong>${tasks.length}</strong> | Completed: <strong>${doneCount}</strong></span><span>Subject: <strong>${activeSubject === "ALL" ? "All" : escapeHtml(activeSubject)}</strong></span>`;

    // Task cards
    const grid = sectionEl.querySelector(".sc-grid");
    if (!tasks.length) {
      grid.innerHTML = `<div class="sc-empty">${
        bn
          ? "গত ১৫ দিনে এই বিষয়ে এখনো কোনো টাস্ক যুক্ত করা হয়নি। নতুন টাস্ক আপলোড হলে এখানে দেখা যাবে।"
          : "No tasks posted for this subject in the last 15 days yet."
      }</div>`;
      return;
    }

    grid.innerHTML = tasks
      .map((t) => {
        const key = taskKey(t);
        const done = doneSet.has(key);
        const isToday = daysAgo(t.date) === 0;
        const link = safeUrl(t.link);
        return `
          <article class="sc-card ${done ? "is-done" : ""}">
            <div class="sc-card-top">
              <div class="sc-tag-row">
                <span class="sc-pill">${escapeHtml(normalizeSubject(t.subject))}</span>
                ${t.classLabel ? `<span class="sc-pill is-class">${escapeHtml(t.classLabel)}</span>` : ""}
                ${isToday ? `<span class="sc-pill is-today">${bn ? "আজকের টাস্ক" : "Today"}</span>` : ""}
              </div>
              <span class="sc-date">${formatDate(t.date)}</span>
            </div>
            <h3 class="sc-title">${escapeHtml(t.title)}</h3>
            <p class="sc-desc">${escapeHtml(t.task)}</p>
            <div class="sc-actions">
              <button type="button" class="sc-done-btn" data-key="${escapeHtml(key)}">
                ${done ? (bn ? "✓ সম্পন্ন হয়েছে" : "✓ Completed") : (bn ? "○ সম্পন্ন চিহ্ন দিন" : "○ Mark Done")}
              </button>
              ${link ? `<a class="sc-link-btn" href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">${bn ? "রিসোর্স খুলুন →" : "Open Resource →"}</a>` : ""}
            </div>
          </article>`;
      })
      .join("");

    grid.querySelectorAll(".sc-done-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.getAttribute("data-key");
        const set = getDoneSet();
        if (set.has(k)) set.delete(k);
        else set.add(k);
        saveDoneSet(set);
        render();
      });
    });
  }

  function addNavLink() {
    const nav = document.getElementById("navLinks");
    if (!nav || nav.querySelector('a[href="#study-corner"]')) return;
    const a = document.createElement("a");
    a.href = "#study-corner";
    a.setAttribute("data-nav", "section");
    a.setAttribute("data-bn", "পড়াশোনা");
    a.setAttribute("data-en", "Study");
    a.textContent = isBangla() ? "পড়াশোনা" : "Study";
    const contactLink = nav.querySelector('a[href="#contact"]');
    if (contactLink) nav.insertBefore(a, contactLink);
    else nav.appendChild(a);
  }

  function init() {
    if (document.getElementById("study-corner")) return;
    const anchor = document.getElementById("faq") || document.getElementById("contact") || document.querySelector("footer");
    if (!anchor) return;

    sectionEl = document.createElement("section");
    sectionEl.id = "study-corner";
    sectionEl.className = "container";
    sectionEl.innerHTML = `
      <div class="sc-head">
        <div>
          <div class="sc-eyebrow"></div>
          <h2 class="sc-title-main"></h2>
          <p class="sc-sub"></p>
        </div>
        <div class="sc-window-badge"></div>
      </div>
      <div class="sc-groups" role="tablist"></div>
      <div class="sc-subjects"></div>
      <div class="sc-summary"></div>
      <div class="sc-grid"></div>
    `;
    anchor.parentNode.insertBefore(sectionEl, anchor);

    addNavLink();
    render();

    const langBtn = document.getElementById("langToggle");
    if (langBtn) {
      langBtn.addEventListener("click", () => setTimeout(render, 50));
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
