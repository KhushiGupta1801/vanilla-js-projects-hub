(() => {
  "use strict";

  const timeDisplay = document.getElementById("timeDisplay");
  const statusText = document.getElementById("statusText");
  const startPauseBtn = document.getElementById("startPauseBtn");
  const lapBtn = document.getElementById("lapBtn");
  const resetBtn = document.getElementById("resetBtn");
  const lapCount = document.getElementById("lapCount");
  const emptyLaps = document.getElementById("emptyLaps");
  const lapsTable = document.getElementById("lapsTable");
  const lapsBody = document.getElementById("lapsBody");

  const getNow = () =>
    typeof performance !== "undefined" && typeof performance.now === "function"
      ? performance.now()
      : Date.now();

  let running = false;
  let startTime = 0;
  let accumulatedMs = 0;
  let lastLapTotalMs = 0;
  let rafId = null;
  let laps = [];

  function formatTime(ms) {
    const safeMs = Math.max(0, Math.floor(ms));
    const totalCentiseconds = Math.floor(safeMs / 10);
    const centiseconds = totalCentiseconds % 100;
    const totalSeconds = Math.floor(totalCentiseconds / 100);
    const seconds = totalSeconds % 60;
    const totalMinutes = Math.floor(totalSeconds / 60);

    const mm = String(totalMinutes).padStart(2, "0");
    const ss = String(seconds).padStart(2, "0");
    const cs = String(centiseconds).padStart(2, "0");
    return `${mm}:${ss}.${cs}`;
  }

  function currentElapsedMs() {
    if (!running) {
      return accumulatedMs;
    }
    return accumulatedMs + (getNow() - startTime);
  }

  function renderTime() {
    timeDisplay.textContent = formatTime(currentElapsedMs());
  }

  function tick() {
    if (!running) {
      return;
    }
    renderTime();
    rafId = requestAnimationFrame(tick);
  }

  function updateControls() {
    startPauseBtn.textContent = running ? "Pause" : accumulatedMs > 0 ? "Resume" : "Start";
    startPauseBtn.setAttribute("aria-pressed", String(running));
    lapBtn.disabled = !running;
    resetBtn.disabled = running || (accumulatedMs === 0 && laps.length === 0);
  }

  function announce(message) {
    statusText.textContent = message;
  }

  function renderLaps() {
    lapCount.textContent = `${laps.length} recorded`;
    if (laps.length === 0) {
      emptyLaps.hidden = false;
      lapsTable.hidden = true;
      lapsBody.replaceChildren();
      return;
    }

    emptyLaps.hidden = true;
    lapsTable.hidden = false;

    let fastestIdx = -1;
    let slowestIdx = -1;
    if (laps.length >= 2) {
      fastestIdx = 0;
      slowestIdx = 0;
      for (let i = 1; i < laps.length; i += 1) {
        if (laps[i].splitMs < laps[fastestIdx].splitMs) {
          fastestIdx = i;
        }
        if (laps[i].splitMs > laps[slowestIdx].splitMs) {
          slowestIdx = i;
        }
      }
    }

    const fragment = document.createDocumentFragment();
    for (let i = laps.length - 1; i >= 0; i -= 1) {
      const lap = laps[i];
      const row = document.createElement("tr");
      let badgeText = "";
      if (i === fastestIdx && fastestIdx !== slowestIdx) {
        row.classList.add("fastest");
        badgeText = "Fastest";
      } else if (i === slowestIdx && fastestIdx !== slowestIdx) {
        row.classList.add("slowest");
        badgeText = "Slowest";
      }

      const lapCell = document.createElement("td");
      lapCell.textContent = `#${lap.number}`;
      if (badgeText) {
        const badge = document.createElement("span");
        badge.className = "lap-badge";
        badge.textContent = badgeText;
        lapCell.appendChild(badge);
      }

      const splitCell = document.createElement("td");
      splitCell.textContent = formatTime(lap.splitMs);

      const totalCell = document.createElement("td");
      totalCell.textContent = formatTime(lap.totalMs);

      row.append(lapCell, splitCell, totalCell);
      fragment.appendChild(row);
    }

    lapsBody.replaceChildren(fragment);
  }

  function startOrPause() {
    if (running) {
      accumulatedMs += getNow() - startTime;
      running = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      renderTime();
      announce(`Paused at ${formatTime(accumulatedMs)}`);
    } else {
      startTime = getNow();
      running = true;
      announce("Running");
      rafId = requestAnimationFrame(tick);
    }
    updateControls();
  }

  function recordLap() {
    if (!running) {
      return;
    }
    const totalMs = currentElapsedMs();
    const splitMs = Math.max(0, totalMs - lastLapTotalMs);
    lastLapTotalMs = totalMs;

    const lap = {
      number: laps.length + 1,
      splitMs,
      totalMs,
    };
    laps.push(lap);
    renderLaps();
    announce(`Lap ${lap.number}: split ${formatTime(splitMs)}, total ${formatTime(totalMs)}`);
  }

  function reset() {
    if (running) {
      return;
    }
    accumulatedMs = 0;
    lastLapTotalMs = 0;
    startTime = 0;
    laps = [];
    renderTime();
    renderLaps();
    updateControls();
    announce("Ready");
  }

  startPauseBtn.addEventListener("click", startOrPause);
  lapBtn.addEventListener("click", recordLap);
  resetBtn.addEventListener("click", reset);

  renderTime();
  renderLaps();
  updateControls();
})();
