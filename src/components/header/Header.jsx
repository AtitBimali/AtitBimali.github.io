import React, {useContext, useEffect, useState} from "react";
import {Menu, Moon, Sun, X} from "lucide-react";
import "./Header.scss";
import StyleContext from "../../contexts/StyleContext.jsx";
import {greeting} from "../../portfolio";

const NAV_ITEMS = [
  {label: "Skills", href: "#skills"},
  {label: "Experience", href: "#experience"},
  {label: "Research", href: "#research"},
  {label: "Projects", href: "#projects"},
  {label: "Notes", href: "#notes"},
  {label: "Blogs", href: "#blogs"}
];

export default function Header() {
  const {isDark, changeTheme, openNewsletter} = useContext(StyleContext);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (menuOpen) {
        setHidden(false);
      } else if (y > 90 && y > lastY + 8) {
        setHidden(true);
      } else if (y < lastY - 8 || y < 60) {
        setHidden(false);
      }
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, {passive: true});
    return () => window.removeEventListener("scroll", onScroll);
  }, [menuOpen]);

  return (
    <header className={`site-header ${hidden ? "is-hidden" : ""}`}>
      <div className="header-inner">
        <a
          href="#top"
          className="brand-wordmark"
          aria-label={greeting.username}
        >
          <span className="brand-bracket">&lt;</span>
          <span className="brand-name">{greeting.username}</span>
          <span className="brand-bracket">/&gt;</span>
        </a>

        <nav className="desktop-nav" aria-label="Primary navigation">
          {NAV_ITEMS.map(item => (
            <a key={item.href} href={item.href} className="nav-link">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm header-subscribe"
            onClick={openNewsletter}
          >
            Subscribe
          </button>
          <button
            type="button"
            className="theme-btn"
            onClick={changeTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            type="button"
            className="menu-btn"
            onClick={() => setMenuOpen(v => !v)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="mobile-drawer" aria-label="Mobile navigation">
          {NAV_ITEMS.map(item => (
            <a
              key={item.href}
              href={item.href}
              className="mobile-link"
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
          <a
            href="#contact"
            className="mobile-link"
            onClick={() => setMenuOpen(false)}
          >
            Contact
          </a>
          <button
            type="button"
            className="btn btn-primary btn-sm mobile-sub-btn"
            onClick={() => {
              setMenuOpen(false);
              openNewsletter();
            }}
          >
            Subscribe
          </button>
        </nav>
      )}
    </header>
  );
}
