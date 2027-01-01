import React, {useEffect, useRef} from "react";
import {AnimatePresence, motion} from "framer-motion";
import {X} from "lucide-react";
import {useSubscribe} from "./NewsletterSection.jsx";
import "./Newsletter.scss";

export default function NewsletterModal({isOpen, onClose}) {
  const inputRef = useRef(null);
  const {email, setEmail, website, setWebsite, loading, status, handleSubmit} =
    useSubscribe("popup", () => {
      window.setTimeout(() => onClose(), 1400);
    });

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => inputRef.current?.focus(), 100);
    const onKey = e => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="nl-modal-backdrop"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.18}}
          onClick={e => {
            if (e.target === e.currentTarget) onClose();
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="nl-modal-title"
          id="newsletter-modal"
        >
          <motion.div
            className="nl-modal-card"
            initial={{opacity: 0, y: 12, scale: 0.98}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 8, scale: 0.98}}
            transition={{duration: 0.2}}
          >
            <button
              type="button"
              className="nl-modal-close"
              onClick={onClose}
              aria-label="Close popup"
            >
              <X size={18} />
            </button>
            <h2 id="nl-modal-title" className="nl-modal-title">
              Get notified when new notes drop
            </h2>
            <p className="nl-modal-desc">
              Occasional emails on Linux kernel internals, building a custom ML
              inference engine, and consequence-aware AI research.
            </p>
            <form
              className="newsletter-form"
              onSubmit={handleSubmit}
              noValidate
            >
              <input
                className="hp-field"
                type="text"
                name="website"
                value={website}
                onChange={e => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                className="newsletter-input"
                type="email"
                name="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
                aria-label="Email address"
              />
              <button
                className="btn btn-primary"
                type="submit"
                disabled={loading}
              >
                {loading ? "Subscribing..." : "Subscribe"}
              </button>
              {status.text && (
                <div
                  className={`newsletter-status ${status.kind}`}
                  role="status"
                  aria-live="polite"
                >
                  {status.text}
                </div>
              )}
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
