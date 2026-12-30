import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const NOT_FOUND_TITLE = "Page not found — Vanilla JS Projects Hub";
export const NOT_FOUND_DESCRIPTION =
  "The page you were looking for does not exist or may have moved on the Vanilla JS Projects Hub.";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Derive a static 404 document from the built SPA shell (or prerendered home).
 * Keeps the app shell, theme script, styles, fonts and icons, while replacing
 * the head metadata with Not Found tags and removing home-only SEO tags.
 */
export function transform404Html(html: string): string {
  if (!/<\/head>/i.test(html)) {
    throw new Error("Cannot build 404.html: missing </head>.");
  }

  let output = html;

  output = output.replace(
    /<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi,
    "",
  );
  output = output.replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, "");
  output = output.replace(/<link\b[^>]*>/gi, (tag) =>
    /\brel=["']canonical["']/i.test(tag) ? "" : tag,
  );
  output = output.replace(/<meta\b[^>]*>/gi, (tag) => {
    const name = /\bname=["']([^"']*)["']/i.exec(tag)?.[1]?.toLowerCase() ?? "";
    const property =
      /\bproperty=["']([^"']*)["']/i.exec(tag)?.[1]?.toLowerCase() ?? "";

    if (
      name === "description" ||
      name === "robots" ||
      name.startsWith("twitter:")
    ) {
      return "";
    }
    if (property.startsWith("og:")) return "";
    return tag;
  });

  const headTags = [
    `<title>${escapeHtml(NOT_FOUND_TITLE)}</title>`,
    `<meta name="description" content="${escapeHtml(NOT_FOUND_DESCRIPTION)}"/>`,
    `<meta name="robots" content="noindex"/>`,
  ].join("");

  output = output.replace(/<\/head>/i, `${headTags}</head>`);

  if (
    !/<script\b/i.test(output) ||
    !/<link\b[^>]*\brel=["']stylesheet["']/i.test(output)
  ) {
    throw new Error(
      "Cannot build 404.html: built shell is missing scripts or styles.",
    );
  }

  return output;
}

const isCli = process.argv[1]
  ? path.resolve(process.argv[1]) ===
    path.resolve(fileURLToPath(import.meta.url))
  : false;

if (isCli) {
  const input = process.argv[2] ?? "web/build/client/index.html";
  const output = process.argv[3] ?? "_site/404.html";
  const html = readFileSync(input, "utf8");
  const result = transform404Html(html);
  mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
  writeFileSync(output, result, "utf8");
  console.log(`Built ${output} from ${input}.`);
}
