const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT_DIR = path.resolve(__dirname, "..");
const REPO_OWNER = "Sarfarosh-0";
const REPO_NAME = "vanilla-js-projects-hub";
const MAINTAINER_LOGIN = "Sarfarosh-0";
const RANGE_30D_MS = 30 * 24 * 60 * 60 * 1000;
const API_PER_PAGE = 100;
const API_TIMEOUT_MS = 15000;
const API_RETRY_DELAY_MS = 500;
const SOURCE_EXTENSIONS = new Set([".js", ".html", ".css"]);
const IGNORED_TOP_LEVEL_DIRS = new Set(["web", "node_modules", "scripts"]);

/* --------------------------------------------------------------------------
   Pure helpers (counting and ranking)
   -------------------------------------------------------------------------- */

function toTimestamp(value) {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : NaN;
  }
  return NaN;
}

function isBotLogin(login) {
  return (
    typeof login === "string" && login.trim().toLowerCase().endsWith("[bot]")
  );
}

function isBotIdentity(login, type) {
  return type === "Bot" || isBotLogin(login);
}

function compareText(a, b) {
  const left = String(a).toLowerCase();
  const right = String(b).toLowerCase();
  if (left < right) return -1;
  if (left > right) return 1;
  return 0;
}

function getTopFolder(filePath) {
  if (typeof filePath !== "string") return "";
  return filePath.replace(/\\/g, "/").split("/")[0];
}

function isEligibleSourceFile(filePath, projectFolders) {
  if (typeof filePath !== "string") return false;

  const folders =
    projectFolders instanceof Set
      ? projectFolders
      : new Set(Array.isArray(projectFolders) ? projectFolders : []);

  const parts = filePath.replace(/\\/g, "/").split("/");
  if (parts.length < 2 || !folders.has(parts[0])) return false;

  const filename = parts[parts.length - 1].toLowerCase();
  const extension = path.posix.extname(filename);
  if (!SOURCE_EXTENSIONS.has(extension)) return false;
  if (filename.endsWith(".min.js") || filename.endsWith(".min.css")) {
    return false;
  }

  const directories = parts.slice(0, -1);
  return !directories.some((segment) => {
    const lower = segment.toLowerCase();
    return lower === "vendor" || lower === "lib";
  });
}

function parsePorcelainBlame(output, file) {
  const counts = new Map();
  let currentSha = null;
  let currentTime = null;

  for (const rawLine of String(output).split(/\r?\n/)) {
    const header = rawLine.match(/^\^?([0-9a-f]{40})\s+\d+\s+\d+/);
    if (header) {
      currentSha = header[1];
      currentTime = null;
      continue;
    }

    if (rawLine.startsWith("author-time ")) {
      const parsed = Number(rawLine.slice("author-time ".length).trim());
      currentTime = Number.isFinite(parsed) ? parsed : null;
      continue;
    }

    if (rawLine.startsWith("\t")) {
      const content = rawLine.slice(1);
      if (!currentSha || content.trim() === "") continue;

      const entry = counts.get(currentSha) || {
        sha: currentSha,
        date: null,
        count: 0,
      };
      if (currentTime !== null) {
        entry.date = new Date(currentTime * 1000).toISOString();
      }
      entry.count += 1;
      counts.set(currentSha, entry);
    }
  }

  return [...counts.values()].map((entry) => ({ ...entry, file }));
}

function detectProjectAddedDates(logOutput) {
  const addedDates = new Map();
  let currentDate = null;
  let entries = [];

  const flush = () => {
    if (entries.length === 0) return;

    // Propagate rename dates first so an added/modified file cannot overwrite them.
    for (const entry of entries) {
      if (
        entry.status.startsWith("R") &&
        entry.oldPath &&
        entry.newPath
      ) {
        const oldParts = entry.oldPath.split("/");
        const newParts = entry.newPath.split("/");
        if (
          oldParts.length === 2 &&
          newParts.length === 2 &&
          newParts[1] === "project.json"
        ) {
          const oldFolder = oldParts[0];
          const newFolder = newParts[0];
          if (addedDates.has(oldFolder) && !addedDates.has(newFolder)) {
            addedDates.set(newFolder, addedDates.get(oldFolder));
          }
        }
      }
    }

    for (const entry of entries) {
      if (entry.status !== "A" || !entry.path) continue;
      const parts = entry.path.split("/");
      if (
        parts.length === 2 &&
        parts[1] === "project.json" &&
        currentDate &&
        !addedDates.has(parts[0])
      ) {
        addedDates.set(parts[0], currentDate);
      }
    }

    entries = [];
  };

  for (const rawLine of String(logOutput).split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    if (!line) continue;

    const header = line.match(/^@@@([0-9a-f]{40})\t(\d+)$/);
    if (header) {
      flush();
      currentDate = new Date(Number(header[2]) * 1000).toISOString();
      continue;
    }

    const fields = line.split("\t");
    if (fields.length < 2 || !/^[A-Z]/.test(fields[0])) continue;

    if (fields[0].startsWith("R") && fields.length >= 3) {
      entries.push({
        status: fields[0],
        oldPath: fields[1],
        newPath: fields[2],
      });
    } else if (fields[0] === "A") {
      entries.push({ status: "A", path: fields[1] });
    }
  }

  flush();
  return addedDates;
}

