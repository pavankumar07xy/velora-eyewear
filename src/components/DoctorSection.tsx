"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { UserRound } from "lucide-react";

export default function DoctorSection({ onConsult }: { onConsult: () => void }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [experience, setExperience] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add("doctor-visible");
      });
    }, { threshold: 0.18 });
    section.querySelectorAll(".doctor-reveal").forEach(element => revealObserver.observe(element));

    let counterFrame = 0;
    const counterObserver = new IntersectionObserver(entries => {
      if (!entries[0]?.isIntersecting) return;
      counterObserver.disconnect();
      if (reduced) {
        setExperience(25);
        return;
      }
      const start = performance.now();
      const animate = (now: number) => {
        const progress = Math.min((now - start) / 1200, 1);
        setExperience(Math.round(progress * 25));
        if (progress < 1) counterFrame = requestAnimationFrame(animate);
      };
      counterFrame = requestAnimationFrame(animate);
    }, { threshold: 0.35 });
    counterObserver.observe(section);

    return () => {
      revealObserver.disconnect();
      counterObserver.disconnect();
      cancelAnimationFrame(counterFrame);
    };
  }, [reduced]);

  return (
    <section className="doctor-section" id="doctor" ref={sectionRef} aria-labelledby="doctor-title">
      <div className="section-wrap doctor-layout">
        <div className="doctor-portrait doctor-reveal" role="img" aria-label="Neutral portrait placeholder for Dr. Kaiser Mohiuddin">
          <div className="doctor-placeholder"><UserRound strokeWidth={0.7} /><span>Portrait placeholder</span></div>
        </div>
        <div className="doctor-copy doctor-reveal">
          <p className="eyebrow">EXPERIENCE &amp; EXPERTISE</p>
          <h2 id="doctor-title">Meet Our Doctor</h2>
          <p className="doctor-name">Dr. Kaiser Mohiuddin</p>
          <p className="doctor-tagline">Experience. Expertise. Personalized care.</p>
          <div className="doctor-experience" aria-label={`${experience} years of experience`}>
            <strong>{experience}</strong>
            <span>25 Years of Experience</span>
          </div>
          <button className="button primary doctor-consult" onClick={onConsult}>Book a Consultation</button>
        </div>
      </div>
    </section>
  );
}
