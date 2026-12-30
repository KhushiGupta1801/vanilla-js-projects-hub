import { ArrowDown, ArrowRight, Github } from "lucide-react";
import { REPO_URL, withBase } from "../../lib/base";
import { buttonClasses } from "../ui/Button";

interface HeroProject {
  folder: string;
  name: string;
  thumbnail: string;
}

interface HeroProps {
  count: number;
  projects: HeroProject[];
}

const CARD_CLASSES = [
  "z-10 -rotate-[8deg]",
  "z-20 rotate-0 md:-rotate-[3deg]",
  "z-20 rotate-[8deg] md:rotate-[3deg]",
  "z-10 hidden rotate-[8deg] md:block",
];

export function Hero({ count, projects }: HeroProps) {
  const stageProjects = projects.slice(0, 4);

  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="pt-[clamp(96px,4rem+5vw,144px)]"
    >
      <div className="mx-auto w-[calc(100%-2*clamp(16px,0.5rem+2vw,32px))] max-w-[1200px]">
        <div className="mx-auto flex max-w-[820px] flex-col items-center text-center">
          <a
            href="#projects"
            className="group inline-flex min-h-11 items-stretch overflow-hidden rounded-control border border-line bg-surface text-caption transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] hover:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            <span className="flex items-center bg-primary-bg px-3 font-medium text-primary-fg">
              Open source
            </span>
            <span className="flex items-center gap-1.5 px-3 text-left text-text-secondary">
              <span className="font-mono tabular-nums text-text">{count}</span>
              <span>projects, zero build step</span>
              <ArrowRight
                className="size-4 shrink-0 transition-transform duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </span>
          </a>

          <h1
            id="hero-title"
            className="mt-6 text-balance font-sans text-display leading-[1.05] font-medium tracking-[-0.035em] text-text"
          >
            Vanilla JavaScript projects for real practice.
          </h1>

          <p className="mt-5 max-w-[620px] text-lead leading-[1.55] text-text-secondary">
            Browse{" "}
            <strong className="font-medium text-text">
              {count} open-source projects
            </strong>
            , inspect the source, and contribute{" "}
            <strong className="font-medium text-text">
              without a build step
            </strong>
            .
          </p>

          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:justify-center">
            <a
              href="#projects"
              className={buttonClasses({
                variant: "primary",
                size: "lg",
                className: "w-full sm:w-auto",
              })}
            >
              <span>Browse projects</span>
              <ArrowDown
                className="size-4 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses({
                variant: "secondary",
                size: "lg",
                className: "w-full sm:w-auto",
              })}
            >
              <Github
                className="size-4 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>Star on GitHub</span>
            </a>
          </div>

          <p className="mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-body-sm leading-[1.55] text-text-secondary">
            <span
              className="inline-block size-2 shrink-0 rounded-full bg-success"
              aria-hidden="true"
            />
            <span>
              <span className="font-mono tabular-nums text-text">{count}</span>{" "}
              projects · 100% open source · Contributions welcome
            </span>
          </p>
        </div>

        <div
          aria-hidden="true"
          className="relative mt-[clamp(40px,2rem+3vw,64px)] overflow-hidden rounded-card border border-line bg-surface"
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,var(--dot-grid)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_85%)]" />
          <div className="relative flex items-center justify-center px-4 py-8 sm:px-6 md:py-12">
            {stageProjects.map((project, index) => (
              <div
                key={project.folder}
                className={[
                  "relative aspect-[4/3] w-[42%] shrink-0 overflow-hidden rounded-card border border-line bg-surface-muted transition-transform duration-[180ms] ease-[cubic-bezier(.2,0,0,1)] sm:w-[34%] md:w-[27%] md:max-w-[280px]",
                  index > 0 ? "-ml-10 md:-ml-8" : "",
                  CARD_CLASSES[index] ?? "",
                  "[@media(hover:hover)]:hover:z-30 [@media(hover:hover)]:hover:-translate-y-1 [@media(hover:hover)]:hover:rotate-0",
                  "motion-reduce:transition-none motion-reduce:[@media(hover:hover)]:hover:translate-y-0",
                ].join(" ")}
              >
                <img
                  src={withBase(project.thumbnail)}
                  alt=""
                  width={400}
                  height={300}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
