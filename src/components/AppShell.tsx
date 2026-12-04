import { AppFooter } from "./AppFooter";
import { AppHeader } from "./AppHeader";
import { MobileNav } from "./MobileNav";

/** Server shell: header / main / footer stay out of a client boundary so hydration can’t desync them. */
export function AppShell({
  children,
  session,
}: {
  children: React.ReactNode;
  session?: string;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-paper text-night">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-mint focus:px-3 focus:py-2 focus:text-mint-fg"
      >
        Skip to content
      </a>

      <AppHeader session={session} />

      <main
        id="main"
        className="mx-auto w-full max-w-[1200px] flex-1 px-4 pt-6 pb-6 lg:px-8 lg:pb-8"
      >
        {children}
      </main>

      <AppFooter />
      <MobileNav />
    </div>
  );
}
