"use client";

import { useState } from "react";
import { useAllProgress } from "./useProgress";

/** Clears all saved quiz progress (with a confirm step). */
export function ResetAllProgress() {
  const all = useAllProgress();
  const [confirming, setConfirming] = useState(false);
  const hasAny = Object.keys(all).length > 0;

  if (!hasAny) return null;

  function clear() {
    try {
      window.localStorage.removeItem("linalg-ml:progress:v1");
      window.dispatchEvent(new CustomEvent("linalg-progress-change"));
    } catch {
      /* ignore */
    }
    setConfirming(false);
  }

  if (confirming) {
    return (
      <span className="inline-flex items-center gap-2 text-xs">
        <span className="text-ink-300">Clear all saved progress?</span>
        <button
          onClick={clear}
          className="rounded-full bg-rose-500 px-3 py-1 font-semibold text-white transition duration-200 ease-out-strong hover:bg-rose-400 active:scale-[0.97]"
        >
          Yes, reset
        </button>
        <button
          onClick={() => setConfirming(false)}
          className="rounded-full px-3 py-1 font-medium text-ink-300 transition duration-200 ease-out-strong hover:bg-white/5 active:scale-[0.97]"
        >
          Cancel
        </button>
      </span>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="font-mono text-xs font-medium text-ink-400 underline-offset-4 transition duration-200 ease-out-strong hover:text-rose-400 hover:underline active:scale-[0.97]"
    >
      Reset all progress
    </button>
  );
}
