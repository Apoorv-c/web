import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { NAV, ME } from "../data";

export default function Nav() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    mass: 0.3,
  });

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <motion.div className="nav-progress" style={{ scaleX: progress }} />

      <header className={`nav${solid ? " solid" : ""}`}>
        <div className="nav-inner shell">
          <a href="#top" className="brand" aria-label="Home">
            <span className="mark">AV</span>
            <span>
              {ME.first} <span style={{ color: "var(--dim)" }}>{ME.last}</span>
            </span>
          </a>

          <nav className="nav-links" aria-label="Sections">
            {NAV.map((item) => (
              <a key={item.id} href={`#${item.id}`} className="nav-link">
                {item.label}
              </a>
            ))}
          </nav>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <a href={`mailto:${ME.email}`} className="nav-cta">
              Get in touch
            </a>
            <button
              type="button"
              className="nav-link menu-toggle"
              style={{ padding: 6 }}
              aria-label="Menu"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              <span style={{ display: "grid", gap: 4 }}>
                <span style={{ width: 18, height: 1, background: "currentColor", display: "block" }} />
                <span style={{ width: 18, height: 1, background: "currentColor", display: "block" }} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 190,
              background: "rgba(8,8,9,0.97)",
              backdropFilter: "blur(18px)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              padding: "var(--pad)",
            }}
          >
            <div className="mono" style={{ color: "var(--dimmer)", marginBottom: 24 }}>
              Navigate
            </div>
            {NAV.map((item, i) => (
              <motion.a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setOpen(false)}
                className="display"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + i * 0.05, duration: 0.5 }}
                style={{
                  fontSize: "clamp(2.4rem, 11vw, 5rem)",
                  padding: "8px 0",
                  borderBottom: "1px solid var(--line)",
                }}
              >
                {item.label}
                <span className="mono" style={{ color: "var(--accent)", marginLeft: 12 }}>
                  0{i + 1}
                </span>
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
