// Typed accessors over the generated JSON. Server-only data (imported at build).
import type { Bank, Lesson, ManifestEntry, CourseMeta } from "./types";

import manifestJson from "./generated/manifest.json";
import lessonsJson from "./generated/lessons.json";
import banksJson from "./generated/banks.json";
import courseJson from "./generated/course.json";

export const course = courseJson as CourseMeta;
export const manifest = manifestJson as ManifestEntry[];
export const lessons = lessonsJson as Lesson[];
export const banks = banksJson as Bank[];

export function getManifest(): ManifestEntry[] {
  return [...manifest].sort((a, b) => a.id - b.id);
}

export function getLessonBySlug(slug: string): Lesson | undefined {
  return lessons.find((l) => l.slug === slug);
}

export function getBankBySlug(slug: string): Bank | undefined {
  return banks.find((b) => b.slug === slug);
}

export function getEntryBySlug(slug: string): ManifestEntry | undefined {
  return manifest.find((m) => m.slug === slug);
}

export function allSlugs(): string[] {
  return getManifest().map((m) => m.slug);
}

/** Neighbouring sections for prev/next navigation. */
export function neighbours(slug: string): {
  prev: ManifestEntry | null;
  next: ManifestEntry | null;
} {
  const ordered = getManifest();
  const idx = ordered.findIndex((m) => m.slug === slug);
  return {
    prev: idx > 0 ? ordered[idx - 1] : null,
    next: idx >= 0 && idx < ordered.length - 1 ? ordered[idx + 1] : null,
  };
}

export const totalQuestions = manifest.reduce((a, m) => a + m.questionCount, 0);
