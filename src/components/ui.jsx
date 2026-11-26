import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { MARQUEE } from "../data";

const EASE = [0.16, 1, 0.3, 1];

/* ── fade + rise on scroll ──────────────────────────────────── */
export function Reveal({ children, delay = 0, y = 26, className, style }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      style={style}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.85, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/* ── text that slides up from behind a mask ─────────────────── */
export function MaskIn({ children, delay = 0, duration = 1, animate = false }) {
  const reduce = useReducedMotion();

  if (reduce) return <div className="reveal-mask">{children}</div>;

  // Observe the wrapper, not the hidden line: a child parked at y:115% sits
  // entirely outside its clipping mask, so an IntersectionObserver on it never
  // reports itself as visible and the reveal never fires.
  const line = {
    hidden: { y: "115%" },
    show: { y: "0%", transition: { duration, delay, ease: EASE } },
  };

  return (
    <motion.div
      className="reveal-mask"
      initial="hidden"
      {...(animate
        ? { animate: "show" }
        : { whileInView: "show", viewport: { once: true } })}
    >
      <motion.div style={{ willChange: "transform" }} variants={line}>
        {children}
      </motion.div>
    </motion.div>
  );
}

/* ── section heading ────────────────────────────────────────── */
export function SectionHead({ num, title, aside }) {
  return (
    <div className="head-row">
      <span className="num">{num}</span>
      <MaskIn duration={0.9}>
        <h2 className="title">{title}</h2>
      </MaskIn>
      <span className="fill" />
      {aside ? <span className="aside">{aside}</span> : null}
    </div>
  );
}

/* ── cursor: dot + trailing ring ────────────────────────────── */
export function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const d = dot.current;
    const r = ring.current;
    if (!d || !r) return;

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const pos = { ...target };
    let raf;
    let seen = false;

    const onMove = (e) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!seen) {
        seen = true;
        pos.x = e.clientX;
        pos.y = e.clientY;
      }
      d.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
    };

    const loop = () => {
      pos.x += (target.x - pos.x) * 0.14;
      pos.y += (target.y - pos.y) * 0.14;
      r.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    loop();

    const onOver = (e) => {
      const hit = e.target.closest?.("a, button, [data-cursor]");
      document.body.classList.toggle("is-hover", Boolean(hit));
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
    };
  }, []);

  return (
    <>
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
      <div ref={ring} className="cursor-ring" aria-hidden="true" />
    </>
  );
}

/* ── preloader: counter, then the panel lifts ───────────────── */
export function Preloader({ onDone }) {
  const [pct, setPct] = useState(0);
  const [gone, setGone] = useState(false);
  const reduce = useReducedMotion();

  // reduced motion: skip the count entirely
  useEffect(() => {
    if (reduce) onDone?.();
  }, [reduce, onDone]);

  useEffect(() => {
    if (reduce) return;

    let value = 0;
    const tick = () => {
      // ease toward 100 with a little jitter so it feels like loading
      value += Math.max(1.4, (100 - value) * 0.09);
      if (value >= 99.6) {
        value = 100;
        setPct(100);
        window.setTimeout(() => {
          setGone(true);
          onDone?.();
        }, 260);
        return;
      }
      setPct(Math.round(value));
      window.setTimeout(tick, 26);
    };
    const id = window.setTimeout(tick, 120);
    return () => window.clearTimeout(id);
  }, [reduce, onDone]);

  if (gone || reduce) return null;

  return (
    <motion.div
      className="preloader"
      initial={{ y: 0 }}
      animate={pct === 100 ? { y: "-100%" } : { y: 0 }}
      transition={{ duration: 0.9, ease: EASE }}
    >
      <div className="meta mono">
        <span>Apoorv Verma — portfolio</span>
        <span>Rev. 2026</span>
      </div>
      <div className="count">
        <span>{String(pct).padStart(3, "0")}</span>
        <span className="mono" style={{ color: "var(--accent)", paddingBottom: 12 }}>
          %
        </span>
      </div>
      <div className="mono" style={{ color: "var(--dimmer)", marginTop: 14 }}>
        {pct < 40
          ? "initialising renderer"
          : pct < 75
          ? "compiling shaders"
          : "ready"}
      </div>
      <div className="bar">
        <span style={{ width: `${pct}%`, transition: "width .18s linear" }} />
      </div>
    </motion.div>
  );
}

/* ── infinite type marquee ──────────────────────────────────── */
export function Marquee({ items = MARQUEE, reverse = false, speed = 38 }) {
  const row = [...items, ...items];
  return (
    <div className={`marquee${reverse ? " rev" : ""}`} aria-hidden="true">
      <div className="marquee-track" style={{ animationDuration: `${speed}s` }}>
        {row.map((item, i) => (
          <span className="marquee-item" key={`${item}-${i}`}>
            {item}
            <span className="dot">◆</span>
          </span>
        ))}
      </div>
    </div>
  );
}
