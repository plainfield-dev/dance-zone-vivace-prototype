/**
 * Dance zone VIVACE — Full-Page Ambient Floating Botanical Petals & Leaves
 * Lightweight 60fps Canvas rendering translucent white petals, gleaming silver mist,
 * and subtle eucalyptus leaves that drift calmly and respond gently to scroll speed.
 */
(function () {
  "use strict";

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  if (prefersReduced) return;

  const canvas = document.getElementById("botanical-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let particles = [];
  let rafId = null;
  let lastScrollY = window.scrollY;
  let scrollBoost = 0;

  // Monochrome + Silver + Soft Botanical palette (Zero gold)
  const PALETTE = [
    {
      fill: "rgba(255, 255, 255, 0.72)",
      stroke: "rgba(205, 211, 218, 0.55)",
      type: "petal",
    },
    {
      fill: "rgba(226, 230, 235, 0.62)",
      stroke: "rgba(170, 177, 186, 0.45)",
      type: "petal",
    },
    {
      fill: "rgba(156, 174, 165, 0.44)",
      stroke: "rgba(91, 107, 97, 0.34)",
      type: "leaf",
    },
    {
      fill: "rgba(240, 243, 247, 0.68)",
      stroke: "rgba(190, 196, 206, 0.5)",
      type: "spark",
    },
  ];

  function createParticle(randomY) {
    const style = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    const isMobile = width <= 768;
    const baseSize = isMobile ? 5.5 + Math.random() * 6.5 : 7 + Math.random() * 9;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -24 - Math.random() * 60,
      size: baseSize,
      vx: -0.18 + Math.random() * 0.46,
      vy: 0.34 + Math.random() * 0.56,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.015,
      swayAmp: 0.35 + Math.random() * 0.65,
      swayFreq: 0.007 + Math.random() * 0.011,
      phase: Math.random() * Math.PI * 2,
      tilt: Math.random() * Math.PI,
      tiltSpeed: 0.012 + Math.random() * 0.018,
      style: style,
    };
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = width <= 768 ? 14 : 22;
    if (particles.length !== targetCount) {
      particles = Array.from({ length: targetCount }, function () {
        return createParticle(true);
      });
    }
  }

  function drawPetal(p) {
    const s = p.size;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.72);
    ctx.bezierCurveTo(s * 0.65, -s * 0.48, s * 0.72, s * 0.45, 0, s * 0.85);
    ctx.bezierCurveTo(-s * 0.72, s * 0.45, -s * 0.65, -s * 0.48, 0, -s * 0.72);
    ctx.closePath();
    ctx.fillStyle = p.style.fill;
    ctx.fill();
    ctx.strokeStyle = p.style.stroke;
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }

  function drawLeaf(p) {
    const s = p.size;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.56, -s * 0.18, 0, s);
    ctx.quadraticCurveTo(-s * 0.56, -s * 0.18, 0, -s);
    ctx.closePath();
    ctx.fillStyle = p.style.fill;
    ctx.fill();
    ctx.strokeStyle = p.style.stroke;
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }

  function drawSpark(p) {
    const s = p.size * 0.55;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(0, 0, s, 0);
    ctx.quadraticCurveTo(0, 0, 0, s);
    ctx.quadraticCurveTo(0, 0, -s, 0);
    ctx.quadraticCurveTo(0, 0, 0, -s);
    ctx.closePath();
    ctx.fillStyle = p.style.fill;
    ctx.fill();
  }

  let tick = 0;
  const heroFrame = document.querySelector(".hero-photo-frame");

  function render() {
    tick += 1;
    ctx.clearRect(0, 0, width, height);

    // Smooth decay of scroll breeze boost
    scrollBoost *= 0.92;

    // Clip out .hero-photo-frame so zero sparkles/petals overlap the hero photo
    ctx.save();
    if (heroFrame) {
      const rect = heroFrame.getBoundingClientRect();
      if (
        rect.width > 0 &&
        rect.height > 0 &&
        rect.bottom > 0 &&
        rect.top < height &&
        rect.right > 0 &&
        rect.left < width
      ) {
        ctx.beginPath();
        ctx.rect(0, 0, width, height);
        ctx.rect(rect.left, rect.top, rect.width, rect.height);
        ctx.clip("evenodd");
      }
    }

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.angle += p.spin;
      p.tilt += p.tiltSpeed;
      p.x += p.vx + Math.sin(tick * p.swayFreq + p.phase) * p.swayAmp;
      p.y += p.vy + scrollBoost * 0.25;

      if (p.y > height + 36) {
        particles[i] = createParticle(false);
        continue;
      }
      if (p.x > width + 36) p.x = -24;
      if (p.x < -36) p.x = width + 24;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.scale(1, 0.55 + Math.abs(Math.cos(p.tilt)) * 0.45);

      if (p.style.type === "petal") {
        drawPetal(p);
      } else if (p.style.type === "leaf") {
        drawLeaf(p);
      } else {
        drawSpark(p);
      }
      ctx.restore();
    }

    ctx.restore();

    rafId = window.requestAnimationFrame(render);
  }

  window.addEventListener(
    "scroll",
    function () {
      const delta = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      scrollBoost = Math.min(8, scrollBoost + delta * 0.04);
    },
    { passive: true }
  );

  window.addEventListener("resize", resize, { passive: true });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else if (!rafId) {
      rafId = window.requestAnimationFrame(render);
    }
  });

  resize();
  rafId = window.requestAnimationFrame(render);
})();
