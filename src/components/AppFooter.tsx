"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

export function AppFooter() {
  const pathname = usePathname();
  /** Course detail has a fixed Add to Plan above the mobile tab bar. */
  const courseDetail = /^\/courses\/[^/]+/.test(pathname);

  return (
    <footer
      className={cn(
        "w-full border-t border-line bg-surface px-4 pt-5 text-sm text-muted lg:px-8 lg:pb-6",
        courseDetail ? "footer-pad-cta" : "footer-pad",
      )}
    >
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <p className="min-w-0 flex-1 leading-relaxed">
          <span className="font-semibold text-night">Disclaimer:</span> LSEmods is unofficial and
          not affiliated with LSE or LSESU. Details here can be incomplete or out of date. Check the{" "}
          <a
            className="text-violet underline underline-offset-2 hover:text-indigo"
            href="https://www.lse.ac.uk/resources/calendar"
            target="_blank"
            rel="noreferrer"
          >
            official LSE Calendar
          </a>
          .
        </p>
        <Link
          href="/about"
          className="inline-flex min-h-11 shrink-0 items-center text-violet underline underline-offset-2 hover:text-indigo"
        >
          About &amp; sources
        </Link>
      </div>
    </footer>
  );
}
