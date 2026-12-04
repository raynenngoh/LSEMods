import Link from "next/link";
import { HardDrive, MessageSquare, ServerOff } from "lucide-react";

export const metadata = { title: "About" };

const POLICY = [
  {
    title: "No accounts",
    body: "You never sign up or log in. We keep nothing personal on a server.",
    tone: "grades-fact-entered",
    icon: ServerOff,
  },
  {
    title: "Stays in your browser",
    body: "Your plan and marks are saved on this device only. Use Export in Course Builder to back them up.",
    tone: "grades-fact-later",
    icon: HardDrive,
  },
  {
    title: "Comments are opt-in",
    body: "Course comments use Disqus. They load only after you press Load Comments.",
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
          A student-built course planner for picking LSE modules. Not affiliated
          with, endorsed by, or connected to the London School of Economics and
          Political Science.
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

      <section
        aria-labelledby="data-policy-heading"
        className="rounded-[var(--radius)] border border-line bg-surface p-4 sm:p-5"
      >
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
          <div>
            <p className="font-data text-[11px] font-semibold uppercase tracking-[0.12em] text-indigo">
              Privacy
            </p>
            <h2
              id="data-policy-heading"
              className="mt-1 font-display text-xl font-bold tracking-tight text-night"
            >
              Our data policy
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-snug text-muted sm:text-right">
            Three things to know.
          </p>
        </div>

        <ol className="mt-4 grid gap-2.5 sm:grid-cols-3">
          {POLICY.map(({ title, body, tone, icon: Icon }, index) => (
            <li
              key={title}
              className={`${tone} flex flex-col rounded-[var(--radius-inner)] p-3.5`}
            >
              <div className="flex items-center gap-2">
                <span className="font-data text-xs font-bold tabular-nums opacity-70">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Icon className="size-4 opacity-80" aria-hidden strokeWidth={2} />
              </div>
              <h3 className="mt-2 font-display text-base font-bold leading-snug">
                {title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed">{body}</p>
            </li>
          ))}
        </ol>

        <p className="mt-4 text-sm leading-relaxed text-muted">
          Always confirm modules on the{" "}
          <a
            href="https://www.lse.ac.uk/resources/calendar"
            className="font-semibold text-violet underline underline-offset-2 hover:text-indigo"
            target="_blank"
            rel="noreferrer"
          >
            official LSE Calendar
          </a>
          .
        </p>
      </section>
    </div>
  );
}
