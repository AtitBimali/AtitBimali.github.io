import React, {useEffect, useState} from "react";
import {ArrowRight, ExternalLink} from "lucide-react";
import "./Notes.scss";
import Reveal from "../../components/reveal/Reveal.jsx";
import {NOTES_API_BASE, NOTES_URL, notesSection} from "../../portfolio";

export default function Notes() {
  const [repos, setRepos] = useState(notesSection.fallbackRepos);

  useEffect(() => {
    let active = true;
    fetch(`${NOTES_API_BASE}/feed`, {headers: {Accept: "application/json"}})
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (!active || !Array.isArray(data?.repos) || data.repos.length === 0)
          return;
        setRepos(data.repos);
      })
      .catch(() => {
        // Keep clean fallback list
      });
    return () => {
      active = false;
    };
  }, []);

  if (!notesSection.display) return null;

  return (
    <section className="section-container" id="notes">
      <Reveal>
        <h2 className="section-heading">{notesSection.title}</h2>
      </Reveal>

      <div className="notes-grid">
        {repos.map((repo, idx) => {
          const count = Number(repo.markdownCount || 0);
          return (
            <Reveal key={repo.name} delay={idx * 0.06}>
              <article className="notes-card">
                <div className="notes-card-top">
                  <a
                    href={
                      repo.notesUrl ||
                      `${NOTES_URL}/${encodeURIComponent(repo.name)}`
                    }
                    className="notes-card-title"
                  >
                    {repo.name}
                  </a>
                  <span className="notes-count">
                    {count} {count === 1 ? "note" : "notes"}
                  </span>
                </div>
                {repo.description && (
                  <p className="notes-card-desc">{repo.description}</p>
                )}
                {Array.isArray(repo.recentFiles) &&
                  repo.recentFiles.length > 0 && (
                    <ul className="notes-file-list">
                      {repo.recentFiles.slice(0, 5).map(file => (
                        <li key={file.path}>
                          <a href={file.url}>
                            <span>{file.title || file.path}</span>
                            <span className="notes-file-path">{file.path}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                <div className="notes-card-actions">
                  <a
                    href={
                      repo.notesUrl ||
                      `${NOTES_URL}/${encodeURIComponent(repo.name)}`
                    }
                    className="btn btn-primary btn-sm"
                  >
                    <span>Read Notes</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </a>
                  {repo.githubUrl && (
                    <a
                      href={repo.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm"
                    >
                      <span>GitHub</span>
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
