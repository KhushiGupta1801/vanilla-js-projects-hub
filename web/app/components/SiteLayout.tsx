import type { ReactNode } from "react";
import { useHashScroll } from "../lib/navigation";
import { BackToTop } from "./BackToTop";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

function HashScrollManager() {
  useHashScroll();
  return null;
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        className="skip-link sr-only rounded-control bg-primary-bg px-4 py-3 text-label font-medium text-primary-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-[80]"
        href="#main"
      >
        Skip to content
      </a>
      <SiteHeader />
      {children}
      <SiteFooter />
      <BackToTop />
      <HashScrollManager />
    </>
  );
}
