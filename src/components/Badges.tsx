import type { GroupKey } from "@/content/types";

/** Visual difficulty key from the exercise sheets: warm-up ... challenge. */
const STAR_META: Record<number, { label: string; classes: string }> = {
  0: { label: "Open", classes: "bg-white/5 text-ink-300 ring-white/10" },
  1: { label: "Warm-up", classes: "bg-emerald-400/10 text-emerald-300 ring-emerald-400/25" },
  2: { label: "Core", classes: "bg-sky-400/10 text-sky-300 ring-sky-400/25" },
  3: { label: "Applied", classes: "bg-violet-400/10 text-violet-300 ring-violet-400/25" },
  4: { label: "Challenge", classes: "bg-rose-400/10 text-rose-300 ring-rose-400/25" },
};

export function StarBadge({ stars, showLabel = true }: { stars: number; showLabel?: boolean }) {
  const meta = STAR_META[stars] ?? STAR_META[0];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${meta.classes}`}
      title={`Difficulty: ${meta.label}`}
    >
      <span aria-hidden className="font-mono tracking-tight">
        {stars > 0 ? "*".repeat(stars) : "o"}
      </span>
      {showLabel && <span>{meta.label}</span>}
    </span>
  );
}

const GROUP_META: Record<GroupKey, { label: string; classes: string }> = {
  conceptual: { label: "Conceptual", classes: "bg-amber-400/10 text-amber-300 ring-amber-400/25" },
  paper: { label: "Pencil & Paper", classes: "bg-blue-400/10 text-blue-300 ring-blue-400/25" },
  applied: { label: "Applied ML", classes: "bg-fuchsia-400/10 text-fuchsia-300 ring-fuchsia-400/25" },
  coding: { label: "Coding", classes: "bg-teal-400/10 text-teal-300 ring-teal-400/25" },
};

export function GroupBadge({ group }: { group: GroupKey }) {
  const meta = GROUP_META[group];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${meta.classes}`}
    >
      {meta.label}
    </span>
  );
}

export function groupLabel(group: GroupKey): string {
  return GROUP_META[group].label;
}
