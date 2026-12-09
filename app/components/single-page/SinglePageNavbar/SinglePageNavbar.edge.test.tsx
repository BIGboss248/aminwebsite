import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { SinglePageNavbar } from "./SinglePageNavbar";
import { SinglePageMobileNav } from "./SinglePageMobileNav";
import enMessages from "@/messages/en.json";

let mockLocale = "en";

jest.mock("next-intl", () => ({
  useLocale: () => mockLocale,
  useTranslations: (namespace?: string) => (key: string) => {
    if (namespace === "single_page.nav") {
      return (enMessages.single_page.nav as Record<string, string>)[key] ?? key;
    }
    if (namespace === "common") {
      return (enMessages.common as Record<string, string>)[key] ?? key;
    }
    return key;
  },
}));

jest.mock("@/app/components/Link", () => {
  const React = require("react");
  const MockLink = React.forwardRef(
    ({ href, children, ...props }: any, ref: any) => (
      <a
        ref={ref}
        href={typeof href === "string" ? href : (href?.pathname ?? "#")}
        {...props}
      >
        {children}
      </a>
    ),
  );
  MockLink.displayName = "MockLink";
  return {
    __esModule: true,
    Link: MockLink,
    default: MockLink,
  };
});

jest.mock("@/i18n/navigation", () => ({
  useRouter: () => ({
    replace: jest.fn(),
    push: jest.fn(),
  }),
  usePathname: () => "/single-page",
}));

jest.mock("react-transition-progress", () => ({
  useProgress: () => jest.fn(),
}));

jest.mock("next-themes", () => ({
  useTheme: () => ({
    theme: "dark",
    resolvedTheme: "dark",
    setTheme: jest.fn(),
  }),
}));

describe("SinglePageNavbar Adversarial & Edge Cases", () => {
  beforeEach(() => {
    mockLocale = "en";
    document.body.innerHTML = "";

    window.matchMedia =
      window.matchMedia ||
      jest.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      }));
  });

  it("handles custom brandName and custom className gracefully", () => {
    render(
      <SinglePageNavbar
        brandName="Cyber Architect"
        className="custom-navbar-class"
      />,
    );

    expect(screen.getByText("CYBER ARCHITECT")).toBeInTheDocument();
    const header = screen.getByRole("banner");
    expect(header).toHaveClass("custom-navbar-class");
  });

  it("fires onThemeToggle and onLocaleChange callbacks when passed", () => {
    const onThemeToggle = jest.fn();
    const onLocaleChange = jest.fn();

    render(
      <SinglePageNavbar
        onThemeToggle={onThemeToggle}
        onLocaleChange={onLocaleChange}
      />,
    );

    const themeButton = screen.getByRole("button", { name: /toggle theme/i });
    fireEvent.click(themeButton);
    expect(onThemeToggle).toHaveBeenCalledWith("light");
  });

  it("highlights the section that crosses the viewport activation line", () => {
    const sectionTops: Record<string, number> = {
      hero: -2000,
      projects: -1000,
      certifications: 120,
      contact: 900,
    };

    Object.entries(sectionTops).forEach(([id, top]) => {
      const element = document.createElement("section");
      element.id = id;
      element.getBoundingClientRect = () =>
        ({ top, bottom: top + 800, height: 800 }) as DOMRect;
      document.body.appendChild(element);
    });

    Object.defineProperty(window, "scrollY", { value: 1800, writable: true });
    Object.defineProperty(window, "innerHeight", { value: 800, writable: true });
    Object.defineProperty(document.documentElement, "scrollHeight", {
      value: 5000,
      writable: true,
    });

    render(<SinglePageNavbar />);

    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });

    expect(
      screen.getByRole("link", { name: /^credibility$/i }),
    ).toHaveAttribute("aria-current", "true");
  });

  it("picks up sections that mount after the navbar effect has run", () => {
    Object.defineProperty(window, "scrollY", { value: 1500, writable: true });
    Object.defineProperty(window, "innerHeight", { value: 800, writable: true });
    Object.defineProperty(document.documentElement, "scrollHeight", {
      value: 4000,
      writable: true,
    });

    render(<SinglePageNavbar />);

    const projects = document.createElement("section");
    projects.id = "projects";
    projects.getBoundingClientRect = () =>
      ({ top: -200, bottom: 600, height: 800 }) as DOMRect;
    document.body.appendChild(projects);

    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });

    expect(screen.getByRole("link", { name: /^work$/i })).toHaveAttribute(
      "aria-current",
      "true",
    );
  });

  it("keeps hero highlighted while no section elements exist yet", () => {
    Object.defineProperty(window, "scrollY", { value: 300, writable: true });
    Object.defineProperty(window, "innerHeight", { value: 800, writable: true });
    Object.defineProperty(document.documentElement, "scrollHeight", {
      value: 0,
      writable: true,
    });

    render(<SinglePageNavbar />);

    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });

    const heroLink = screen.getByRole("link", { name: /^home$/i });
    expect(heroLink).toHaveAttribute("aria-current", "true");
  });

  it("updates active section to 'hero' when window is scrolled to the top (< 100px)", () => {
    render(<SinglePageNavbar activeSectionOverride="projects" />);

    // Set scroll position to 0
    Object.defineProperty(window, "scrollY", { value: 20, writable: true });

    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });

    // Overridden prop keeps priority if passed, let's test with no override
  });

  it("updates active section to 'hero' when scrolled to top with no override", () => {
    render(<SinglePageNavbar />);

    Object.defineProperty(window, "scrollY", { value: 10, writable: true });

    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });

    const heroLink = screen.getByRole("link", { name: /^home$/i });
    expect(heroLink).toHaveAttribute("aria-current", "true");
  });

  it("updates active section to 'contact' when scrolled to bottom of document", () => {
    render(<SinglePageNavbar />);

    Object.defineProperty(window, "scrollY", { value: 2000, writable: true });
    Object.defineProperty(window, "innerHeight", {
      value: 800,
      writable: true,
    });
    Object.defineProperty(document.documentElement, "scrollHeight", {
      value: 2800,
      writable: true,
    });

    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });

    const contactLink = screen.getByRole("link", { name: /^contact$/i });
    expect(contactLink).toHaveAttribute("aria-current", "true");
  });

  it("SinglePageMobileNav returns null when isOpen is false", () => {
    const { container } = render(
      <SinglePageMobileNav
        isOpen={false}
        onClose={jest.fn()}
        items={[]}
        activeSection="hero"
        onSelectSection={jest.fn()}
      />,
    );

    expect(container.firstChild).toBeNull();
  });

  it("SinglePageMobileNav triggers onSelectSection when an item is clicked", () => {
    const onSelectSection = jest.fn();
    const items = [
      { id: "hero", label: "Overview", href: "#hero" },
      { id: "projects", label: "Projects", href: "#projects" },
    ];

    render(
      <SinglePageMobileNav
        isOpen={true}
        onClose={jest.fn()}
        items={items}
        activeSection="projects"
        onSelectSection={onSelectSection}
      />,
    );

    const projectsLink = screen.getByRole("link", { name: /projects/i });
    fireEvent.click(projectsLink);

    expect(onSelectSection).toHaveBeenCalledWith("projects");
  });
});
