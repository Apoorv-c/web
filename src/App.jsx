import { useEffect } from "react";
import Lenis from "lenis";
import { Analytics } from "@vercel/analytics/react";

import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Work from "./components/Work";
import Capabilities from "./components/Capabilities";
import About from "./components/About";
import Contact from "./components/Contact";
import Lab from "./components/Lab";
import { Cursor, Marquee, Preloader, Reveal, SectionHead } from "./components/ui";
import { ME } from "./data";

export default function App() {
  // smooth scroll — native fallback when the user prefers reduced motion
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
    });

    let raf;
    const loop = (time) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onAnchor = (e) => {
      const link = e.target.closest?.('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute("href").slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -64, duration: 1.2 });
    };
    document.addEventListener("click", onAnchor);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("click", onAnchor);
      lenis.destroy();
    };
  }, []);

  return (
    <>
      <Preloader />
      <Cursor />
      <div className="grain" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />

      <Nav />

      <main>
        <Hero />

        <Marquee speed={42} />

        <Work />

        <section className="section" id="lab" style={{ paddingTop: 0 }}>
          <div className="shell">
            <SectionHead
              num="02"
              title="A model, training"
              aside="Runs locally — no API calls"
            />

            <Reveal>
              <div
                style={{
                  display: "grid",
                  gap: 18,
                  marginBottom: 26,
                  maxWidth: "62ch",
                }}
              >
                <p className="body-copy" style={{ margin: 0 }}>
                  A two-layer network with a tanh hidden layer and a sigmoid
                  output, trained with Adam on binary cross-entropy. Every weight
                  update happens in this tab; the heat map is the model&apos;s own
                  probability surface, recomputed each frame.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.05}>
              <Lab />
            </Reveal>

            <Reveal delay={0.1}>
              <p
                className="mono"
                style={{ color: "var(--dimmer)", fontSize: 9, marginTop: 14 }}
              >
                Try spiral with 16 hidden units. Then try spiral with 4 — that gap
                is the whole reason deep learning exists.
              </p>
            </Reveal>
          </div>
        </section>

        <Capabilities />

        <About />

        <Marquee reverse speed={50} items={["Open to internships", "Research", "Open source", "Prototyping", "Let's talk"]} />

        <Contact />
      </main>

      <Analytics />

      {/* preload cue kept out of the way for screen readers */}
      <span hidden>{ME.role}</span>
    </>
  );
}
