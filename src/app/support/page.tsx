import { CalendarDays, Globe, LifeBuoy, Lock } from "lucide-react";

export const metadata = { title: "Support" };

const COSTS = [
  {
    title: "Domain and hosting",
    body: "Keeps lsemods.com online and free to use.",
    icon: Globe,
  },
  {
    title: "Yearly data refresh",
    body: "Time to re-collect and check LSE course data each year.",
    icon: CalendarDays,
  },
  {
    title: "Renewal buffer",
    body: "A small reserve for price rises or a failed renewal.",
    icon: LifeBuoy,
  },
] as const;

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 pb-36 sm:space-y-5 lg:pb-8">
      <header className="band-grid rounded-[var(--radius)] px-5 py-8 text-white sm:px-8 sm:py-10">
        <p className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-white/36 bg-white/10 px-3 font-data text-[11px] font-bold uppercase tracking-[0.14em] text-white">
          <Lock className="size-3.5 text-mint" aria-hidden strokeWidth={2.25} />
          Donations closed
        </p>
        <h1 className="mt-4 font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-4xl">
          Support is not open yet
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
          We will not take donations until payments run through Open Collective
          and are secure. Every payment and every cost will be listed in a
          public ledger, so you can see where the money goes.
        </p>
      </header>

      <section
        aria-labelledby="support-cover-heading"
        className="rounded-[var(--radius)] border border-line bg-surface p-4 sm:p-6"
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

        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {COSTS.map(({ title, body, icon: Icon }) => (
            <li
              key={title}
              className="rounded-[var(--radius-inner)] bg-lilac p-4"
            >
              <Icon
                className="size-5 text-indigo"
                aria-hidden
                strokeWidth={2}
              />
              <h3 className="mt-3 font-display text-base font-bold leading-snug text-night">
                {title}
              </h3>
              <p className="mt-1 text-sm leading-snug text-text-2">{body}</p>
            </li>
          ))}
        </ul>

        <p className="mt-4 text-sm leading-relaxed text-muted">
          This page does not collect payments or personal data.
        </p>
      </section>
    </div>
  );
}
