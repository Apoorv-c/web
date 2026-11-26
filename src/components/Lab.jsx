import { useEffect, useMemo, useRef, useState } from "react";

/* ═══════════════════════════════════════════════════════════════
   Lab — a genuine 2 → H → 1 neural network trained in the browser.
   Real forward/backward passes, Adam, and a live decision boundary
   rasterised from the model's own predictions every frame.
═══════════════════════════════════════════════════════════════ */

const PLOT = 512;
const GRID = 72;
const N = 260;

/* ── dataset generators (all normalised into [-1, 1]) ────────── */
function gaussian() {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function normalise(points) {
  let max = 0;
  for (const p of points) max = Math.max(max, Math.abs(p.x), Math.abs(p.y));
  const s = 0.92 / (max || 1);
  return points.map((p) => ({ x: p.x * s, y: p.y * s, y0: p.y0 }));
}

function makeData(kind, n = N) {
  const pts = [];
  const noise = 0.1;
  if (kind === "moons") {
    const half = n / 2;
    for (let i = 0; i < half; i++) {
      const t = (Math.PI * i) / (half - 1);
      pts.push({
        x: Math.cos(t) + gaussian() * noise,
        y: Math.sin(t) + gaussian() * noise,
        y0: 0,
      });
      pts.push({
        x: 1 - Math.cos(t) + gaussian() * noise,
        y: 0.5 - Math.sin(t) + gaussian() * noise,
        y0: 1,
      });
    }
    return normalise(pts);
  }
  if (kind === "circles") {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const inner = i % 2 === 0;
      const r = inner ? 0.34 : 0.95;
      pts.push({
        x: Math.cos(a) * r + gaussian() * noise * 0.6,
        y: Math.sin(a) * r + gaussian() * noise * 0.6,
        y0: inner ? 0 : 1,
      });
    }
    return normalise(pts);
  }
  if (kind === "xor") {
    for (let i = 0; i < n; i++) {
      const sx = Math.random() < 0.5 ? -1 : 1;
      const sy = Math.random() < 0.5 ? -1 : 1;
      pts.push({
        x: sx * 0.6 + gaussian() * noise,
        y: sy * 0.6 + gaussian() * noise,
        y0: sx * sy > 0 ? 0 : 1,
      });
    }
    return normalise(pts);
  }
  // spiral
  const half = n / 2;
  for (let c = 0; c < 2; c++) {
    for (let i = 0; i < half; i++) {
      const r = (i / half) * 1.0;
      const t = r * 3.4 + c * Math.PI;
      pts.push({
        x: r * Math.cos(t) + gaussian() * 0.045,
        y: r * Math.sin(t) + gaussian() * 0.045,
        y0: c,
      });
    }
  }
  return normalise(pts);
}

/* ── tiny MLP with Adam ─────────────────────────────────────── */
class MLP {
  constructor(hidden) {
    this.h = hidden;
    const s1 = Math.sqrt(2 / 2);
    const s2 = Math.sqrt(2 / hidden);
    this.W1 = new Float64Array(hidden * 2);
    for (let i = 0; i < this.W1.length; i++) this.W1[i] = gaussian() * s1;
    this.b1 = new Float64Array(hidden);
    this.W2 = new Float64Array(hidden);
    for (let i = 0; i < hidden; i++) this.W2[i] = gaussian() * s2;
    this.b2 = 0;

    // gradient accumulators
    this.gW1 = new Float64Array(hidden * 2);
    this.gb1 = new Float64Array(hidden);
    this.gW2 = new Float64Array(hidden);
    this.gb2 = 0;

    // Adam state
    this.mW1 = new Float64Array(hidden * 2);
    this.vW1 = new Float64Array(hidden * 2);
    this.mb1 = new Float64Array(hidden);
    this.vb1 = new Float64Array(hidden);
    this.mW2 = new Float64Array(hidden);
    this.vW2 = new Float64Array(hidden);
    this.mb2 = 0;
    this.vb2 = 0;
    this.t = 0;
    this.a = new Float64Array(hidden);
  }

  forward(x, y) {
    const h = this.h;
    const a = this.a;
    for (let j = 0; j < h; j++) {
      a[j] = Math.tanh(this.W1[j * 2] * x + this.W1[j * 2 + 1] * y + this.b1[j]);
    }
    let z = this.b2;
    for (let j = 0; j < h; j++) z += this.W2[j] * a[j];
    return { a, p: 1 / (1 + Math.exp(-z)) };
  }

