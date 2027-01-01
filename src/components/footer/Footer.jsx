import React from "react";
import "./Footer.scss";
import {contactInfo, greeting, NOTES_URL, RESUME_URL} from "../../portfolio";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-meta">
          <strong>{greeting.username}</strong> &middot; {contactInfo.location}{" "}
          &middot; &copy; {new Date().getFullYear()}
        </div>

        <div className="footer-right">
          <a href={NOTES_URL} className="footer-text-link">
            Notes
          </a>
          <a
            href={RESUME_URL}
            target="_blank"
            rel="noreferrer"
            className="footer-text-link"
          >
            Resume
          </a>
        </div>
      </div>
    </footer>
  );
}
