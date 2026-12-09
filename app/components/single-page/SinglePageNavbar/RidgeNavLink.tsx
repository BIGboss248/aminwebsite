/**
 * From Uiverse.io by Navarog21 - https://uiverse.io/Navarog21/loud-bird-67
 * MIT License, Copyright (c) Navarog21 (Arkiweez)
 *
 * Adapted to this project: the look, hover masks, and timings live in the
 * scoped `.ridge-nav-link` class in `app/globals.css`, using theme tokens
 * instead of the source's fixed `#149CEA` / `#212121` / `white` palette.
 */

"use client";

import React from "react";
import { cn } from "@/lib/utils";
import type { SinglePageNavLinkProps } from "./SinglePageNavbar.types";

/**
 * Ridge-Outlined Navigation Link (`RidgeNavLink`).
 *
 * Desktop-only section link styled as the Uiverse "loud-bird" ridge button:
 * a transparent plate with a 3px ridge border, two background-coloured masks
 * that cover the top and bottom border segments, and a scale-to-zero reveal
 * plus an inset primary glow on hover.
 *
 * Implemented as an anchor (not a `<button>`) so it keeps native link
 * semantics, `href` targets, and the scroll-spy `aria-current` contract.
 *
 * @param props - Anchor target, localized label, active state, and select handler.
 * @returns A client-rendered ridge-outline navigation anchor.
 */
export function RidgeNavLink({
  href,
  label,
  isActive = false,
  onSelect,
  className = "",
}: SinglePageNavLinkProps): React.JSX.Element {
  return (
    <a
      href={href}
      onClick={(event) => {
        event.preventDefault();
        onSelect();
      }}
      aria-current={isActive ? "true" : undefined}
      className={cn("ridge-nav-link", className)}
    >
      <span className="relative z-10 whitespace-nowrap">{label}</span>
    </a>
  );
}

export default RidgeNavLink;
