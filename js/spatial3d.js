/**
 * Dance zone VIVACE — 3D Spatial Tilt Cards, Magnetic Buttons,
 * Custom Silver Ring Cursor (Desktop fine pointer), and Tactile Press Ripples
 */
(function () {
  "use strict";

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const isFinePointer = window.matchMedia("(pointer: fine)").matches;

  if (!prefersReduced && isFinePointer) {
    // 1. 3D Perspective Tilt + Specular Silver Glare
    document.querySelectorAll("[data-tilt]").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        const rect = card.getBoundingClientRect();
        const rx = (e.clientX - rect.left) / rect.width - 0.5;
        const ry = (e.clientY - rect.top) / rect.height - 0.5;
        const rotY = (rx * 9).toFixed(2);
        const rotX = (-ry * 8).toFixed(2);
        card.style.transform =
          "perspective(1000px) rotateX(" +
          rotX +
          "deg) rotateY(" +
          rotY +
          "deg) scale3d(1.015, 1.015, 1.015)";
        card.style.setProperty("--glare-x", ((rx + 0.5) * 100).toFixed(1) + "%");
        card.style.setProperty("--glare-y", ((ry + 0.5) * 100).toFixed(1) + "%");
      });

      card.addEventListener("pointerleave", function () {
        card.style.transform = "";
      });
    });

    // 2. Magnetic Tactile Buttons
    document.querySelectorAll(".btn, .sound-toggle").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
        btn.style.transform =
          "translate3d(" + dx.toFixed(1) + "px, " + dy.toFixed(1) + "px, 0)";
      });
      btn.addEventListener("pointerleave", function () {
        btn.style.transform = "";
      });
    });

    // 3. Delicate Silver Ring Custom Cursor
    const cursor = document.getElementById("silver-cursor");
    if (cursor) {
      let cx = -100;
      let cy = -100;
      let tx = -100;
      let ty = -100;

      window.addEventListener(
        "pointermove",
        function (e) {
          tx = e.clientX;
          ty = e.clientY;
          cursor.classList.add("is-active");
        },
        { passive: true }
      );

      document.addEventListener("pointerleave", function () {
        cursor.classList.remove("is-active");
      });

      document.querySelectorAll("a, button, [data-tilt]").forEach(function (el) {
        el.addEventListener("pointerenter", function () {
          cursor.classList.add("is-hover");
        });
        el.addEventListener("pointerleave", function () {
          cursor.classList.remove("is-hover");
        });
      });

      function renderCursor() {
        cx += (tx - cx) * 0.18;
        cy += (ty - cy) * 0.18;
        cursor.style.transform =
          "translate3d(" + cx.toFixed(1) + "px, " + cy.toFixed(1) + "px, 0)";
        window.requestAnimationFrame(renderCursor);
      }
      window.requestAnimationFrame(renderCursor);
    }
  }

  // 4. Tactile Press Ripple on Interactive Controls (Mobile & Desktop)
  if (!prefersReduced) {
    document
      .querySelectorAll(".btn, .mobile-fixed-cta__line, .faq-trigger, .light-pill")
      .forEach(function (el) {
        el.addEventListener("pointerdown", function (e) {
          const rect = el.getBoundingClientRect();
          const ripple = document.createElement("span");
          ripple.className = "tactile-ripple";
          ripple.style.left = e.clientX - rect.left + "px";
          ripple.style.top = e.clientY - rect.top + "px";
          el.appendChild(ripple);
          window.setTimeout(function () {
            ripple.remove();
          }, 620);
        });
      });
  }
})();