function countContributions({ projects = [], commits = [], lines = [], now }) {
  const nowTs = toTimestamp(now);
  const cutoff = nowTs - RANGE_30D_MS;

  const projectFolders = new Set();
  const normalizedProjects = [];
  const canonicalLogins = new Map();

  for (const project of projects) {
    if (!project || typeof project.folder !== "string") continue;
    projectFolders.add(project.folder);

    if (typeof project.author !== "string") continue;
    const author = project.author.trim();
    if (!author || isBotLogin(author)) continue;
    normalizedProjects.push({ ...project, author });
  }

  for (const commit of commits) {
    if (!commit || typeof commit.login !== "string") continue;
    const login = commit.login.trim();
    if (
      !login ||
      commit.isBot === true ||
      isBotIdentity(login, commit.type)
    ) {
      continue;
    }
    const key = login.toLowerCase();
    if (!canonicalLogins.has(key)) canonicalLogins.set(key, login);
  }

  for (const line of lines) {
    if (!line || typeof line.login !== "string") continue;
    const login = line.login.trim();
    if (!login || line.isBot === true || isBotIdentity(login, line.type)) {
      continue;
    }
    const key = login.toLowerCase();
    if (!canonicalLogins.has(key)) canonicalLogins.set(key, login);
  }

  for (const project of normalizedProjects) {
    const key = project.author.toLowerCase();
    if (!canonicalLogins.has(key)) canonicalLogins.set(key, project.author);
  }

  const maintainerKey = MAINTAINER_LOGIN.toLowerCase();
  canonicalLogins.set(maintainerKey, MAINTAINER_LOGIN);

  const accountsByKey = new Map();

  const emptyStats = () => ({
    projects: 0,
    loc: 0,
    commits: 0,
    projectList: [],
  });

  const ensureAccount = (key) => {
    if (!accountsByKey.has(key)) {
      accountsByKey.set(key, {
        key,
        login: canonicalLogins.get(key) || key,
        all: emptyStats(),
        recent: emptyStats(),
      });
    }
    return accountsByKey.get(key);
  };

  for (const project of normalizedProjects) {
    const account = ensureAccount(project.author.toLowerCase());
    const name =
      typeof project.name === "string" && project.name.trim()
        ? project.name.trim()
        : project.folder;
    const record = { name, folder: project.folder };

    account.all.projects += 1;
    account.all.projectList.push({ ...record });

    const addedTs = toTimestamp(project.addedAt);
    if (Number.isFinite(addedTs) && addedTs >= cutoff) {
      account.recent.projects += 1;
      account.recent.projectList.push({ ...record });
    }
  }

  for (const commit of commits) {
    if (!commit || commit.isMerge === true || commit.merge === true) continue;
    if (typeof commit.login !== "string" || !commit.login.trim()) continue;

    const login = commit.login.trim();
    if (
      commit.isBot === true ||
      isBotIdentity(login, commit.type) ||
      isBotLogin(login)
    ) {
      continue;
    }

    const files = Array.isArray(commit.files) ? commit.files : [];
    const touchesProject = files.some((file) =>
      projectFolders.has(getTopFolder(file)),
    );
    if (!touchesProject) continue;

    const account = ensureAccount(login.toLowerCase());
    account.all.commits += 1;

    const commitTs = toTimestamp(commit.date);
    if (Number.isFinite(commitTs) && commitTs >= cutoff) {
      account.recent.commits += 1;
    }
  }

  for (const line of lines) {
    if (!line || typeof line.login !== "string" || !line.login.trim()) {
      continue;
    }
    const login = line.login.trim();
    if (
      line.isBot === true ||
      isBotIdentity(login, line.type) ||
      isBotLogin(login)
    ) {
      continue;
    }
    if (!isEligibleSourceFile(line.file, projectFolders)) continue;
    if (line.blank === true) continue;

    const count =
      Number.isFinite(line.count) && line.count > 0 ? line.count : 1;
    const account = ensureAccount(login.toLowerCase());
    account.all.loc += count;

    const lineTs = toTimestamp(line.date);
    if (Number.isFinite(lineTs) && lineTs >= cutoff) {
      account.recent.loc += count;
    }
  }

  ensureAccount(maintainerKey);

  return { accounts: [...accountsByKey.values()], cutoff };
}

