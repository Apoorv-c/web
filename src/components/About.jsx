import { AWARDS, EXPERIENCE, FACTS, ME } from "../data";
import { Reveal, SectionHead } from "./ui";

export default function About() {
  return (
    <section className="section" id="about">
      <div className="shell">
        <SectionHead num="03" title="About" aside="The long version" />

        <div className="about-grid">
          <div>
            <Reveal>
              <p className="lede">
                I care about the gap between a model that scores well on a
                benchmark and a system that <em>actually works</em> for someone.
              </p>
            </Reveal>

            <Reveal delay={0.08}>
              <p className="body-copy">
                I&apos;m a computer science undergraduate at Bennett University,
                working mostly in machine learning and the software around it —
                data pipelines, inference runtimes, APIs, and the front-end that
                makes a model&apos;s output understandable.
              </p>
            </Reveal>

            <Reveal delay={0.14}>
              <p className="body-copy">
                Lately that has meant small transformers written from scratch,
                retrieval over my own notes, and getting models to run inside a
                browser tab instead of a GPU box somewhere. I also spend an
                unreasonable amount of time on low-level C++ because it makes
                everything above it less mysterious.
              </p>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="fact-grid">
                {FACTS.map((f) => (
                  <div className="fact" key={f.k}>
                    <div className="k">{f.k}</div>
                    <div className="v">{f.v}</div>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.26}>
              <div style={{ marginTop: 24, display: "flex", gap: 18, flexWrap: "wrap" }}>
                <a
                  href={ME.resume}
                  className="mono"
                  style={{
                    color: "var(--bone)",
                    border: "1px solid var(--line)",
                    padding: "12px 20px",
                  }}
                >
                  ↓ Résumé (pdf)
                </a>
                <a href={`mailto:${ME.email}`} className="mono" style={{ color: "var(--dim)", alignSelf: "center" }}>
                  {ME.email}
                </a>
              </div>
            </Reveal>
          </div>

          <div>
            <Reveal delay={0.1}>
              <div className="mono" style={{ color: "var(--dimmer)", marginBottom: 18 }}>
                Track record
              </div>
              <div className="timeline">
                {EXPERIENCE.map((e) => (
                  <div className="tl-item" key={`${e.role}-${e.org}`}>
                    <div className="tl-period">{e.period}</div>
                    <div className="tl-role">{e.role}</div>
                    <div className="tl-org">{e.org}</div>
                    <p className="tl-note">{e.note}</p>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.18}>
              <div className="mono" style={{ color: "var(--dimmer)", margin: "30px 0 14px" }}>
                Recognition
              </div>
              <div className="awards">
                {AWARDS.map((a, i) => (
                  <div className="award" key={a}>
                    <span className="b">0{i + 1}</span>
                    <span className="t">{a}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
