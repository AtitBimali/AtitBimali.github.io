import React from "react";
import {
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Database,
  RefreshCw,
  ShieldCheck
} from "lucide-react";
import "./Skills.scss";
import DisplayLottie from "../../components/displayLottie/DisplayLottie.jsx";
import Reveal from "../../components/reveal/Reveal.jsx";
import TechIcon, {getTechShortLabel} from "./TechIcon.jsx";
import {skillsSection} from "../../portfolio";

const STAGE_ICONS = {
  cpu: Cpu,
  brain: BrainCircuit,
  database: Database,
  shield: ShieldCheck
};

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

      <Reveal>
        <div
          className="skill-flow-canvas"
          role="region"
          aria-label="Technical stack flow diagram"
        >
          <div className="skill-flow-track">
            {skillsSection.skillGroups.map((group, idx) => {
              const Icon = STAGE_ICONS[group.icon] || Cpu;
              return (
                <React.Fragment key={group.title}>
                  <div className={`flow-node flow-stage-${idx + 1}`}>
                    <div className="flow-node-head">
                      <span className="flow-node-icon" aria-hidden="true">
                        <Icon size={16} />
                      </span>
                      <h3 className="flow-node-title">{group.title}</h3>
                    </div>
                    <div className="flow-logo-grid">
                      {group.items.map(item => (
                        <div
                          key={item}
                          className="tech-tile"
                          title={item}
                          aria-label={item}
                        >
                          <TechIcon name={item} size={22} />
                          <span className="tech-label">
                            {getTechShortLabel(item)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {idx < skillsSection.skillGroups.length - 1 && (
                    <div className="flow-connector" aria-hidden="true">
                      <svg
                        className="flow-arrow-h"
                        viewBox="0 0 36 20"
                        fill="none"
                      >
                        <line
                          className="flow-dash"
                          x1="0"
                          y1="10"
                          x2="27"
                          y2="10"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeDasharray="4 3"
                        />
                        <polygon
                          points="25,5.5 34,10 25,14.5"
                          fill="currentColor"
                        />
                      </svg>
                      <svg
                        className="flow-arrow-v"
                        viewBox="0 0 20 34"
                        fill="none"
                      >
                        <line
                          className="flow-dash"
                          x1="10"
                          y1="0"
                          x2="10"
                          y2="25"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeDasharray="4 3"
                        />
                        <polygon
                          points="5.5,23 10,32 14.5,23"
                          fill="currentColor"
                        />
                      </svg>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <div className="skill-flow-loop" aria-hidden="true">
            <div className="flow-loop-rail">
              <svg className="flow-loop-arrow" viewBox="0 0 12 10" fill="none">
                <polygon points="6,0 12,9 0,9" fill="currentColor" />
              </svg>
            </div>
            <span className="flow-loop-badge" title="Continuous feedback loop">
              <RefreshCw size={13} />
            </span>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
