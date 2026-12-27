"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ScanFace } from "lucide-react";

const slides = [
  { eyebrow: "NEW COLLECTION", title: ["Style Your", "Vision."], text: "Premium eyewear for every look.", image: "/images/campaign.jpg", label: "THE STUDIO EDIT", filter: "All" },
  { eyebrow: "PRECISION IN EVERY DETAIL", title: ["Chase the light.", "Own the moment."], text: "A little sunshine. A lot of personality. Explore a polished sunglasses edit.", image: "/images/sunglasses.jpg", label: "THE SUNSHINE EDIT", filter: "Sunglasses" },
  { eyebrow: "A NEW WAY TO SEE", title: ["Small details.", "Big character."], text: "Considered shapes and timeless silhouettes. Find a new favourite in our optical collection.", image: "/images/hero.jpg", label: "THE OPTICAL EDIT", filter: "Eyeglasses" },
];

type HeroProps = { shop: (filter: string) => void; onTryOn: () => void; pausedByOverlay: boolean };

export default function Hero({ shop, onTryOn, pausedByOverlay }: HeroProps) {
  const [slide, setSlide] = useState(0);
  const [hovered, setHovered] = useState(false);
  const reduced = useReducedMotion();
  const current = slides[slide];

  useEffect(() => {
    if (hovered || reduced || pausedByOverlay) return;
    const timer = setInterval(() => setSlide(value => (value + 1) % slides.length), 6500);
    return () => clearInterval(timer);
  }, [hovered, reduced, pausedByOverlay]);
  return (
    <section className="hero" aria-roledescription="carousel" aria-label="Featured collections" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocusCapture={() => setHovered(true)} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setHovered(false); }}>
        <span className="hero-side-note">A DIFFERENT POINT OF VIEW</span>
        <div className="hero-copy"><AnimatePresence mode="wait"><motion.div key={slide} initial={{ opacity: 0, y: reduced ? 0 : 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -10 }} transition={{ duration: reduced ? 0 : 0.35 }}><p className="eyebrow"><span className="tiny-line" />{current.eyebrow}</p><h1 aria-label={current.title.join(" ")}>{current.title[0]}<br />{current.title[1]}</h1><p className="hero-description">{current.text}</p><button className="button primary" onClick={() => shop(current.filter)}>Shop now <ArrowUpRight size={18} /></button><p className="hero-footnote">Thoughtfully designed. Uniquely you.</p></motion.div></AnimatePresence></div>
        <div className="hero-visual"><AnimatePresence mode="wait"><motion.div className="hero-image" key={current.image} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.45 }}><Image src={current.image} alt={slide === 0 ? "Studio portrait from the Vélora campaign" : slide === 1 ? "Round sunglasses in a studio setting" : "Tortoiseshell browline optical frames"} fill sizes="(max-width: 700px) 100vw, 55vw" preload={slide === 0} /></motion.div></AnimatePresence><div className="image-label"><span>V.</span><p>{current.label}<br /><small>Express a little more of you.</small></p></div><div className="hero-image-border" /></div>
        <button className="tryon-card" onClick={() => onTryOn()}><span className="tryon-icon"><ScanFace size={26} /></span><span><strong>Your next look, imagined.</strong><small>Virtual try-on · 2D preview</small></span><ArrowUpRight size={20} /></button>
      </section>
  );
}
