/**
 * Dance zone VIVACE — Sticky 4-Act Scroll Cinema & Horizontal Kinetic Filmstrip
 */
(function () {
  "use strict";

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function rangeProgress(p, start, end) {
    return clamp((p - start) / Math.max(0.0001, end - start), 0, 1);
  }

  const cinemaSection = document.getElementById("cinema-story");
  const acts = cinemaSection
    ? Array.from(cinemaSection.querySelectorAll(".cinema-act"))
    : [];
  const dots = cinemaSection
    ? Array.from(cinemaSection.querySelectorAll(".cinema-nav__dot"))
    : [];
  const progressFill = cinemaSection
    ? cinemaSection.querySelector(".cinema-progress__fill")
    : null;
  const bpmReadout = cinemaSection
    ? cinemaSection.querySelector("[data-cinema-bpm]")
    : null;
  const kineticWord = cinemaSection
    ? cinemaSection.querySelector(".cinema-kinetic-word")
    : null;

  const filmstripSection = document.getElementById("filmstrip-gallery");
  const filmstripTrack = filmstripSection
    ? filmstripSection.querySelector(".filmstrip__track")
    : null;
  const filmstripBgType = filmstripSection
    ? filmstripSection.querySelector(".filmstrip__bg-type")
    : null;

  if (prefersReduced) {
    if (acts[0]) acts[0].classList.add("is-active");
    return;
  }

  let currentP = 0;
  let targetP = 0;
  let currentFilmP = 0;
  let targetFilmP = 0;
  let lastActIndex = -1;
  let rafId = null;

  function computeTargets() {
    if (cinemaSection) {
      const rect = cinemaSection.getBoundingClientRect();
      const total = Math.max(1, cinemaSection.offsetHeight - window.innerHeight);
      targetP = clamp(-rect.top / total, 0, 1);
    }

    if (filmstripSection && filmstripTrack && window.innerWidth > 768) {
      const rect = filmstripSection.getBoundingClientRect();
      const total = Math.max(
        1,
        filmstripSection.offsetHeight - window.innerHeight
      );
      targetFilmP = clamp(-rect.top / total, 0, 1);
    }
  }

  function applyCinema(p) {
    if (!cinemaSection || acts.length < 4) return;

    if (progressFill) {
      progressFill.style.transform = "scaleY(" + p.toFixed(4) + ")";
    }
    if (bpmReadout) {
      bpmReadout.textContent = String(Math.round(88 + p * 40));
    }
    if (kineticWord) {
      const shiftX = (0.5 - p) * 26;
      kineticWord.style.transform =
        "translate3d(" + shiftX.toFixed(2) + "%, -50%, 0)";
    }

    const actIndex = Math.min(3, Math.floor(p * 4));
    if (actIndex !== lastActIndex) {
      lastActIndex = actIndex;
      dots.forEach(function (dot, idx) {
        dot.classList.toggle("is-active", idx === actIndex);
      });
    }

    const bounds = [
      [0.0, 0.25],
      [0.25, 0.5],
      [0.5, 0.75],
      [0.75, 1.0],
    ];

    acts.forEach(function (act, idx) {
      const s = bounds[idx][0];
      const e = bounds[idx][1];
      const local = rangeProgress(p, s, e);

      const enter = idx === 0 ? 1 : rangeProgress(p, s - 0.05, s + 0.07);
      const exit = idx === 3 ? 1 : 1 - rangeProgress(p, e - 0.05, e + 0.05);
      const opacity = clamp(Math.min(enter, exit), 0, 1);

      act.style.opacity = opacity.toFixed(3);
      act.style.pointerEvents = opacity > 0.35 ? "auto" : "none";

      const frame = act.querySelector(".cinema-act__frame");
      const text = act.querySelector(".cinema-act__copy");

      if (frame) {
        if (idx === 0) {
          const scale = 0.9 + local * 0.14;
          const rotY = -5 + local * 7;
          frame.style.transform =
            "perspective(1200px) scale(" +
            scale.toFixed(3) +
            ") rotateY(" +
            rotY.toFixed(2) +
            "deg)";
        } else if (idx === 1) {
          const scale = 1.18 - local * 0.16;
          const rot = -3 + local * 3;
          frame.style.transform =
            "perspective(1200px) scale(" +
            scale.toFixed(3) +
            ") rotate(" +
            rot.toFixed(2) +
            "deg)";
        } else if (idx === 2) {
          const scale = 0.92 + local * 0.13;
          const rotY = 6 - local * 10;
          frame.style.transform =
            "perspective(1200px) scale(" +
            scale.toFixed(3) +
            ") rotateY(" +
            rotY.toFixed(2) +
            "deg)";
        } else if (idx === 3) {
          const scale = 0.84 + local * 0.18;
          frame.style.transform = "scale(" + scale.toFixed(3) + ")";
        }
      }

      if (text) {
        const ty = (1 - enter) * 32 - (1 - exit) * 26;
        text.style.transform = "translate3d(0, " + ty.toFixed(1) + "px, 0)";
      }
    });
  }

  function applyFilmstrip(fp) {
    if (!filmstripTrack) return;
    if (window.innerWidth <= 768) {
      filmstripTrack.style.transform = "";
      return;
    }
    const maxX = Math.max(0, filmstripTrack.scrollWidth - window.innerWidth + 100);
    const tx = -fp * maxX;
    const velocity = (targetFilmP - currentFilmP) * 16;
    const skew = clamp(velocity, -4, 4);
    filmstripTrack.style.transform =
      "translate3d(" +
      tx.toFixed(1) +
      "px, 0, 0) skewX(" +
      skew.toFixed(2) +
      "deg)";

    if (filmstripBgType) {
      const bgShift = (fp - 0.5) * 22;
      filmstripBgType.style.transform =
        "translate3d(" + bgShift.toFixed(2) + "%, -50%, 0)";
    }
  }

  function tick() {
    computeTargets();
    currentP += (targetP - currentP) * 0.12;
    currentFilmP += (targetFilmP - currentFilmP) * 0.11;

    applyCinema(currentP);
    applyFilmstrip(currentFilmP);

    rafId = window.requestAnimationFrame(tick);
  }

  dots.forEach(function (dot, idx) {
    dot.addEventListener("click", function () {
      if (!cinemaSection) return;
      const total = Math.max(1, cinemaSection.offsetHeight - window.innerHeight);
      const top = cinemaSection.offsetTop + (idx * 0.25 + 0.06) * total;
      window.scrollTo({ top: top, behavior: "smooth" });
      if (window.vivaceSound) window.vivaceSound.chime(idx);
    });
  });

  rafId = window.requestAnimationFrame(tick);

  document.addEventListener("visibilitychange", function () {
    if (document.hidden && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !rafId) {
      rafId = window.requestAnimationFrame(tick);
    }
  });
})();