  predict(x, y) {
    return this.forward(x, y).p;
  }

  zeroGrad() {
    this.gW1.fill(0);
    this.gb1.fill(0);
    this.gW2.fill(0);
    this.gb2 = 0;
  }

  accumulate(x, y, target) {
    const { a, p } = this.forward(x, y);
    const dz = p - target; // sigmoid + BCE
    this.gb2 += dz;
    for (let j = 0; j < this.h; j++) {
      this.gW2[j] += dz * a[j];
      const dh = dz * this.W2[j] * (1 - a[j] * a[j]);
      this.gb1[j] += dh;
      this.gW1[j * 2] += dh * x;
      this.gW1[j * 2 + 1] += dh * y;
    }
    return -(
      target * Math.log(p + 1e-9) +
      (1 - target) * Math.log(1 - p + 1e-9)
    );
  }

  step(lr) {
    this.t += 1;
    const b1 = 0.9;
    const b2 = 0.999;
    const eps = 1e-8;
    const bc1 = 1 - Math.pow(b1, this.t);
    const bc2 = 1 - Math.pow(b2, this.t);

    const apply = (W, G, M, V, len, scalar) => {
      for (let i = 0; i < len; i++) {
        const g = scalar ? G : G[i];
        M[i] = b1 * M[i] + (1 - b1) * g;
        V[i] = b2 * V[i] + (1 - b2) * g * g;
        const mHat = M[i] / bc1;
        const vHat = V[i] / bc2;
        W[i] -= (lr * mHat) / (Math.sqrt(vHat) + eps);
      }
    };

    apply(this.W1, this.gW1, this.mW1, this.vW1, this.W1.length, false);
    apply(this.b1, this.gb1, this.mb1, this.vb1, this.h, false);
    apply(this.W2, this.gW2, this.mW2, this.vW2, this.h, false);

    this.mb2 = b1 * this.mb2 + (1 - b1) * this.gb2;
    this.vb2 = b2 * this.vb2 + (1 - b2) * this.gb2 * this.gb2;
    this.b2 -= (lr * (this.mb2 / bc1)) / (Math.sqrt(this.vb2 / bc2) + eps);

    this.zeroGrad();
  }
}

const DATASETS = [
  { id: "moons", label: "Moons" },
  { id: "circles", label: "Circles" },
  { id: "xor", label: "XOR" },
  { id: "spiral", label: "Spiral" },
];

const RATES = [
  { v: 0.003, label: "0.003" },
  { v: 0.01, label: "0.01" },
  { v: 0.03, label: "0.03" },
];

