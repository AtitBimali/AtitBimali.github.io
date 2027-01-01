import React from "react";
import {CheckCircle2} from "lucide-react";
import "./Skills.scss";
import DisplayLottie from "../../components/displayLottie/DisplayLottie.jsx";
import Reveal from "../../components/reveal/Reveal.jsx";
import {skillsSection} from "../../portfolio";

export default function Skills() {
  if (!skillsSection.display) return null;

  return (
    <section className="section-container" id="skills">
      <div className="skills-top-grid">
        <Reveal className="skills-visual">
          <DisplayLottie
            animationData={skillsSection.animation}
            className="skills-lottie"
          />
        </Reveal>

        <Reveal delay={0.1}>
          <h2 className="section-heading">{skillsSection.title}</h2>
          <p className="section-subtitle">{skillsSection.subtitle}</p>
          <ul className="skills-bullet-list">
            {skillsSection.skills.map((line, i) => (
              <li key={i}>
                <CheckCircle2
                  size={18}
                  className="skill-check"
                  aria-hidden="true"
                />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      <div className="skill-groups-grid">
        {skillsSection.skillGroups.map((group, idx) => (
          <Reveal key={group.title} delay={idx * 0.05}>
            <div className="skill-group-card">
              <h3 className="skill-group-title">{group.title}</h3>
              <div className="skill-group-items">
                {group.items.map(item => (
                  <span key={item} className="chip">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
