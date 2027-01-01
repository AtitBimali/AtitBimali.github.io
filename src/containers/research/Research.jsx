import React from "react";
import "./Research.scss";
import Reveal from "../../components/reveal/Reveal.jsx";
import { researchSection } from "../../portfolio";

export default function Research() {
  if (!researchSection.display) return null;

  return (
    <section className="section-container" id="research">
      <Reveal>
        <h2 className="section-heading">{researchSection.title}</h2>
      </Reveal>

      <Reveal delay={0.08}>
        <article className="research-card">
          <div className="research-period">{researchSection.period}</div>
          <h3 className="research-title">{researchSection.projectTitle}</h3>
          <p className="research-summary">{researchSection.summary}</p>
          <ul className="research-bullets">
            {researchSection.bullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
          <div className="research-tags">
            {researchSection.tags.map(tag => (
              <span key={tag} className="chip">
                {tag}
              </span>
            ))}
          </div>
        </article>
      </Reveal>
    </section>
  );
}
