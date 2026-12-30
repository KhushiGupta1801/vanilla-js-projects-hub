import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { REPO_URL } from "../lib/base";
import { scrollToHash } from "../lib/navigation";
import {
  BookOpenIcon,
  CloseIcon,
  ExternalIcon,
  FolderIcon,
  GitHubIcon,
  HomeIcon,
  MenuIcon,
  TrophyIcon,
} from "./Icons";
import { ThemeToggle } from "./ThemeToggle";

type HomeSection = "home" | "projects";

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

export function SiteHeader() {
  const location = useLocation();
  const pathname = normalizePath(location.pathname);
  const isHome = pathname === "/" || pathname === "";
  const isLeaderboard = pathname === "/leaderboard";
  const isHowItWorks = pathname === "/how-it-works";

  const [navOpen, setNavOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<HomeSection>("home");
  const toggleRef = useRef<HTMLInputElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const menuLabelRef = useRef<HTMLLabelElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && toggleRef.current?.checked) {
        setNavOpen(false);
        toggleRef.current.focus();
      }
    };

    const handleDocumentClick = (event: MouseEvent) => {
      const toggle = toggleRef.current;
      if (!toggle?.checked) return;
      const target = event.target as Node | null;
      if (
        target &&
        (navRef.current?.contains(target) ||
          target === toggle ||
          menuLabelRef.current?.contains(target))
      ) {
        return;
      }
      setNavOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("click", handleDocumentClick);

    const desktopQuery = window.matchMedia?.("(min-width: 901px)");
    let removeDesktopListener: (() => void) | undefined;
    if (desktopQuery) {
      const handleDesktopChange = (event: MediaQueryListEvent) => {
        if (event.matches) setNavOpen(false);
      };
      if (desktopQuery.addEventListener) {
        desktopQuery.addEventListener("change", handleDesktopChange);
        removeDesktopListener = () =>
          desktopQuery.removeEventListener("change", handleDesktopChange);
      } else {
        desktopQuery.addListener(handleDesktopChange);
        removeDesktopListener = () =>
          desktopQuery.removeListener(handleDesktopChange);
      }
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("click", handleDocumentClick);
      removeDesktopListener?.();
    };
  }, []);

  useEffect(() => {
    if (!isHome) return;

    const sections: HomeSection[] = ["home", "projects"];
    let ticking = false;

    const updateActiveSection = () => {
      ticking = false;
      const offset = (headerRef.current?.offsetHeight ?? 0) + 24;
      let active: HomeSection = sections[0];

      for (const id of sections) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= offset) {
          active = id;
        }
      }
      setActiveSection(active);
    };

    const requestUpdate = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateActiveSection);
    };

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    requestUpdate();

    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, [isHome]);

  const closeMenu = () => setNavOpen(false);
  const homeActive = isHome && activeSection === "home";
  const projectsActive = isHome && activeSection === "projects";

  const handleHashClick = (id: HomeSection) => {
    closeMenu();
    if (isHome) {
      setActiveSection(id);
      window.requestAnimationFrame(() => scrollToHash(`#${id}`));
    }
  };

  return (
    <header className="site-header" ref={headerRef}>
      <div className="container header-inner">
        <input
          type="checkbox"
          id="nav-toggle"
          className="visually-hidden nav-toggle"
          aria-label="Toggle navigation menu"
          aria-controls="primary-nav"
          ref={toggleRef}
          checked={navOpen}
          onChange={(event) => setNavOpen(event.target.checked)}
        />

        <Link
          className="brand"
          to={{ pathname: "/", hash: "#home" }}
          aria-label="JS Vanilla JS Projects Hub — home"
          onClick={() => handleHashClick("home")}
        >
          <span className="brand-logo" aria-hidden="true">
            JS
          </span>
          <span className="brand-name">
            <span>Vanilla JS</span>
            <span>Projects Hub</span>
          </span>
        </Link>

        <nav className="main-nav" id="primary-nav" aria-label="Primary" ref={navRef}>
          <Link
            className={`nav-link${homeActive ? " is-active" : ""}`}
            to={{ pathname: "/", hash: "#home" }}
            aria-current={homeActive ? "location" : undefined}
            onClick={() => handleHashClick("home")}
          >
            <HomeIcon />
            <span>Home</span>
          </Link>
          <Link
            className={`nav-link${projectsActive ? " is-active" : ""}`}
            to={{ pathname: "/", hash: "#projects" }}
            aria-current={projectsActive ? "location" : undefined}
            onClick={() => handleHashClick("projects")}
          >
            <FolderIcon />
            <span>Projects</span>
          </Link>
          <Link
            className={`nav-link${isLeaderboard ? " is-active" : ""}`}
            to="/leaderboard"
            aria-current={isLeaderboard ? "page" : undefined}
            onClick={closeMenu}
          >
            <TrophyIcon />
            <span>Leaderboard</span>
          </Link>
          <Link
            className={`nav-link${isHowItWorks ? " is-active" : ""}`}
            to="/how-it-works"
            aria-current={isHowItWorks ? "page" : undefined}
            onClick={closeMenu}
          >
            <BookOpenIcon />
            <span>How it works</span>
          </Link>
        </nav>

        <div className="header-actions">
          <ThemeToggle />
          <a
            className="gh-icon-link"
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Project repository on GitHub"
          >
            <GitHubIcon />
          </a>
          <a
            className="btn btn-outline btn-header"
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>View on GitHub</span>
            <ExternalIcon className="icon icon-sm" />
          </a>
          <label className="menu-toggle" htmlFor="nav-toggle" ref={menuLabelRef}>
            <MenuIcon className="icon icon-menu" />
            <CloseIcon className="icon icon-close" />
          </label>
        </div>
      </div>
    </header>
  );
}
