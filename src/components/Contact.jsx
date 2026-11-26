import { useEffect, useState } from "react";
import { LINKS, ME } from "../data";
import { MaskIn, Reveal } from "./ui";

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000 * 20);
    return () => window.clearInterval(id);
  }, []);
  const time = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
  return (
    <span className="clock">
      {time} IST — {ME.location}
    </span>
  );
}

export default function Contact() {
  return (
    <>
      <section className="section contact" id="contact">
        <div className="shell">
          <div className="mono" style={{ color: "var(--accent)", marginBottom: 22 }}>
            04 — Contact
          </div>

          <h2 className="contact-huge">
            <span className="row">
              <MaskIn duration={1}>
                <span>Let&apos;s build</span>
              </MaskIn>
            </span>
            <span className="row">
              <MaskIn duration={1} delay={0.08}>
                <span>
                  something <span className="serif-italic" style={{ color: "var(--accent)" }}>useful</span>
                </span>
              </MaskIn>
            </span>
          </h2>

          <Reveal delay={0.15}>
            <p
              className="body-copy"
              style={{ marginTop: 28, maxWidth: "52ch" }}
            >
              I&apos;m looking for AI/ML and software engineering internships, and
              I&apos;m always up for an interesting side project. If you&apos;re
              building something with models, systems or both — say hello.
            </p>
          </Reveal>

          <div className="contact-links">
            {LINKS.map((l) => (
              <Reveal key={l.label} y={14}>
                <a
                  className="mail"
                  href={l.href}
                  target={l.href.startsWith("mailto") ? undefined : "_blank"}
                  rel="noreferrer"
                >
                  <span style={{ display: "flex", alignItems: "baseline", gap: 18, flexWrap: "wrap" }}>
                    <span className="label" style={{ width: 78 }}>
                      {l.label}
                    </span>
                    <span className="val">{l.value}</span>
                  </span>
                  <span className="go" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <footer className="shell footer">
        <span className="mono" style={{ fontSize: 9 }}>
          © {new Date().getFullYear()} {ME.first} {ME.last} — built from scratch
        </span>
        <Clock />
        <a href="#top" className="mono" style={{ fontSize: 9, color: "var(--dim)" }}>
          ↑ Back to top
        </a>
      </footer>
    </>
  );
}
