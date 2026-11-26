import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { ME } from "../data";
import FlowField from "./FlowField";

const EASE = [0.16, 1, 0.3, 1];

export default function Hero() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "16%"]);
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, reduce ? 1 : 0]);

  const line = (text, delay, cls) => (
    <span className="line">
      <motion.span
        className={cls}
        initial={reduce ? false : { y: "112%" }}
        animate={{ y: "0%" }}
        transition={{ duration: 1.15, delay, ease: EASE }}
      >
        {text}
      </motion.span>
    </span>
  );

  return (
    <section className="hero" id="top" ref={ref}>
      <FlowField />

      <div className="shell hero-top">
        <motion.div
          className="hero-eyebrow mono"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9 }}
        >
          <b>{ME.role}</b>
          <div style={{ marginTop: 6, color: "var(--dimmer)" }}>{ME.location}</div>
        </motion.div>

        <motion.div
          className="mono"
          style={{ color: "var(--dimmer)", textAlign: "right" }}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 1.05 }}
        >
          Portfolio
          <br />
          <span style={{ color: "var(--accent)" }}>2026 — rev.02</span>
        </motion.div>
      </div>

      <motion.div className="shell hero-grid" style={{ y, opacity: fade }}>
        <h1>
          {line(ME.first, 0.95)}
          <span className="line">
            <motion.span
              initial={reduce ? false : { y: "112%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 1.15, delay: 1.08, ease: EASE }}
            >
              {ME.last}
              <span className="swap">.</span>
            </motion.span>
          </span>
        </h1>
      </motion.div>

      <div className="shell hero-bottom">
        <motion.p
          className="hero-blurb"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 1.25 }}
        >
          <b>Machine learning, systems, and the interfaces in between.</b> {ME.blurb}
        </motion.p>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 1.35 }}
        >
          <div className="hero-status">
            <i />
            {ME.status}
          </div>
          <div style={{ display: "flex", gap: 16, marginTop: 14 }}>
            <a href="#work" className="mono" style={{ color: "var(--bone)" }}>
              ↓ Selected work
            </a>
            <a href={ME.resume} className="mono" style={{ color: "var(--dim)" }}>
              Résumé
            </a>
          </div>
        </motion.div>

        <motion.div
          className="hero-scroll"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.5 }}
        >
          <span className="mono" style={{ letterSpacing: "0.24em", fontSize: 9 }}>
            scroll
          </span>
          <span className="tick" />
        </motion.div>
      </div>
    </section>
  );
}
