import { SITE_CONFIG } from "./data.js";

const STORAGE_THEME = "atit-theme";
const STORAGE_NL_DISMISSED = "atit-nl-dismissed";
const STORAGE_NL_SUBSCRIBED = "atit-nl-subscribed";
const POPUP_SCROLL_RATIO = 0.45;
const POPUP_DELAY_MS = 20000;

function escapeText(value) {
  return String(value ?? "");
}

function getSaved(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function setSaved(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // ignore storage quota or privacy mode errors
  }
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast._timer);
  showToast._timer = window.setTimeout(() => {
    toast.classList.remove("show");
  }, 2400);
}

/* Theme toggle */
function applyTheme(theme) {
  const next = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  setSaved(STORAGE_THEME, next);
  const btn = document.getElementById("theme-toggle");
  const icon = document.getElementById("theme-icon");
  if (icon) icon.textContent = next === "dark" ? "☀" : "☾";
  if (btn) {
    btn.setAttribute(
      "aria-label",
      next === "dark" ? "Switch to light mode" : "Switch to dark mode"
    );
    btn.setAttribute("title", next === "dark" ? "Switch to light mode" : "Switch to dark mode");
  }
}

function initTheme() {
  const saved = getSaved(STORAGE_THEME);
  applyTheme(saved === "dark" || saved === "light" ? saved : "light");
  const btn = document.getElementById("theme-toggle");
  if (btn) {
    btn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }
}

/* Mobile menu */
function initMobileNav() {
  const toggle = document.getElementById("menu-toggle");
  const drawer = document.getElementById("mobile-nav");
  if (!toggle || !drawer) return;

  const close = () => {
    drawer.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  };

  toggle.addEventListener("click", () => {
    const isOpen = drawer.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  drawer.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("click", () => close());
  });
}

/* Copy email button */
function initCopyEmail() {
  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(SITE_CONFIG.email);
        showToast("Copied " + SITE_CONFIG.email);
      } catch {
        window.location.href = "mailto:" + SITE_CONFIG.email;
      }
    });
  });
}

/* Experience filter + show earlier roles toggle */
function initExperienceControls() {
  const items = Array.from(document.querySelectorAll(".role-item"));
  const filterBtns = Array.from(document.querySelectorAll("[data-role-filter]"));
  const toggleMoreBtn = document.getElementById("toggle-earlier-roles");
  if (!items.length) return;

  let activeFilter = "all";
  let showAll = false;

  const render = () => {
    let visibleCount = 0;
    let hiddenByCollapse = 0;

    items.forEach((item) => {
      const cats = (item.getAttribute("data-cats") || "").split(/\s+/);
      const matchesFilter = activeFilter === "all" || cats.includes(activeFilter);
      const isEarlier = item.hasAttribute("data-earlier");

      if (!matchesFilter) {
        item.classList.add("is-hidden");
        return;
      }

      if (activeFilter === "all" && !showAll && isEarlier) {
        item.classList.add("is-hidden");
        hiddenByCollapse++;
      } else {
        item.classList.remove("is-hidden");
        visibleCount++;
      }
    });

    if (toggleMoreBtn) {
      if (activeFilter !== "all") {
        toggleMoreBtn.style.display = "none";
      } else if (hiddenByCollapse > 0) {
        toggleMoreBtn.style.display = "";
        toggleMoreBtn.textContent = `Show ${hiddenByCollapse} earlier roles`;
        toggleMoreBtn.setAttribute("aria-expanded", "false");
      } else if (showAll && visibleCount > 6) {
        toggleMoreBtn.style.display = "";
        toggleMoreBtn.textContent = "Show fewer roles";
        toggleMoreBtn.setAttribute("aria-expanded", "true");
      } else {
        toggleMoreBtn.style.display = "none";
      }
    }
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.getAttribute("data-role-filter") || "all";
      filterBtns.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle("active", isCurrent);
        b.setAttribute("aria-pressed", String(isCurrent));
      });
      render();
    });
  });

  if (toggleMoreBtn) {
    toggleMoreBtn.addEventListener("click", () => {
      showAll = !showAll;
      render();
    });
  }

  render();
}

