"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Per-topic quiz progress, persisted to localStorage so students can leave and
 * resume, and so the Home/Learn pages can show completion badges.
 *
 * Shape (per slug):
 *   { graded: { [questionId]: "got" | "review" }, completedAt?: number }
 */

export type Grade = "got" | "review";

export interface TopicProgress {
  graded: Record<string, Grade>;
  completedAt?: number;
  updatedAt?: number;
}

export type AllProgress = Record<string, TopicProgress>;

const KEY = "linalg-ml:progress:v1";

function safeRead(): AllProgress {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AllProgress) : {};
  } catch {
    return {};
  }
}

function safeWrite(data: AllProgress) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(data));
    // Notify other hook instances in the same tab.
    window.dispatchEvent(new CustomEvent("linalg-progress-change"));
  } catch {
    /* storage full / unavailable — ignore */
  }
}

/** Read-only view of all progress (re-renders on change). Safe during SSR. */
export function useAllProgress(): AllProgress {
  const [data, setData] = useState<AllProgress>({});
  useEffect(() => {
    setData(safeRead());
    const handler = () => setData(safeRead());
    window.addEventListener("linalg-progress-change", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("linalg-progress-change", handler);
      window.removeEventListener("storage", handler);
    };
  }, []);
  return data;
}

/** Mutable progress for a single topic. */
export function useTopicProgress(slug: string) {
  const [progress, setProgress] = useState<TopicProgress>({ graded: {} });

  useEffect(() => {
    const all = safeRead();
    setProgress(all[slug] ?? { graded: {} });
    const handler = () => {
      const next = safeRead();
      setProgress(next[slug] ?? { graded: {} });
    };
    window.addEventListener("linalg-progress-change", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("linalg-progress-change", handler);
      window.removeEventListener("storage", handler);
    };
  }, [slug]);

  const grade = useCallback(
    (questionId: string, value: Grade) => {
      const all = safeRead();
      const cur = all[slug] ?? { graded: {} };
      const graded = { ...cur.graded, [questionId]: value };
      all[slug] = { ...cur, graded, updatedAt: Date.now() };
      safeWrite(all);
      setProgress(all[slug]);
    },
    [slug]
  );

  const markCompleted = useCallback(() => {
    const all = safeRead();
    const cur = all[slug] ?? { graded: {} };
    all[slug] = { ...cur, completedAt: Date.now(), updatedAt: Date.now() };
    safeWrite(all);
    setProgress(all[slug]);
  }, [slug]);

  const reset = useCallback(() => {
    const all = safeRead();
    delete all[slug];
    safeWrite(all);
    setProgress({ graded: {} });
  }, [slug]);

  return { progress, grade, markCompleted, reset };
}

/** Convenience summary used by cards. */
export function summarize(p: TopicProgress | undefined, total: number) {
  const graded = p?.graded ?? {};
  const answered = Object.keys(graded).length;
  const got = Object.values(graded).filter((g) => g === "got").length;
  const review = answered - got;
  return {
    answered,
    got,
    review,
    total,
    remaining: Math.max(0, total - answered),
    done: total > 0 && answered >= total,
    pct: total > 0 ? Math.round((answered / total) * 100) : 0,
  };
}
