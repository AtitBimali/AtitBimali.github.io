import React from "react";
import "./Education.scss";
import Reveal from "../../components/reveal/Reveal.jsx";
import {educationInfo} from "../../portfolio";

export default function Education() {
  if (!educationInfo.display) return null;

  return (
    <section className="section-container" id="education">
      <Reveal>
        <h2 className="section-heading">Education</h2>
      </Reveal>

      <div className="education-grid">
        {educationInfo.schools.map((school, idx) => (
          <Reveal key={school.schoolName} delay={idx * 0.08}>
            <article className="education-card">
              <div className="education-logo-wrap">
                <img
                  src={school.logo}
                  alt={school.schoolName}
                  className="education-logo"
                />
              </div>
              <div className="education-body">
                <h3 className="education-school">{school.schoolName}</h3>
                <p className="education-degree">{school.subHeader}</p>
                <p className="education-meta">
                  {school.duration} &middot; {school.desc}
                </p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
