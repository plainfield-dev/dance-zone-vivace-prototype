/**
 * Dance zone VIVACE — Synthesized Web Audio Tactile Sound (Initial OFF, 1-Tap Toggle)
 * Zero external audio files; airy silver pentatonic harp tones.
 */
(function () {
  "use strict";

  let ctx = null;
  let enabled = false;
  const NOTES = [659.25, 739.99, 880.0, 987.77, 1174.66];

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function playTone(freq, duration, gainPeak) {
    if (!enabled) return;
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const overtone = audio.createOscillator();
    const gain = audio.createGain();
    const overGain = audio.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak || 0.04, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (duration || 0.28));

    overGain.gain.setValueAtTime(0.22, now);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + (duration || 0.28) + 0.02);
    overtone.stop(now + (duration || 0.28) + 0.02);
  }

  const api = {
    click: function () {
      playTone(NOTES[2], 0.16, 0.032);
    },
    chime: function (index) {
      playTone(NOTES[(index || 0) % NOTES.length], 0.34, 0.038);
    },
    chord: function () {
      playTone(NOTES[0], 0.45, 0.03);
      window.setTimeout(function () {
        playTone(NOTES[2], 0.45, 0.028);
      }, 65);
      window.setTimeout(function () {
        playTone(NOTES[4], 0.52, 0.024);
      }, 130);
    },
  };

  window.vivaceSound = api;

  const toggleBtn = document.getElementById("sound-toggle");
  function syncButton() {
    if (!toggleBtn) return;
    toggleBtn.classList.toggle("is-on", enabled);
    toggleBtn.setAttribute("aria-pressed", String(enabled));
    const label = toggleBtn.querySelector(".sound-toggle__label");
    if (label) label.textContent = enabled ? "SOUND ON" : "SOUND OFF";
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      enabled = !enabled;
      syncButton();
      if (enabled) {
        ensureContext();
        api.chord();
      }
    });
    syncButton();
  }

  document
    .querySelectorAll(".btn, .mobile-fixed-cta__line, .faq-trigger")
    .forEach(function (el, idx) {
      el.addEventListener("click", function () {
        api.chime(idx);
      });
    });
})();
