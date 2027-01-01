import React from "react";
import {
  ArrowRight,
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
          aria-label="End-to-end engineering workflow"
        >
          <div className="skill-flow-header">
            <span className="flow-canvas-badge">
              <span className="flow-live-dot" aria-hidden="true" />
              End-to-End Engineering Flow
            </span>
            <div className="flow-breadcrumb" aria-hidden="true">
              {skillsSection.skillGroups.map((group, idx) => (
                <React.Fragment key={group.flowLabel}>
                  <span>{group.flowLabel}</span>
                  {idx < skillsSection.skillGroups.length - 1 && (
                    <ArrowRight size={13} />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="skill-flow-track">
            {skillsSection.skillGroups.map((group, idx) => {
              const Icon = STAGE_ICONS[group.icon] || Cpu;
              return (
                <React.Fragment key={group.title}>
                  <div className={`flow-node flow-stage-${idx + 1}`}>
                    <div className="flow-node-head">
                      <span className="flow-node-icon" aria-hidden="true">
                        <Icon size={17} />
                      </span>
                      <span className="flow-step-num">{group.step}</span>
                    </div>
                    <h3 className="flow-node-title">{group.title}</h3>
                    <p className="flow-node-role">{group.role}</p>
                    <div className="flow-node-items">
                      {group.items.map(item => (
                        <span key={item} className="chip flow-chip">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  {idx < skillsSection.skillGroups.length - 1 && (
                    <div
                      className={`flow-connector flow-conn-${idx + 1}`}
                      aria-hidden="true"
                    >
                      <svg
                        className="flow-arrow-h"
                        viewBox="0 0 36 20"
                        fill="none"
                      >
                        <line
                          x1="0"
                          y1="10"
                          x2="27"
                          y2="10"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeDasharray="4 3"
                        />
                        <polygon
                          points="25,5 35,10 25,15"
                          fill="currentColor"
                        />
                      </svg>
                      <svg
                        className="flow-arrow-v"
                        viewBox="0 0 20 34"
                        fill="none"
                      >
                        <line
                          x1="10"
                          y1="0"
                          x2="10"
                          y2="25"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeDasharray="4 3"
                        />
                        <polygon
                          points="5,23 10,33 15,23"
                          fill="currentColor"
                        />
                      </svg>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <div className="skill-flow-loop">
            <div className="flow-loop-rail" aria-hidden="true">
              <svg className="flow-loop-arrow" viewBox="0 0 12 10" fill="none">
                <polygon points="6,0 12,9 0,9" fill="currentColor" />
              </svg>
            </div>
            <span className="flow-loop-pill">
              <RefreshCw size={12} aria-hidden="true" />
              <span>Observability, Security &amp; Continuous Iteration</span>
            </span>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
