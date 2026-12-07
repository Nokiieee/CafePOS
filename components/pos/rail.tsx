import Link from "next/link";
import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import { PiCoffeeBeanFill } from "react-icons/pi";
import { RailDrawer } from "./rail-drawer";

// The latte-colored column on the left of every dashboard page: the logo at
// the top, the mode's own tiles in the middle (categories in Register mode,
// pages in Manage mode), and the switch to the other mode at the bottom.
// On phones (below md) it's hidden, and the page header's ☰ button slides the
// same column in as a drawer (rail-drawer.tsx).

// Tile size and gap, in px. The category puck's position is calculated from these.
export const TILE_HEIGHT = 76;
export const TILE_GAP = 8;

type RailProps = {
  /** The middle: category tiles on the cashier screen. */
  children: ReactNode;
  /** Pinned to the bottom: links to other pages, stacked like the tiles above. */
  footer: ReactNode;
};

export function Rail({ children, footer }: RailProps) {
  const column = (
    <>
      {/* Logo mark */}
      <div className="flex flex-col items-center gap-1 text-espresso-900">
        <PiCoffeeBeanFill aria-hidden className="size-9" />
        <span className="text-xs font-semibold tracking-tight">Cafe POS</span>
      </div>

      <div className="flex-1">{children}</div>

      <nav aria-label="Pages" className="flex flex-col" style={{ gap: TILE_GAP }}>
        {footer}
      </nav>
    </>
  );

  return (
    <>
      {/* On screen from md up (tablets and laptops). */}
      <aside className={`hidden w-28 shrink-0 bg-latte-100 md:flex ${COLUMN}`}>{column}</aside>

      {/* Below md: the same column, in the drawer. */}
      <RailDrawer>
        <div className={`flex h-full ${COLUMN}`}>{column}</div>
      </RailDrawer>
    </>
  );
}

// The column's layout, the same on screen and in the drawer. It scrolls if
// the screen is too short for every tile, without showing a scrollbar.
const COLUMN = "flex-col items-center gap-8 overflow-y-auto py-6 [scrollbar-width:none]";

// The "puck": one brown fill that glides to the selected tile. It goes first
// in a list of tiles (the <ul> needs `relative`) and slides behind them, with
// the same speed and curve everywhere. Screen readers skip it; the tile itself
// carries aria-current.
export function RailPuck({ index }: { index: number }) {
  return (
    <li
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 rounded-2xl bg-espresso-700 shadow-[0_6px_14px_-6px_rgb(61_36_25/0.55)] transition-transform duration-500 ease-out-expo motion-reduce:transition-none"
      style={{
        height: TILE_HEIGHT,
        transform: `translateY(${index * (TILE_HEIGHT + TILE_GAP)}px)`,
      }}
    />
  );
}

/** A tile that sits over a puck: milk text when selected, see-through otherwise. */
export function puckTileClass(isSelected: boolean): string {
  return `flex w-20 flex-col items-center justify-center gap-1.5 rounded-2xl text-sm font-medium transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-espresso-700 focus-visible:ring-offset-2 focus-visible:ring-offset-latte-100 ${
    isSelected ? "text-milk" : "text-roast-500 hover:bg-latte-200 active:bg-latte-300"
  }`;
}

type RailLinkProps = {
  // Register mode's Manage tile goes to Orders; Manage mode's Register tile
  // goes to the cashier screen.
  href: "/dashboard" | "/dashboard/orders";
  label: string;
  /** Outline icon, for when this isn't the current page. */
  icon: IconType;
  /** Filled icon, for the current page. */
  activeIcon: IconType;
  isCurrent?: boolean;
};

// A tile that goes to another page. On its own page it's filled brown, like
// the selected category's puck.
export function RailLink({ href, label, icon, activeIcon, isCurrent = false }: RailLinkProps) {
  const Icon = isCurrent ? activeIcon : icon;

  return (
    <Link
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      className={`flex w-20 flex-col items-center justify-center gap-1.5 rounded-2xl text-sm font-medium transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-espresso-700 focus-visible:ring-offset-2 focus-visible:ring-offset-latte-100 ${
        isCurrent
          ? "bg-espresso-700 text-milk shadow-[0_6px_14px_-6px_rgb(61_36_25/0.55)]"
          : "text-roast-500 hover:bg-latte-200 active:bg-latte-300"
      }`}
      style={{ height: TILE_HEIGHT }}
    >
      <Icon aria-hidden className="size-7" />
      {label}
    </Link>
  );
}
