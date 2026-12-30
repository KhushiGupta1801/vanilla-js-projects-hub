import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { Link, type MetaDescriptor } from "react-router";
import homeData from "virtual:projects-data";
import { ProjectCard, projectDemoUrl } from "../components/ProjectCard";
import {
  ArrowRightIcon,
  BoltIcon,
  ChevronDownIcon,
  CloseIcon,
  CommitIcon,
  FolderIcon,
  GitHubIcon,
  RocketIcon,
  SearchIcon,
  StarIcon,
  UsersIcon,
} from "../components/Icons";
import { useGitHubStats } from "../hooks/useGitHubStats";
import { REPO_URL, SITE_URL, withBase } from "../lib/base";
import type { GitHubStatsView } from "../hooks/useGitHubStats";
import type { StatKey } from "../lib/githubStats";
import { MAX_TAG_CHIPS } from "../../../scripts/lib/projectMeta.mts";
import {
  INITIAL_FILTER_STATE,
  computeHomeView,
  getActiveFilters,
  type ActiveFilter,
  type FilterState,
} from "../lib/projectFilters";
import { buildPageMeta } from "../lib/seo";

export function meta(): MetaDescriptor[] {
  const count = homeData.projects.length;
  const description = `Browse ${count} free vanilla JavaScript projects — games, calculators, timers, and API apps. Every project is open source, beginner-friendly, and open to contributions.`;
  const socialTitle = `${count} Free Vanilla JavaScript Projects to Learn & Build`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Vanilla JS Projects Hub",
    description: `A collection of ${count} open-source vanilla JavaScript projects for learning and contributing.`,
    numberOfItems: count,
    itemListElement: homeData.projects.map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: project.name,
      description: project.description,
      url: `${SITE_URL}${project.folder}/index.html`,
    })),
  };

  return [
    ...buildPageMeta({
      title: "Vanilla JS Projects Hub — Learn, Build, Contribute",
      description,
      canonicalPath: "",
      ogTitle: socialTitle,
      twitterTitle: socialTitle,
    }),
    { "script:ld+json": jsonLd },
  ];
}

const STAT_IDS: Record<StatKey, string> = {
  stars: "statStars",
  commits: "statCommits",
  contributors: "statContributors",
};

const STAT_LOADING_LABELS: Record<StatKey, string> = {
  stars: "Loading GitHub stars",
  commits: "Loading commit count",
  contributors: "Loading contributor count",
};

const GITHUB_STAT_CARDS = [
  {
    key: "stars",
    label: "GitHub Stars",
    icon: <StarIcon className="icon stat-icon" />,
  },
  {
    key: "commits",
    label: "Commits",
    icon: <CommitIcon className="icon stat-icon" />,
  },
  {
    key: "contributors",
    label: "Contributors",
    icon: <UsersIcon className="icon stat-icon" />,
  },
] as const;

