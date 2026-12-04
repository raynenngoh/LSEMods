import { CalendarDays, Globe, ShieldAlert } from "lucide-react";

export const metadata = { title: "Support" };

const COSTS = [
  {
    title: "Domain and hosting",
    body: "Keeps lsemods.com online and free to use.",
    tone: "grades-fact-later",
    icon: Globe,
  },
  {
    title: "Yearly data refresh",
    body: "Pays for the time to update and check course data each session.",
    tone: "grades-fact-entered",
    icon: CalendarDays,
  },
  {
    title: "Renewals buffer",
    body: "A small reserve if hosting or the domain needs an urgent fix.",
    tone: "grades-fact-needed",
    icon: ShieldAlert,
  },
] as const;

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 pb-36 lg:pb-8">
      <header className="band-grid rounded-[var(--radius)] px-5 py-9 text-white sm:px-8">
        <p className="inline-flex min-h-8 items-center rounded-full border border-transparent bg-mint px-3 text-xs font-bold text-night">
          Not open yet
        </p>
        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
          Support us
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
          Donations are paused while we finish Open Collective. We want payments
          to be secure, with a public ledger of what comes in and what goes out.
        </p>
      </header>

      <section
        aria-labelledby="support-cover-heading"
        className="rounded-[var(--radius)] border border-line bg-surface p-4 sm:p-5"
      >
        <h2
          id="support-cover-heading"
          className="font-display text-xl font-bold tracking-tight text-night"
        >
          What donations would pay for
        </h2>
        <p className="mt-1 text-sm text-muted">
          Running costs only. The site stays free either way.
        </p>

        <ul className="mt-4 grid gap-2.5 sm:grid-cols-3">
          {COSTS.map(({ title, body, tone, icon: Icon }) => (
            <li
              key={title}
              className={`${tone} rounded-[var(--radius-inner)] p-3.5`}
            >
              <Icon className="size-4 opacity-80" aria-hidden strokeWidth={2} />
              <h3 className="mt-2 font-display text-base font-bold leading-snug">
                {title}
              </h3>
              <p className="mt-1.5 text-sm leading-snug opacity-90">{body}</p>
            </li>
          ))}
        </ul>

        <p className="mt-4 text-sm leading-relaxed text-muted">
          Check back here once the ledger is live. Thanks for waiting.
        </p>
      </section>
    </div>
  );
}
