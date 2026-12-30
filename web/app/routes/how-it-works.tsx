import { useEffect, useRef, useState } from "react";
import type { MetaDescriptor } from "react-router";
import type { Route } from "./+types/how-it-works";
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  CheckIcon,
  ChevronDownIcon,
  CodeIcon,
  CopyIcon,
  OpenBookIcon,
  UsersIcon,
} from "../components/Icons";
import { REPO_URL, withBase } from "../lib/base";
import {
  HIW_COPY_FAILURE_MESSAGE,
  HIW_COPY_SUCCESS_MESSAGE,
  HIW_COPY_FEEDBACK_MS,
  HIW_TOC_ITEMS,
  pickActiveSection,
  type SectionPosition,
} from "../lib/howItWorks";
import { buildPageMeta } from "../lib/seo";
import howItWorksCss from "../styles/how-it-works.css?url";

const SHARED_DESCRIPTION =
  "Learn how the Vanilla JS Projects Hub works: project rules, automated checks, the contribution flow, review expectations, and how a pull request becomes a live project card.";
const SOCIAL_DESCRIPTION =
  "A behind-the-scenes look at the hub: project rules, automated checks, the contribution flow, review expectations, and how a pull request becomes a live project card.";

export const links: Route.LinksFunction = () => [
  { rel: "stylesheet", href: howItWorksCss },
];

export function meta(): MetaDescriptor[] {
  return buildPageMeta({
    title: "How It Works — Vanilla JS Projects Hub",
    description: SHARED_DESCRIPTION,
    canonicalPath: "how-it-works/",
    ogDescription: SOCIAL_DESCRIPTION,
    twitterDescription: SOCIAL_DESCRIPTION,
  });
}

const CLONE_CODE = `git clone https://github.com/<your-username>/vanilla-js-projects-hub.git
cd vanilla-js-projects-hub`;

const BRANCH_CODE = "git checkout -b add-pomodoro-timer";
const VALIDATE_CODE = "node scripts/validate.js";
const COMMIT_CODE = 'git commit -m "Add pomodoro-timer project"';
const PUSH_CODE = "git push origin add-pomodoro-timer";

const MOVE_COMMITS_CODE = `git branch add-my-project
git fetch upstream
git reset --hard upstream/main
git checkout add-my-project`;

const RESOLVE_CONFLICTS_CODE = `git fetch upstream
git checkout add-my-project
git rebase upstream/main

# Resolve conflicts in your editor, then:
git add <resolved-file>
git rebase --continue

git push origin add-my-project --force-with-lease`;

const SYNC_FORK_CODE = `git checkout main
git fetch upstream
git merge upstream/main
git push origin main`;

const FIX_REMOTE_CODE = `git remote -v
git remote set-url origin https://github.com/<your-username>/vanilla-js-projects-hub.git`;

const TREE_CODE = `vanilla-js-projects-hub/
├── pomodoro-timer/
│   ├── index.html
│   ├── README.md
│   └── project.json
├── calculator/
├── scripts/
│   ├── build-index.js
│   └── validate.js
├── index.html
└── style.css`;

const PROJECT_JSON_CODE = `{
  "name": "Pomodoro Timer",
  "description": "A 25/5 focus timer with start, pause, and reset.",
  "author": "your-github-username",
  "difficulty": "beginner",
  "tags": ["timer", "dom", "setinterval"],
  "requiresApiKey": false,
  "contributors": []
}`;

function fallbackCopy(code: HTMLElement): boolean {
  if (!window.getSelection) return false;

  const selection = window.getSelection();
  if (!selection) return false;

  const range = document.createRange();
  range.selectNodeContents(code);
  selection.removeAllRanges();
  selection.addRange(range);

  let copied: boolean;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }

  selection.removeAllRanges();
  return copied;
}

async function copyCodeElement(code: HTMLElement): Promise<boolean> {
  if (
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function"
  ) {
    try {
      await navigator.clipboard.writeText(code.textContent ?? "");
      return true;
    } catch {
      return fallbackCopy(code);
    }
  }
  return fallbackCopy(code);
}

function CodeBlock({
  label,
  ariaLabel,
  code,
  onAnnounce,
}: {
  label: string;
  ariaLabel: string;
  code: string;
  onAnnounce: (message: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const codeRef = useRef<HTMLElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    },
    [],
  );

  const handleCopy = async () => {
    const codeElement = codeRef.current;
    if (!codeElement) return;

    const copiedOk = await copyCodeElement(codeElement);
    if (!copiedOk) {
      onAnnounce(HIW_COPY_FAILURE_MESSAGE);
      return;
    }

    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
      timerRef.current = null;
    }, HIW_COPY_FEEDBACK_MS);
    onAnnounce(HIW_COPY_SUCCESS_MESSAGE);
  };

  return (
    <div className="code-block">
      <div className="code-block-head">
        <span className="code-block-label">{label}</span>
        <button
          className={`copy-button${copied ? " is-copied" : ""}`}
          type="button"
          data-copy-button
          onClick={handleCopy}
        >
          <CopyIcon className="icon icon-sm" />
          <span data-copy-label>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre tabIndex={0} aria-label={ariaLabel}>
        <code ref={codeRef}>{code}</code>
      </pre>
    </div>
  );
}

