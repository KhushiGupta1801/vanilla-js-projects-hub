const test = require("node:test");
const assert = require("node:assert/strict");

const {
  isEligibleSourceFile,
  detectProjectAddedDates,
  computeLeaderboard,
} = require("./build-leaderboard");

const NOW = new Date("2026-03-31T12:00:00.000Z");
const DAY_MS = 24 * 60 * 60 * 1000;

function daysAgo(days) {
  return new Date(NOW.getTime() - days * DAY_MS).toISOString();
}

function makeProject(folder, author, addedAt = daysAgo(1), name = folder) {
  return { folder, name, author, addedAt };
}

function makeCommit(sha, login, files, date = daysAgo(1), extra = {}) {
  return { sha, login, files, date, ...extra };
}

function makeLine(login, file, date = daysAgo(1), count = 1, extra = {}) {
  return { login, file, date, count, ...extra };
}

test("ranks by projects, LOC, commits, then username A-Z case-insensitively", () => {
  const projects = [
    makeProject("zoe-one", "zoe"),
    makeProject("zoe-two", "zoe"),
    makeProject("adam-one", "adam"),
    makeProject("adam-two", "adam"),
    makeProject("bri-one", "bri"),
    makeProject("bri-two", "bri"),
    makeProject("cara-one", "cara"),
    makeProject("cara-two", "cara"),
    makeProject("dave-one", "dave"),
  ];

  const commits = [
    makeCommit("a".repeat(40), "zoe", ["zoe-one/index.html"]),
    makeCommit("b".repeat(40), "adam", ["adam-one/index.html"]),
    ...Array.from({ length: 5 }, (_, index) =>
      makeCommit(
        `${(index + 1).toString(16)}`.padStart(40, "0"),
        "bri",
        ["bri-one/app.js"],
      ),
    ),
    ...Array.from({ length: 100 }, (_, index) =>
      makeCommit(
        `d${index.toString(16).padStart(39, "0")}`,
        "dave",
        ["dave-one/app.js"],
      ),
    ),
  ];

  const lines = [
    makeLine("zoe", "zoe-one/index.html", daysAgo(1), 10),
    makeLine("adam", "adam-one/index.html", daysAgo(1), 10),
    makeLine("bri", "bri-one/app.js", daysAgo(1), 10),
    makeLine("cara", "cara-one/app.js", daysAgo(1), 50),
    makeLine("dave", "dave-one/app.js", daysAgo(1), 500),
  ];

  const result = computeLeaderboard({ projects, commits, lines, now: NOW });
  const logins = result.ranges.all.contributors.map((row) => row.login);

  assert.deepEqual(logins, ["cara", "bri", "adam", "zoe", "dave"]);
});

test("applies the 30-day cutoff to projects, commits, and surviving lines", () => {
  const projects = [
    makeProject("new-project", "newbie", daysAgo(5)),
    makeProject("old-project", "veteran", daysAgo(45)),
    makeProject("maintainer-project", "Sarfarosh-0", daysAgo(45)),
  ];

  const commits = [
    makeCommit("1".repeat(40), "newbie", ["new-project/index.html"], daysAgo(5)),
    makeCommit("2".repeat(40), "newbie", ["new-project/app.js"], daysAgo(45)),
    makeCommit(
      "3".repeat(40),
      "Sarfarosh-0",
      ["maintainer-project/app.js"],
      daysAgo(10),
    ),
    makeCommit(
      "4".repeat(40),
      "Sarfarosh-0",
      ["maintainer-project/app.js"],
      daysAgo(60),
    ),
  ];

  const lines = [
    makeLine("newbie", "new-project/app.js", daysAgo(5), 3),
    makeLine("newbie", "new-project/app.js", daysAgo(45), 4),
    makeLine("Sarfarosh-0", "maintainer-project/app.js", daysAgo(10), 2),
    makeLine("Sarfarosh-0", "maintainer-project/app.js", daysAgo(60), 1),
  ];

  const result = computeLeaderboard({ projects, commits, lines, now: NOW });

  assert.deepEqual(
    result.ranges.all.contributors.map((row) => row.login),
    ["newbie", "veteran"],
  );
  assert.equal(result.ranges.all.contributors[0].projects, 1);
  assert.equal(result.ranges.all.contributors[0].loc, 7);
  assert.equal(result.ranges.all.contributors[0].commits, 2);
  assert.equal(result.ranges.all.contributors[1].projects, 1);
  assert.equal(result.ranges.all.contributors[1].loc, 0);
  assert.equal(result.ranges.all.contributors[1].commits, 0);

  assert.deepEqual(
    result.ranges["30d"].contributors.map((row) => row.login),
    ["newbie"],
  );
  assert.equal(result.ranges["30d"].contributors[0].projects, 1);
  assert.equal(result.ranges["30d"].contributors[0].loc, 3);
  assert.equal(result.ranges["30d"].contributors[0].commits, 1);

  assert.deepEqual(result.ranges.all.maintainer, {
    login: "Sarfarosh-0",
    projects: 1,
    loc: 3,
    commits: 2,
    projectList: [{ name: "maintainer-project", folder: "maintainer-project" }],
  });
  assert.deepEqual(Object.keys(result.ranges["30d"].maintainer), [
    "login",
    "projects",
    "loc",
    "commits",
    "projectList",
  ]);
  assert.equal(result.ranges["30d"].maintainer.projects, 0);
  assert.equal(result.ranges["30d"].maintainer.loc, 2);
  assert.equal(result.ranges["30d"].maintainer.commits, 1);
});

