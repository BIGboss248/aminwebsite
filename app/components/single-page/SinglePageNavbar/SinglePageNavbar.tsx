"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Menu } from "lucide-react";
import { Link } from "@/app/components/Link";
import { LocaleSwitcher } from "@/app/components/LocaleSwitcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { SinglePageNavbarSkeleton } from "./SinglePageNavbarSkeleton";
import { SinglePageMobileNav } from "./SinglePageMobileNav";
import { RidgeNavLink } from "./RidgeNavLink";
import { SITE_CONFIG } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import type {
  SinglePageNavbarProps,
  SinglePageNavItem,
} from "./SinglePageNavbar.types";

export { SinglePageNavbarSkeleton, SinglePageMobileNav };
export type {
  SinglePageNavbarProps,
  SinglePageNavbarSkeletonProps,
  SinglePageMobileNavProps,
  SinglePageNavItem,
} from "./SinglePageNavbar.types";

const SECTION_IDS = ["hero", "projects", "certifications", "contact"];

/** Sticky header height in pixels (`h-14`). */
const HEADER_HEIGHT = 56;

/** Fraction of the viewport height where a section becomes the active one. */
const SCROLL_SPY_ACTIVATION_RATIO = 0.3;

/**
 * Viewport Scroll-Spy Sticky Navigation Bar (`SinglePageNavbar`).
 *
 * Fixed-height (`h-14` / 56px) sticky glass header designed for the Single-Page Website experience.
 *
 * Features:
 * - **Viewport Scroll-Spy Engine**: Measures each section against a viewport activation line on scroll, so sections that stream in after mount are still tracked.
 * - **Smooth Anchor Navigation**: Intercepts anchor clicks and performs hardware-accelerated smooth scrolling to `#hero`, `#projects`, `#certifications`, and `#contact`.
 * - **Full RTL / LTR Parity**: Native Persian and English typography with dynamic bidirectional alignment.
 * - **Integrated Utility Cluster**: Seamless language switcher (`LocaleSwitcher`) and dark/light mode toggle (`ThemeToggle`).
 * - **Responsive Mobile Drawer**: Accessible collapsible menu sheet (`SinglePageMobileNav`) with ARIA modal semantics.
 *
 * @param props - Configuration options for the SinglePageNavbar component.
 * @returns A client-rendered sticky navigation header.
 */
