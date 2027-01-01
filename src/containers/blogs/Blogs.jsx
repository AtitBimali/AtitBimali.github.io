import React, {useEffect, useState} from "react";
import {ArrowUpRight} from "lucide-react";
import "./Blog.scss";
import Reveal from "../../components/reveal/Reveal.jsx";
import {blogSection} from "../../portfolio";

function extractSnippet(html) {
  if (typeof html !== "string") return "";
  const text = html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 165 ? `${text.slice(0, 162).trim()}...` : text;
}

function formatDate(raw) {
  if (!raw) return "";
  const d = new Date(raw.replace(" ", "T"));
  if (Number.isNaN(d.getTime())) return raw.slice(0, 10);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

export default function Blogs() {
  const [articles, setArticles] = useState([]);

  useEffect(() => {
    fetch("/blogs.json")
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        setArticles(Array.isArray(data?.items) ? data.items : []);
      })
      .catch(() => setArticles([]));
  }, []);

  if (!blogSection.display || articles.length === 0) return null;

  return (
    <section className="section-container" id="blogs">
      <Reveal>
        <h2 className="section-heading">{blogSection.title}</h2>
        <p className="section-subtitle">{blogSection.subtitle}</p>
      </Reveal>

      <div className="blogs-grid">
        {articles.map((blog, idx) => (
          <Reveal key={blog.link || idx} delay={(idx % 2) * 0.06}>
            <a
              href={blog.link}
              target="_blank"
              rel="noreferrer"
              className="blog-card"
            >
              <div className="blog-card-top">
                <span className="blog-date">{formatDate(blog.pubDate)}</span>
                <ArrowUpRight
                  size={16}
                  className="blog-arrow"
                  aria-hidden="true"
                />
              </div>
              <h3 className="blog-title">{blog.title}</h3>
              <p className="blog-excerpt">
                {extractSnippet(blog.content || blog.description)}
              </p>
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
