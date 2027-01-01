import React from "react";
import "./WorkExperience.scss";
import ExperienceCard from "../../components/experienceCard/ExperienceCard.jsx";
import Reveal from "../../components/reveal/Reveal.jsx";
import { workExperiences } from "../../portfolio";

export default function WorkExperience() {
  if (!workExperiences.display) return null;

  return (
    <section className="section-container" id="experience">
      <Reveal>
        <h2 className="section-heading">Experiences</h2>
      </Reveal>

      <div className="experience-grid">
        {workExperiences.experience.map((card, i) => (
          <Reveal key={`${card.company}-${card.role}`} delay={(i % 3) * 0.05}>
            <ExperienceCard cardInfo={card} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
