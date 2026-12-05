/**
 * Dance zone VIVACE — Real-Time Custom GLSL WebGL Silver Stage
 * Subtle liquid silver light waves reacting to scroll & pointer (low-power, mobile-tuned).
 */
(function () {
  "use strict";

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  if (prefersReduced) return;

  const canvas = document.getElementById("webgl-stage");
  if (!canvas) return;

  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
  if (!gl) return;

  const vertSrc =
    "attribute vec2 a_pos; varying vec2 v_uv; void main(){ v_uv = a_pos * 0.5 + 0.5; gl_Position = vec4(a_pos, 0.0, 1.0); }";

  const fragSrc = `
    precision mediump float;
    varying vec2 v_uv;
    uniform float u_time;
    uniform float u_scroll;
    uniform float u_velocity;
    uniform vec2 u_mouse;
    uniform vec2 u_res;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
        f.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float amp = 0.5;
      for (int i = 0; i < 4; i++) {
        v += amp * noise(p);
        p = p * 2.04 + vec2(1.7, 9.2);
        amp *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 uv = v_uv;
      float aspect = u_res.x / max(u_res.y, 1.0);
      vec2 p = vec2(uv.x * aspect, uv.y);

      float t = u_time * 0.22;
      float scrollShift = u_scroll * 1.5;
      float surge = clamp(u_velocity, 0.0, 1.0);

      vec2 q = vec2(
        fbm(p * 1.8 + vec2(t, scrollShift * 0.45)),
        fbm(p * 1.8 + vec2(5.2 - t * 0.7, 1.3 + scrollShift * 0.35))
      );
      float silk = fbm(p * (2.3 + surge * 0.4) + 2.2 * q + vec2(t * 0.4, -t * 0.3));

      vec2 m = vec2(u_mouse.x * aspect, 1.0 - u_mouse.y);
      float dist = length(p - m);
      float glow = exp(-dist * 3.4) * (0.32 + surge * 0.14);

      vec3 silver = vec3(0.88, 0.90, 0.92);
      vec3 mist   = vec3(0.76, 0.79, 0.82);

      float crest = smoothstep(0.42, 0.85, silk);
      vec3 col = mix(mist, silver, smoothstep(0.3, 0.8, q.x));

      float alpha = clamp(crest * (0.22 + surge * 0.12) + glow, 0.0, 0.38);
      gl_FragColor = vec4(col, alpha);
    }
  `;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
  }

  const vs = compile(gl.VERTEX_SHADER, vertSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  );

  const locPos = gl.getAttribLocation(prog, "a_pos");
  gl.enableVertexAttribArray(locPos);
  gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

  const uTime = gl.getUniformLocation(prog, "u_time");
  const uScroll = gl.getUniformLocation(prog, "u_scroll");
  const uVelocity = gl.getUniformLocation(prog, "u_velocity");
  const uMouse = gl.getUniformLocation(prog, "u_mouse");
  const uRes = gl.getUniformLocation(prog, "u_res");

  let mouseX = 0.5;
  let mouseY = 0.45;
  let targetMX = 0.5;
  let targetMY = 0.45;
  let lastY = window.scrollY;
  let velocity = 0;
  let rafId = null;
  const start = performance.now();

  function resize() {
    const scale = window.innerWidth <= 768 ? 0.42 : 0.6;
    canvas.width = Math.max(1, Math.floor(window.innerWidth * scale));
    canvas.height = Math.max(1, Math.floor(window.innerHeight * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function frame(now) {
    mouseX += (targetMX - mouseX) * 0.06;
    mouseY += (targetMY - mouseY) * 0.06;

    const dy = Math.abs(window.scrollY - lastY);
    lastY = window.scrollY;
    velocity = Math.min(1.0, velocity * 0.9 + dy * 0.012);

    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    gl.uniform1f(uTime, (now - start) * 0.001);
    gl.uniform1f(uScroll, window.scrollY / maxScroll);
    gl.uniform1f(uVelocity, velocity);
    gl.uniform2f(uMouse, mouseX, mouseY);
    gl.uniform2f(uRes, canvas.width, canvas.height);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    rafId = window.requestAnimationFrame(frame);
  }

  window.addEventListener(
    "pointermove",
    function (e) {
      targetMX = e.clientX / Math.max(1, window.innerWidth);
      targetMY = e.clientY / Math.max(1, window.innerHeight);
    },
    { passive: true }
  );

  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !rafId) {
      rafId = window.requestAnimationFrame(frame);
    }
  });

  resize();
  rafId = window.requestAnimationFrame(frame);
})();
