export const BASE_PATH = "/vanilla-js-projects-hub/";
export const SITE_URL = "https://sarfarosh-0.github.io/vanilla-js-projects-hub/";
export const REPO_URL = "https://github.com/Sarfarosh-0/vanilla-js-projects-hub";

/** Prefix a root-relative repository path with the GitHub Pages base path. */
export function withBase(path = ""): string {
  return `${BASE_PATH}${path.replace(/^\/+/, "")}`;
}

/** Build an absolute canonical URL under the deployed site. */
export function siteUrl(path = ""): string {
  return `${SITE_URL}${path.replace(/^\/+/, "")}`;
}
