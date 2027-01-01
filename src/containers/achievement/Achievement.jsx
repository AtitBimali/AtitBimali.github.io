import React from "react";
import { ExternalLink } from "lucide-react";
import "./Achievement.scss";
import Reveal from "../../components/reveal/Reveal.jsx";
import { achievementSection } from "../../portfolio";

export default function Achievement() {
  if (!achievementSection.display) return null;

  return (
    <section className="section-container" id="achievements">
      <Reveal>
        <h2 className="section-heading">{achievementSection.title}</h2>
        <p className="section-subtitle">{achievementSection.subtitle}</p>
      </Reveal>

      <div className="achievement-grid">
        {achievementSection.achievementsCards.map((card, i) => (
          <Reveal key={card.title} delay={(i % 4) * 0.04}>
            <article className="achievement-card">
              <div className="achievement-image-wrap">
                <img src={card.image} alt={card.imageAlt || card.title} />
              </div>
              <div className="achievement-body">
                <h3 className="achievement-title">{card.title}</h3>
                <p className="achievement-subtitle">{card.subtitle}</p>
                {card.footerLink && (
                  <div className="achievement-links">
                    {card.footerLink.map(link => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="achievement-link"
                      >
                        <span>{link.name}</span>
                        <ExternalLink size={13} aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
