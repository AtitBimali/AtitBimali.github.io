import React, {useEffect, useState} from "react";
import {BookMarked, GitFork, Star} from "lucide-react";
import "./Project.scss";
import Reveal from "../../components/reveal/Reveal.jsx";
import {openSource, socialMediaLinks} from "../../portfolio";

export default function Projects() {
  const [repos, setRepos] = useState([]);

  useEffect(() => {
    fetch("/profile.json")
      .then(res => (res.ok ? res.json() : null))
      .then(json => {
        const edges = json?.data?.user?.pinnedItems?.edges || [];
        setRepos(edges.map(e => e.node).filter(Boolean));
      })
      .catch(() => setRepos([]));
  }, []);

  if (!openSource.display || repos.length === 0) return null;

  return (
    <section className="section-container" id="opensource">
      <Reveal>
        <h2 className="section-heading">{openSource.title}</h2>
      </Reveal>

      <div className="repo-cards-grid">
        {repos.map((repo, idx) => (
          <Reveal key={repo.id || repo.name} delay={(idx % 3) * 0.05}>
            <a
              href={repo.url}
              target="_blank"
              rel="noreferrer"
              className="oss-card"
            >
              <div className="oss-head">
                <BookMarked size={16} aria-hidden="true" />
                <span className="oss-name">{repo.name}</span>
              </div>
              <p className="oss-desc">
                {repo.description || "GitHub repository."}
              </p>
              <div className="oss-meta">
                {repo.primaryLanguage && (
                  <span className="oss-lang">
                    <span
                      className="oss-lang-dot"
                      style={{
                        backgroundColor: repo.primaryLanguage.color || "#0F766E"
                      }}
                    />
                    {repo.primaryLanguage.name}
                  </span>
                )}
                <span className="oss-stat">
                  <Star size={13} aria-hidden="true" />
                  {repo.stargazers?.totalCount ?? 0}
                </span>
                <span className="oss-stat">
                  <GitFork size={13} aria-hidden="true" />
                  {repo.forkCount ?? 0}
                </span>
              </div>
            </a>
          </Reveal>
        ))}
      </div>

      <div className="oss-more">
        <a
          className="btn"
          href={socialMediaLinks.github}
          target="_blank"
          rel="noreferrer"
        >
          More Projects on GitHub
        </a>
      </div>
    </section>
  );
}
