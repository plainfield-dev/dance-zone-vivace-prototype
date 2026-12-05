/**
 * Dance zone VIVACE — Refined Interactive Motion & UX
 * Handles: scroll progress hairline, header shadow, mobile menu drawer,
 * smooth scroll, staggered scroll-triggered reveals, and FAQ accordions.
 */

(function () {
  "use strict";

  const header = document.querySelector(".site-header");
  const progressBar = document.getElementById("scroll-progress-bar");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // 1. Header shadow + top scroll progress hairline (rAF throttled)
  let scrollTicking = false;

  function handleScrollFrame() {
    scrollTicking = false;
    const scrollY = window.scrollY;

    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 12);
    }

    if (progressBar && !prefersReducedMotion) {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, scrollY / scrollable)) : 0;
      progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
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

  // 3. Smooth scrolling with fixed header offset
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
      window.scrollTo({
        top: Math.max(0, top),
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  });

  // 4. Staggered Scroll-Reveal (IntersectionObserver, once-only)
  const staggerContainers = document.querySelectorAll(
    ".reason-duo, .pricing-grid, .flow-steps, .instructors-grid, .access-grid"
  );
  staggerContainers.forEach(function (container) {
    const items = container.querySelectorAll(":scope > .reveal");
    items.forEach(function (item, index) {
      item.style.setProperty("--reveal-delay", index * 130 + "ms");
    });
  });

  const revealElements = document.querySelectorAll(".reveal");
  if (
    !prefersReducedMotion &&
    "IntersectionObserver" in window &&
    revealElements.length > 0
  ) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: "0px 0px -10% 0px",
        threshold: 0.12,
      }
    );

    revealElements.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealElements.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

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
