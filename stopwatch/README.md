# Stopwatch & Lap Timer

A precise, dependency-free browser stopwatch with Start/Pause/Resume, Lap split recording, fastest/slowest lap highlighting, and Reset.

## What it does
- Tracks elapsed time using `performance.now()` timestamps (with a `Date.now()` fallback) so timing stays accurate even if the tab is backgrounded.
- Formats elapsed, split, and total times in `mm:ss.cs` format (including durations past 60 minutes, e.g. `61:05.37`).
- Records lap splits and total times in reverse chronological order so the latest lap appears first.
- Highlights the **Fastest** and **Slowest** lap splits once two or more laps are recorded.
- Announces start, pause, lap, and reset actions through a polite `aria-live` status region without spamming every animation frame.
- Fits cleanly on viewports down to `320px` wide with keyboard-accessible controls and visible focus styles.

## How to use
1. Open `index.html` in any modern web browser.
2. Click **Start** to begin timing (button switches to **Pause**).
3. Click **Lap** while running to capture a split and total time.
4. Click **Pause** to freeze the timer, then **Resume** to continue or **Reset** to clear all elapsed time and laps.

## Concepts practiced
- Timestamp-based elapsed time math (`performance.now()` / `Date.now()`)
- Smooth rendering with `requestAnimationFrame` and cleanup via `cancelAnimationFrame`
- Time formatting with `String.prototype.padStart`
- Safe DOM rendering with `document.createElement` and `replaceChildren` (no `innerHTML`)
- Accessible state management (`aria-pressed`, `aria-live="polite"`, `:focus-visible`)

## What I learned
- Calculating elapsed time from a start timestamp plus accumulated paused time avoids timer drift when a browser throttles background tabs.
- Keeping `role="timer"` on `aria-live="off"` while routing human-readable events to a separate `aria-live="polite"` status region keeps screen readers helpful instead of noisy.

## Credits
Built by [Akash-C17](https://github.com/Akash-C17) for [vanilla-js-projects-hub](https://github.com/Sarfarosh-0/vanilla-js-projects-hub) (Issue #82).
