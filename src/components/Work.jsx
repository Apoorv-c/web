import { useEffect, useRef, useState } from "react";
import { PROJECTS, ME } from "../data";
import { Reveal, SectionHead } from "./ui";

export default function Work() {
  const sectionRef = useRef(null);
  const ghostRef = useRef(null);
  const [active, setActive] = useState(null);

  // pointer-following preview, eased on rAF
  useEffect(() => {
    const host = sectionRef.current;
    const ghost = ghostRef.current;
    if (!host || !ghost) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const target = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    let raf;
    let placed = false;

    const onMove = (e) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!placed) {
        pos.x = e.clientX;
        pos.y = e.clientY;
        placed = true;
      }
    };

    const loop = () => {
      pos.x += (target.x - pos.x) * 0.13;
      pos.y += (target.y - pos.y) * 0.13;
      ghost.style.transform = `translate3d(${pos.x + 26}px, ${pos.y - 84}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    loop();

    host.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener("pointermove", onMove);
    };
  }, []);

  const current = active !== null ? PROJECTS[active] : null;

  return (
    <section className="section work" id="work" ref={sectionRef}>
      <div className="shell">
        <SectionHead num="01" title="Selected work" aside={`${PROJECTS.length} projects`} />

        <div className="work-list" onPointerLeave={() => setActive(null)}>
          {PROJECTS.map((p, i) => {
            const href = p.live && p.live !== "#" ? p.live : p.repo;
            return (
              <Reveal key={p.id} delay={i * 0.05} y={18}>
                <a
                  href={href === "#" ? undefined : href}
                  target="_blank"
                  rel="noreferrer"
                  className="work-row"
                  onPointerEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  style={href === "#" ? { cursor: "default" } : undefined}
                >
                  <span className="work-idx">{p.id}</span>
                  <div>
                    <h3 className="work-title">
                      {p.title}
                      <span className="arrow">↗</span>
                    </h3>
                    <div className="mono" style={{ color: "var(--dimmer)", fontSize: 9, marginTop: 8 }}>
                      {p.kind}
                    </div>
                  </div>
                  <div>
                    <p className="work-desc">{p.desc}</p>
                    <div className="work-tags">
                      {p.tags.map((t) => (
                        <span className="chip" key={t}>
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <span className="work-go" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.1}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              gap: 20,
              marginTop: 28,
              flexWrap: "wrap",
            }}
          >
            <a
              href={ME.github}
              target="_blank"
              rel="noreferrer"
              className="mono"
              style={{ color: "var(--dim)" }}
            >
              ↗ Everything else on GitHub
            </a>
            <span className="mono" style={{ color: "var(--dimmer)", fontSize: 9 }}>
              hover a row to preview
            </span>
          </div>
        </Reveal>
      </div>

      <div
        ref={ghostRef}
        className="work-ghost"
        aria-hidden="true"
        style={{
          opacity: current ? 1 : 0,
          transition: "opacity .35s ease",
        }}
      >
        <div className="sig" />
        <div className="scan" />
        <div className="big">{current ? current.id : "00"}</div>
        <div className="cap">
          <span>{current ? current.title : ""}</span>
          <span>{current ? current.kind : ""}</span>
        </div>
      </div>
    </section>
  );
}
