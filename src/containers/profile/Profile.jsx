import React, {useEffect, useState} from "react";
import {MapPin} from "lucide-react";
import "./Profile.scss";
import SocialMedia from "../../components/socialMedia/SocialMedia.jsx";
import DisplayLottie from "../../components/displayLottie/DisplayLottie.jsx";
import Reveal from "../../components/reveal/Reveal.jsx";
import {contactInfo} from "../../portfolio";

export default function Profile() {
  const [avatarUrl, setAvatarUrl] = useState(
    "https://avatars.githubusercontent.com/u/62683794?v=4"
  );
  const [bio, setBio] = useState(
    "Software Engineer, DevSecOps enthusiast & AI Engineering Instructor."
  );

  useEffect(() => {
    fetch("/profile.json")
      .then(res => (res.ok ? res.json() : null))
      .then(json => {
        const user = json?.data?.user;
        if (user?.avatarUrl) setAvatarUrl(user.avatarUrl);
        if (user?.bio) setBio(user.bio.replace(/\r?\n/g, " ").trim());
      })
      .catch(() => {
        // Keep clean defaults
      });
  }, []);

  return (
    <section className="section-container" id="contact">
      <Reveal>
        <div className="contact-card">
          <div className="contact-info">
            <h2 className="section-heading">{contactInfo.title}</h2>
            <p className="contact-subtitle">{contactInfo.subtitle}</p>
            <p className="contact-bio">{bio}</p>
            <p className="contact-location">
              <MapPin size={15} aria-hidden="true" />
              <span>{contactInfo.location}</span>
            </p>
            <SocialMedia />
          </div>

          <div className="contact-visual">
            <img
              src={avatarUrl}
              alt="Atit Bimali"
              className="contact-avatar"
              loading="lazy"
            />
            <DisplayLottie
              animationData={contactInfo.animation}
              className="contact-lottie"
            />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