export default function Lab() {
  const [dataset, setDataset] = useState("moons");
  const [hidden, setHidden] = useState(10);
  const [rate, setRate] = useState(0.01);
  const [playing, setPlaying] = useState(true);
  const [epoch, setEpoch] = useState(0);
  const [loss, setLoss] = useState(0.69);
  const [acc, setAcc] = useState(0.5);
  const [runSeed, setRunSeed] = useState(0);

  const plotRef = useRef(null);
  const lossRef = useRef(null);
  const rateRef = useRef(rate);
  const playRef = useRef(playing);

  rateRef.current = rate;
  playRef.current = playing;

  const data = useMemo(() => makeData(dataset), [dataset]);

  useEffect(() => {
    const plot = plotRef.current;
    const lossCanvas = lossRef.current;
    if (!plot || !lossCanvas) return;

    const ctx = plot.getContext("2d");
    if (!ctx) return;
    const lctx = lossCanvas.getContext("2d");
    if (!lctx) return;

    // low-res buffer that the boundary is written into
    const off = document.createElement("canvas");
    off.width = GRID;
    off.height = GRID;
    const offCtx = off.getContext("2d");
    if (!offCtx) return;

    const img = offCtx.createImageData(GRID, GRID);
    const net = new MLP(hidden);
    const history = [];
    let localEpoch = 0;
    let raf = 0;
    let alive = true;

    const ACCENT = [255, 77, 28];
    const BONE = [237, 232, 225];

    const toScreen = (v) => PLOT * 0.5 + v * PLOT * 0.46;

    const drawBoundary = () => {
      const d = img.data;
      const span = 2.1; // covers a little beyond [-1,1]
      for (let gy = 0; gy < GRID; gy++) {
        const wy = -((gy + 0.5) / GRID - 0.5) * span * 2;
        for (let gx = 0; gx < GRID; gx++) {
          const wx = ((gx + 0.5) / GRID - 0.5) * span * 2;
          const p = net.predict(wx, -wy);
          const conf = Math.abs(p - 0.5) * 2;
          const i = (gy * GRID + gx) * 4;
          // class-1 side warms toward bone, class-0 stays dark
          const t = Math.min(1, conf) * 0.20;
          const base = p > 0.5 ? 1 : 0;
          d[i] = 11 + (BONE[0] - 11) * t * base;
          d[i + 1] = 11 + (BONE[1] - 11) * t * base;
          d[i + 2] = 13 + (BONE[2] - 13) * t * base;
          d[i + 3] = 255;

          // bright contour right at p = 0.5
          if (conf < 0.055) {
            const k = 1 - conf / 0.055;
            d[i] = d[i] * (1 - k) + ACCENT[0] * k;
            d[i + 1] = d[i + 1] * (1 - k) + ACCENT[1] * k;
            d[i + 2] = d[i + 2] * (1 - k) + ACCENT[2] * k;
          }
        }
      }
      offCtx.putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(off, 0, 0, PLOT, PLOT);
    };

    const drawPoints = () => {
      for (const pt of data) {
        const x = toScreen(pt.x);
        const y = toScreen(-pt.y);
        ctx.beginPath();
        ctx.arc(x, y, pt.y0 === 1 ? 4.2 : 3.6, 0, Math.PI * 2);
        if (pt.y0 === 1) {
          ctx.fillStyle = "rgba(237,232,225,0.95)";
          ctx.fill();
        } else {
          ctx.fillStyle = "#0a0a0b";
          ctx.fill();
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = "rgba(237,232,225,0.55)";
          ctx.stroke();
        }
      }
    };

    const drawGrid = () => {
      ctx.strokeStyle = "rgba(237,232,225,0.07)";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 8; i++) {
        const p = (PLOT / 8) * i + 0.5;
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, PLOT);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(PLOT, p);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(237,232,225,0.16)";
      ctx.beginPath();
      ctx.moveTo(PLOT / 2 + 0.5, 0);
      ctx.lineTo(PLOT / 2 + 0.5, PLOT);
      ctx.moveTo(0, PLOT / 2 + 0.5);
      ctx.lineTo(PLOT, PLOT / 2 + 0.5);
      ctx.stroke();
    };

    const drawLoss = () => {
      const w = lossCanvas.width;
      const h = lossCanvas.height;
      lctx.clearRect(0, 0, w, h);
      lctx.fillStyle = "#08080a";
      lctx.fillRect(0, 0, w, h);
      if (history.length < 2) return;

      const max = Math.max(...history);
      const min = Math.min(...history);
      const range = Math.max(1e-6, max - min);
      lctx.beginPath();
      history.forEach((v, i) => {
        const x = (i / (history.length - 1)) * w;
        const y = h - 3 - ((v - min) / range) * (h - 8);
        if (i === 0) lctx.moveTo(x, y);
        else lctx.lineTo(x, y);
      });
      lctx.strokeStyle = "#ff4d1c";
      lctx.lineWidth = 1.6;
      lctx.stroke();

      lctx.lineTo(w, h);
      lctx.lineTo(0, h);
      lctx.closePath();
      lctx.fillStyle = "rgba(255,77,28,0.14)";
      lctx.fill();
    };

    let drawn = 0;

    const frame = () => {
      if (!alive) return;

      let lastLoss = history[history.length - 1] ?? 0.7;

      if (playRef.current && localEpoch < 8000) {
        // two full-batch steps per frame
        for (let s = 0; s < 2; s++) {
          let l = 0;
          for (const pt of data) l += net.accumulate(pt.x, pt.y, pt.y0);
          net.step(rateRef.current);
          lastLoss = l / data.length;
        }
        localEpoch += 2;
        history.push(lastLoss);
        if (history.length > 240) history.shift();
      }

      drawBoundary();
      drawGrid();
      drawPoints();

      drawn++;
      if (drawn % 5 === 0) {
        let correct = 0;
        for (const pt of data) {
          const p = net.predict(pt.x, pt.y);
          if ((p > 0.5 ? 1 : 0) === pt.y0) correct++;
        }
        setEpoch(localEpoch);
        setLoss(lastLoss);
        setAcc(correct / data.length);
        drawLoss();
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, [dataset, hidden, data, runSeed]);

  const gridStyle = {
    backgroundImage:
      "linear-gradient(rgba(237,232,225,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(237,232,225,0.055) 1px, transparent 1px)",
    backgroundSize: "24px 24px",
  };

  return (
    <div className="lab-grid">
      <div className="lab-cell">
        <div className="lab-head">
          <span className="mono" style={{ color: "var(--dim)" }}>
            decision_boundary.live
          </span>
          <span className="mono" style={{ color: "var(--accent)" }}>
            {playing ? "● training" : "◆ paused"}
          </span>
        </div>

        <div className="lab-plot" style={gridStyle}>
          <canvas ref={plotRef} width={PLOT} height={PLOT} />
          <div className="legend">
            <span className="mono" style={{ color: "var(--dimmer)", fontSize: 9 }}>
              <i style={{ background: "var(--bone)" }} />
              class A
            </span>
            <span className="mono" style={{ color: "var(--dimmer)", fontSize: 9 }}>
              <i style={{ border: "1px solid var(--bone)", background: "transparent" }} />
              class B
            </span>
          </div>
        </div>

        <div className="lab-controls" role="group" aria-label="Dataset">
          {DATASETS.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`seg${dataset === d.id ? " on" : ""}`}
              onClick={() => {
                setDataset(d.id);
                setEpoch(0);
                setLoss(0.69);
                setAcc(0.5);
                setPlaying(true);
                setRunSeed((s) => s + 1);
              }}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <div className="lab-cell">
        <div className="lab-head">
          <span className="mono" style={{ color: "var(--dim)" }}>
            model.config
          </span>
          <span className="mono" style={{ color: "var(--dimmer)" }}>
            2 → {hidden} → 1
          </span>
        </div>

        <div className="lab-stat">
          <span className="k">Epoch</span>
          <span className="v">{epoch}</span>
        </div>
        <div className="lab-stat">
          <span className="k">BCE loss</span>
          <span className="v">{loss.toFixed(4)}</span>
        </div>
        <div className="lab-stat">
          <span className="k">Accuracy</span>
          <span className="v" style={{ color: acc > 0.9 ? "var(--accent)" : "var(--bone)" }}>
            {(acc * 100).toFixed(1)}%
          </span>
        </div>

        <div style={{ marginTop: 16 }}>
          <div className="lab-head" style={{ marginBottom: 4 }}>
            <span className="mono" style={{ color: "var(--dimmer)", fontSize: 9 }}>
              hidden units
            </span>
            <span className="mono" style={{ color: "var(--bone)", fontSize: 10 }}>
              {hidden}
            </span>
          </div>
          <input
            className="lab-slider"
            type="range"
            min="2"
            max="16"
            step="1"
            value={hidden}
            aria-label="Hidden units"
            onChange={(e) => {
              setHidden(Number(e.target.value));
              setEpoch(0);
              setPlaying(true);
              setRunSeed((s) => s + 1);
            }}
          />
        </div>

        <div style={{ marginTop: 12 }}>
          <div className="lab-head" style={{ marginBottom: 4 }}>
            <span className="mono" style={{ color: "var(--dimmer)", fontSize: 9 }}>
              learning rate
            </span>
          </div>
          <div className="lab-controls" role="group" aria-label="Learning rate">
            {RATES.map((r) => (
              <button
                key={r.label}
                type="button"
                className={`seg${rate === r.v ? " on" : ""}`}
                onClick={() => setRate(r.v)}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <canvas ref={lossRef} className="loss-canvas" width={560} height={72} />
        <div className="mono" style={{ color: "var(--dimmer)", fontSize: 9, marginTop: 6 }}>
          loss over epochs
        </div>

        <div className="lab-controls" style={{ marginTop: 14 }}>
          <button
            type="button"
            className="seg"
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? "Pause" : "Resume"}
          </button>
          <button
            type="button"
            className="seg"
            onClick={() => {
              setEpoch(0);
              setLoss(0.69);
              setAcc(0.5);
              setPlaying(true);
              setRunSeed((s) => s + 1);
            }}
          >
            Re-initialise
          </button>
        </div>
      </div>
    </div>
  );
}
