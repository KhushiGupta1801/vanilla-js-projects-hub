import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { cx } from "../lib/cx";

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let ticking = false;

    const updateVisibility = () => {
      ticking = false;
      const scrolled =
        (window.pageYOffset || document.documentElement.scrollTop) > 600;
      setVisible(scrolled);
    };

    const requestUpdate = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateVisibility);
    };

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    requestUpdate();

    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, []);

  const handleClick = () => {
    const reduceMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });

    const topLink =
      document.querySelector<HTMLElement>("[data-brand]") ??
      document.querySelector<HTMLElement>(".skip-link");
    topLink?.focus({ preventScroll: true });
  };

  return (
    <button
      type="button"
      data-back-to-top
      aria-label="Back to top"
      title="Back to top"
      onClick={handleClick}
      className={cx(
        "fixed right-4 bottom-[calc(16px+env(safe-area-inset-bottom))] z-30 inline-flex size-11 items-center justify-center rounded-control border border-line bg-surface-raised text-text shadow-popover transition-[opacity,transform] duration-[180ms] ease-[cubic-bezier(.2,0,0,1)] hover:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:translate-y-0 motion-reduce:transition-none md:right-6 md:bottom-[calc(24px+env(safe-area-inset-bottom))]",
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none invisible translate-y-2 opacity-0",
      )}
    >
      <ArrowUp className="size-5" strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
