import { useEffect, useState } from "react";
import { Link, type MetaDescriptor } from "react-router";
import type { Route } from "./+types/leaderboard";
import { ArrowRightIcon, TrophyIcon } from "../components/Icons";
import { withBase } from "../lib/base";
import {
  formatGeneratedAt,
  formatNumber,
  getRangeFromSearch,
  parseLeaderboardData,
  projectSummary,
  updateRangeSearch,
  type LeaderboardData,
  type LeaderboardPerson,
  type LeaderboardProject,
  type RangeKey,
} from "../lib/leaderboard";
import { buildPageMeta } from "../lib/seo";
import leaderboardCss from "../styles/leaderboard.css?url";

const BUILD_PROJECT_URL =
  "https://github.com/Sarfarosh-0/vanilla-js-projects-hub/issues?q=is%3Aissue+state%3Aopen+label%3A%22New+Project%22";

export const links: Route.LinksFunction = () => [
  { rel: "stylesheet", href: leaderboardCss },
];

export function meta(): MetaDescriptor[] {
  return buildPageMeta({
    title: "Leaderboard — Vanilla JS Projects Hub",
    description:
      "See who is building the Vanilla JS Projects Hub. Contributors are ranked by authored projects, surviving lines of code, and commits touching project folders — all time or over the last 30 days.",
    canonicalPath: "leaderboard/",
    ogDescription:
      "Contributors ranked by authored projects, surviving lines of code, and commits. Updated daily.",
    twitterDescription:
      "Contributors ranked by authored projects, surviving lines of code, and commits. Updated daily.",
  });
}

type LoadState =
  | { status: "loading" }
  | { status: "unavailable" }
  | { status: "ready"; data: LeaderboardData };

function writeRangeToUrl(range: RangeKey): void {
  if (!window.history || !window.history.replaceState) return;
  const url = new URL(window.location.href);
  const nextSearch = updateRangeSearch(url.search, range);
  window.history.replaceState(null, "", url.pathname + nextSearch + url.hash);
}

function Avatar({ login }: { login: string }) {
  const [failed, setFailed] = useState(false);
  const safeLogin = login.trim();
  const showFallback = !safeLogin || failed;

  return (
    <span className="leaderboard-avatar">
      <img
        alt=""
        width={40}
        height={40}
        loading="lazy"
        decoding="async"
        hidden={showFallback}
        src={
          safeLogin
            ? `https://github.com/${encodeURIComponent(safeLogin)}.png?size=80`
            : undefined
        }
        onError={() => setFailed(true)}
      />
      <span
        className="leaderboard-avatar-fallback"
        aria-hidden="true"
        hidden={!showFallback}
      >
        {(safeLogin.charAt(0) || "?").toUpperCase()}
      </span>
    </span>
  );
}

