"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Info } from "lucide-react";
import { cn } from "@/lib/cn";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { NAV_LINKS } from "./appNav";

export function AppHeader({ session }: { session?: string }) {
  const pathname = usePathname();
  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="band-grid sticky top-0 z-40 text-white">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-4 px-4 lg:h-16 lg:px-8">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={active(href) ? "page" : undefined}
              className={cn(
                "inline-flex h-11 items-center rounded-full px-4 text-sm font-medium transition-colors",
                active(href)
                  ? "bg-white/14 text-white"
                  : "text-white/80 hover:bg-white/10 hover:text-white",
              )}
            >
              {label}
            </Link>
          ))}
          <Link
            href="/about"
            aria-current={active("/about") ? "page" : undefined}
            className={cn(
              "ml-1 inline-flex h-11 items-center gap-1 rounded-full px-3 text-sm",
              active("/about") ? "bg-white/14 text-white" : "text-white/70 hover:text-white",
            )}
          >
            <Info className="size-4" aria-hidden />
            About
          </Link>
        </nav>
        <div className="flex items-center gap-1">
          {session ? (
            <p className="hidden font-data text-xs text-white/70 tabular sm:block">{session}</p>
          ) : null}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
