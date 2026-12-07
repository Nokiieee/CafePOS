import { Suspense } from "react";
import { RailMenuButton } from "@/components/pos/rail-drawer";
import { SignedInAs, SignedInAsFallback } from "@/components/pos/signed-in-as";

// The top of each Manage page (Orders, Summary, Menu): the ☰ button (phones
// only: it opens the rail as a drawer), the page's title, and the account
// pill on the right.
export function PageHeader({ title }: { title: string }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-3 sm:gap-x-6">
      <div className="flex items-center gap-2">
        <RailMenuButton />
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
      </div>
      <div className="min-w-0 max-w-full">
        {/* The pill needs the session (Cache Components rule). */}
        <Suspense fallback={<SignedInAsFallback />}>
          <SignedInAs />
        </Suspense>
      </div>
    </header>
  );
}
