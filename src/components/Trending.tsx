"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

export default function Trending({ shop }: { shop: (filter: string) => void }) {
  const collections = [
    ["Eyeglasses", "EFFORTLESS. EVERY DAY.", "The everyday", "essentials.", "/images/hero.jpg", "Eyeglasses"],
    ["Sunglasses", "GOOD DAYS. GREAT SHADES.", "A sunnier", "state of mind.", "/images/sunglasses.jpg", "Sunglasses"],
    ["Blue light", "FOCUS WITH CLARITY.", "The screen", "edit.", "/images/optical.jpg", "Blue light"],
    ["New", "FRESH FOR THE SEASON.", "New season", "new perspective.", "/images/campaign.jpg", "New"],
  ];

  return (
    <section className="section-wrap collections" id="collections">
      <div className="section-heading">
        <div><p className="eyebrow">CURRENT MOOD: A NEW PERSPECTIVE</p><h2>In the <em>spotlight.</em></h2></div>
        <button className="text-link" onClick={() => shop("All")}>Explore collections <ArrowUpRight size={17} /></button>
      </div>
      <div className="collection-grid">
        {collections.map(([category, eyebrow, title, emphasis, image, filter]) => (
          <button className="collection-card collection-light" onClick={() => shop(filter)} key={category}>
            <Image src={image} alt={`${category} collection`} fill sizes="(max-width: 650px) 100vw, 25vw" />
            <div className="collection-copy"><span className="eyebrow">{eyebrow}</span><h3>{title}<br /><em>{emphasis}</em></h3><span className="collection-link">Discover {category.toLowerCase()} <ArrowUpRight size={17} /></span></div>
            <span className="collection-arrow"><ArrowUpRight /></span>
          </button>
        ))}
      </div>
    </section>
  );
}
