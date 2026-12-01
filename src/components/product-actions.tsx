"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, Check, Scale } from "lucide-react";
import { z } from "zod";

const slugListSchema = z.array(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)).max(100);
const SAVED_KEY = "techverdict.saved-products";
const COMPARE_KEY = "techverdict.compare-products";

function readSlugs(key: string) {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    const result = slugListSchema.safeParse(value);
    return result.success ? result.data : [];
  } catch {
    return [];
  }
}

export function ProductActions({ slug }: { slug: string }) {
  const router = useRouter();
  const [isSaved, setIsSaved] = useState(false);
  const [isCompared, setIsCompared] = useState(false);
  const [compareMessage, setCompareMessage] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setIsSaved(readSlugs(SAVED_KEY).includes(slug));
      setIsCompared(readSlugs(COMPARE_KEY).includes(slug));
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [slug]);

  function toggleSaved() {
    const current = readSlugs(SAVED_KEY);
    const next = current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug];
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    setIsSaved(next.includes(slug));
  }

  function toggleCompare() {
    const current = readSlugs(COMPARE_KEY);
    const next = current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug].slice(-4);
    localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
    setIsCompared(next.includes(slug));
    if (next.length > 1) {
      router.push(`/compare?products=${encodeURIComponent(next.join(","))}`);
    } else {
      setCompareMessage(next.length ? "Added. Choose another product to compare." : "Removed from comparison.");
    }
  }

  return (
    <div className="product-actions">
      <button type="button" className="secondary-button" onClick={toggleSaved} aria-pressed={isSaved}>
        {isSaved ? <Check size={15} /> : <Bookmark size={15} />} {isSaved ? "Saved" : "Save"}
      </button>
      <button type="button" className="secondary-button" onClick={toggleCompare} aria-pressed={isCompared}>
        <Scale size={15} /> {isCompared ? "Selected" : "Compare"}
      </button>
      <span className="sr-only" aria-live="polite">{compareMessage}</span>
    </div>
  );
}