function StatCard({
  statKey,
  label,
  icon,
  view,
}: {
  statKey: StatKey;
  label: string;
  icon: ReactNode;
  view: GitHubStatsView;
}) {
  const card = view.cards[statKey];

  return (
    <div className="stat" data-stat-card={statKey} hidden={card.hidden}>
      {icon}
      <span
        className={`stat-value${card.loading ? " stat-loading" : ""}`}
        id={STAT_IDS[statKey]}
        data-stat-value
        aria-busy={card.loading ? "true" : undefined}
      >
        {card.loading ? (
          <span className="sr-only">{STAT_LOADING_LABELS[statKey]}</span>
        ) : (
          card.value
        )}
      </span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

function StatsBar() {
  const statsView = useGitHubStats();

  return (
    <>
      <div className="stats-bar">
        <div className="stat">
          <FolderIcon className="icon stat-icon" />
          <span className="stat-value">{homeData.projects.length}</span>
          <span className="stat-label">Projects</span>
        </div>
        <div className="stat">
          <UsersIcon className="icon stat-icon" />
          <span className="stat-value">100%</span>
          <span className="stat-label">Open Source</span>
        </div>
        {GITHUB_STAT_CARDS.map(({ key, label, icon }) => (
          <StatCard
            key={key}
            statKey={key}
            label={label}
            icon={icon}
            view={statsView}
          />
        ))}
      </div>
      <p className="stats-note" data-stats-note hidden={!statsView.showNote}>
        Some live GitHub statistics could not be loaded right now.{" "}
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
          View them on GitHub
        </a>
        .
      </p>
    </>
  );
}

export default function HomeRoute() {
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTER_STATE);
  const [queryInput, setQueryInput] = useState("");
  const [moreOpen, setMoreOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const moreRef = useRef<HTMLDetailsElement>(null);
  const summaryRef = useRef<HTMLElement>(null);

  const view = useMemo(
    () => computeHomeView(homeData.projects, filters, homeData.featuredCount),
    [filters],
  );
  const activeFilters = getActiveFilters(
    filters,
    homeData.difficulties,
    homeData.tags,
    queryInput,
  );

  const primaryTags = homeData.tags.slice(0, MAX_TAG_CHIPS);
  const overflowTags = homeData.tags.slice(MAX_TAG_CHIPS);
  const activeTag = homeData.tags.find((tag) => tag.value === filters.tag);
  const activeOverflowTag = overflowTags.some(
    (tag) => tag.value === filters.tag,
  );
  const moreLabel = activeOverflowTag && activeTag ? activeTag.label : "More";

  useEffect(() => {
    const handleDocumentClick = (event: MouseEvent) => {
      if (!moreRef.current?.open) return;
      const target = event.target as Node | null;
      if (target && moreRef.current.contains(target)) return;
      setMoreOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && moreRef.current?.open) {
        setMoreOpen(false);
        summaryRef.current?.focus();
      }
    };

    document.addEventListener("click", handleDocumentClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("click", handleDocumentClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const focusNextFrame = (callback: () => void) => {
    window.requestAnimationFrame(callback);
  };

  const removeActiveFilter = (item: ActiveFilter) => {
    if (item.type === "difficulty") {
      setFilters((current) => ({ ...current, difficulty: "" }));
    } else if (item.type === "tag") {
      setFilters((current) => ({ ...current, tag: "" }));
    } else {
      setQueryInput("");
      setFilters((current) => ({ ...current, query: "" }));
    }

    focusNextFrame(() => {
      if (item.type === "query") {
        searchInputRef.current?.focus();
        return;
      }
      const target = document.querySelector<HTMLElement>(
        `[data-filter="${item.type}"][data-value="${item.value}"]`,
      );
      if (target && target.getClientRects().length > 0) {
        target.focus();
      } else {
        searchInputRef.current?.focus();
      }
    });
  };

  const clearFilters = () => {
    setFilters({
      difficulty: "",
      tag: "",
      query: "",
      expanded: true,
    });
    setQueryInput("");
    setMoreOpen(false);
    focusNextFrame(() => searchInputRef.current?.focus());
  };

  const handleSearchChange = (value: string) => {
    setQueryInput(value);
    setFilters((current) => ({
      ...current,
      query: value.trim().toLowerCase(),
    }));
  };

  const toggleViewAll = () => {
    const nextExpanded = !filters.expanded;
    setFilters((current) => ({ ...current, expanded: nextExpanded }));
    if (!nextExpanded) {
      const section = document.getElementById("projects");
      if (section && section.getBoundingClientRect().top < 0) {
        section.scrollIntoView({ block: "start" });
      }
    }
  };

  const handleMoreToggle = (event: SyntheticEvent<HTMLDetailsElement>) => {
    setMoreOpen(event.currentTarget.open);
  };

  return (
    <main id="main">
      <section className="hero" id="home" aria-labelledby="hero-title">
        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="hero-badge">
              <BoltIcon className="icon icon-sm" />
              <span>Learn · Build · Contribute</span>
            </p>

            <h1 className="hero-title" id="hero-title">
              Vanilla JavaScript
              <span>Projects Hub.</span>
            </h1>

            <p className="hero-lead">
              Build projects, strengthen your JavaScript fundamentals, and
              contribute to open source — all with plain HTML, CSS, and
              JavaScript.
            </p>

            <div className="hero-actions">
              <a className="btn btn-primary hero-cta-primary" href="#projects">
                <RocketIcon className="icon" />
                <span>Explore Projects</span>
                <ArrowRightIcon className="icon icon-sm arrow-icon" />
              </a>
              <a
                className="btn btn-secondary hero-cta-secondary"
                href="#contribute"
              >
                <GitHubIcon className="icon" />
                <span>Contribute Now</span>
              </a>
            </div>

            <ul className="hero-highlights" aria-label="Project highlights">
              <li className="hero-highlight">
                <FolderIcon className="icon icon-sm" />
                <span>{homeData.projects.length} projects</span>
              </li>
              <li className="hero-highlight">
                <StarIcon className="icon icon-sm" />
                <span>100% open source</span>
              </li>
              <li className="hero-highlight">
                <UsersIcon className="icon icon-sm" />
                <span>Beginner friendly</span>
              </li>
            </ul>
          </div>

          <div className="hero-art">
            <img
              src={withBase("assets/images/hero-laptop.png")}
              alt="An open laptop displaying JavaScript code, surrounded by green leaves and floating code symbols."
              width="577"
              height="433"
              fetchPriority="high"
              decoding="async"
              draggable="false"
            />
          </div>
        </div>
      </section>

      <section className="stats-section" aria-label="Project statistics">
        <div className="container">
          <StatsBar />
        </div>
      </section>

      <section
        className="section projects-section"
        id="projects"
        aria-labelledby="projects-heading"
      >
        <div className="container">
          <div className="section-head">
            <div className="section-head-copy">
              <div className="section-title-row">
                <img
                  className="title-leaf"
                  src={withBase("assets/icons/logo.png")}
                  alt=""
                  width="28"
                  height="28"
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                />
                <h2 id="projects-heading">Explore Our Projects</h2>
              </div>
              <p className="section-sub">
                A collection of beginner-friendly and advanced JavaScript
                projects.
              </p>
            </div>
            <p className="head-note">
              <img
                className="curved-arrow"
                src={withBase("assets/images/curved-arrow.svg")}
                alt=""
                width="56"
                height="28"
                loading="lazy"
                decoding="async"
                draggable="false"
              />
              <span>Open to contributions</span>
            </p>
          </div>

          <div className="filters">
            <div className="filter-toolbar">
              <div className="search" role="search" aria-label="Search projects">
                <SearchIcon className="icon search-icon" />
                <label className="sr-only" htmlFor="project-search">
                  Search projects
                </label>
                <input
                  id="project-search"
                  type="search"
                  name="q"
                  placeholder="Search by name or tag..."
                  aria-controls="project-grid"
                  aria-describedby="filter-status"
                  value={queryInput}
                  ref={searchInputRef}
                  onChange={(event) => handleSearchChange(event.target.value)}
                />
                <button
                  type="button"
                  className="search-clear"
                  data-search-clear
                  hidden={queryInput.length === 0}
                  aria-label="Clear search"
                  title="Clear search"
                  onClick={() => {
                    setQueryInput("");
                    setFilters((current) => ({ ...current, query: "" }));
                    focusNextFrame(() => searchInputRef.current?.focus());
                  }}
                >
                  <CloseIcon className="icon icon-xs" />
                </button>
              </div>
              <button
                type="button"
                className={`clear-filters${view.filtering ? " is-visible" : ""}`}
                data-clear-filters
                onClick={clearFilters}
              >
                <CloseIcon className="icon icon-sm" />
                <span>Clear filters</span>
              </button>
            </div>

            <div className="filter-groups">
              <div
                className="filter-group"
                role="group"
                aria-label="Filter by difficulty"
              >
                <span className="filter-label" aria-hidden="true">
                  Difficulty
                </span>
                <button
                  type="button"
                  className={`chip${filters.difficulty === "" ? " is-active" : ""}`}
                  data-filter="difficulty"
                  data-value=""
                  aria-pressed={filters.difficulty === ""}
                  onClick={() =>
                    setFilters((current) => ({ ...current, difficulty: "" }))
                  }
                >
                  All{" "}
                  <span className="chip-count">{homeData.projects.length}</span>
                </button>
                {homeData.difficulties.map((option) => {
                  const active = filters.difficulty === option.value;
                  return (
                    <button
                      type="button"
                      className={`chip${active ? " is-active" : ""}`}
                      data-filter="difficulty"
                      data-value={option.value}
                      aria-pressed={active}
                      key={option.value}
                      onClick={() =>
                        setFilters((current) => ({
                          ...current,
                          difficulty: option.value,
                        }))
                      }
                    >
                      {option.label}{" "}
                      <span className="chip-count">{option.count}</span>
                    </button>
                  );
                })}
              </div>

              <span className="filter-separator" aria-hidden="true"></span>

              <div
                className="filter-group"
                role="group"
                aria-label="Filter by technology"
              >
                <span className="filter-label" aria-hidden="true">
                  Technology
                </span>
                {primaryTags.map((option) => {
                  const active = filters.tag === option.value;
                  return (
                    <button
                      type="button"
                      className={`chip${active ? " is-active" : ""}`}
                      data-filter="tag"
                      data-value={option.value}
                      aria-pressed={active}
                      key={option.value}
                      onClick={() => {
                        setFilters((current) => ({
                          ...current,
                          tag: current.tag === option.value ? "" : option.value,
                        }));
                        setMoreOpen(false);
                      }}
                    >
                      {option.label}{" "}
                      <span className="chip-count">{option.count}</span>
                    </button>
                  );
                })}
                {overflowTags.length > 0 ? (
                  <details
                    className={`more-filter${activeOverflowTag ? " has-active" : ""}`}
                    open={moreOpen}
                    ref={moreRef}
                    onToggle={handleMoreToggle}
                  >
                    <summary className="chip chip-summary" ref={summaryRef}>
                      <span data-more-label>{moreLabel}</span>
                      <ChevronDownIcon className="icon icon-sm chevron" />
                    </summary>
                    <div className="more-menu">
                      {overflowTags.map((option) => {
                        const active = filters.tag === option.value;
                        return (
                          <button
                            type="button"
                            className="more-item"
                            data-filter="tag"
                            data-value={option.value}
                            aria-pressed={active}
                            key={option.value}
                            onClick={() => {
                              setFilters((current) => ({
                                ...current,
                                tag:
                                  current.tag === option.value
                                    ? ""
                                    : option.value,
                              }));
                              setMoreOpen(false);
                            }}
                          >
                            {option.label}{" "}
                            <span className="chip-count">{option.count}</span>
                          </button>
                        );
                      })}
                    </div>
                  </details>
                ) : null}
              </div>
            </div>
          </div>

          <div className="results-bar">
            <p
              className="filter-status"
              id="filter-status"
              role="status"
              aria-live="polite"
            >
              {view.statusText}
            </p>
            <div
              className="active-filters"
              data-active-filters
              hidden={activeFilters.length === 0}
            >
              <span className="active-filters-label" id="active-filters-label">
                Active filters
              </span>
              <ul
                className="active-filter-list"
                data-active-filter-list
                aria-labelledby="active-filters-label"
              >
                {activeFilters.map((item) => (
                  <li key={`${item.type}-${item.value}`}>
                    <button
                      type="button"
                      className="active-filter-chip"
                      aria-label={`Remove filter: ${item.label}`}
                      onClick={() => removeActiveFilter(item)}
                    >
                      <span>{item.label}</span>
                      <span aria-hidden="true">×</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div
            className={`project-grid${view.gridExpanded ? " is-expanded" : ""}${view.filtering ? " is-filtering" : ""}`}
            id="project-grid"
            data-project-grid
          >
            {homeData.projects.map((project, index) => (
              <ProjectCard
                key={project.folder}
                project={project}
                isExtra={index >= homeData.featuredCount}
                hidden={view.filtering && !view.visible[index]}
                thumbnailUrl={withBase(project.thumbnail)}
                demoUrl={projectDemoUrl(project.folder)}
              />
            ))}
          </div>

          <div
            className="empty-state"
            data-empty-state
            hidden={!view.showEmptyState}
          >
            <SearchIcon className="icon empty-state-icon" />
            <h3>No projects found</h3>
            <p>
              No projects match your current search and filters. Try a
              different keyword or clear the filters to see every project.
            </p>
            <button
              type="button"
              className="btn btn-secondary empty-state-action"
              data-clear-filters
              onClick={clearFilters}
            >
              Clear filters
            </button>
          </div>

          <div className="view-all-wrap">
            {view.showViewAll ? (
              <button
                type="button"
                className="btn view-all"
                data-view-all
                aria-expanded={view.viewAllExpanded}
                aria-controls="project-grid"
                onClick={toggleViewAll}
              >
                <span className="view-all-text view-all-more">
                  View All Projects
                </span>
                <span className="view-all-text view-all-less">Show Less</span>
                <ArrowRightIcon className="icon icon-sm arrow-icon" />
              </button>
            ) : null}
          </div>
        </div>
      </section>

      <section
        className="section contribute-section"
        id="contribute"
        aria-labelledby="contribute-heading"
      >
        <div className="container">
          <div className="contribute-banner">
            <div className="banner-plant">
              <img
                src={withBase("assets/images/plant.png")}
                alt=""
                width="150"
                height="180"
                loading="lazy"
                decoding="async"
                draggable="false"
              />
            </div>
            <div className="banner-copy">
              <h2 id="contribute-heading">Ready to Contribute?</h2>
              <p>
                Choose a level that fits you, build or improve a project, and
                open a pull request. Every contribution counts.
              </p>
            </div>
            <div className="banner-cta banner-actions">
              <a
                className="btn btn-primary"
                href={`${REPO_URL}/blob/main/CONTRIBUTING.md`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Start Contributing</span>
                <ArrowRightIcon className="icon icon-sm arrow-icon" />
              </a>
              <Link className="btn btn-secondary" to="/leaderboard">
                <span>View Leaderboard</span>
              </Link>
            </div>
          </div>

          <div className="contribute-levels">
            <article
              className="contribute-level"
              aria-labelledby="contribute-level-1"
            >
              <span className="contribute-level-badge">Level 1</span>
              <h3 id="contribute-level-1">Quick Fixes</h3>
              <p>Small, useful changes that need little context.</p>
              <ul className="contribute-level-list">
                <li>Fix typos and broken links</li>
                <li>Add missing alt text or ARIA attributes</li>
                <li>Improve documentation or screenshots</li>
              </ul>
            </article>

            <article
              className="contribute-level"
              aria-labelledby="contribute-level-2"
            >
              <span className="contribute-level-badge">Level 2</span>
              <h3 id="contribute-level-2">Improvements</h3>
              <p>Work inside an existing project and make it better.</p>
              <ul className="contribute-level-list">
                <li>Fix bugs and edge cases</li>
                <li>Improve responsive layouts</li>
                <li>Optimize code or add small features</li>
              </ul>
            </article>

            <article
              className="contribute-level"
              aria-labelledby="contribute-level-3"
            >
              <span className="contribute-level-badge">Level 3</span>
              <h3 id="contribute-level-3">New Project</h3>
              <p>Build a brand-new vanilla JS project for the hub.</p>
              <ul className="contribute-level-list">
                <li>Add one lowercase kebab-case folder</li>
                <li>
                  Include <code>index.html</code>, <code>README.md</code>, and{" "}
                  <code>project.json</code>
                </li>
                <li>Keep it to one project per pull request</li>
              </ul>
            </article>
          </div>

          <div className="contribute-flow">
            <h3 className="contribute-flow-title" id="contribute-flow-heading">
              Three steps to your first pull request
            </h3>
            <ol
              className="contribute-steps"
              aria-labelledby="contribute-flow-heading"
            >
              <li className="contribute-step">
                <span className="contribute-step-num" aria-hidden="true">
                  1
                </span>
                <div>
                  <strong>Find an issue</strong>
                  <span>
                    Look for <code>good first issue</code> or{" "}
                    <code>help wanted</code> labels, then comment to claim it.
                    Claims expire after 7 days without a PR.
                  </span>
                </div>
              </li>
              <li className="contribute-step">
                <span className="contribute-step-num" aria-hidden="true">
                  2
                </span>
                <div>
                  <strong>Make your change</strong>
                  <span>
                    Fork the repository, create a descriptive branch, and keep
                    your change focused on one issue or project.
                  </span>
                </div>
              </li>
              <li className="contribute-step">
                <span className="contribute-step-num" aria-hidden="true">
                  3
                </span>
                <div>
                  <strong>Validate and open a PR</strong>
                  <span>
                    Run <code>node scripts/validate.js</code> locally, then open
                    a pull request with a clear summary.
                  </span>
                </div>
              </li>
            </ol>
          </div>
        </div>
      </section>
    </main>
  );
}
