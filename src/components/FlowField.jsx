import { useEffect, useRef } from "react";

/* ═══════════════════════════════════════════════════════════════
   FlowField — a full-bleed WebGL fragment shader.
   Domain-warped fbm noise sliced into thin contour lines, tinted
   with the accent. Reacts to the pointer and to scroll, pauses
   when the hero leaves the viewport or the tab is hidden.
═══════════════════════════════════════════════════════════════ */

const VERT = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;

uniform vec2  u_res;
uniform float u_time;
uniform vec2  u_mouse;
uniform float u_scroll;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.03;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;

  vec2 p = uv * 1.45;
  p.y += u_scroll * 0.55;

  float t = u_time * 0.045;

  vec2 q = vec2(
    fbm(p + vec2(0.0, t)),
    fbm(p + vec2(5.2, 1.3) - t * 0.7)
  );
  vec2 r = vec2(
    fbm(p + 3.0 * q + vec2(1.7, 9.2) + t),
    fbm(p + 3.0 * q + vec2(8.3, 2.8) - t * 0.8)
  );

  float f = fbm(p + 2.6 * r);

  vec3 ink    = vec3(0.039, 0.039, 0.043);
  vec3 accent = vec3(1.000, 0.302, 0.110);

  vec3 col = ink + vec3(0.052, 0.049, 0.046) * f;

  // thin contour lines through the field
  float wave = sin(f * 17.0 + u_time * 0.22);
  float thin = smoothstep(0.84, 1.0, abs(wave));
  col += accent * thin * 0.50;

  // wider soft bands underneath
  float band = smoothstep(0.52, 0.94, f);
  col += accent * band * 0.10;

  // keep the edges dark so type stays readable
  float d = length(uv * vec2(1.0, 1.22));
  col *= smoothstep(1.30, 0.12, d);

  // pointer bloom
  vec2 m = (u_mouse - 0.5 * u_res) / u_res.y;
  float glow = 0.18 / (length(uv - m) * 3.0 + 0.34);
  col += accent * glow * 0.30;

  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl, type, source) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, source);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.warn("[FlowField] shader error:", gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

export default function FlowField() {
  const canvasRef = useRef(null);
  const hostRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: "low-power",
    });

    // No WebGL: leave the CSS fallback gradient in place.
    if (!gl) {
      host.dataset.fallback = "true";
      return;
    }

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn("[FlowField] link error:", gl.getProgramInfoLog(prog));
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    const aPos = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uMouse = gl.getUniformLocation(prog, "u_mouse");
    const uScroll = gl.getUniformLocation(prog, "u_scroll");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    let running = true;
    let elapsed = 0;
    let last = performance.now();
    const scale = reduce ? 0.5 : 0.72;

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(rect.width * dpr * scale));
      const h = Math.max(1, Math.round(rect.height * dpr * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      pointer.tx = w * 0.5;
      pointer.ty = h * 0.62;
      if (!pointer.x) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      }
    };

    const onMove = (e) => {
      const rect = host.getBoundingClientRect();
      pointer.tx = ((e.clientX - rect.left) / rect.width) * canvas.width;
      pointer.ty = (1 - (e.clientY - rect.top) / rect.height) * canvas.height;
    };

    const draw = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!reduce) elapsed += dt;

      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      const scrollNorm = Math.min(
        1,
        Math.max(0, window.scrollY / Math.max(1, window.innerHeight))
      );

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uMouse, pointer.x, pointer.y);
      gl.uniform1f(uScroll, scrollNorm);

      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (running && !reduce) raf = requestAnimationFrame(draw);
    };

    resize();
    raf = requestAnimationFrame(draw);

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });

    // Pause when the hero scrolls away or the tab is hidden.
    const io = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        if (visible && !running) {
          running = true;
          last = performance.now();
          raf = requestAnimationFrame(draw);
        } else if (!visible && running) {
          running = false;
          cancelAnimationFrame(raf);
        }
      },
      { threshold: 0 }
    );
    io.observe(host);

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running && !reduce) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      running = false;
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVisibility);
      io.disconnect();
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className="hero-bg"
      style={{
        background:
          "radial-gradient(90% 70% at 62% 40%, rgba(255,77,28,0.10), transparent 62%), radial-gradient(70% 60% at 20% 20%, rgba(237,232,225,0.05), transparent 60%)",
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
