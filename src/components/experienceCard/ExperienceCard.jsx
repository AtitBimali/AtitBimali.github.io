import React from "react";
import {ExternalLink, MapPin} from "lucide-react";
import "./ExperienceCard.scss";

export default function ExperienceCard({cardInfo}) {
  return (
    <article className="exp-card">
      <div
        className="exp-card-banner"
        style={{"--card-accent": cardInfo.accent || "#5B21B6"}}
      >
        <div className="exp-card-brand">
          {cardInfo.companyUrl ? (
            <a
              href={cardInfo.companyUrl}
              target="_blank"
              rel="noreferrer"
              className="exp-company-link"
            >
              <span>{cardInfo.company}</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          ) : (
            <span className="exp-company-name">{cardInfo.company}</span>
          )}
          {cardInfo.badge && (
            <span className="exp-badge">{cardInfo.badge}</span>
          )}
        </div>
      </div>

      <div className="exp-logo-badge">
        {cardInfo.companylogo ? (
          <img
            src={cardInfo.companylogo}
            alt={cardInfo.company}
            className={`exp-logo-img ${cardInfo.logoFit === "cover" ? "is-cover" : ""}`}
          />
        ) : (
          <span
            className="exp-monogram"
            style={{color: cardInfo.accent || "#5B21B6"}}
          >
            {cardInfo.monogram || cardInfo.company.slice(0, 2).toUpperCase()}
          </span>
        )}
      </div>

      <div className="exp-card-body">
        <h3 className="exp-role">{cardInfo.role}</h3>
        <div className="exp-meta">
          <span className="exp-date">{cardInfo.date}</span>
          {cardInfo.location && (
            <span className="exp-location">
              <MapPin size={13} aria-hidden="true" />
              <span>{cardInfo.location}</span>
            </span>
          )}
        </div>
        <ul className="exp-bullets">
          {cardInfo.descBullets.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}
