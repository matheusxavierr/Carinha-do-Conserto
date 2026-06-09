"use client";

import { useEffect, useRef, useState } from "react";

function Stars({ rating }) {
  return (
    <div className="stars" aria-label={`${rating} de 5 estrelas`}>
      {"★".repeat(Math.round(rating))}
      <span>{"★".repeat(5 - Math.round(rating))}</span>
    </div>
  );
}

export default function ReviewsCarousel({ reviews }) {
  const viewportRef = useRef(null);
  const [active, setActive] = useState(0);

  function goTo(index) {
    const viewport = viewportRef.current;
    const card = viewport?.querySelector(`[data-review-index="${index}"]`);
    if (!viewport || !card) return;

    viewport.scrollTo({ left: card.offsetLeft, behavior: "smooth" });
    setActive(index);
  }

  function move(direction) {
    const next = (active + direction + reviews.length) % reviews.length;
    goTo(next);
  }

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return undefined;

    const updateActive = () => {
      const cards = [...viewport.querySelectorAll("[data-review-index]")];
      const closest = cards.reduce((best, card) => (
        Math.abs(card.offsetLeft - viewport.scrollLeft) <
        Math.abs(best.offsetLeft - viewport.scrollLeft) ? card : best
      ), cards[0]);
      if (closest) setActive(Number(closest.dataset.reviewIndex));
    };

    viewport.addEventListener("scrollend", updateActive);
    return () => viewport.removeEventListener("scrollend", updateActive);
  }, []);

  return (
    <div className="reviews-carousel">
      <div className="review-viewport" ref={viewportRef}>
        <div className="review-track">
          {reviews.map((review, index) => (
            <article
              className={index % 3 === 1 ? "purple-card" : ""}
              data-review-index={index}
              key={`${review.author}-${index}`}
            >
              <div>
                <Stars rating={review.rating} />
                <p>“{review.text}”</p>
              </div>
              <footer>
                {review.photoUrl ? (
                  <img src={review.photoUrl} alt="" referrerPolicy="no-referrer" />
                ) : (
                  <span className="review-avatar">{review.author.slice(0, 2).toUpperCase()}</span>
                )}
                <div>
                  {review.authorUrl ? (
                    <a href={review.authorUrl} target="_blank" rel="noopener noreferrer"><b>{review.author}</b></a>
                  ) : <b>{review.author}</b>}
                  <small>{review.relativeTime ?? "Avaliação no Google"}</small>
                </div>
                {review.reviewUrl && (
                  <a className="review-link" href={review.reviewUrl} target="_blank" rel="noopener noreferrer" aria-label="Abrir avaliação no Google">G</a>
                )}
              </footer>
            </article>
          ))}
        </div>
      </div>
      <div className="carousel-controls">
        <div className="carousel-dots" aria-label="Selecionar avaliação">
          {reviews.map((review, index) => (
            <button
              className={active === index ? "active" : ""}
              type="button"
              key={`${review.author}-dot-${index}`}
              onClick={() => goTo(index)}
              aria-label={`Ir para avaliação ${index + 1}`}
            />
          ))}
        </div>
        <div className="carousel-arrows">
          <button type="button" onClick={() => move(-1)} aria-label="Avaliação anterior">←</button>
          <button type="button" onClick={() => move(1)} aria-label="Próxima avaliação">→</button>
        </div>
      </div>
    </div>
  );
}
