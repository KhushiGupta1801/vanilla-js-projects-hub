import { AlertCircle, ArrowUpRight } from "lucide-react";
import {
  useGitHubStats,
  type GitHubStatsView,
} from "../../hooks/useGitHubStats";
import { REPO_URL } from "../../lib/base";
import type { StatKey } from "../../lib/githubStats";

interface StatsStripProps {
  projectCount: number;
}

const LIVE_STATS: Array<{ key: StatKey; label: string }> = [
  // Order kept explicit so the 2x2 mobile grid reads row by row.
  { key: "stars", label: "Stars" },
  { key: "commits", label: "Commits" },
  { key: "contributors", label: "Contributors" },
];

const LOADING_LABELS: Record<StatKey, string> = {
  stars: "Loading GitHub stars",
  commits: "Loading commit count",
  contributors: "Loading contributor count",
};

function LiveStatCell({
  statKey,
  label,
  view,
}: {
  statKey: StatKey;
  label: string;
  view: GitHubStatsView;
}) {
  const card = view.cards[statKey];

  return (
    <div
      data-stat-card={statKey}
      hidden={card.hidden}
      aria-busy={card.loading ? "true" : undefined}
      className="hidden min-h-24 flex-col justify-center gap-2 px-5 py-4 [html.js_&]:flex"
    >
      <span className="font-mono text-eyebrow leading-[1.3] tracking-[0.08em] text-text-muted uppercase">
        {label}
      </span>
      <span
        className="flex min-h-8 items-center font-mono text-metric leading-none font-medium text-text tabular-nums"
        data-stat-value
      >
        {card.loading ? (
          <>
            <span
              className="inline-block h-6 w-16 rounded-control bg-surface-muted"
              aria-hidden="true"
            />
            <span className="sr-only">{LOADING_LABELS[statKey]}</span>
          </>
        ) : (
          card.value
        )}
      </span>
    </div>
  );
}

/** Repository stats strip under the home hero stage. */
export function StatsStrip({ projectCount }: StatsStripProps) {
  const statsView = useGitHubStats();

  return (
    <section
      aria-label="Repository statistics"
      className="mx-auto mt-6 w-[calc(100%-2*clamp(16px,0.5rem+2vw,32px))] max-w-[1200px]"
    >
      <div className="grid grid-cols-2 overflow-hidden rounded-card border border-line bg-surface md:grid-cols-4 [&>*]:min-w-0 [&>*]:border-b [&>*]:border-line [&>*:nth-child(even)]:border-l [&>*:nth-child(odd)]:border-l-0 [&>*:nth-child(-n+2)]:border-t-0 md:[&>*]:border-b-0 md:[&>*:not(:first-child)]:border-l">
        <div className="flex min-h-24 flex-col justify-center gap-2 px-5 py-4">
          <span className="font-mono text-eyebrow leading-[1.3] tracking-[0.08em] text-text-muted uppercase">
            Projects
          </span>
          <span className="flex min-h-8 items-center font-mono text-metric leading-none font-medium text-text tabular-nums">
            {projectCount}
          </span>
        </div>

        {LIVE_STATS.map(({ key, label }) => (
          <LiveStatCell
            key={key}
            statKey={key}
            label={label}
            view={statsView}
          />
        ))}

        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-24 flex-col justify-center gap-2 px-5 py-4 transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] hover:bg-ghost-hover focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring [html.js_&]:hidden"
        >
          <span className="font-mono text-eyebrow leading-[1.3] tracking-[0.08em] text-text-muted uppercase">
            GitHub
          </span>
          <span className="flex min-h-8 items-center gap-1.5 text-body-sm leading-[1.2] font-medium text-text">
            View stars, commits and contributors
            <ArrowUpRight
              className="size-4 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </span>
        </a>
      </div>

      <p
        data-stats-note
        hidden={!statsView.showNote}
        className="mt-3 flex items-start gap-2 text-caption leading-[1.45] text-text-secondary sm:items-center"
      >
        <AlertCircle
          className="mt-0.5 size-4 shrink-0 text-danger sm:mt-0"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span>
          Some live GitHub statistics could not be loaded right now.{" "}
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-accent underline underline-offset-2 hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            View them on GitHub
          </a>
          .
        </span>
      </p>
    </section>
  );
}
