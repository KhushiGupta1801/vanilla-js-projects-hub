import { useEffect } from "react";
import { useLocation } from "react-router";

/** Scroll a hash target into view using the CSS scroll padding for the header. */
export function scrollToHash(hash: string): boolean {
  const rawId = hash.replace(/^#/, "");
  if (!rawId) return false;

  let id = rawId;
  try {
    id = decodeURIComponent(rawId);
  } catch {
    id = rawId;
  }

  const target = document.getElementById(id);
  if (!target) return false;
  target.scrollIntoView({ block: "start" });
  return true;
}

/** Keep hash links working after client-side route transitions. */
export function useHashScroll(): void {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;

    const frame = window.requestAnimationFrame(() => {
      scrollToHash(location.hash);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location.key, location.hash, location.pathname]);
}
