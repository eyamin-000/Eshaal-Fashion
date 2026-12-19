"use client";

import { useState } from "react";
import { reviews } from "@/lib/data";
import { Arrows } from "./Controls";
import { Motif } from "./Brand";

export default function Reviews() {
  const [index, setIndex] = useState(0);
  const review = reviews[index];
  return (
    <section id="reviews" className="reviews" aria-label="Customer reviews" aria-roledescription="carousel">
      <div data-reveal>
        <h2 className="eyebrow justify-center"><Motif />Client Stories<Motif /></h2>
        <div aria-live="polite" aria-atomic="true" className="quotes">
          <figure key={index}>
            <blockquote>“{review.quote}”</blockquote>
            <figcaption>
              <strong>{review.name}</strong>
              <span>{review.city} &nbsp;·&nbsp; {review.product}</span>
            </figcaption>
          </figure>
        </div>
        <div className="flex justify-center">
          <Arrows name="review" move={step => setIndex((index + step + reviews.length) % reviews.length)} />
        </div>
      </div>
    </section>
  );
}
