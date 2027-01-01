import React from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import "./CurrentFocus.scss";
import Reveal from "../../components/reveal/Reveal.jsx";
import { currentFocus } from "../../portfolio";

export default function CurrentFocus() {
  if (!currentFocus.display) return null;

  return (
    <section className="section-container" id="focus">
      <Reveal>
        <h2 className="section-heading">{currentFocus.title}</h2>
        <p className="section-subtitle">{currentFocus.subtitle}</p>
      </Reveal>

      <div className="focus-grid">
        {currentFocus.items.map((item, idx) => (
          <Reveal key={item.title} delay={idx * 0.08}>
            <article className="focus-card">
              <span className="focus-label">{item.label}</span>
              <h3 className="focus-title">{item.title}</h3>
              <p className="focus-desc">{item.description}</p>
              <div className="focus-tags">
                {item.tags.map(tag => (
                  <span key={tag} className="chip">
                    {tag}
                  </span>
                ))}
              </div>
              <div className="focus-links">
                <a
                  href={item.primaryLink.url}
                  className="focus-primary-link"
                >
                  <span>{item.primaryLink.label}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </a>
                <a
                  href={item.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="focus-secondary-link"
                  aria-label={`${item.title} on GitHub`}
                  title="GitHub"
                >
                  <span>GitHub</span>
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