function serializeAccount(account, rangeProp) {
  const stats = account[rangeProp];
  const projectList = [...stats.projectList].sort((a, b) => {
    const byName = compareText(a.name, b.name);
    return byName !== 0 ? byName : compareText(a.folder, b.folder);
  });

  return {
    login: account.login,
    projects: stats.projects,
    loc: stats.loc,
    commits: stats.commits,
    projectList,
  };
}

function rankRange(accounts, range) {
  const rangeProp = range === "30d" ? "recent" : "all";
  const maintainerKey = MAINTAINER_LOGIN.toLowerCase();
  const maintainerAccount = accounts.find((a) => a.key === maintainerKey);

  const contributors = accounts
    .filter(
      (account) =>
        account.key !== maintainerKey && account[rangeProp].projects > 0,
    )
    .map((account) => serializeAccount(account, rangeProp))
    .sort(
      (a, b) =>
        b.projects - a.projects ||
        b.loc - a.loc ||
        b.commits - a.commits ||
        compareText(a.login, b.login),
    );

  const maintainer = maintainerAccount
    ? serializeAccount(maintainerAccount, rangeProp)
    : {
        login: MAINTAINER_LOGIN,
        projects: 0,
        loc: 0,
        commits: 0,
        projectList: [],
      };

  return { contributors, maintainer };
}

function computeLeaderboard({ projects = [], commits = [], lines = [], now }) {
  const nowDate = now instanceof Date ? now : new Date(now);
  if (!Number.isFinite(nowDate.getTime())) {
    throw new Error("A valid 'now' date is required.");
  }

  const { accounts } = countContributions({
    projects,
    commits,
    lines,
    now: nowDate,
  });

  return {
    generatedAt: nowDate.toISOString(),
    ranges: {
      all: rankRange(accounts, "all"),
      "30d": rankRange(accounts, "30d"),
    },
  };
}

/* --------------------------------------------------------------------------
   Git and GitHub collection
   -------------------------------------------------------------------------- */