export function SinglePageNavbar({
  className = "",
  brandName = SITE_CONFIG.author.name,
  activeLocale,
  activeSectionOverride,
  onLocaleChange,
  onThemeToggle,
}: SinglePageNavbarProps): React.JSX.Element {
  const contextLocale = useLocale() as "en" | "fa";
  const effectiveLocale = activeLocale ?? contextLocale;

  const t = useTranslations("single_page.nav");
  const tCommon = useTranslations("common");

  const [measuredSection, setMeasuredSection] = useState<string>("hero");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // A manual override wins for previews and tests; otherwise track the viewport.
  const activeSection = activeSectionOverride ?? measuredSection;

  const navItems: SinglePageNavItem[] = useMemo(
    () => [
      {
        id: "hero",
        label: t("hero"),
        href: "#hero",
      },
      {
        id: "projects",
        label: t("projects"),
        href: "#projects",
      },
      {
        id: "certifications",
        label: t("certifications"),
        href: "#certifications",
      },
      {
        id: "contact",
        label: t("contact"),
        href: "#contact",
      },
    ],
    [t],
  );

  // Smooth scroll handler
  const handleScrollToSection = useCallback((sectionId: string) => {
    setMeasuredSection(sectionId);
    setMobileMenuOpen(false);

    if (typeof window === "undefined") return;

    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      try {
        window.history.pushState(null, "", `#${sectionId}`);
      } catch {
        // Fallback if pushState is restricted
      }
    }
  }, []);

  // Viewport Scroll-Spy: highlight the last section whose top has crossed the
  // activation line. Sections are queried on every update instead of captured
  // once, because each page section streams in behind its own Suspense
  // boundary and may not exist yet when this effect first runs.
  useEffect(() => {
    if (activeSectionOverride || typeof window === "undefined") return;

    const firstSectionId = SECTION_IDS[0] ?? "hero";
    const lastSectionId = SECTION_IDS[SECTION_IDS.length - 1] ?? "contact";

    const updateActiveSection = () => {
      const scrollTop = window.scrollY;
      const viewportHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;

      if (scrollTop < HEADER_HEIGHT) {
        setMeasuredSection(firstSectionId);
        return;
      }

      // Short final sections may never cross the activation line, so the end
      // of the document always maps to the last section.
      if (
        documentHeight > viewportHeight &&
        viewportHeight + scrollTop >= documentHeight - 2
      ) {
        setMeasuredSection(lastSectionId);
        return;
      }

      const activationLine = viewportHeight * SCROLL_SPY_ACTIVATION_RATIO;
      let currentSectionId = firstSectionId;

      for (const id of SECTION_IDS) {
        const element = document.getElementById(id);
        if (!element) continue;

        if (element.getBoundingClientRect().top <= activationLine) {
          currentSectionId = id;
        }
      }

      setMeasuredSection(currentSectionId);
    };

    updateActiveSection();

    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection, { passive: true });
    window.addEventListener("load", updateActiveSection);
    window.addEventListener("pageshow", updateActiveSection);

    // Sections arrive after hydration (and grow as images load); re-measure
    // whenever the document height changes.
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(updateActiveSection);
      resizeObserver.observe(document.body);
    }

    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
      window.removeEventListener("load", updateActiveSection);
      window.removeEventListener("pageshow", updateActiveSection);
      resizeObserver?.disconnect();
    };
  }, [activeSectionOverride]);

  return (
    <>
      <header
        role="banner"
        className={cn(
          "sticky top-0 z-40 w-full h-14 border-b border-border/80 bg-background/85 backdrop-blur-md transition-colors duration-200",
          className,
        )}
      >
        <nav
          role="navigation"
          aria-label={t("main_nav")}
          className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
        >
          {/* 1. Start Cluster: Brand & Cockpit Identity */}
          <Link
            href={`#hero`}
            onClick={(e) => {
              e.preventDefault();
              handleScrollToSection("hero");
            }}
            className="group flex items-center gap-2.5 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-md"
            aria-label={brandName}
          >
            {/* Brand Logo Emblem */}
            <div className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card shadow-xs transition-all duration-200 group-hover:border-primary group-hover:shadow-md group-hover:shadow-primary/20 group-hover:rotate-6 overflow-hidden">
              <Image
                src="/logo.png"
                alt=""
                width={32}
                height={32}
                className="size-full object-contain p-0.5"
                priority
              />
            </div>

            {/* Monospace Brand Name */}
            <div className="font-mono text-xs font-bold tracking-wider text-foreground">
              <span>{brandName.toUpperCase()}</span>
            </div>
          </Link>

          {/* 2. Center Cluster: Scroll-Spy Section Links (Desktop/Tablet) */}
          <ul className="hidden md:flex items-center gap-1.5 list-none m-0 p-0">
            {navItems.map((item) => (
              <li key={item.id} className="flex">
                <RidgeNavLink
                  href={item.href}
                  label={item.label}
                  isActive={activeSection === item.id}
                  onSelect={() => handleScrollToSection(item.id)}
                />
              </li>
            ))}
          </ul>

          {/* 3. End Cluster: Locale Switcher, Theme Toggle & Mobile Toggle */}
          <div className="flex items-center gap-2">
            <LocaleSwitcher
              currentLocale={effectiveLocale}
              onLocaleChange={onLocaleChange}
              showAutonyms={false}
              className="h-8 text-xs"
            />

            <ThemeToggle onToggle={onThemeToggle} className="h-8 w-8" />

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t("toggle_menu")}
              aria-expanded={mobileMenuOpen}
              className="flex md:hidden h-8 w-8 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:text-foreground hover:border-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </nav>
      </header>

      {/* 4. Responsive Mobile Navigation Drawer */}
      <SinglePageMobileNav
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        items={navItems}
        activeSection={activeSection}
        onSelectSection={handleScrollToSection}
        brandName={brandName}
        activeLocale={effectiveLocale}
        onLocaleChange={onLocaleChange}
        onThemeToggle={onThemeToggle}
      />
    </>
  );
}

export default SinglePageNavbar;
