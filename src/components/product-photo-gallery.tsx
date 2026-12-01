"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";

export type ProductPhoto = {
  id: string;
  url: string;
  sourceUrl: string | null;
  alt: string | null;
};

type ProductPhotoGalleryProps = {
  photos: readonly ProductPhoto[];
  productName: string;
};

export function ProductPhotoGallery({ photos, productName }: ProductPhotoGalleryProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => () => {
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
  }, []);

  function goToPhoto(index: number) {
    const viewport = viewportRef.current;
    if (!viewport || index < 0 || index >= photos.length) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    viewport.scrollTo({ left: index * viewport.clientWidth, behavior: reducedMotion ? "auto" : "smooth" });
    setActiveIndex(index);
  }

  function updateActivePhoto() {
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    settleTimerRef.current = setTimeout(() => {
      const viewport = viewportRef.current;
      if (!viewport || viewport.clientWidth === 0) return;
      setActiveIndex(Math.min(photos.length - 1, Math.round(viewport.scrollLeft / viewport.clientWidth)));
    }, 90);
  }

  if (photos.length === 0) return null;

  return (
    <div className="product-photo-gallery" role="region" aria-roledescription="carousel" aria-label={`${productName} photos`}>
      <div className="product-photo-viewport" ref={viewportRef} onScroll={updateActivePhoto} tabIndex={0} aria-label="Scroll through product photos">
        {photos.map((photo, index) => (
          <figure className="product-photo-slide" key={photo.id}>
            <Image
              src={photo.url}
              alt={photo.alt ?? `${productName}, photo ${index + 1}`}
              width={1600}
              height={1000}
              sizes="(max-width: 700px) 100vw, 50vw"
              unoptimized
              draggable={false}
            />
          </figure>
        ))}
      </div>
      <div className="product-photo-toolbar">
        <a className="product-photo-source" href={photos[activeIndex]?.sourceUrl ?? photos[activeIndex]?.url} target="_blank" rel="noreferrer">
          Photo source <ArrowUpRight size={12} />
        </a>
        {photos.length > 1 && (
          <div className="product-photo-controls" aria-label="Photo navigation">
            <button type="button" onClick={() => goToPhoto(activeIndex - 1)} disabled={activeIndex === 0} aria-label="Previous photo">
              <ChevronLeft size={16} />
            </button>
            <span aria-live="polite">{activeIndex + 1} / {photos.length}</span>
            <button type="button" onClick={() => goToPhoto(activeIndex + 1)} disabled={activeIndex === photos.length - 1} aria-label="Next photo">
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
      {photos.length > 1 && (
        <div className="product-photo-dots" aria-label="Choose a photo">
          {photos.map((photo, index) => (
            <button
              type="button"
              key={photo.id}
              className={index === activeIndex ? "active" : ""}
              onClick={() => goToPhoto(index)}
              aria-label={`Show photo ${index + 1}`}
              aria-current={index === activeIndex ? "true" : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}
