import { withBase } from "../lib/base";
import type { HomeProject } from "../lib/homeData";
import { ExternalIcon, GitHubIcon, KeyIcon } from "./Icons";

interface ProjectCardProps {
  project: HomeProject;
  isExtra: boolean;
  hidden: boolean;
  thumbnailUrl: string;
  demoUrl: string;
}

export function ProjectCard({
  project,
  isExtra,
  hidden,
  thumbnailUrl,
  demoUrl,
}: ProjectCardProps) {
  const author = project.author.trim();

  return (
    <article
      className={`project-card${isExtra ? " is-extra" : ""}`}
      data-project-card
      data-difficulty={project.difficulty}
      data-tags={project.tags.join(" ")}
      data-search={project.searchText}
      hidden={hidden}
    >
      <div className="project-thumb">
        <img
          src={thumbnailUrl}
          alt=""
          width="120"
          height="140"
          loading="lazy"
          decoding="async"
          draggable="false"
        />
      </div>
      <div className="project-body">
        <div className="project-title-row">
          <h3 className="project-title">
            <a href={demoUrl}>{project.name}</a>
          </h3>
          <span className={`badge badge-${project.difficulty}`}>
            {project.difficultyLabel}
          </span>
        </div>
        {author ? (
          <p className="project-author">
            by{" "}
            <a
              className="project-author-name"
              href={`https://github.com/${encodeURIComponent(author)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {author}
            </a>
          </p>
        ) : null}
        <p className="project-desc">{project.description}</p>
        {project.tags.length > 0 ? (
          <ul className="project-tags" aria-label="Technologies">
            {project.tags.map((tag, index) => (
              <li className="project-tag" key={tag}>
                {project.tagLabels[index] ?? tag}
              </li>
            ))}
          </ul>
        ) : null}
        {project.requiresApiKey ? (
          <p className="project-note">
            <KeyIcon className="icon icon-xs" />
            <span>API key required</span>
          </p>
        ) : null}
      </div>
      <span className="project-divider" aria-hidden="true"></span>
      <div className="project-actions">
        <a
          className="btn-card btn-card-primary"
          href={demoUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Live demo of ${project.name}`}
        >
          <span>Live Demo</span>
          <ExternalIcon className="icon icon-xs" />
        </a>
        <a
          className="btn-card btn-card-outline"
          href={project.codeUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View code for ${project.name}`}
        >
          <span>View Code</span>
          <GitHubIcon className="icon icon-xs" />
        </a>
      </div>
    </article>
  );
}

export function projectDemoUrl(folder: string): string {
  return withBase(`${folder}/index.html`);
}
