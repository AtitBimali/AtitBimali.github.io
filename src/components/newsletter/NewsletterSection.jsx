import React, {useState} from "react";
import {NOTES_API_BASE} from "../../portfolio";
import "./Newsletter.scss";

export function useSubscribe(source, onSuccess) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({kind: "", text: ""});

  const handleSubmit = async e => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setStatus({kind: "err", text: "Please enter a valid email address."});
      return;
    }
    setLoading(true);
    setStatus({kind: "", text: ""});
    try {
      const res = await fetch(`${NOTES_API_BASE}/subscribe`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({email: trimmed, source, website})
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        try {
          window.localStorage.setItem("atit-nl-subscribed", "1");
        } catch {
          // ignore
        }
        setStatus({
          kind: "ok",
          text: data.message || "Subscribed! Thanks for following along."
        });
        if (!data.alreadySubscribed) setEmail("");
        if (onSuccess) onSuccess();
      } else {
        setStatus({
          kind: "err",
          text: data.error || "Could not subscribe right now. Please try again."
        });
      }
    } catch {
      setStatus({
        kind: "err",
        text: "Network error. Please try again in a moment."
      });
    } finally {
      setLoading(false);
    }
  };

  return {email, setEmail, website, setWebsite, loading, status, handleSubmit};
}

export default function NewsletterSection() {
  const {email, setEmail, website, setWebsite, loading, status, handleSubmit} =
    useSubscribe("section");

  return (
    <section className="section-container" id="newsletter">
      <div className="newsletter-band">
        <div>
          <h2 className="newsletter-heading">Newsletter</h2>
          <p className="newsletter-copy">
            Occasional emails when new Linux kernel internals notes, ML
            inference engine updates, or research takeaways go up. No spam.
          </p>
        </div>

        <form className="newsletter-form" onSubmit={handleSubmit} noValidate>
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
          <div className="newsletter-row">
            <input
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
          </div>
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
      </div>
    </section>
  );
}
