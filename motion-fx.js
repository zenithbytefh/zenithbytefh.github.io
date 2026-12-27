/* =========================================================
   Zenith Byte FH — Premium Motion & FX Pack (Modular JS)
   Add before </body>: <script src="motion-fx.js"></script>
   ========================================================= */
(function () {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Aurora ambient orbs
  const aurora = document.createElement("div");
  aurora.className = "fx-aurora";
  aurora.innerHTML =
    '<div class="fx-orb fx-orb-1"></div>' +
    '<div class="fx-orb fx-orb-2"></div>' +
    '<div class="fx-orb fx-orb-3"></div>';
  document.body.prepend(aurora);

  // 2. Top neon scroll progress bar
  const progressBar = document.createElement("div");
  progressBar.className = "fx-scroll-progress";
  document.body.prepend(progressBar);

  function updateScrollProgress() {
    const scrollTop = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    progressBar.style.width = `${Math.min(100, (scrollTop / maxScroll) * 100)}%`;
  }
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  updateScrollProgress();

  // 3. Interactive Constellation / Particle Network Canvas
  if (!reducedMotion) {
    const canvas = document.createElement("canvas");
    canvas.id = "fx-particles";
    document.body.prepend(canvas);
    const ctx = canvas.getContext("2d");

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    const mouse = { x: -9999, y: -9999 };

    window.addEventListener("resize", () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });
    window.addEventListener("pointermove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }, { passive: true });
    window.addEventListener("pointerleave", () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    const count = Math.min(58, Math.max(24, Math.floor((w * h) / 22000)));
    const dots = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.48,
      vy: (Math.random() - 0.5) * 0.48,
      r: Math.random() * 1.8 + 1,
      c: Math.random() > 0.5 ? "56, 189, 248" : "16, 185, 129"
    }));

    function tick() {
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0 || d.x > w) d.vx *= -1;
        if (d.y < 0 || d.y > h) d.vy *= -1;

        // Subtle attraction/repel around pointer
        const dxm = d.x - mouse.x;
        const dym = d.y - mouse.y;
        const distM = Math.hypot(dxm, dym);
        if (distM < 120 && distM > 0) {
          d.x += (dxm / distM) * 0.85;
          d.y += (dym / distM) * 0.85;
        }

        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${d.c}, 0.72)`;
        ctx.fill();

        for (let j = i + 1; j < dots.length; j++) {
          const d2 = dots[j];
          const dist = Math.hypot(d.x - d2.x, d.y - d2.y);
          if (dist < 118) {
            ctx.beginPath();
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(d2.x, d2.y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - dist / 118) * 0.2})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(tick);
    }
    tick();
  }

  // 4. Scroll Reveal Observer
  const revealTargets = ".card, .stat-card, .founder-card, .sec-head, .detail-hero, .meta-box";
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("fx-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  function bindRevealsAndSpotlights() {
    document.querySelectorAll(revealTargets).forEach((el, idx) => {
      if (!el.classList.contains("fx-reveal")) {
        el.classList.add("fx-reveal");
        el.style.transitionDelay = `${(idx % 4) * 70}ms`;
        observer.observe(el);
      }
    });

    if (reducedMotion) return;

    document.querySelectorAll(".card, .stat-card, .founder-card").forEach((card) => {
      if (card.dataset.fxTilt === "1") return;
      card.dataset.fxTilt = "1";

      const spot = document.createElement("div");
      spot.className = "fx-spotlight";
      card.prepend(spot);

      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = e.clientX - r.left;
        const py = e.clientY - r.top;
        card.style.setProperty("--mx", `${px}px`);
        card.style.setProperty("--my", `${py}px`);

        // Gentle 3D tilt (desktop mouse only)
        if (e.pointerType === "mouse") {
          const rx = ((py / r.height) - 0.5) * -7;
          const ry = ((px / r.width) - 0.5) * 7;
          card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
        }
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  // Re-bind when dynamic cards/pages render (filters, language toggle, detail view)
  new MutationObserver(() => {
    clearTimeout(window.__fxTimer);
    window.__fxTimer = setTimeout(bindRevealsAndSpotlights, 80);
  }).observe(document.querySelector("main") || document.body, {
    childList: true,
    subtree: true
  });

  // 5. Animated Hero Stat Counters (e.g., 2+, 3+, 100%)
  function animateCounters() {
    if (reducedMotion) return;
    document.querySelectorAll(".stat-card strong").forEach((el) => {
      const raw = el.textContent.trim();
      const match = raw.match(/^(\d+)(.*)$/);
      if (!match) return;
      const target = parseInt(match[1], 10);
      const suffix = match[2] || "";
      const start = performance.now();
      const duration = 1100;

      function step(now) {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  bindRevealsAndSpotlights();
  animateCounters();
})();
