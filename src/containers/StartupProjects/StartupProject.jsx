import React from "react";
import {ExternalLink} from "lucide-react";
import "./StartupProjects.scss";
import Reveal from "../../components/reveal/Reveal.jsx";
import {bigProjects} from "../../portfolio";

export default function StartupProject() {
  if (!bigProjects.display) return null;

  return (
    <section className="section-container" id="projects">
      <Reveal>
        <h2 className="section-heading">{bigProjects.title}</h2>
        <p className="section-subtitle">{bigProjects.subtitle}</p>
      </Reveal>

      <div className="projects-grid">
        {bigProjects.projects.map((project, i) => (
          <Reveal key={project.projectName} delay={(i % 3) * 0.05}>
            <article className="project-card">
              {project.image && (
                <div
                  className="project-media"
                  style={
                    project.imageBg ? {background: project.imageBg} : undefined
                  }
                >
                  <img
                    src={project.image}
                    alt={project.projectName}
                    className={
                      project.imageFit === "contain" ? "is-contain" : undefined
                    }
                  />
                </div>
              )}
              <div className="project-body">
                <h3 className="project-title">{project.projectName}</h3>
                <p className="project-desc">{project.projectDesc}</p>
                {project.tags && (
                  <div className="project-tags">
                    {project.tags.map(tag => (
                      <span key={tag} className="chip">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                <div className="project-links">
                  {project.footerLink?.map(link => (
                    <a
                      key={link.url}
                      href={link.url}
                      target={
                        link.url.startsWith("https://notes.")
                          ? undefined
                          : "_blank"
                      }
                      rel={
                        link.url.startsWith("https://notes.")
                          ? undefined
                          : "noreferrer"
                      }
                      className="btn btn-sm"
                    >
                      <span>{link.name}</span>
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