function ProfileLink({
  login,
  className,
}: {
  login: string;
  className: string;
}) {
  const safeLogin = login.trim();
  return (
    <a
      className={className}
      href={`https://github.com/${encodeURIComponent(safeLogin)}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      {safeLogin || "unknown"}
    </a>
  );
}

function ProjectList({ projects }: { projects: LeaderboardProject[] }) {
  return (
    <ul className="leaderboard-project-list">
      {projects.map((project, index) => (
        <li key={`${project.folder}-${index}`}>
          {project.validFolder ? (
            <a href={withBase(`${project.folder}/index.html`)}>
              {project.name}
            </a>
          ) : (
            <span>{project.name}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

function ProjectDetails({
  projects,
  extraClass,
}: {
  projects: LeaderboardProject[];
  extraClass?: string;
}) {
  return (
    <details
      className={`leaderboard-project-details${extraClass ? ` ${extraClass}` : ""}`}
    >
      <summary>{projectSummary(projects.length)}</summary>
      <ProjectList projects={projects} />
    </details>
  );
}

function ContributorRow({
  contributor,
  rank,
}: {
  contributor: LeaderboardPerson;
  rank: number;
}) {
  const login = contributor.login.trim();

  return (
    <tr
      className={`leaderboard-row${rank <= 3 ? ` rank-${rank}` : ""}`}
      role="row"
    >
      <td className="cell-rank" role="cell" data-label="Rank">
        {rank}
      </td>
      <td className="cell-contributor" role="cell" data-label="Contributor">
        <div className="contributor-main">
          <Avatar key={login} login={login} />
          <ProfileLink login={login} className="contributor-link" />
        </div>
        <ProjectDetails projects={contributor.projectList} />
      </td>
      <td className="cell-number" role="cell" data-label="Projects">
        {formatNumber(contributor.projects)}
      </td>
      <td className="cell-number" role="cell" data-label="LOC">
        {formatNumber(contributor.loc)}
      </td>
      <td className="cell-number" role="cell" data-label="Commits">
        {formatNumber(contributor.commits)}
      </td>
    </tr>
  );
}

function MaintainerCard({ maintainer }: { maintainer: LeaderboardPerson }) {
  const login = maintainer.login.trim() || "Sarfarosh-0";

  return (
    <>
      <div className="maintainer-profile">
        <Avatar key={login} login={login} />
        <div>
          <ProfileLink login={login} className="maintainer-name" />
          <p className="maintainer-role">Repository maintainer</p>
        </div>
      </div>
      <ul className="maintainer-stats">
        {(
          [
            ["Projects", maintainer.projects],
            ["LOC", maintainer.loc],
            ["Commits", maintainer.commits],
          ] as const
        ).map(([label, value]) => (
          <li className="maintainer-stat" key={label}>
            <span className="maintainer-stat-value">
              {formatNumber(value)}
            </span>
            <span className="maintainer-stat-label">{label}</span>
          </li>
        ))}
      </ul>
      {maintainer.projectList.length > 0 ? (
        <ProjectDetails
          projects={maintainer.projectList}
          extraClass="maintainer-projects"
        />
      ) : null}
    </>
  );
}

export default function LeaderboardRoute() {
  const [loadState, setLoadState] = useState<LoadState>({
    status: "loading",
  });
  const [currentRange, setCurrentRange] = useState<RangeKey>("all");

  useEffect(() => {
    let active = true;
    const syncRange = () => {
      if (active) setCurrentRange(getRangeFromSearch(window.location.search));
    };

    // Sync the URL range after hydration so prerendered markup matches first.
    queueMicrotask(syncRange);
    window.addEventListener("popstate", syncRange);

    return () => {
      active = false;
      window.removeEventListener("popstate", syncRange);
    };
  }, []);

  useEffect(() => {
    let active = true;

    fetch(withBase("leaderboard.json"), {
      headers: { Accept: "application/json" },
      cache: "no-store",
    })
      .then((response) => {
        if (!response.ok) throw new Error("Leaderboard request failed");
        return response.json() as Promise<unknown>;
      })
      .then((raw) => {
        if (!active) return;
        const data = parseLeaderboardData(raw);
        if (!data) throw new Error("Invalid leaderboard data");
        setLoadState({ status: "ready", data });
      })
      .catch(() => {
        if (active) setLoadState({ status: "unavailable" });
      });

    return () => {
      active = false;
    };
  }, []);

  const handleRangeClick = (nextRange: RangeKey) => {
    setCurrentRange(nextRange);
    writeRangeToUrl(nextRange);
  };

  let updatedText = "Loading…";
  let stateMessage = "Loading leaderboard…";
  let showSpinner = true;
  let showState = true;
  let showBuildAction = false;
  let tableVisible = false;
  let contributors: LeaderboardPerson[] = [];
  let maintainer: LeaderboardPerson | null = null;

  if (loadState.status === "unavailable") {
    updatedText = "Unavailable";
    stateMessage = "Temporarily unavailable";
    showSpinner = false;
    showState = true;
    tableVisible = false;
  } else if (loadState.status === "ready") {
    const rangeData = loadState.data.ranges[currentRange];
    if (!rangeData || !Array.isArray(rangeData.contributors)) {
      updatedText = "Unavailable";
      stateMessage = "Temporarily unavailable";
      showSpinner = false;
      showState = true;
      tableVisible = false;
    } else {
      updatedText = formatGeneratedAt(loadState.data.generatedAt);
      contributors = rangeData.contributors;
      maintainer = rangeData.maintainer;
      if (contributors.length === 0) {
        stateMessage = "No new projects yet. Be the first!";
        showSpinner = false;
        showState = true;
        showBuildAction = true;
        tableVisible = false;
      } else {
        showSpinner = false;
        showState = false;
        tableVisible = true;
      }
    }
  }

  return (
    <main id="main">
      <section className="leaderboard-hero" aria-labelledby="page-title">
        <div className="container">
          <p className="hero-badge">
            <TrophyIcon className="icon icon-sm" />
            <span>Build · Rank · Shine</span>
          </p>

          <h1 className="hero-title leaderboard-title" id="page-title">
            Contributor
            <span>Leaderboard</span>
          </h1>

          <p className="hero-lead leaderboard-lead">
            Motivate your next build. Contributors are ranked by the projects
            they create, the code that survives, and the commits that move the
            hub forward.
          </p>

          <p className="leaderboard-updated">
            <span className="leaderboard-updated-label">Last updated</span>
            <span
              className="leaderboard-updated-value"
              id="leaderboard-updated"
              role="status"
              aria-live="polite"
            >
              {updatedText}
            </span>
          </p>
        </div>
      </section>

      <section
        className="section leaderboard-section"
        aria-labelledby="leaderboard-heading"
      >
        <div className="container">
          <div className="leaderboard-toolbar">
            <h2 className="leaderboard-heading" id="leaderboard-heading">
              Top contributors
            </h2>
            <div
              className="leaderboard-range"
              role="group"
              aria-label="Leaderboard time range"
            >
              <button
                type="button"
                className="range-button"
                data-range="all"
                aria-pressed={currentRange === "all" ? "true" : "false"}
                onClick={() => handleRangeClick("all")}
              >
                All time
              </button>
              <button
                type="button"
                className="range-button"
                data-range="30d"
                aria-pressed={currentRange === "30d" ? "true" : "false"}
                onClick={() => handleRangeClick("30d")}
              >
                Last 30 days
              </button>
            </div>
          </div>

          <div
            className="leaderboard-state"
            id="leaderboard-state"
            role="status"
            aria-live="polite"
            hidden={!showState}
          >
            <span
              className="leaderboard-spinner"
              id="leaderboard-spinner"
              aria-hidden="true"
              hidden={!showSpinner}
            ></span>
            <p className="leaderboard-state-text" id="leaderboard-state-text">
              {stateMessage}
            </p>
            <div
              className="leaderboard-state-action"
              id="leaderboard-state-action"
            >
              {showBuildAction ? (
                <a
                  className="btn btn-primary"
                  href={BUILD_PROJECT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Build a project
                </a>
              ) : null}
            </div>
          </div>

          <div
            className="leaderboard-table-wrap"
            id="leaderboard-table-wrap"
            hidden={!tableVisible}
          >
            <table
              className="leaderboard-table"
              id="leaderboard-table"
              role="table"
              aria-label="Contributor leaderboard"
            >
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col" role="columnheader" className="cell-rank">
                    Rank
                  </th>
                  <th
                    scope="col"
                    role="columnheader"
                    className="cell-contributor"
                  >
                    Contributor
                  </th>
                  <th scope="col" role="columnheader" className="cell-number">
                    Projects
                  </th>
                  <th scope="col" role="columnheader" className="cell-number">
                    LOC
                  </th>
                  <th scope="col" role="columnheader" className="cell-number">
                    Commits
                  </th>
                </tr>
              </thead>
              <tbody id="leaderboard-body" role="rowgroup">
                {tableVisible
                  ? contributors.map((contributor, index) => (
                      <ContributorRow
                        key={`${contributor.login}-${index}`}
                        contributor={contributor}
                        rank={index + 1}
                      />
                    ))
                  : null}
              </tbody>
            </table>
          </div>

          <noscript>
            <div className="leaderboard-state">
              <p className="leaderboard-state-text">
                The leaderboard needs JavaScript to load. You can browse every
                project on the <Link to="/">home page</Link>.
              </p>
            </div>
          </noscript>

          <section
            className="maintainer-section"
            id="maintainer-section"
            aria-labelledby="maintainer-heading"
            hidden={!maintainer}
          >
            <h2 className="section-subheading" id="maintainer-heading">
              Maintainer
            </h2>
            <div className="maintainer-card" id="maintainer-card">
              {maintainer ? <MaintainerCard maintainer={maintainer} /> : null}
            </div>
          </section>

          <section className="ranking-info" aria-labelledby="ranking-heading">
            <h2 className="section-subheading" id="ranking-heading">
              How ranking works
            </h2>
            <p className="ranking-lead">
              The leaderboard rewards building new projects. Only people with at
              least one authored project in the selected range appear, and the
              maintainer is shown separately.
            </p>
            <ul className="ranking-list">
              <li>
                <strong>Projects.</strong> Every top-level folder with a valid{" "}
                <code>project.json</code> counts once for the author listed in
                that file. Contributors are ignored, and usernames are compared
                case-insensitively. A project&apos;s date is when its{" "}
                <code>project.json</code> was first added; renamed folders keep
                their original date.
              </li>
              <li>
                <strong>Lines of code.</strong> Surviving, non-blank lines from{" "}
                <code>git blame</code> in tracked <code>.js</code>,{" "}
                <code>.html</code>, and <code>.css</code> files inside project
                folders. Minified files and anything under <code>vendor/</code>{" "}
                or <code>lib/</code> are skipped.
              </li>
              <li>
                <strong>Commits.</strong> Non-merge commits that touch a current
                project folder. Bots are excluded, co-author lines are ignored,
                and commits are matched to GitHub logins through the GitHub API.
              </li>
              <li>
                <strong>Order.</strong> Projects first, then lines of code, then
                commits, then username A–Z (case-insensitive).{" "}
                <strong>Last 30 days</strong> counts projects added, commits
                authored, and surviving lines authored in the last 30 days.
              </li>
              <li>
                <strong>Maintainer.</strong> <code>Sarfarosh-0</code> is not
                ranked and is shown in a separate card with the same
                statistics.
              </li>
            </ul>
          </section>

          <div className="leaderboard-cta">
            <a
              className="btn btn-primary leaderboard-cta-button"
              href={BUILD_PROJECT_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Build a project</span>
              <ArrowRightIcon className="icon icon-sm arrow-icon" />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
