// Shared types for the generated content. Mirrors scripts/build-content.mjs output.

export type GroupKey = "conceptual" | "paper" | "applied" | "coding";

export interface GroupMeta {
  key: GroupKey;
  label: string;
  heading: string;
  count: number;
}

export interface Question {
  id: string;
  label: string; // "C1", "P3", "A2", "Code 1"
  group: GroupKey;
  stars: number; // 0..4
  prompt: string; // markdown (may contain LaTeX, code fences, tables)
  hasSolution: boolean;
  solution: string | null; // markdown
  solutionSummary: string | null;
}

export interface Bank {
  sectionId: number;
  slug: string;
  exTitle: string;
  groups: GroupMeta[];
  questions: Question[];
  total: number;
  withSolutions: number;
}

export interface Lesson {
  id: number;
  slug: string;
  title: string;
  time: string;
  covers: string;
  emoji: string;
  markdown: string;
}

export interface ManifestEntry {
  id: number;
  slug: string;
  emoji: string;
  time: string;
  covers: string;
  title: string;
  questionCount: number;
  solutionCount: number;
  groups: GroupMeta[];
}

export interface CourseMeta {
  title: string;
  references: string[];
}
