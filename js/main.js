/**
 * Dance zone VIVACE — Two-Layer Motion & Interactive UX
 * Handles: gleaming silver scroll progress bar, live scroll parallax,
 * header state, mobile menu drawer, smooth anchor scroll,
 * staggered curtain-mask scroll reveals, and accessible FAQ accordions.
 */

(function () {
  "use strict";

  const header = document.querySelector(".site-header");
  const progressBar = document.getElementById("scroll-progress-bar");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const openingCurtain = document.getElementById("opening-curtain");
  const openingBpm = document.getElementById("opening-bpm");
  const transitionVeil = document.getElementById("transition-veil");
  const ghostNums = document.querySelectorAll(".section-num-bg");
  const heroPhotoFrame = document.querySelector(".hero-photo-frame");
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // 0A. Theatrical Opening Curtain (~1.45s, skippable, auto-skipped on hash links)
  if (openingCurtain) {
    function dismissCurtain() {
      openingCurtain.classList.add("is-done");
    }

    if (prefersReducedMotion || window.location.hash) {
      dismissCurtain();
    } else {
      openingCurtain.addEventListener("click", dismissCurtain, { once: true });
      const bpmStart = performance.now();
      const bpmDur = 980;
      function stepBpm(now) {
        const t = Math.min(1, (now - bpmStart) / bpmDur);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = String(Math.round(eased * 120)).padStart(3, "0");
        if (openingBpm) openingBpm.textContent = val + " BPM — VIVACE";
        if (t < 1) {
          window.requestAnimationFrame(stepBpm);
        } else {
          window.setTimeout(dismissCurtain, 260);
        }
      }
      window.requestAnimationFrame(stepBpm);
      // Failsafe dismissal
      window.setTimeout(dismissCurtain, 1750);
    }
  }

  // 0B. Split-Char Heading Animation (preserves aria-label for accessibility)
  if (!prefersReducedMotion) {
    document.querySelectorAll(".split-chars").forEach(function (el) {
      if (el.dataset.splitDone) return;
      el.dataset.splitDone = "true";
      const raw = el.textContent.trim();
      el.setAttribute("aria-label", raw);
      const frag = document.createDocumentFragment();
      let idx = 0;
      Array.from(raw).forEach(function (ch) {
        const span = document.createElement("span");
        span.className = "split-char";
        span.setAttribute("aria-hidden", "true");
        span.textContent = ch === " " ? "\u00A0" : ch;
        span.style.setProperty("--char-delay", idx * 45 + "ms");
        frag.appendChild(span);
        idx += 1;
      });
      el.textContent = "";
      el.appendChild(frag);
    });
  }

  // 1. Header shadow + gleaming silver progress bar + live scroll parallax (rAF)
  let scrollTicking = false;

  function handleScrollFrame() {
    scrollTicking = false;
    const scrollY = window.scrollY;
    const vh = window.innerHeight;

    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 12);
    }

    if (prefersReducedMotion) return;

    if (progressBar) {
      const scrollable = document.documentElement.scrollHeight - vh;
      const ratio =
        scrollable > 0 ? Math.min(1, Math.max(0, scrollY / scrollable)) : 0;
      progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }

    // Gentle parallax drift on Hero photo frame while near top
    if (heroPhotoFrame && scrollY < vh * 1.2) {
      const heroShift = Math.min(28, scrollY * 0.045);
      heroPhotoFrame.style.transform =
        "translate3d(0, " + heroShift.toFixed(1) + "px, 0)";
    }

    // Organic parallax drift on oversized section ghost numerals (01-09)
    for (let i = 0; i < ghostNums.length; i++) {
      const el = ghostNums[i];
      const rect = el.getBoundingClientRect();
      if (rect.bottom > -80 && rect.top < vh + 80) {
        const centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        const shiftY = centerOffset * -28;
        el.style.transform = "translate3d(0, " + shiftY.toFixed(1) + "px, 0)";
      }
    }
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(handleScrollFrame);
      }
    },
    { passive: true }
  );
  handleScrollFrame();

  // 2. Mobile navigation drawer
  function setDrawerState(isOpen) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "メニューを閉じる" : "メニューを開く"
    );
    mobileDrawer.classList.toggle("is-open", isOpen);
    mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", function () {
      const currentlyOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setDrawerState(!currentlyOpen);
    });

    mobileDrawer.querySelectorAll("a[href^='#']").forEach(function (link) {
      link.addEventListener("click", function () {
        setDrawerState(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && mobileDrawer.classList.contains("is-open")) {
        setDrawerState(false);
        menuToggle.focus();
      }
    });
  }

  // 3. Smooth scrolling with fixed header offset + subtle silver transition veil
  document.querySelectorAll("a[href^='#']").forEach(function (anchor) {
    anchor.addEventListener("click", function (event) {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();
      const headerHeight = header ? header.offsetHeight : 0;
      const top =
        targetEl.getBoundingClientRect().top + window.scrollY - headerHeight;

      if (transitionVeil && !prefersReducedMotion) {
        transitionVeil.classList.add("is-active");
        window.setTimeout(function () {
          window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
          revealHashTarget(targetId);
          window.setTimeout(function () {
            transitionVeil.classList.remove("is-active");
          }, 120);
        }, 210);
      } else {
        window.scrollTo({
          top: Math.max(0, top),
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
        revealHashTarget(targetId);
      }
    });
  });

  // 4. Staggered Curtain-Mask & Glide Scroll-Reveal (IntersectionObserver)
  const staggerContainers = document.querySelectorAll(
    ".reason-duo, .pricing-grid, .schedule-grid, .flow-steps, .instructors-grid, .events-grid, .access-grid"
  );
  staggerContainers.forEach(function (container) {
    const items = container.querySelectorAll(":scope > .reveal");
    items.forEach(function (item, index) {
      item.style.setProperty("--reveal-delay", index * 150 + "ms");
    });
  });

  const revealElements = document.querySelectorAll(".reveal");
  let revealObserver = null;

  if (
    !prefersReducedMotion &&
    "IntersectionObserver" in window &&
    revealElements.length > 0
  ) {
    revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: "0px 0px -8% 0px",
        threshold: 0.1,
      }
    );

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealElements.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  // Immediately reveal target section when landing directly via hash link (e.g. LINE Rich Menu)
  function revealHashTarget(hashStr) {
    if (!hashStr || hashStr === "#") return;
    let targetEl = null;
    try {
      targetEl = document.querySelector(hashStr);
    } catch (e) {
      return;
    }
    if (!targetEl) return;

    const revealsInside = targetEl.querySelectorAll(".reveal");
    revealsInside.forEach(function (el) {
      el.style.setProperty("--reveal-delay", "0ms");
      el.classList.add("is-visible");
      if (revealObserver) revealObserver.unobserve(el);
    });
    if (targetEl.classList.contains("reveal")) {
      targetEl.classList.add("is-visible");
      if (revealObserver) revealObserver.unobserve(targetEl);
    }
  }

  if (window.location.hash) {
    revealHashTarget(window.location.hash);
    window.setTimeout(function () {
      const targetEl = document.querySelector(window.location.hash);
      if (targetEl) {
        const headerHeight = header ? header.offsetHeight : 0;
        const top =
          targetEl.getBoundingClientRect().top + window.scrollY - headerHeight;
        window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
      }
    }, 60);
  }

  window.addEventListener("hashchange", function () {
    revealHashTarget(window.location.hash);
  });

  // 5. Accessible FAQ Accordion
  const faqTriggers = document.querySelectorAll(".faq-trigger");
  faqTriggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      const panelId = trigger.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;

      const isExpanded = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", String(!isExpanded));

      if (!isExpanded) {
        panel.style.maxHeight = panel.scrollHeight + "px";
      } else {
        panel.style.maxHeight = "0px";
      }
    });
  });
})();
