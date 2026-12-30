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
      <a className="skip-link" href="#main">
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
