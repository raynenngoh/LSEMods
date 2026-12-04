export const metadata = { title: "Support" };

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-36 lg:pb-8">
      <header className="band-grid rounded-[var(--radius)] px-5 py-10 text-white sm:px-8">
        <p className="font-data text-[11px] font-semibold uppercase tracking-[0.14em] text-mint">
          Taking our time
        </p>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
          Support is still being built
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
          We&apos;re taking the time to set this up properly so donations stay
          secure and transparent. This page will open for contributions when
          that&apos;s ready.
        </p>
        <p className="mt-6 inline-flex min-h-11 items-center rounded-full border border-white/36 bg-white/10 px-4 text-sm font-semibold text-white">
          Coming when it&apos;s right
        </p>
      </header>

      <section className="rounded-[var(--radius)] border border-line bg-surface p-5">
        <h2 className="font-display text-lg font-bold text-night">
          What support will cover
        </h2>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
          <li>Domain and hosting so the catalogue stays free to use</li>
          <li>Yearly LSE Calendar refresh and data checks</li>
          <li>A small buffer for renewals if something breaks</li>
        </ul>
        <p className="mt-4 text-sm text-muted">
          Until then, the site stays free. Thanks for your patience while we
          get the money side secure and open.
        </p>
      </section>
    </div>
  );
}
