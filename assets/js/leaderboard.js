/**
 * Leaderboard page controller.
 * Loads leaderboard.json, renders the ranking with DOM APIs, and stores the
 * selected range in the URL as ?range=30d.
 */
(function () {
  "use strict";

  const DATA_URL = "leaderboard.json";
  const RANGE_ALL = "all";
  const RANGE_30D = "30d";
  const BUILD_PROJECT_URL =
    "https://github.com/Sarfarosh-0/vanilla-js-projects-hub/issues?q=is%3Aissue+state%3Aopen+label%3A%22New+Project%22";
  const FOLDER_PATTERN = /^[a-z]+(-[a-z]+)*$/;

  const stateEl = document.getElementById("leaderboard-state");
  const spinnerEl = document.getElementById("leaderboard-spinner");
  const stateTextEl = document.getElementById("leaderboard-state-text");
  const stateActionEl = document.getElementById("leaderboard-state-action");
  const tableWrap = document.getElementById("leaderboard-table-wrap");
  const tableBody = document.getElementById("leaderboard-body");
  const maintainerSection = document.getElementById("maintainer-section");
  const maintainerCard = document.getElementById("maintainer-card");
  const updatedEl = document.getElementById("leaderboard-updated");
  const rangeButtons = Array.from(
    document.querySelectorAll(".leaderboard-range [data-range]"),
  );

  if (
    !stateEl ||
    !spinnerEl ||
    !stateTextEl ||
    !stateActionEl ||
    !tableWrap ||
    !tableBody ||
    !maintainerSection ||
    !maintainerCard ||
    !updatedEl
  ) {
    return;
  }

  let leaderboardData = null;
  let currentRange = readRangeFromUrl();

  /* -------------------------------------------------------------------------
     URL and range controls
     ------------------------------------------------------------------------- */
  function readRangeFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get("range") === RANGE_30D ? RANGE_30D : RANGE_ALL;
  }

  function writeRangeToUrl(range) {
    if (!window.history || !window.history.replaceState) return;
    const url = new URL(window.location.href);
    if (range === RANGE_30D) {
      url.searchParams.set("range", RANGE_30D);
    } else {
      url.searchParams.delete("range");
    }
    window.history.replaceState(
      null,
      "",
      url.pathname + url.search + url.hash,
    );
  }

  function updateRangeButtons() {
    rangeButtons.forEach((button) => {
      const active = button.getAttribute("data-range") === currentRange;
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  /* -------------------------------------------------------------------------
     Formatting and shared DOM pieces
     ------------------------------------------------------------------------- */
  function isValidFolder(folder) {
    return typeof folder === "string" && FOLDER_PATTERN.test(folder);
  }

  function formatNumber(value) {
    return Number.isFinite(value) ? value.toLocaleString("en") : "0";
  }

  function formatGeneratedAt(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "recently";
    const formatted = new Intl.DateTimeFormat("en", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    }).format(date);
    return formatted + " UTC";
  }

  function createAvatar(login) {
    const safeLogin = typeof login === "string" ? login.trim() : "";
    const wrapper = document.createElement("span");
    wrapper.className = "leaderboard-avatar";

    const image = document.createElement("img");
    image.alt = "";
    image.width = 40;
    image.height = 40;
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => {
      image.hidden = true;
      fallback.hidden = false;
    });

    const fallback = document.createElement("span");
    fallback.className = "leaderboard-avatar-fallback";
    fallback.setAttribute("aria-hidden", "true");
    fallback.textContent = (safeLogin.charAt(0) || "?").toUpperCase();
    fallback.hidden = true;

    if (safeLogin) {
      image.src =
        "https://github.com/" + encodeURIComponent(safeLogin) + ".png?size=80";
    } else {
      image.hidden = true;
      fallback.hidden = false;
    }

    wrapper.append(image, fallback);
    return wrapper;
  }

  function createProfileLink(login, className) {
    const safeLogin = typeof login === "string" ? login.trim() : "";
    const link = document.createElement("a");
    link.className = className;
    link.textContent = safeLogin || "unknown";
    link.href = "https://github.com/" + encodeURIComponent(safeLogin);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  }

  function createProjectList(projects) {
    const list = document.createElement("ul");
    list.className = "leaderboard-project-list";
    if (!Array.isArray(projects)) return list;

    projects.forEach((project) => {
      if (!project || typeof project !== "object") return;

      const folder = project.folder;
      const name =
        typeof project.name === "string" && project.name.trim()
          ? project.name.trim()
          : typeof folder === "string"
            ? folder
            : "Project";

      const item = document.createElement("li");
      if (isValidFolder(folder)) {
        const link = document.createElement("a");
        link.href = folder + "/index.html";
        link.textContent = name;
        item.appendChild(link);
      } else {
        const label = document.createElement("span");
        label.textContent = name;
        item.appendChild(label);
      }
      list.appendChild(item);
    });

    return list;
  }

  function createProjectDetails(projects, extraClass) {
    const safeProjects = Array.isArray(projects) ? projects : [];
    const details = document.createElement("details");
    details.className =
      "leaderboard-project-details" + (extraClass ? " " + extraClass : "");

    const summary = document.createElement("summary");
    const count = safeProjects.length;
    summary.textContent =
      "View " + count + (count === 1 ? " project" : " projects");
    details.appendChild(summary);
    details.appendChild(createProjectList(safeProjects));
    return details;
  }

  function createNumberCell(label, value) {
    const cell = document.createElement("td");
    cell.className = "cell-number";
    cell.setAttribute("role", "cell");
    cell.dataset.label = label;
    cell.textContent = formatNumber(value);
    return cell;
  }

  /* -------------------------------------------------------------------------
     States
     ------------------------------------------------------------------------- */
  function createBuildProjectLink() {
    const link = document.createElement("a");
    link.className = "btn btn-primary";
    link.href = BUILD_PROJECT_URL;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Build a project";
    return link;
  }

  function renderState(message, options) {
    const settings = options || {};
    stateEl.hidden = false;
    spinnerEl.hidden = !settings.spinner;
    stateTextEl.textContent = message;
    stateActionEl.textContent = "";
    if (settings.action === "build") {
      stateActionEl.appendChild(createBuildProjectLink());
    }
  }

  function hideState() {
    stateEl.hidden = true;
    spinnerEl.hidden = true;
    stateActionEl.textContent = "";
  }

  function showLoading() {
    updatedEl.textContent = "Loading\u2026";
    renderState("Loading leaderboard\u2026", { spinner: true });
    tableWrap.hidden = true;
    maintainerSection.hidden = true;
  }

  function showUnavailable() {
    updatedEl.textContent = "Unavailable";
    renderState("Temporarily unavailable", { spinner: false });
    tableWrap.hidden = true;
    maintainerSection.hidden = true;
  }

  /* -------------------------------------------------------------------------
     Rendering
     ------------------------------------------------------------------------- */
  function createContributorRow(contributor, rank) {
    const row = document.createElement("tr");
    row.className = "leaderboard-row";
    if (rank <= 3) row.classList.add("rank-" + rank);
    row.setAttribute("role", "row");

    const rankCell = document.createElement("td");
    rankCell.className = "cell-rank";
    rankCell.setAttribute("role", "cell");
    rankCell.dataset.label = "Rank";
    rankCell.textContent = String(rank);

    const contributorCell = document.createElement("td");
    contributorCell.className = "cell-contributor";
    contributorCell.setAttribute("role", "cell");
    contributorCell.dataset.label = "Contributor";

    const main = document.createElement("div");
    main.className = "contributor-main";
    const login =
      typeof contributor.login === "string" ? contributor.login.trim() : "";
    main.append(
      createAvatar(login),
      createProfileLink(login, "contributor-link"),
    );
    contributorCell.appendChild(main);
    contributorCell.appendChild(
      createProjectDetails(contributor.projectList, ""),
    );

    row.append(
      rankCell,
      contributorCell,
      createNumberCell("Projects", contributor.projects),
      createNumberCell("LOC", contributor.loc),
      createNumberCell("Commits", contributor.commits),
    );
    return row;
  }

  function renderContributors(rangeData) {
    const contributors = Array.isArray(rangeData.contributors)
      ? rangeData.contributors.filter(
          (item) => item && typeof item === "object",
        )
      : [];

    if (contributors.length === 0) {
      tableWrap.hidden = true;
      renderState("No new projects yet. Be the first!", {
        spinner: false,
        action: "build",
      });
      return;
    }

    tableBody.textContent = "";
    const fragment = document.createDocumentFragment();
    contributors.forEach((contributor, index) => {
      fragment.appendChild(createContributorRow(contributor, index + 1));
    });
    tableBody.appendChild(fragment);

    hideState();
    tableWrap.hidden = false;
  }

  function renderMaintainer(maintainer) {
    maintainerCard.textContent = "";
    if (!maintainer || typeof maintainer !== "object") {
      maintainerSection.hidden = true;
      return;
    }

    const login =
      typeof maintainer.login === "string" && maintainer.login.trim()
        ? maintainer.login.trim()
        : "Sarfarosh-0";

    const profile = document.createElement("div");
    profile.className = "maintainer-profile";
    profile.appendChild(createAvatar(login));

    const identity = document.createElement("div");
    identity.appendChild(createProfileLink(login, "maintainer-name"));
    const role = document.createElement("p");
    role.className = "maintainer-role";
    role.textContent = "Repository maintainer";
    identity.appendChild(role);
    profile.appendChild(identity);
    maintainerCard.appendChild(profile);

    const stats = document.createElement("ul");
    stats.className = "maintainer-stats";
    [
      ["Projects", maintainer.projects],
      ["LOC", maintainer.loc],
      ["Commits", maintainer.commits],
    ].forEach(([label, value]) => {
      const item = document.createElement("li");
      item.className = "maintainer-stat";
      const valueEl = document.createElement("span");
      valueEl.className = "maintainer-stat-value";
      valueEl.textContent = formatNumber(value);
      const labelEl = document.createElement("span");
      labelEl.className = "maintainer-stat-label";
      labelEl.textContent = label;
      item.append(valueEl, labelEl);
      stats.appendChild(item);
    });
    maintainerCard.appendChild(stats);

    const projectList = Array.isArray(maintainer.projectList)
      ? maintainer.projectList
      : [];
    if (projectList.length > 0) {
      maintainerCard.appendChild(
        createProjectDetails(projectList, "maintainer-projects"),
      );
    }

    maintainerSection.hidden = false;
  }

  function renderRange() {
    if (!leaderboardData) return;

    const rangeData =
      currentRange === RANGE_30D
        ? leaderboardData.ranges["30d"]
        : leaderboardData.ranges.all;
    if (!rangeData || !Array.isArray(rangeData.contributors)) {
      showUnavailable();
      return;
    }

    updatedEl.textContent = formatGeneratedAt(leaderboardData.generatedAt);
    renderContributors(rangeData);
    renderMaintainer(rangeData.maintainer);
  }

  /* -------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------- */
  rangeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const nextRange = button.getAttribute("data-range");
      currentRange = nextRange === RANGE_30D ? RANGE_30D : RANGE_ALL;
      updateRangeButtons();
      writeRangeToUrl(currentRange);
      if (leaderboardData) renderRange();
    });
  });

  window.addEventListener("popstate", () => {
    currentRange = readRangeFromUrl();
    updateRangeButtons();
    if (leaderboardData) renderRange();
  });

  updateRangeButtons();
  showLoading();

  fetch(DATA_URL, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  })
    .then((response) => {
      if (!response.ok) throw new Error("Leaderboard request failed");
      return response.json();
    })
    .then((data) => {
      if (!data || !data.ranges || typeof data.ranges !== "object") {
        throw new Error("Invalid leaderboard data");
      }
      const all = data.ranges.all;
      const recent = data.ranges["30d"];
      if (
        !all ||
        !Array.isArray(all.contributors) ||
        !recent ||
        !Array.isArray(recent.contributors)
      ) {
        throw new Error("Invalid leaderboard data");
      }
      leaderboardData = data;
      renderRange();
    })
    .catch(() => {
      leaderboardData = null;
      showUnavailable();
    });
})();
