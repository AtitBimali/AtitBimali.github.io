import React from "react";
import {ArrowRight, FileText, MapPin} from "lucide-react";
import "./Greeting.scss";
import SocialMedia from "../../components/socialMedia/SocialMedia.jsx";
import DisplayLottie from "../../components/displayLottie/DisplayLottie.jsx";
import Reveal from "../../components/reveal/Reveal.jsx";
import {greeting} from "../../portfolio";

export default function Greeting() {
  if (!greeting.displayGreeting) return null;

  return (
    <section className="section-container greeting-section" id="top">
      <div className="greeting-grid">
        <Reveal>
          <p className="greeting-location">
            <MapPin size={14} aria-hidden="true" />
            <span>{greeting.location}</span>
          </p>
          <h1 className="greeting-title">{greeting.title}</h1>
          <p className="greeting-subtitle">{greeting.subtitle}</p>
          <SocialMedia />
          <div className="greeting-ctas">
            <a className="btn btn-primary" href={greeting.notesLink}>
              <span>Read Notes</span>
              <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a
              className="btn"
              href={greeting.resumeLink}
              target="_blank"
              rel="noreferrer"
            >
              <FileText size={16} aria-hidden="true" />
              <span>See My Resume</span>
            </a>
            <a className="btn" href="#contact">
              Contact Me
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.12} className="greeting-visual">
          <DisplayLottie
            animationData={greeting.animation}
            className="greeting-lottie"
          />
        </Reveal>
      </div>
    </section>
  );
}