export default function HowItWorksRoute() {
  const [tocOpen, setTocOpen] = useState(true);
  const [activeId, setActiveId] = useState("");
  const currentIdRef = useRef("");
  const liveRegionRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const query = window.matchMedia?.("(max-width: 900px)");
    if (!query) return;

    const syncTocMode = () => setTocOpen(!query.matches);
    queueMicrotask(syncTocMode);

    if (query.addEventListener) {
      query.addEventListener("change", syncTocMode);
      return () => query.removeEventListener("change", syncTocMode);
    }
    query.addListener(syncTocMode);
    return () => query.removeListener(syncTocMode);
  }, []);

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>(".hiw-content section[id]"),
    );
    if (sections.length === 0) return;

    const pickActive = () => {
      const positions: SectionPosition[] = sections.map((section) => ({
        id: section.id,
        top: section.getBoundingClientRect().top,
      }));
      const atPageBottom =
        window.innerHeight + window.pageYOffset >=
        document.documentElement.scrollHeight - 2;
      const nextId = pickActiveSection(positions, atPageBottom);
      if (!nextId || nextId === currentIdRef.current) return;
      currentIdRef.current = nextId;
      setActiveId(nextId);
    };

    if ("IntersectionObserver" in window) {
      const spy = new IntersectionObserver(pickActive, {
        rootMargin: "-100px 0px -45% 0px",
        threshold: [0, 0.15, 0.5, 1],
      });
      sections.forEach((section) => spy.observe(section));
      return () => spy.disconnect();
    }

    // Older browsers still get a working TOC, just without live highlighting.
    queueMicrotask(pickActive);
    return undefined;
  }, []);

  const setActive = (id: string) => {
    setActiveId(id);
  };

  const handleTocClick = (id: string) => {
    setActive(id);
    const mobileQuery = window.matchMedia?.("(max-width: 900px)");
    if (mobileQuery?.matches) {
      setTocOpen(false);
    }
  };

  const announce = (message: string) => {
    const region = liveRegionRef.current;
    if (!region) return;
    region.textContent = "";
    window.setTimeout(() => {
      region.textContent = message;
    }, 30);
  };

  return (
    <main id="main">
      <section className="hiw-hero" aria-labelledby="page-title">
        <div className="container">
          <p className="hero-badge">
            <OpenBookIcon className="icon icon-sm" />
            <span>Behind the scenes</span>
          </p>

          <h1 className="hero-title hiw-title" id="page-title">
            How the Hub
            <span>Works</span>
          </h1>

          <p className="hero-lead hiw-hero-lead">
            From an idea and an issue to a merged pull request and a live project
            card — here is how the hub is built, checked, and kept
            beginner-friendly.
          </p>

          <div className="hiw-highlights">
            <div className="hiw-highlight">
              <span className="hiw-highlight-icon" aria-hidden="true">
                <CodeIcon />
              </span>
              <span className="hiw-highlight-copy">
                <span className="hiw-highlight-title">No build step</span>
                <span className="hiw-highlight-text">
                  Plain HTML, CSS, and ES6+ JavaScript in every folder.
                </span>
              </span>
            </div>
            <div className="hiw-highlight">
              <span className="hiw-highlight-icon" aria-hidden="true">
                <CheckIcon />
              </span>
              <span className="hiw-highlight-copy">
                <span className="hiw-highlight-title">Automated checks</span>
                <span className="hiw-highlight-text">
                  Validation and generated-file checks run on every pull
                  request.
                </span>
              </span>
            </div>
            <div className="hiw-highlight">
              <span className="hiw-highlight-icon" aria-hidden="true">
                <UsersIcon />
              </span>
              <span className="hiw-highlight-copy">
                <span className="hiw-highlight-title">Beginner friendly</span>
                <span className="hiw-highlight-text">
                  A three-level contribution ladder, from typos to new projects.
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="hiw-body">
        <div className="container hiw-layout">
          <aside className="hiw-sidebar">
            <details
              className="hiw-toc"
              open={tocOpen}
              onToggle={(event) => setTocOpen(event.currentTarget.open)}
            >
              <summary className="hiw-toc-summary">
                <span>On this page</span>
                <ChevronDownIcon className="icon icon-sm hiw-toc-chevron" />
              </summary>
              <nav className="hiw-toc-nav" aria-label="Table of contents">
                <p className="hiw-toc-heading">On this page</p>
                <ol>
                  {HIW_TOC_ITEMS.map((item) => {
                    const isActive = activeId === item.id;
                    return (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className={isActive ? "is-active" : undefined}
                          aria-current={isActive ? "true" : undefined}
                          onClick={() => handleTocClick(item.id)}
                        >
                          {item.label}
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            </details>
          </aside>

          <div className="hiw-content">
            <section
              className="hiw-section"
              id="intro"
              aria-labelledby="intro-heading"
            >
              <p className="hiw-eyebrow">01 — Introduction</p>
              <h2 className="hiw-section-title" id="intro-heading">
                A small, open collection of vanilla JavaScript projects
              </h2>
              <p className="hiw-section-lead">
                The Vanilla JS Projects Hub is a set of self-contained projects
                built with HTML5, CSS3, and plain JavaScript. Each project lives
                in its own folder, opens directly in a browser, and is open to
                contributions.
              </p>
              <p>
                It is for people making a first open source contribution as well
                as experienced developers who want a small, focused place to
                practise. Every project is also a readable example: no
                framework, no bundler, no hidden runtime.
              </p>
              <p>
                This page explains the rules a project must follow, the
                automation that checks it, how a pull request becomes a live
                card on the home page, and what to expect during review. If you
                only read one section before contributing, read{" "}
                <a className="hiw-link" href="#flow">
                  Step-by-step flow
                </a>
                .
              </p>
            </section>

            <section
              className="hiw-section"
              id="overview"
              aria-labelledby="overview-heading"
            >
              <p className="hiw-eyebrow">02 — The big picture</p>
              <h2 className="hiw-section-title" id="overview-heading">
                Four steps from issue to live project
              </h2>
              <p className="hiw-section-lead">
                Every contribution follows the same path. The details change,
                but the sequence does not.
              </p>

              <ol className="hiw-steps">
                <li className="hiw-step">
                  <span className="hiw-step-number" aria-hidden="true">
                    1
                  </span>
                  <h3>Find or create an issue</h3>
                  <p>
                    Look for open issues labelled{" "}
                    <code>good first issue</code> or <code>help wanted</code>,
                    then comment to ask for assignment. Issue claims expire after{" "}
                    <strong>7 days</strong> if no pull request is opened.
                  </p>
                </li>
                <li className="hiw-step">
                  <span className="hiw-step-number" aria-hidden="true">
                    2
                  </span>
                  <h3>Fork and build</h3>
                  <p>
                    Fork the repository, clone your fork, and create a
                    descriptive branch. Add or improve one project folder,
                    keeping every change inside that folder.
                  </p>
                </li>
                <li className="hiw-step">
                  <span className="hiw-step-number" aria-hidden="true">
                    3
                  </span>
                  <h3>Open a pull request</h3>
                  <p>
                    Push your branch and open a PR against <code>main</code>.
                    Fill out the PR template, including the AI disclosure.
                    Automated checks run before a maintainer reviews.
                  </p>
                </li>
                <li className="hiw-step">
                  <span className="hiw-step-number" aria-hidden="true">
                    4
                  </span>
                  <h3>Review, merge, and ship</h3>
                  <p>
                    A maintainer aims to review within 7 days. After merge, the
                    index is regenerated and the site is deployed to GitHub
                    Pages.
                  </p>
                </li>
              </ol>

              <ol className="hiw-flow" aria-label="Pull request lifecycle">
                <li>Your PR</li>
                <li>Automated checks</li>
                <li>Review</li>
                <li>Merge</li>
                <li>Index rebuilt</li>
                <li>Live</li>
              </ol>
            </section>

            <section
              className="hiw-section"
              id="flow"
              aria-labelledby="flow-heading"
            >
              <p className="hiw-eyebrow">03 — Step-by-step flow</p>
              <h2 className="hiw-section-title" id="flow-heading">
                Your first contribution, start to finish
              </h2>
              <p className="hiw-section-lead">
                The eight steps below come from the contribution guide. New to
                Git and GitHub? The{" "}
                <a
                  className="hiw-link"
                  href={`${REPO_URL}/blob/main/first-contribution.md`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  First Contribution Guide
                </a>{" "}
                walks through the same flow in more detail.
              </p>

              <ol className="hiw-flow-steps">
                <li>
                  <h3>Find or create an issue</h3>
                  <p>
                    Check open issues for labels such as{" "}
                    <code>good first issue</code> or <code>help wanted</code>{" "}
                    and comment to ask for assignment. Claims expire after 7
                    days if no PR is opened.
                  </p>
                </li>

                <li>
                  <h3>Fork the repository</h3>
                  <p>
                    Use the <strong>Fork</strong> button on GitHub to create your
                    personal copy.
                  </p>
                </li>

                <li>
                  <h3>Clone your fork</h3>
                  <p>Replace the placeholder with your GitHub username.</p>
                  <CodeBlock
                    label="bash"
                    ariaLabel="Clone your fork"
                    code={CLONE_CODE}
                    onAnnounce={announce}
                  />
                </li>

                <li>
                  <h3>Create a descriptive branch</h3>
                  <p>
                    Never work directly on <code>main</code>.
                  </p>
                  <CodeBlock
                    label="bash"
                    ariaLabel="Create a branch"
                    code={BRANCH_CODE}
                    onAnnounce={announce}
                  />
                </li>

                <li>
                  <h3>Develop and test your project</h3>
                  <p>
                    Check all required files, then run the validation script
                    that mirrors the CI checks:
                  </p>
                  <CodeBlock
                    label="bash"
                    ariaLabel="Run the validation script"
                    code={VALIDATE_CODE}
                    onAnnounce={announce}
                  />
                </li>

                <li>
                  <h3>Commit your changes</h3>
                  <CodeBlock
                    label="bash"
                    ariaLabel="Commit your changes"
                    code={COMMIT_CODE}
                    onAnnounce={announce}
                  />
                </li>

                <li>
                  <h3>Push to your fork</h3>
                  <CodeBlock
                    label="bash"
                    ariaLabel="Push your branch"
                    code={PUSH_CODE}
                    onAnnounce={announce}
                  />
                </li>

                <li>
                  <h3>Open a pull request</h3>
                  <p>
                    Open a PR against the <code>main</code> branch of this
                    repository. The PR template loads automatically — fill out
                    every section, including the AI disclosure, then create the
                    pull request.
                  </p>
                </li>
              </ol>

              <h3 className="hiw-subheading">
                Common mistakes and how to fix them
              </h3>
              <div className="hiw-details-stack">
                <details className="hiw-details">
                  <summary>
                    I made commits directly on <code>main</code>
                  </summary>
                  <div className="hiw-details-body">
                    <p>
                      Move the work onto a new branch, then reset your local{" "}
                      <code>main</code>:
                    </p>
                    <CodeBlock
                      label="bash"
                      ariaLabel="Move commits off main"
                      code={MOVE_COMMITS_CODE}
                      onAnnounce={announce}
                    />
                  </div>
                </details>

                <details className="hiw-details">
                  <summary>My PR has merge conflicts</summary>
                  <div className="hiw-details-body">
                    <p>
                      Fetch the latest upstream changes, rebase your branch, and
                      resolve conflicts in your editor:
                    </p>
                    <CodeBlock
                      label="bash"
                      ariaLabel="Resolve merge conflicts"
                      code={RESOLVE_CONFLICTS_CODE}
                      onAnnounce={announce}
                    />
                  </div>
                </details>

                <details className="hiw-details">
                  <summary>My fork is out of date</summary>
                  <div className="hiw-details-body">
                    <p>
                      Sync <code>main</code> with upstream, or use the{" "}
                      <strong>Sync fork</strong> button on GitHub:
                    </p>
                    <CodeBlock
                      label="bash"
                      ariaLabel="Sync your fork"
                      code={SYNC_FORK_CODE}
                      onAnnounce={announce}
                    />
                  </div>
                </details>

                <details className="hiw-details">
                  <summary>
                    Git says permission denied or the remote is wrong
                  </summary>
                  <div className="hiw-details-body">
                    <p>
                      Check where <code>origin</code> points. If it points at the
                      upstream repository, set it back to your fork:
                    </p>
                    <CodeBlock
                      label="bash"
                      ariaLabel="Fix the origin remote"
                      code={FIX_REMOTE_CODE}
                      onAnnounce={announce}
                    />
                  </div>
                </details>
              </div>
            </section>

            <section
              className="hiw-section"
              id="ladder"
              aria-labelledby="ladder-heading"
            >
              <p className="hiw-eyebrow">04 — Contribution ladder</p>
              <h2 className="hiw-section-title" id="ladder-heading">
                Pick the level that fits you today
              </h2>
              <p className="hiw-section-lead">
                Contributions of every size are welcome. Start where you are
                comfortable — you can always move up.
              </p>

              <div className="hiw-grid hiw-grid-three">
                <article className="hiw-card hiw-level">
                  <span className="hiw-level-badge">Level 1</span>
                  <h3>Quick fixes</h3>
                  <p>Small, useful changes that need little context:</p>
                  <ul className="hiw-list">
                    <li>Fix typos and broken links</li>
                    <li>
                      Add missing <code>alt</code> text or accessibility
                      attributes
                    </li>
                    <li>Improve documentation</li>
                    <li>Submit screenshots</li>
                  </ul>
                </article>

                <article className="hiw-card hiw-level">
                  <span className="hiw-level-badge">Level 2</span>
                  <h3>Improvements</h3>
                  <p>Work inside an existing project and make it better:</p>
                  <ul className="hiw-list">
                    <li>Fix bugs</li>
                    <li>Optimise code</li>
                    <li>Improve responsive design</li>
                    <li>Add small enhancements</li>
                  </ul>
                </article>

                <article className="hiw-card hiw-level">
                  <span className="hiw-level-badge">Level 3</span>
                  <h3>New project</h3>
                  <p>Add a brand-new vanilla JS project to the hub:</p>
                  <ul className="hiw-list">
                    <li>One project folder per PR</li>
                    <li>
                      <code>index.html</code>, <code>README.md</code>, and{" "}
                      <code>project.json</code>
                    </li>
                    <li>Relative asset paths only</li>
                    <li>Works on load with zero console errors</li>
                  </ul>
                </article>
              </div>
            </section>

            <section
              className="hiw-section"
              id="structure"
              aria-labelledby="structure-heading"
            >
              <p className="hiw-eyebrow">05 — Project structure</p>
              <h2 className="hiw-section-title" id="structure-heading">
                One folder, three required files
              </h2>
              <p className="hiw-section-lead">
                The validator and the index builder both discover projects by
                their folder contents, so the structure has to be exact.
              </p>

              <ul className="hiw-list hiw-list-roomy">
                <li>
                  <strong>Folder name:</strong> lowercase kebab-case, letters
                  only, no numbers — for example <code>pomodoro-timer</code>.
                </li>
                <li>
                  <strong>Required files:</strong> <code>index.html</code>,{" "}
                  <code>README.md</code> with a “What I learned” section, and{" "}
                  <code>project.json</code>.
                </li>
                <li>
                  <strong>One project per PR:</strong> every change in the pull
                  request must stay inside that single project folder.
                </li>
                <li>
                  <strong>Relative paths only:</strong> use{" "}
                  <code>style.css</code> or <code>./style.css</code>, never{" "}
                  <code>/style.css</code>.
                </li>
              </ul>

              <CodeBlock
                label="file tree"
                ariaLabel="Example project folder structure"
                code={TREE_CODE}
                onAnnounce={announce}
              />

              <h3 className="hiw-subheading">
                The <code>project.json</code> file
              </h3>
              <p>
                Metadata drives both the README project table and the home page
                cards. Keep the sample below as a starting point and replace the
                values with your own.
              </p>

              <CodeBlock
                label="json"
                ariaLabel="Example project.json file"
                code={PROJECT_JSON_CODE}
                onAnnounce={announce}
              />

              <dl className="hiw-fields">
                <div>
                  <dt>
                    <code>name</code>
                  </dt>
                  <dd>3–40 characters.</dd>
                </div>
                <div>
                  <dt>
                    <code>description</code>
                  </dt>
                  <dd>Maximum 120 characters.</dd>
                </div>
                <div>
                  <dt>
                    <code>author</code>
                  </dt>
                  <dd>
                    Your GitHub username. It must match the author of the pull
                    request.
                  </dd>
                </div>
                <div>
                  <dt>
                    <code>difficulty</code>
                  </dt>
                  <dd>
                    One of <code>beginner</code>, <code>intermediate</code>, or{" "}
                    <code>advanced</code>.
                  </dd>
                </div>
                <div>
                  <dt>
                    <code>tags</code>
                  </dt>
                  <dd>Up to 5 lowercase strings.</dd>
                </div>
                <div>
                  <dt>
                    <code>requiresApiKey</code>
                  </dt>
                  <dd>
                    <code>true</code> or <code>false</code>.
                  </dd>
                </div>
                <div>
                  <dt>
                    <code>contributors</code>
                  </dt>
                  <dd>
                    An array of GitHub usernames. Maintainers update it when a
                    contribution is merged.
                  </dd>
                </div>
              </dl>
            </section>

            <section
              className="hiw-section"
              id="rules"
              aria-labelledby="rules-heading"
            >
              <p className="hiw-eyebrow">06 — Rules and tech constraints</p>
              <h2 className="hiw-section-title" id="rules-heading">
                What every project must respect
              </h2>
              <p className="hiw-section-lead">
                These rules keep projects portable, safe, and readable for the
                next contributor.
              </p>

              <div className="hiw-grid hiw-grid-two">
                <article className="hiw-card">
                  <h3>Pure vanilla only</h3>
                  <p>
                    HTML5, CSS3, vanilla JavaScript (ES6+), and standard browser
                    APIs. No frameworks and no runtime dependencies baked into
                    the project.
                  </p>
                </article>

                <article className="hiw-card">
                  <h3>No build steps</h3>
                  <p>
                    No Vite, Webpack, Babel, <code>node_modules</code>, or
                    committed minified bundles. Opening <code>index.html</code>{" "}
                    must work as-is.
                  </p>
                </article>

                <article className="hiw-card">
                  <h3>CDN whitelist</h3>
                  <p>
                    Only libraries on the approved list may be loaded from a
                    CDN. The contribution guide names Tailwind CSS
                    (standalone/CDN), Chart.js, Google Fonts, Font Awesome, and
                    Flaticon/Icons8.
                  </p>
                  <p>
                    <code>cdn-whitelist.json</code> holds the allowed hosts:{" "}
                    <code>fonts.googleapis.com</code>,{" "}
                    <code>fonts.gstatic.com</code>,{" "}
                    <code>cdn.jsdelivr.net</code>,{" "}
                    <code>cdnjs.cloudflare.com</code>,{" "}
                    <code>cdn-icons-png.flaticon.com</code>, and{" "}
                    <code>img.icons8.com</code>. Need another library? Open an
                    issue to request it.
                  </p>
                </article>

                <article className="hiw-card">
                  <h3>Security and safety</h3>
                  <ul className="hiw-list">
                    <li>No tracking or analytics scripts.</li>
                    <li>
                      No <code>eval()</code> or <code>document.write()</code>.
                    </li>
                    <li>No obfuscated JavaScript.</li>
                    <li>
                      No unsafe <code>innerHTML</code> with unvalidated user
                      input.
                    </li>
                    <li>
                      Never commit API keys. Use{" "}
                      <code>{'const API_KEY = "YOUR_API_KEY_HERE";'}</code> and
                      set <code>{'"requiresApiKey": true'}</code>.
                    </li>
                  </ul>
                </article>

                <article className="hiw-card">
                  <h3>Quality and accessibility</h3>
                  <ul className="hiw-list">
                    <li>
                      Opening <code>index.html</code> works with zero console
                      errors.
                    </li>
                    <li>Semantic HTML and clearly labelled inputs.</li>
                    <li>
                      Descriptive <code>alt</code> text on images.
                    </li>
                    <li>Sufficient colour contrast.</li>
                  </ul>
                </article>

                <article className="hiw-card">
                  <h3>Scoped storage</h3>
                  <p>
                    Prefix every <code>localStorage</code> key with your project
                    folder name, for example{" "}
                    <code>pomodoro-timer:settings</code>. Never call{" "}
                    <code>localStorage.clear()</code>.
                  </p>
                </article>

                <article className="hiw-card">
                  <h3>Reasonable size</h3>
                  <p>
                    Keep project folders lightweight — typically under 2 MB — and
                    optimise images and SVGs before committing.
                  </p>
                </article>

                <article className="hiw-card">
                  <h3>Originality and AI disclosure</h3>
                  <p>
                    Submit original work or credit the original authors and
                    tutorials in the README <em>Credits</em> section. Disclose AI
                    assistance in the PR template as <code>none</code>,{" "}
                    <code>some</code>, or <code>most</code>, and say which parts.
                    There is no penalty for using AI, but transparency is
                    required.
                  </p>
                </article>
              </div>
            </section>

            <section
              className="hiw-section"
              id="automation"
              aria-labelledby="automation-heading"
            >
              <p className="hiw-eyebrow">07 — Automation</p>
              <h2 className="hiw-section-title" id="automation-heading">
                The robots that check and publish the hub
              </h2>
              <p className="hiw-section-lead">
                Four GitHub Actions workflows keep the repository consistent.
                Here is exactly what each one does.
              </p>

              <div className="hiw-grid hiw-grid-two">
                <article className="hiw-card hiw-automation">
                  <span className="hiw-automation-tag">Pull requests</span>
                  <h3>
                    <code>validate.yml</code>
                  </h3>
                  <p>
                    Runs on every pull request targeting <code>main</code>, on
                    Node.js 20:
                  </p>
                  <ul className="hiw-list">
                    <li>
                      Verifies PR scope: changes to{" "}
                      <code>.github/workflows/</code>, <code>scripts/</code>, or{" "}
                      <code>cdn-whitelist.json</code> are restricted to
                      maintainers, and only one project folder may change.
                    </li>
                    <li>
                      Runs <code>node scripts/validate.js</code>.
                    </li>
                    <li>
                      Runs <code>node scripts/build-index.js --check</code> to
                      confirm the generated <code>README.md</code> table and root{" "}
                      <code>index.html</code> are committed and current.
                    </li>
                  </ul>
                </article>

                <article className="hiw-card hiw-automation">
                  <span className="hiw-automation-tag">Validation script</span>
                  <h3>
                    <code>scripts/validate.js</code>
                  </h3>
                  <p>Checks each project folder:</p>
                  <ul className="hiw-list">
                    <li>Folder name is lowercase kebab-case with letters only.</li>
                    <li>
                      <code>index.html</code>, <code>README.md</code>, and{" "}
                      <code>project.json</code> exist.
                    </li>
                    <li>
                      Every <code>project.json</code> field follows the rules
                      above.
                    </li>
                    <li>
                      HTML, CSS, and JS contain no absolute local paths,{" "}
                      <code>eval()</code>, <code>document.write()</code>, tracking
                      scripts, or probable committed API keys.
                    </li>
                    <li>HTML loads only whitelisted CDN URLs.</li>
                  </ul>
                </article>

                <article className="hiw-card hiw-automation">
                  <span className="hiw-automation-tag">After merge</span>
                  <h3>
                    <code>build-index.yml</code>
                  </h3>
                  <p>
                    Runs on every push to <code>main</code>:
                  </p>
                  <ul className="hiw-list">
                    <li>
                      Runs <code>node scripts/build-index.js</code>.
                    </li>
                    <li>
                      The script reads every <code>project.json</code> and
                      rebuilds the README project table between its markers,
                      plus the root <code>index.html</code> from{" "}
                      <code>scripts/templates/index.html</code>.
                    </li>
                    <li>
                      If either file changed, the workflow commits{" "}
                      <code>README.md</code> and <code>index.html</code> as{" "}
                      <code>github-actions[bot]</code> with a{" "}
                      <code>[skip ci]</code> message.
                    </li>
                  </ul>
                </article>

                <article className="hiw-card hiw-automation">
                  <span className="hiw-automation-tag">Deployment</span>
                  <h3>
                    <code>pages.yml</code>
                  </h3>
                  <p>
                    Runs on pushes to <code>main</code> and on manual dispatch:
                  </p>
                  <ul className="hiw-list">
                    <li>Regenerates the landing page.</li>
                    <li>
                      Copies the site into <code>_site</code>, excluding{" "}
                      <code>.git</code>, <code>.github</code>, <code>_site</code>,
                      and <code>scripts</code>.
                    </li>
                    <li>Uploads the artifact and deploys it to GitHub Pages.</li>
                  </ul>
                </article>

                <article className="hiw-card hiw-automation hiw-automation-wide">
                  <span className="hiw-automation-tag">Housekeeping</span>
                  <h3>
                    <code>stale.yml</code>
                  </h3>
                  <p>
                    Runs daily on a schedule and on manual dispatch. It marks
                    pull requests with no recent activity as{" "}
                    <code>stale</code> at day 14, then closes them 16 days later
                    — day 30 overall. Issues are not auto-closed by this
                    workflow.
                  </p>
                </article>
              </div>

              <aside
                className="hiw-callout"
                aria-labelledby="generated-note-heading"
              >
                <span className="hiw-callout-icon" aria-hidden="true">
                  <AlertTriangleIcon />
                </span>
                <div>
                  <h3 id="generated-note-heading">
                    Generated files are not hand-edited
                  </h3>
                  <p>
                    The root <code>index.html</code> is generated from{" "}
                    <code>scripts/templates/index.html</code>, and the README
                    project table is generated from project metadata. After
                    changing a <code>project.json</code>, run{" "}
                    <code>node scripts/build-index.js</code> and commit both
                    generated files. Never edit <code>index.html</code> by hand.
                  </p>
                </div>
              </aside>
            </section>

            <section
              className="hiw-section"
              id="review"
              aria-labelledby="review-heading"
            >
              <p className="hiw-eyebrow">08 — Review and stale policy</p>
              <h2 className="hiw-section-title" id="review-heading">
                What happens while your PR waits
              </h2>
              <p className="hiw-section-lead">
                Reviews are human, so timelines are expectations rather than
                promises. The stale policy keeps the queue manageable without
                closing the door.
              </p>

              <ol
                className="hiw-timeline"
                aria-label="Pull request review timeline"
              >
                <li>
                  <span className="hiw-timeline-dot" aria-hidden="true"></span>
                  <span className="hiw-timeline-day">Day 0</span>
                  <strong>PR opened</strong>
                  <span>Automated checks run, then a maintainer picks it up.</span>
                </li>
                <li>
                  <span className="hiw-timeline-dot" aria-hidden="true"></span>
                  <span className="hiw-timeline-day">Day 7</span>
                  <strong>Review target</strong>
                  <span>
                    “I aim to review PRs within 7 days. It's a goal, not a
                    guarantee.”
                  </span>
                </li>
                <li>
                  <span className="hiw-timeline-dot" aria-hidden="true"></span>
                  <span className="hiw-timeline-day">Day 14</span>
                  <strong>Stale reminder</strong>
                  <span>
                    If changes were requested and the PR is inactive, a friendly
                    reminder is posted.
                  </span>
                </li>
                <li>
                  <span className="hiw-timeline-dot" aria-hidden="true"></span>
                  <span className="hiw-timeline-day">Day 30</span>
                  <strong>Auto-close</strong>
                  <span>
                    No activity by day 30 closes the PR. It can be reopened when
                    you are ready.
                  </span>
                </li>
              </ol>

              <div className="hiw-grid hiw-grid-two hiw-review-notes">
                <article className="hiw-card">
                  <h3>Issue claims</h3>
                  <p>
                    If you claim an issue but do not open a pull request within{" "}
                    <strong>7 days</strong>, the claim expires so someone else
                    can pick it up.
                  </p>
                </article>
                <article className="hiw-card">
                  <h3>Updating someone else's project</h3>
                  <p>
                    Small bug fixes and documentation improvements can be merged
                    directly. Significant redesigns or rewrites notify the
                    original author, who gets a 7-day window for feedback before
                    a decision.
                  </p>
                </article>
              </div>
            </section>

            <section
              className="hiw-section"
              id="why"
              aria-labelledby="why-heading"
            >
              <p className="hiw-eyebrow">09 — Why this architecture</p>
              <h2 className="hiw-section-title" id="why-heading">
                Simple by design, with honest trade-offs
              </h2>
              <p className="hiw-section-lead">
                A static site and a plain folder-per-project layout are not right
                for every project. They are right for this one.
              </p>

              <div className="hiw-grid hiw-grid-two">
                <article className="hiw-card hiw-why-card">
                  <h3>Advantages</h3>
                  <ul className="hiw-list">
                    <li>
                      <strong>Zero build:</strong> each project is a set of plain
                      files, and opening <code>index.html</code> is enough.
                    </li>
                    <li>
                      <strong>Free hosting:</strong> GitHub Pages serves the site
                      from the repository, with no server to maintain.
                    </li>
                    <li>
                      <strong>Transparent history:</strong> every change, review,
                      and merge stays in git where anyone can inspect it.
                    </li>
                    <li>
                      <strong>Low contribution friction:</strong> someone can
                      start with a typo fix and finish with a complete project.
                    </li>
                  </ul>
                </article>

                <article className="hiw-card hiw-why-card">
                  <h3>Trade-offs</h3>
                  <ul className="hiw-list">
                    <li>
                      <strong>Index updates only after merge:</strong> a new
                      project card appears when the post-merge workflow runs, not
                      while the PR is open.
                    </li>
                    <li>
                      <strong>No server-side features:</strong> static hosting
                      means no backend, database, or private secrets.
                    </li>
                    <li>
                      <strong>One project per PR:</strong> keeping changes
                      isolated makes review easy, but it rules out broad
                      refactors.
                    </li>
                    <li>
                      <strong>Strict automation:</strong> generated files and
                      metadata have to stay in sync, so contributors run a
                      command before committing.
                    </li>
                  </ul>
                </article>
              </div>
            </section>

            <section
              className="hiw-section"
              id="faq"
              aria-labelledby="faq-heading"
            >
              <p className="hiw-eyebrow">10 — FAQ</p>
              <h2 className="hiw-section-title" id="faq-heading">
                Questions contributors actually ask
              </h2>
              <p className="hiw-section-lead">
                Short answers drawn from the contribution guide. The guide wins
                if anything here drifts.
              </p>

              <div className="hiw-details-stack">
                <details className="hiw-details">
                  <summary>Can I use AI to help build my project?</summary>
                  <div className="hiw-details-body">
                    <p>
                      Yes. Disclose the level of assistance in the PR template as{" "}
                      <code>none</code>, <code>some</code>, or <code>most</code>,
                      and describe which parts were AI-assisted. There is no
                      penalty for using AI, but transparency is required.
                    </p>
                  </div>
                </details>

                <details className="hiw-details">
                  <summary>
                    Can I use a library that is not on the whitelist?
                  </summary>
                  <div className="hiw-details-body">
                    <p>
                      Open an issue requesting the library. Once the maintainer
                      approves it, adding it is a single-line update to{" "}
                      <code>cdn-whitelist.json</code>. Until then, the automated
                      validator will reject the CDN URL.
                    </p>
                  </div>
                </details>

                <details className="hiw-details">
                  <summary>
                    Can I fix or improve someone else's project?
                  </summary>
                  <div className="hiw-details-body">
                    <p>
                      Yes. Small bug fixes and documentation improvements are
                      merged directly. Significant redesigns or rewrites notify
                      the original author, who gets a 7-day window to give
                      feedback before a decision is made.
                    </p>
                  </div>
                </details>

                <details className="hiw-details">
                  <summary>Do I need to run the build script?</summary>
                  <div className="hiw-details-body">
                    <p>
                      If you changed a <code>project.json</code>, yes. Run{" "}
                      <code>node scripts/build-index.js</code> and commit the
                      regenerated <code>README.md</code> and{" "}
                      <code>index.html</code>. The validation workflow runs the
                      same script with <code>--check</code> and fails if the files
                      are out of date.
                    </p>
                  </div>
                </details>

                <details className="hiw-details">
                  <summary>Can my folder name contain numbers?</summary>
                  <div className="hiw-details-body">
                    <p>
                      No. Folder names must be lowercase kebab-case using letters
                      only, for example <code>pomodoro-timer</code>. The validator
                      checks this pattern.
                    </p>
                  </div>
                </details>

                <details className="hiw-details">
                  <summary>
                    What happens if my pull request goes quiet?
                  </summary>
                  <div className="hiw-details-body">
                    <p>
                      A friendly reminder is posted at day 14. If there is still
                      no activity by day 30, the PR is closed automatically.
                      Closed pull requests can always be reopened once you are
                      ready to continue.
                    </p>
                  </div>
                </details>
              </div>
            </section>

            <section
              className="section contribute-section hiw-cta-section"
              aria-labelledby="cta-heading"
            >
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
                  <h2 id="cta-heading">Ready to Contribute?</h2>
                  <p>
                    Read the full guide, then pick an issue and open your first
                    pull request.
                  </p>
                </div>
                <div className="banner-cta hiw-banner-actions">
                  <a
                    className="btn btn-primary"
                    href={`${REPO_URL}/blob/main/CONTRIBUTING.md`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>Read the Guide</span>
                    <ArrowRightIcon className="icon icon-sm arrow-icon" />
                  </a>
                  <a
                    className="btn btn-secondary"
                    href={`${REPO_URL}/issues`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>Browse Open Issues</span>
                  </a>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      <p
        className="sr-only"
        id="copy-status"
        role="status"
        aria-live="polite"
        ref={liveRegionRef}
      ></p>
    </main>
  );
}
