import React from "react";
import "./Podcast.scss";
import Reveal from "../../components/reveal/Reveal.jsx";
import { podcastSection } from "../../portfolio";

export default function Podcast() {
  if (!podcastSection.display) return null;

  return (
    <section className="section-container" id="podcast">
      <Reveal>
        <h2 className="section-heading">{podcastSection.title}</h2>
        <p className="section-subtitle">{podcastSection.subtitle}</p>
      </Reveal>

      <div className="podcast-grid">
        {podcastSection.podcast.map((url, idx) => (
          <Reveal key={url} delay={idx * 0.08}>
            <div className="podcast-embed-wrap">
              <iframe
                src={url}
                title={`Spotify podcast embed ${idx + 1}`}
                loading="lazy"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                className="podcast-iframe"
              />
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
