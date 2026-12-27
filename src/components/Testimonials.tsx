"use client";

import { useState } from "react";
import { Star, Pause, Play } from "lucide-react";

const firstRow = [
  { initials: "AM", name: "Avery M.", product: "The Muse · Eyeglasses", quote: "A considered shape that makes everyday styling feel effortless." },
  { initials: "RK", name: "Riley K.", product: "The Riviera · Sunglasses", quote: "Clean lines and a quietly distinctive look." },
  { initials: "SJ", name: "Sam J.", product: "The Harper · Eyeglasses", quote: "Thoughtful details give these frames a timeless feel." },
  { initials: "TN", name: "Taylor N.", product: "The Sol · Sunglasses", quote: "An easy-to-style silhouette with a little character." },
  { initials: "MC", name: "Morgan C.", product: "The Ellis · Computer Glasses", quote: "A polished shape that fits right into my daily routine." },
  { initials: "JP", name: "Jordan P.", product: "The Cove · Eyeglasses", quote: "Understated, versatile, and beautifully simple." },
];

const secondRow = [
  { initials: "AL", name: "Alex L.", product: "The Flora · Eyeglasses", quote: "A fresh take on a classic frame shape." },
  { initials: "DR", name: "Dev R.", product: "The Drift · Sunglasses", quote: "The details feel thoughtful without feeling overdone." },
  { initials: "KM", name: "Kai M.", product: "The Haven · Eyeglasses", quote: "A refined everyday look with a distinctive finish." },
  { initials: "NB", name: "Noah B.", product: "The Ember · Sunglasses", quote: "Simple styling and a silhouette that feels considered." },
  { initials: "EC", name: "Emery C.", product: "The Beacon · Eyeglasses", quote: "Modern, minimal, and easy to make my own." },
  { initials: "QS", name: "Quinn S.", product: "The Glimmer · Computer Glasses", quote: "An elegant shape that works across different looks." },
];

type Review = (typeof firstRow)[number];

function ReviewCards({ reviews, duplicate = false }: { reviews: Review[]; duplicate?: boolean }) {
  return reviews.map((review, index) => (
    <article className="testimonial-card" key={`${review.initials}-${index}`} aria-hidden={duplicate || undefined}>
      <div className="testimonial-stars" aria-label="Illustrative five-star rating">
        {[0, 1, 2, 3, 4].map(star => <Star key={star} size={14} fill="currentColor" strokeWidth={1.5} aria-hidden="true" />)}
      </div>
      <p className="testimonial-quote">“{review.quote}”</p>
      <div className="testimonial-author">
        <span className="testimonial-initials" aria-hidden="true">{review.initials}</span>
        <span className="testimonial-attribution"><strong>{review.name}</strong><small>{review.product}</small></span>
      </div>
    </article>
  ));
}

export default function Testimonials() {
  const [paused, setPaused] = useState(false);
  return (
    <section className="reviews testimonials" id="reviews" aria-labelledby="reviews-title" data-paused={paused}>
      <div className="section-wrap reviews-heading">
        <div><p className="eyebrow">THE VÉLORA EXPERIENCE</p><h2 id="reviews-title">Seen. Loved. Worn.</h2><p className="testimonials-subtitle">Every frame has a story.</p></div>
        <div className="testimonials-controls">
          <div className="testimonials-customer-count"><strong>1,000+</strong><span>Happy Customers</span><small>Demo figure · unverified</small></div>
          <p>Illustrative demo testimonials · fictional content</p>
          <button type="button" className="testimonials-toggle" aria-label={paused ? "Resume testimonial scrolling" : "Pause testimonial scrolling"} aria-pressed={paused} onClick={() => setPaused(value => !value)}>
            {paused ? <Play size={15} fill="currentColor" /> : <Pause size={15} />}<span>{paused ? "Resume" : "Pause"}</span>
          </button>
        </div>
      </div>
      <div className="testimonials-marquee" aria-label="Illustrative customer testimonials">
        <div className="testimonials-row testimonials-row-forward" role="group" tabIndex={0} aria-label="Sample testimonials, first row">
          <div className="testimonials-sequence"><ReviewCards reviews={firstRow} /><div className="testimonials-duplicate" aria-hidden="true"><ReviewCards reviews={firstRow} duplicate /></div></div>
        </div>
        <div className="testimonials-row testimonials-row-reverse" role="group" tabIndex={0} aria-label="Sample testimonials, second row">
          <div className="testimonials-sequence"><ReviewCards reviews={secondRow} /><div className="testimonials-duplicate" aria-hidden="true"><ReviewCards reviews={secondRow} duplicate /></div></div>
        </div>
      </div>
      <p className="testimonials-disclaimer">All testimonials, names, product pairings, and star ratings are fictional illustrative demo content.</p>
    </section>
  );
}
