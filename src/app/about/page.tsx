import Link from "next/link";
import { BookOpen, ExternalLink, MessageSquare, Shield } from "lucide-react";

export const metadata = { title: "About" };

const PILLARS = [
  {
    title: "Local only",
    body: "No accounts, no database, nothing personal stored on a server.",
    tone: "grades-fact-entered",
    icon: Shield,
  },
  {
    title: "Your browser",
    body: "Degree plans and marks stay on this device. Export from Course Builder for a backup.",
    tone: "grades-fact-later",
    icon: BookOpen,
  },
  {
    title: "Opt-in comments",
    body: "Course comments run on Disqus and load only after you choose to.",
    tone: "grades-fact-needed",
    icon: MessageSquare,
  },
] as const;

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 pb-36 lg:pb-8">
      <header className="band-grid rounded-[var(--radius)] px-5 py-9 text-white sm:px-8">
        <p className="inline-flex min-h-8 items-center rounded-full border border-marigold/40 bg-marigold px-3 text-xs font-bold text-night">
          Unofficial student project
        </p>
        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
          About LSEmods
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
          Built by students for picking modules. Not affiliated with, endorsed by,
          or connected to the London School of Economics and Political Science.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            href="/courses"
            className="btn-primary inline-flex items-center justify-center px-5"
          >
            Browse Courses
          </Link>
          <Link
            href="/community"
            className="inline-flex min-h-12 items-center justify-center rounded-[var(--radius-control)] border border-white/36 px-5 text-sm font-semibold text-white"
          >
            Join Community
          </Link>
        </div>
      </header>

      <section className="rounded-[var(--radius)] border border-line bg-surface p-4 sm:p-5">
        <h2 className="font-display text-lg font-bold text-night">Where the data comes from</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          We pull course and programme details offline from the public LSE Calendar
          and ship them as static JSON. Always check the{" "}
          <a
            href="https://www.lse.ac.uk/resources/calendar"
            className="font-semibold text-violet underline underline-offset-2 hover:text-indigo"
            target="_blank"
            rel="noreferrer"
          >
            official Calendar
          </a>{" "}
          before you finalise modules.
        </p>
      </section>

      <section>
        <h2 className="font-display text-lg font-bold text-night">How we treat your data</h2>
        <ul className="mt-3 grid gap-2.5 sm:grid-cols-3">
          {PILLARS.map(({ title, body, tone, icon: Icon }) => (
            <li
              key={title}
              className={`${tone} rounded-[var(--radius-inner)] p-3.5`}
            >
              <Icon className="size-4 opacity-80" aria-hidden strokeWidth={2} />
              <h3 className="mt-2 font-display text-base font-bold">{title}</h3>
              <p className="mt-1 text-sm leading-snug opacity-85">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3 rounded-[var(--radius)] border border-line bg-lilac-deep p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-base font-bold text-night">Open sources</h2>
          <p className="mt-1 text-sm text-muted">
            Catalogue work builds on the upstream LSEMods project.
          </p>
        </div>
        <a
          href="https://github.com/lyon-9498/LSEMods"
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[var(--radius-control)] border border-line-strong bg-surface px-4 text-sm font-semibold text-indigo hover:bg-lilac"
          target="_blank"
          rel="noreferrer"
        >
          <ExternalLink className="size-4" aria-hidden strokeWidth={2} />
          lyon-9498/LSEMods
        </a>
      </section>
    </div>
  );
}