test("excludes minified, vendored, library, non-source, and outside files", () => {
  const folders = new Set(["demo"]);
  const eligible = [
    "demo/index.html",
    "demo/style.css",
    "demo/app.js",
    "demo/sub/module.js",
    "demo/mylib/helper.js",
  ];
  const excluded = [
    "demo/app.min.js",
    "demo/style.min.css",
    "demo/vendor/library.js",
    "demo/lib/utility.js",
    "demo/sub/vendor/nested.css",
    "demo/README.md",
    "demo/data.json",
    "outside.js",
    "other/index.html",
    "demo/vendor",
  ];

  for (const file of eligible) {
    assert.equal(isEligibleSourceFile(file, folders), true, file);
  }
  for (const file of excluded) {
    assert.equal(isEligibleSourceFile(file, folders), false, file);
  }

  const projects = [makeProject("demo", "alice", daysAgo(1))];
  const lines = [
    ...eligible.map((file) => makeLine("alice", file, daysAgo(1), 1)),
    ...excluded.map((file) => makeLine("alice", file, daysAgo(1), 1)),
    makeLine("alice", "demo/index.html", daysAgo(1), 1, { blank: true }),
  ];

  const result = computeLeaderboard({
    projects,
    commits: [],
    lines,
    now: NOW,
  });

  assert.equal(result.ranges.all.contributors[0].loc, eligible.length);
});

test("removes maintainer from ranking and excludes bots from all stats", () => {
  const projects = [
    makeProject("alice-project", "alice", daysAgo(1)),
    makeProject("maintainer-project", "sarfarosh-0", daysAgo(1)),
    makeProject("bot-project", "dependabot[bot]", daysAgo(1)),
  ];

  const commits = [
    makeCommit("a".repeat(40), "alice", ["alice-project/app.js"], daysAgo(1)),
    makeCommit("b".repeat(40), "dependabot[bot]", ["alice-project/package.json"], daysAgo(1), {
      type: "Bot",
    }),
    makeCommit("c".repeat(40), "helper-bot", ["alice-project/app.js"], daysAgo(1), {
      type: "Bot",
    }),
    makeCommit("d".repeat(40), "release[bot]", ["alice-project/app.js"], daysAgo(1), {
      type: "User",
    }),
    makeCommit(
      "e".repeat(40),
      "Sarfarosh-0",
      ["maintainer-project/app.js"],
      daysAgo(1),
    ),
  ];

  const lines = [
    makeLine("alice", "alice-project/app.js", daysAgo(1), 2),
    makeLine("dependabot[bot]", "alice-project/app.js", daysAgo(1), 5, {
      type: "Bot",
    }),
    makeLine("helper-bot", "alice-project/app.js", daysAgo(1), 5, {
      type: "Bot",
    }),
    makeLine("release[bot]", "alice-project/app.js", daysAgo(1), 5),
    makeLine("Sarfarosh-0", "maintainer-project/app.js", daysAgo(1), 3),
  ];

  const result = computeLeaderboard({
    projects,
    commits,
    lines,
    now: NOW,
  });
  const contributors = result.ranges.all.contributors;

  assert.deepEqual(
    contributors.map((row) => row.login),
    ["alice"],
  );
  assert.equal(contributors[0].projects, 1);
  assert.equal(contributors[0].loc, 2);
  assert.equal(contributors[0].commits, 1);

  assert.deepEqual(result.ranges.all.maintainer, {
    login: "Sarfarosh-0",
    projects: 1,
    loc: 3,
    commits: 1,
    projectList: [{ name: "maintainer-project", folder: "maintainer-project" }],
  });
});

test("compares usernames case-insensitively and keeps authors without commits", () => {
  const projects = [
    makeProject("alice-one", "Alice", daysAgo(1), "Alpha"),
    makeProject("alice-two", "alice", daysAgo(1), "Beta"),
    makeProject("newcomer-project", "NewComer", daysAgo(1), "Solo"),
  ];

  const commits = [
    makeCommit("a".repeat(40), "ALICE", ["alice-one/app.js"], daysAgo(1)),
  ];
  const lines = [
    makeLine("alice", "alice-one/app.js", daysAgo(1), 2),
    makeLine("alice", "alice-two/style.css", daysAgo(1), 1),
  ];

  const result = computeLeaderboard({
    projects,
    commits,
    lines,
    now: NOW,
  });
  const contributors = result.ranges.all.contributors;

  assert.equal(contributors.length, 2);
  assert.equal(contributors[0].login, "ALICE");
  assert.equal(contributors[0].projects, 2);
  assert.equal(contributors[0].loc, 3);
  assert.equal(contributors[0].commits, 1);
  assert.deepEqual(contributors[0].projectList, [
    { name: "Alpha", folder: "alice-one" },
    { name: "Beta", folder: "alice-two" },
  ]);

  assert.deepEqual(contributors[1], {
    login: "NewComer",
    projects: 1,
    loc: 0,
    commits: 0,
    projectList: [{ name: "Solo", folder: "newcomer-project" }],
  });
});

test("detects project added dates and keeps original date across renames", () => {
  const output = [
    `@@@${"1".repeat(40)}\t1700000000`,
    "A\talpha/project.json",
    "A\talpha/index.html",
    `@@@${"2".repeat(40)}\t1700100000`,
    "R100\talpha/project.json\tbeta/project.json",
    "R100\talpha/index.html\tbeta/index.html",
    `@@@${"3".repeat(40)}\t1700200000`,
    "A\tgamma/project.json",
  ].join("\n");

  const dates = detectProjectAddedDates(output);

  assert.equal(dates.get("alpha"), new Date(1700000000 * 1000).toISOString());
  assert.equal(dates.get("beta"), new Date(1700000000 * 1000).toISOString());
  assert.equal(dates.get("gamma"), new Date(1700200000 * 1000).toISOString());
});