function runGit(args) {
  return execFileSync("git", args, {
    cwd: ROOT_DIR,
    encoding: "utf8",
    maxBuffer: 128 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function assertNotShallow() {
  const output = runGit(["rev-parse", "--is-shallow-repository"]).trim();
  if (output === "true") {
    throw new Error(
      "Shallow clone detected. Fetch full history before building the leaderboard.",
    );
  }
}

function loadProjects() {
  const projects = [];
  const entries = fs.readdirSync(ROOT_DIR, { withFileTypes: true });

  for (const entry of entries) {
    if (!entry.isDirectory() || IGNORED_TOP_LEVEL_DIRS.has(entry.name)) {
      continue;
    }

    const metadataPath = path.join(ROOT_DIR, entry.name, "project.json");
    if (!fs.existsSync(metadataPath)) continue;

    let metadata;
    try {
      metadata = JSON.parse(fs.readFileSync(metadataPath, "utf8"));
      if (
        !metadata ||
        typeof metadata !== "object" ||
        Array.isArray(metadata)
      ) {
        throw new Error("project.json must contain a JSON object");
      }
    } catch (error) {
      console.warn(`Warning: skipping ${entry.name}: invalid project.json`);
      continue;
    }

    if (typeof metadata.author !== "string" || !metadata.author.trim()) {
      console.warn(`Warning: skipping ${entry.name}: invalid project.json`);
      continue;
    }

    projects.push({
      folder: entry.name,
      name:
        typeof metadata.name === "string" && metadata.name.trim()
          ? metadata.name.trim()
          : entry.name,
      author: metadata.author.trim(),
    });
  }

  return projects;
}

function collectAddedDates() {
  const output = runGit([
    "log",
    "--diff-filter=AR",
    "-M",
    "--name-status",
    "--reverse",
    "--format=@@@%H%x09%at",
  ]);
  return detectProjectAddedDates(output);
}

function parseGitCommits(output) {
  const commits = [];
  let current = null;

  for (const rawLine of String(output).split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    if (!line) continue;

    const header = line.match(/^@@@([0-9a-f]{40})\t(\d+)$/);
    if (header) {
      current = {
        sha: header[1],
        date: new Date(Number(header[2]) * 1000).toISOString(),
        files: [],
      };
      commits.push(current);
      continue;
    }

    if (current) current.files.push(line);
  }

  return commits;
}

function collectGitCommits() {
  const output = runGit([
    "log",
    "--no-merges",
    "--format=@@@%H%x09%at",
    "--name-only",
  ]);
  return parseGitCommits(output);
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildApiHeaders() {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "vanilla-js-projects-hub-leaderboard",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

async function fetchJsonWithRetry(url) {
  let lastError = null;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

    try {
      const response = await fetch(url, {
        headers: buildApiHeaders(),
        signal: controller.signal,
      });

      if (!response.ok) {
        const error = new Error(
          `GitHub API request failed with status ${response.status}`,
        );
        error.status = response.status;
        throw error;
      }

      return await response.json();
    } catch (error) {
      lastError = error;
      if (attempt === 0) await delay(API_RETRY_DELAY_MS);
    } finally {
      clearTimeout(timeout);
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("GitHub API request failed");
}

async function fetchCommitIdentityMap() {
  const identities = new Map();
  let page = 1;

  while (true) {
    const url =
      `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/commits` +
      `?per_page=${API_PER_PAGE}&page=${page}`;
    const items = await fetchJsonWithRetry(url);

    if (!Array.isArray(items)) {
      throw new Error("Unexpected GitHub API response.");
    }

    for (const item of items) {
      if (!item || typeof item.sha !== "string") continue;

      const author =
        item.author && typeof item.author === "object" ? item.author : null;
      const login =
        author && typeof author.login === "string" && author.login.trim()
          ? author.login.trim()
          : null;
      const type =
        author && typeof author.type === "string" ? author.type : null;

      identities.set(item.sha, { login, type });
    }

    if (items.length < API_PER_PAGE) break;
    page += 1;
  }

  return identities;
}

function createNoLoginWarner() {
  const warned = new Set();
  return (sha) => {
    const shortSha = String(sha).slice(0, 7);
    if (warned.has(shortSha)) return;
    warned.add(shortSha);
    console.warn(`Warning: no GitHub login for commit ${shortSha}; skipped.`);
  };
}

function buildCommits(identityMap, projectFolders, warnNoLogin) {
  const commits = [];

  for (const commit of collectGitCommits()) {
    const files = commit.files.filter((file) =>
      projectFolders.has(getTopFolder(file)),
    );
    if (files.length === 0) continue;

    const identity = identityMap.get(commit.sha);
    if (identity && isBotIdentity(identity.login, identity.type)) {
      continue;
    }
    if (!identity || !identity.login) {
      warnNoLogin(commit.sha);
      continue;
    }

    commits.push({
      sha: commit.sha,
      login: identity.login,
      type: identity.type,
      date: commit.date,
      files,
    });
  }

  return commits;
}

function buildBlameLines(identityMap, projectFolders, warnNoLogin) {
  const tracked = runGit(["ls-files", "-z"])
    .split("\0")
    .filter(Boolean)
    .filter((file) => isEligibleSourceFile(file, projectFolders));

  const lines = [];

  for (const file of tracked) {
    const output = runGit(["blame", "--line-porcelain", "HEAD", "--", file]);
    const records = parsePorcelainBlame(output, file);

    for (const record of records) {
      const identity = identityMap.get(record.sha);
      if (identity && isBotIdentity(identity.login, identity.type)) {
        continue;
      }
      if (!identity || !identity.login) {
        warnNoLogin(record.sha);
        continue;
      }

      lines.push({
        login: identity.login,
        date: record.date,
        file: record.file,
        count: record.count,
      });
    }
  }

  return lines;
}

function parseOutPath(argv) {
  const index = argv.indexOf("--out");
  if (index === -1 || index === argv.length - 1) return null;
  const value = argv[index + 1];
  if (!value || value.startsWith("--")) return null;
  return value;
}

async function main() {
  const outPath = parseOutPath(process.argv.slice(2));
  if (!outPath) {
    console.error("Usage: node scripts/build-leaderboard.js --out <path>");
    process.exitCode = 1;
    return;
  }

  try {
    assertNotShallow();

    const projects = loadProjects();
    const projectFolders = new Set(projects.map((project) => project.folder));
    const addedDates = collectAddedDates();
    for (const project of projects) {
      project.addedAt = addedDates.get(project.folder) || null;
    }

    const identityMap = await fetchCommitIdentityMap();
    const warnNoLogin = createNoLoginWarner();
    const commits = buildCommits(identityMap, projectFolders, warnNoLogin);
    const lines = buildBlameLines(identityMap, projectFolders, warnNoLogin);

    const result = computeLeaderboard({
      projects,
      commits,
      lines,
      now: new Date(),
    });

    const json = `${JSON.stringify(result, null, 2)}\n`;
    const resolved = path.resolve(process.cwd(), outPath);
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
    fs.writeFileSync(resolved, json, "utf8");

    console.log(`Leaderboard written to ${outPath}.`);
  } catch (error) {
    console.error(`Error: ${error && error.message ? error.message : error}`);
    process.exitCode = 1;
  }
}

module.exports = {
  MAINTAINER_LOGIN,
  isBotLogin,
  isBotIdentity,
  isEligibleSourceFile,
  parsePorcelainBlame,
  detectProjectAddedDates,
  countContributions,
  rankRange,
  computeLeaderboard,
};

if (require.main === module) {
  main();
}
