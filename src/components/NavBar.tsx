"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/learn", label: "Learn" },
  { href: "/quiz", label: "Practice" },
];

export function NavBar() {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <div className="pointer-events-none sticky top-0 z-50 flex justify-center px-4 pt-4 sm:pt-5">
      <header className="pointer-events-auto glass ring-gradient flex items-center gap-1 rounded-full p-1.5 ring-1 ring-white/10 shadow-[0_8px_40px_-12px_rgba(0,0,0,0.7)] sm:gap-2 sm:p-2">
        <Link href="/" className="group flex items-center gap-2.5 rounded-full px-2 py-1">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 font-display text-lg font-bold text-white shadow-[0_0_24px_-4px_rgba(91,111,255,0.8)] transition duration-200 ease-out-strong group-hover:scale-105">
            &sum;
          </span>
          <span className="hidden flex-col leading-none sm:flex">
            <span className="font-display text-sm font-semibold tracking-tight text-ink-50">
              LinAlg<span className="text-volt-300">/</span>ML
            </span>
            <span className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-400">
              maths for machines
            </span>
          </span>
        </Link>

        <nav className="flex items-center gap-0.5 pl-1" aria-label="Primary">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={[
                "rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-150 sm:px-4",
                isActive(l.href)
                  ? "bg-white/10 text-ink-50"
                  : "text-ink-300 hover:bg-white/5 hover:text-ink-50",
              ].join(" ")}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <Link
          href="/learn/vectors-as-data"
          className="ml-0.5 hidden items-center gap-1.5 rounded-full bg-volt-300 px-4 py-2 text-sm font-semibold text-ink-950 transition duration-200 ease-out-strong hover:bg-volt-200 active:scale-[0.97] sm:inline-flex"
        >
          Start
          <span aria-hidden className="transition-transform duration-200 ease-out-strong group-hover:translate-x-0.5">
            &rarr;
          </span>
        </Link>
      </header>
    </div>
  );
}
