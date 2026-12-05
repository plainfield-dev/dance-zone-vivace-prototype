/**
 * Dance zone VIVACE — Illuminated Manifesto, Tabular Metric Count-Up,
 * Studio Ambient Light Switcher (zero filter on photos), and Cinema Metronome Pendulum
 */
(function () {
  "use strict";

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  // 1. Scroll-Scrubbed Illuminated Manifesto
  const manifesto = document.getElementById("manifesto-stage");
  const phrases = manifesto
    ? Array.from(manifesto.querySelectorAll(".manifesto__phrase"))
    : [];
  const manifestoBar = manifesto
    ? manifesto.querySelector(".manifesto__meter-fill")
    : null;

  if (manifesto && phrases.length) {
    if (prefersReduced) {
      phrases.forEach(function (p) {
        p.classList.add("is-lit");
      });
    } else {
      let curP = 0;
      let rafId = null;

      function updateManifesto() {
        const rect = manifesto.getBoundingClientRect();
        const total = Math.max(1, manifesto.offsetHeight - window.innerHeight);
        const tgtP = clamp(-rect.top / total, 0, 1);
        curP += (tgtP - curP) * 0.14;

        if (manifestoBar) {
          manifestoBar.style.transform = "scaleX(" + curP.toFixed(4) + ")";
        }

        const count = phrases.length;
        phrases.forEach(function (el, idx) {
          const start = idx / count;
          const end = (idx + 0.85) / count;
          const local = clamp((curP - start) / Math.max(0.01, end - start), 0, 1);
          const opacity = 0.16 + local * 0.84;
          const blur = (1 - local) * 1.4;
          el.style.opacity = opacity.toFixed(3);
          el.style.filter = blur > 0.05 ? "blur(" + blur.toFixed(2) + "px)" : "none";
          el.classList.toggle("is-lit", local > 0.65);
        });

        rafId = window.requestAnimationFrame(updateManifesto);
      }

      rafId = window.requestAnimationFrame(updateManifesto);

      document.addEventListener("visibilitychange", function () {
        if (document.hidden && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        } else if (!document.hidden && !rafId) {
          rafId = window.requestAnimationFrame(updateManifesto);
        }
      });
    }
  }

  // 2. Animated Tabular Metric Count-Up (40分 / 0円 / 2分 / 2,250円)
  const counters = Array.from(document.querySelectorAll("[data-count-to]"));
  if (counters.length) {
    function runCount(el) {
      if (el.dataset.counted) return;
      el.dataset.counted = "true";
      const target = parseInt(el.dataset.countTo || "0", 10);
      const comma = el.dataset.countComma === "true";

      if (prefersReduced || target === 0) {
        el.textContent = comma ? target.toLocaleString("ja-JP") : String(target);
        return;
      }

      const dur = 1150;
      const start = performance.now();
      function step(now) {
        const t = clamp((now - start) / dur, 0, 1);
        const eased = 1 - Math.pow(1 - t, 4);
        const val = Math.round(eased * target);
        el.textContent = comma ? val.toLocaleString("ja-JP") : String(val);
        if (t < 1) window.requestAnimationFrame(step);
      }
      window.requestAnimationFrame(step);
    }

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              runCount(entry.target);
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      counters.forEach(function (el) {
        io.observe(el);
      });
    } else {
      counters.forEach(runCount);
    }
  }

  // 3. Studio Light Mode Switcher (Ambient bar tone only — ZERO filter on photos)
  const switcher = document.getElementById("studio-light-switcher");
  const lightBar = document.getElementById("studio-light-bar");
  const moodCaption = document.getElementById("studio-mood-caption");

  const MOODS = {
    morning: "10:00 — 柔らかな朝の自然光が白と木目のフロアを満たす時間。",
    silver: "14:00 — 澄んだ白銀の明かりと鏡の奥行きが最も冴える時間。",
    evening: "19:00 — モールテックスの陰影と静かな照明に包まれる大人の時間。",
  };

  if (switcher && lightBar) {
    const buttons = Array.from(switcher.querySelectorAll("[data-mood]"));
    buttons.forEach(function (btn, idx) {
      btn.addEventListener("click", function () {
        const key = btn.dataset.mood || "silver";
        buttons.forEach(function (b) {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        lightBar.dataset.activeMood = key;
        if (moodCaption && MOODS[key]) {
          moodCaption.textContent = MOODS[key];
        }
        if (window.vivaceSound) window.vivaceSound.chime(idx + 1);
      });
    });
  }

  // 4. Live Cinema Metronome Pendulum Sync
  const pendulum = document.querySelector(".cinema-hud__pendulum");
  if (pendulum && !prefersReduced) {
    window.addEventListener(
      "scroll",
      function () {
        const angle = Math.sin(window.scrollY * 0.008) * 26;
        pendulum.style.transform = "rotate(" + angle.toFixed(1) + "deg)";
      },
      { passive: true }
    );
  }
})();
