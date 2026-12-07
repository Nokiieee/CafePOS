"use client";

import {
  createContext,
  use,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { PiList } from "react-icons/pi";

// On phones (below md) there's no room for the rail beside the page, so it's
// hidden and a ☰ button in each page's header slides it in from the left, as
// a drawer over the page. Tablets and laptops keep the rail on screen and
// never see either.
//
// The button sits in the page's header and the drawer in the rail, so they
// share whether it's open through this context. Its provider is in
// app/dashboard/layout.tsx, around every dashboard page.

/** The rail's breakpoint (Tailwind's md). Keep in sync with the md: classes in rail.tsx. */
const RAIL_ON_SCREEN = "(min-width: 48rem)";

type RailDrawerState = {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
};

const RailDrawerContext = createContext<RailDrawerState | null>(null);

export function RailDrawerProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  return <RailDrawerContext value={{ isOpen, setIsOpen }}>{children}</RailDrawerContext>;
}

function useRailDrawer(): RailDrawerState {
  const state = use(RailDrawerContext);
  if (!state) {
    throw new Error("The rail drawer must be used inside <RailDrawerProvider>.");
  }
  return state;
}

/** The ☰ button that opens the rail on phones. Put it first in the page's header. */
export function RailMenuButton() {
  const { setIsOpen } = useRailDrawer();

  return (
    <button
      type="button"
      aria-label="Open the navigation"
      aria-haspopup="dialog"
      onClick={() => setIsOpen(true)}
      className="-ml-2 flex size-11 shrink-0 items-center justify-center rounded-xl text-espresso-900 transition-colors duration-200 outline-none hover:bg-latte-100 focus-visible:ring-2 focus-visible:ring-espresso-700 active:bg-latte-200 md:hidden"
    >
      <PiList aria-hidden className="size-7" />
    </button>
  );
}

type RailDrawerProps = {
  /** The rail's column: the same logo, tiles and mode switch as on a tablet. */
  children: ReactNode;
};

// The drawer: the browser's own <dialog>, like the popups, so the page behind
// is dimmed and can't be tapped, and Escape closes it. A tap on the dimmed
// page closes it too, and so does a tap on any tile: picking a category or a
// page is what it was opened for.
export function RailDrawer({ children }: RailDrawerProps) {
  const { isOpen, setIsOpen } = useRailDrawer();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
      // As in the popups: focus the column itself, so Safari draws no focus
      // ring on the first tile.
      contentRef.current?.focus();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // If the screen gets wide enough for the rail while the drawer is open
  // (a phone turned sideways, a window made wider), the rail is back on
  // screen, so the drawer closes.
  useEffect(() => {
    if (!isOpen) return;
    const wide = window.matchMedia(RAIL_ON_SCREEN);
    function closeIfWide() {
      if (wide.matches) setIsOpen(false);
    }
    closeIfWide();
    wide.addEventListener("change", closeIfWide);
    return () => wide.removeEventListener("change", closeIfWide);
  }, [isOpen, setIsOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Navigation"
      onClose={() => setIsOpen(false)}
      onClick={(event) => {
        // The column fills the drawer, so a click on the <dialog> itself can
        // only be on the dimmed page around it.
        const isOutside = event.target === event.currentTarget;
        const isTile = event.target instanceof Element && event.target.closest("a, button");
        if (isOutside || isTile) dialogRef.current?.close();
      }}
      // Pinned to the left edge at full height (right-auto undoes the
      // dialog's centering), the rail's width, sliding in from the left.
      // The start is written as a plain `translate` value: Safari (WebKit)
      // doesn't animate from Tailwind's -translate-x-full, which sets it
      // through a CSS variable inside @starting-style.
      className="top-0 right-auto bottom-0 left-0 m-0 h-dvh max-h-none w-28 max-w-none overflow-hidden bg-latte-100 p-0 text-espresso-950 shadow-[12px_0_32px_-16px_rgb(42_24_16/0.45)] transition-[translate] duration-300 ease-out-expo backdrop:bg-espresso-950/40 motion-reduce:transition-none starting:open:[translate:-100%_0]"
    >
      <div ref={contentRef} tabIndex={-1} className="h-full outline-none">
        {/* Only drawn while open, so the tiles aren't in the page twice. */}
        {isOpen && children}
      </div>
    </dialog>
  );
}
