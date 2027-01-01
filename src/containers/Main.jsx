import React, {useCallback, useEffect, useRef, useState} from "react";
import Header from "../components/header/Header.jsx";
import Greeting from "./greeting/Greeting.jsx";
import CurrentFocus from "./currentFocus/CurrentFocus.jsx";
import Skills from "./skills/Skills.jsx";
import Education from "./education/Education.jsx";
import WorkExperience from "./workExperience/WorkExperience.jsx";
import Research from "./research/Research.jsx";
import StartupProject from "./StartupProjects/StartupProject.jsx";
import Projects from "./projects/Projects.jsx";
import Notes from "./notes/Notes.jsx";
import Achievement from "./achievement/Achievement.jsx";
import Blogs from "./blogs/Blogs.jsx";
import Podcast from "./podcast/Podcast.jsx";
import NewsletterSection from "../components/newsletter/NewsletterSection.jsx";
import NewsletterModal from "../components/newsletter/NewsletterModal.jsx";
import Profile from "./profile/Profile.jsx";
import Footer from "../components/footer/Footer.jsx";
import Top from "./topbutton/Top.jsx";
import {StyleProvider} from "../contexts/StyleContext.jsx";
import {useLocalStorage} from "../hooks/useLocalStorage";

const NL_DISMISSED = "atit-nl-dismissed";
const NL_SUBSCRIBED = "atit-nl-subscribed";

export default function Main() {
  const [theme, setTheme] = useLocalStorage("atit-theme", "light");
  const isDark = theme === "dark";
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimerRef = useRef(null);
  const autoOpenedRef = useRef(false);

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      isDark ? "dark" : "light"
    );
  }, [isDark]);

  const changeTheme = useCallback(() => {
    setTheme(prev => (prev === "dark" ? "light" : "dark"));
  }, [setTheme]);

  const notify = useCallback(message => {
    setToast(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 2400);
  }, []);

  const openNewsletter = useCallback(() => {
    autoOpenedRef.current = true;
    setModalOpen(true);
  }, []);

  const closeNewsletter = useCallback(() => {
    setModalOpen(false);
    try {
      window.localStorage.setItem(NL_DISMISSED, "1");
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const canAutoOpen = () => {
      if (autoOpenedRef.current) return false;
      try {
        if (window.localStorage.getItem(NL_SUBSCRIBED) === "1") return false;
        if (window.localStorage.getItem(NL_DISMISSED) === "1") return false;
      } catch {
        // allow open
      }
      return true;
    };
    if (!canAutoOpen()) return undefined;

    const timer = window.setTimeout(() => {
      if (canAutoOpen()) {
        autoOpenedRef.current = true;
        setModalOpen(true);
      }
    }, 20000);

    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      if (max > 250 && window.scrollY / max >= 0.45 && canAutoOpen()) {
        autoOpenedRef.current = true;
        setModalOpen(true);
        window.clearTimeout(timer);
        window.removeEventListener("scroll", onScroll);
      }
    };

    window.addEventListener("scroll", onScroll, {passive: true});
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <StyleProvider value={{isDark, changeTheme, openNewsletter, notify}}>
      <div className={`app-shell ${isDark ? "dark-mode" : ""}`}>
        <Header />
        <main>
          <Greeting />
          <CurrentFocus />
          <Skills />
          <WorkExperience />
          <Research />
          <StartupProject />
          <Projects />
          <Notes />
          <Education />
          <Achievement />
          <Blogs />
          <Podcast />
          <NewsletterSection />
          <Profile />
        </main>
        <Footer />
        <Top />
        <NewsletterModal isOpen={modalOpen} onClose={closeNewsletter} />
        {toast && (
          <div className="toast-banner" role="status" aria-live="polite">
            {toast}
          </div>
        )}
      </div>
    </StyleProvider>
  );
}
