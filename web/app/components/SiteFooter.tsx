import { Link, useLocation } from "react-router";
import { REPO_URL, withBase } from "../lib/base";
import {
  ArrowRightIcon,
  ExternalIcon,
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
} from "./Icons";

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

export function SiteFooter() {
  const { pathname: rawPathname } = useLocation();
  const pathname = normalizePath(rawPathname);
  const isLeaderboard = pathname === "/leaderboard";
  const isHowItWorks = pathname === "/how-it-works";

  return (
    <footer className="site-footer" id="about">
      <div className="container footer-main">
        <div className="footer-brand-col">
          <Link className="footer-brand" to={{ pathname: "/", hash: "#home" }}>
            <span className="footer-logo" aria-hidden="true">
              JS
            </span>
            <span className="footer-brand-name">
              Vanilla JS
              <br />
              Projects Hub
            </span>
          </Link>
          <p className="footer-tagline">Build. Learn. Grow.</p>
          <p className="footer-blurb">
            A community collection of vanilla JavaScript projects for learning,
            building, and contributing to open source.
          </p>
          <ul className="socials" aria-label="Social media">
            <li>
              <a
                className="social-link"
                href="https://github.com/sarfarosh-0"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
              >
                <GitHubIcon />
              </a>
            </li>
            <li>
              <a
                className="social-link"
                href="https://www.linkedin.com/in/sarfarosh-xxi/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
              >
                <LinkedInIcon />
              </a>
            </li>
            <li>
              <a
                className="social-link"
                href="https://www.instagram.com/sarfarosh_0/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <InstagramIcon />
              </a>
            </li>
          </ul>
        </div>

        <nav className="footer-col" aria-label="Quick links">
          <h3>Quick Links</h3>
          <ul className="footer-links">
            <li>
              <Link to={{ pathname: "/", hash: "#home" }}>Home</Link>
            </li>
            <li>
              <Link to={{ pathname: "/", hash: "#projects" }}>Projects</Link>
            </li>
            <li>
              <Link to="/leaderboard" aria-current={isLeaderboard ? "page" : undefined}>
                Leaderboard
              </Link>
            </li>
            <li>
              <Link to="/how-it-works" aria-current={isHowItWorks ? "page" : undefined}>
                How it works
              </Link>
            </li>
          </ul>
        </nav>

        <nav className="footer-col" aria-label="Resources">
          <h3>Resources</h3>
          <ul className="footer-links">
            <li>
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
                GitHub Repository
              </a>
            </li>
            <li>
              <a
                href={`${REPO_URL}/blob/main/CONTRIBUTING.md`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Contribution Guide
              </a>
            </li>
            <li>
              <a
                href={`${REPO_URL}/blob/main/first-contribution.md`}
                target="_blank"
                rel="noopener noreferrer"
              >
                First Contribution Guide
              </a>
            </li>
            <li>
              <a
                href={`${REPO_URL}/blob/main/CODE_OF_CONDUCT.md`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Code of Conduct
              </a>
            </li>
            <li>
              <a
                href={`${REPO_URL}/blob/main/LICENSE`}
                target="_blank"
                rel="noopener noreferrer"
              >
                License
              </a>
            </li>
          </ul>
        </nav>

        <div className="footer-col footer-involved">
          <h3>Get Involved</h3>
          {isLeaderboard ? (
            <>
              <p>
                Find a project to improve, open an issue, or share your first
                pull request with the community.
              </p>
              <a
                className="footer-cta"
                href={`${REPO_URL}/blob/main/CONTRIBUTING.md`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Read the Contribution Guide</span>
                <ExternalIcon className="icon icon-sm" />
              </a>
            </>
          ) : (
            <>
              <p>
                Build a new project, climb the leaderboard, or share your first
                pull request with the community.
              </p>
              <Link className="footer-cta" to="/leaderboard">
                <span>View Leaderboard</span>
                <ArrowRightIcon className="icon icon-sm" />
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="container footer-bottom">
        <p>
          Made with <span className="heart" aria-hidden="true">❤️</span>
          <span className="sr-only">love</span> by the Open Source Community
        </p>
        <p>MIT License</p>
      </div>

      <img
        className="footer-decor"
        src={withBase("assets/images/footer-leaves.png")}
        alt=""
        width="420"
        height="170"
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        draggable="false"
      />
    </footer>
  );
}
