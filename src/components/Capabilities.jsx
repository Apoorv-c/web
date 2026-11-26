import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { CAPABILITIES } from "../data";
import { SectionHead } from "./ui";

function Card({ item }) {
  return (
    <article className="cap-card">
      <span className="n">{item.n}</span>
      <h3>{item.title}</h3>
      <p>{item.body}</p>
      <div className="items">
        {item.items.map((t) => (
          <span className="chip" key={t}>
            {t}
          </span>
        ))}
      </div>
    </article>
  );
}

export default function Capabilities() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [dist, setDist] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 899px)");
    const apply = () => setNarrow(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (narrow) return;
    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      const pad = window.innerWidth * 0.04;
      setDist(Math.max(0, track.scrollWidth - window.innerWidth + pad));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [narrow]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const rawX = useTransform(scrollYProgress, [0, 1], [0, -dist]);
  const x = useSpring(rawX, { stiffness: 110, damping: 26, mass: 0.35 });
  const hintScale = useTransform(scrollYProgress, [0, 1], [0.02, 1]);

  return (
    <section
      className={narrow ? "section track-section" : "track-section"}
      id="stack"
      ref={sectionRef}
      style={narrow ? undefined : { height: `calc(100svh + ${dist}px)` }}
    >
      {narrow ? (
        <div className="shell">
          <SectionHead num="02" title="What I work with" aside="05 areas" />
          <div style={{ display: "grid", gap: 12 }}>
            {CAPABILITIES.map((c) => (
              <Card item={c} key={c.n} />
            ))}
          </div>
        </div>
      ) : (
        <div className="track-sticky">
          <div className="shell" style={{ marginBottom: 34 }}>
            <SectionHead num="02" title="What I work with" aside="scroll →" />
          </div>

          <motion.div className="track" ref={trackRef} style={{ x: reduce ? 0 : x }}>
            {CAPABILITIES.map((c) => (
              <Card item={c} key={c.n} />
            ))}
          </motion.div>

          <div className="cap-track-hint mono" style={{ fontSize: 9 }}>
            <span>01</span>
            <span className="line">
              <motion.span style={{ scaleX: hintScale, display: "block", height: "100%" }} />
            </span>
            <span>05</span>
          </div>
        </div>
      )}
    </section>
  );
}