/* Live GitHub Notes feed from notes.atitbimali.com.np/api/feed */
async function initLiveNotesFeed() {
  const container = document.getElementById("live-notes-list");
  const statusEl = document.getElementById("live-notes-status");
  if (!container) return;

  try {
    const res = await fetch(`${SITE_CONFIG.apiBase}/feed`, {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const feed = await res.json();
    const repos = Array.isArray(feed.repos) && feed.repos.length
      ? feed.repos
      : SITE_CONFIG.fallbackNotesRepos;

    container.replaceChildren();
    repos.forEach((repo) => {
      const wrap = document.createElement("div");
      wrap.className = "notes-repo-item";

      const top = document.createElement("div");
      top.className = "notes-repo-item-top";

      const nameLink = document.createElement("a");
      nameLink.href = repo.notesUrl || `${SITE_CONFIG.notesOrigin}/${encodeURIComponent(repo.name)}`;
      nameLink.textContent = escapeText(repo.name);

      const meta = document.createElement("span");
      meta.className = "notes-repo-meta";
      const updated = repo.pushedAt ? String(repo.pushedAt).slice(0, 10) : "Live";
      const count = Number(repo.markdownCount || 0);
      meta.textContent = `${count} ${count === 1 ? "note" : "notes"} · ${repo.defaultBranch || "main"} · ${updated}`;

      top.appendChild(nameLink);
      top.appendChild(meta);
      wrap.appendChild(top);

      const desc = document.createElement("p");
      desc.textContent = escapeText(repo.description || "Markdown notes synced live from GitHub.");
      wrap.appendChild(desc);

      if (Array.isArray(repo.recentFiles) && repo.recentFiles.length > 0) {
        const ul = document.createElement("ul");
        ul.className = "notes-recent-files";
        repo.recentFiles.slice(0, 4).forEach((f) => {
          const li = document.createElement("li");
          const a = document.createElement("a");
          a.href = f.url;
          a.textContent = escapeText(f.title || f.path);
          const span = document.createElement("span");
          span.textContent = escapeText(f.path);
          li.appendChild(a);
          li.appendChild(span);
          ul.appendChild(li);
        });
        wrap.appendChild(ul);
      } else {
        const hint = document.createElement("div");
        hint.className = "notes-repo-meta";
        hint.textContent = "Initialized on GitHub — new Markdown notes appear here automatically.";
        wrap.appendChild(hint);
      }

      container.appendChild(wrap);
    });

    if (statusEl) {
      statusEl.textContent = "Synced live from GitHub";
    }
  } catch {
    // Keep clean static fallback already rendered in HTML
    if (statusEl) {
      statusEl.textContent = "Live on notes.atitbimali.com.np";
    }
  }
}

/* Newsletter Popup & shared D1 submission */
function initNewsletter() {
  const modal = document.getElementById("newsletter-modal");
  const openBtns = document.querySelectorAll("[data-open-newsletter]");
  const closeBtns = document.querySelectorAll("[data-close-newsletter]");
  let autoTriggered = false;
  let lastFocused = null;
  let delayTimer = null;

  const canAutoOpen = () => {
    if (autoTriggered) return false;
    if (getSaved(STORAGE_NL_SUBSCRIBED) === "1") return false;
    if (getSaved(STORAGE_NL_DISMISSED) === "1") return false;
    return true;
  };

  const openModal = (isAuto = false) => {
    if (!modal) return;
    if (isAuto && !canAutoOpen()) return;
    autoTriggered = true;
    if (delayTimer) {
      window.clearTimeout(delayTimer);
      delayTimer = null;
    }
    lastFocused = document.activeElement;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    const emailInput = modal.querySelector("input[name='email']");
    if (emailInput) {
      window.setTimeout(() => emailInput.focus(), 120);
    }
  };

  const closeModal = (rememberDismiss = true) => {
    if (!modal || !modal.classList.contains("open")) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (rememberDismiss) setSaved(STORAGE_NL_DISMISSED, "1");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  };

  openBtns.forEach((btn) => {
    btn.addEventListener("click", () => openModal(false));
  });

  closeBtns.forEach((btn) => {
    btn.addEventListener("click", () => closeModal(true));
  });

  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal(true);
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("open")) {
        closeModal(true);
      }
    });
  }

  // Trigger popup once on scroll past ~45% OR after 20s
  if (modal && canAutoOpen()) {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      if (max > 200 && window.scrollY / max >= POPUP_SCROLL_RATIO) {
        window.removeEventListener("scroll", onScroll);
        openModal(true);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    delayTimer = window.setTimeout(() => {
      window.removeEventListener("scroll", onScroll);
      openModal(true);
    }, POPUP_DELAY_MS);
  }

  // Shared submit handler for inline section + popup modal
  document.querySelectorAll("[data-subscribe-form]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const statusEl = form.querySelector(".nl-status");
      const emailInput = form.querySelector("input[name='email']");
      const nameInput = form.querySelector("input[name='name']");
      const hpInput = form.querySelector("input[name='website']");
      const submitBtn = form.querySelector("button[type='submit']");
      const source = form.getAttribute("data-source") || "section";

      const email = (emailInput ? emailInput.value : "").trim();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        if (statusEl) {
          statusEl.className = "nl-status err";
          statusEl.textContent = "Please enter a valid email address.";
        }
        if (emailInput) emailInput.focus();
        return;
      }

      const defaultLabel = submitBtn ? submitBtn.textContent : "Subscribe";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Subscribing...";
      }
      if (statusEl) {
        statusEl.className = "nl-status";
        statusEl.textContent = "";
      }

      try {
        const res = await fetch(`${SITE_CONFIG.apiBase}/subscribe`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            name: nameInput ? nameInput.value.trim() : "",
            source,
            website: hpInput ? hpInput.value : "",
          }),
        });
        const data = await res.json();
        if (res.ok && data.ok) {
          setSaved(STORAGE_NL_SUBSCRIBED, "1");
          if (statusEl) {
            statusEl.className = "nl-status ok";
            statusEl.textContent = data.message || "Subscribed! Thanks for following along.";
          }
          if (!data.alreadySubscribed && emailInput) emailInput.value = "";
          if (!data.alreadySubscribed && nameInput) nameInput.value = "";
          if (source === "popup") {
            window.setTimeout(() => closeModal(true), 1600);
          }
        } else {
          if (statusEl) {
            statusEl.className = "nl-status err";
            statusEl.textContent = data.error || "Could not subscribe right now. Please try again.";
          }
        }
      } catch {
        if (statusEl) {
          statusEl.className = "nl-status err";
          statusEl.textContent = "Network error — please try again in a moment.";
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = defaultLabel;
        }
      }
    });
  });
}

/* Scroll progress + active nav highlight + gentle reveals */
function initScrollBehaviors() {
  const bar = document.getElementById("scroll-progress");
  if (bar) {
    const updateBar = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
      bar.style.width = `${pct.toFixed(1)}%`;
    };
    window.addEventListener("scroll", updateBar, { passive: true });
    updateBar();
  }

  const navLinks = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((a) => {
            a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`);
          });
        });
      },
      { rootMargin: "-25% 0px -65% 0px" }
    );
    sections.forEach((sec) => spy.observe(sec));
  }

  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const revObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => revObs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initMobileNav();
  initCopyEmail();
  initExperienceControls();
  initLiveNotesFeed();
  initNewsletter();
  initScrollBehaviors();
  const yearEl = document.getElementById("footer-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
});
