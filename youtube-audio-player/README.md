# YouTube Audio Player (AuraAudio)

Minimal audio-style YouTube link player with thumbnail view, playback controls, light/dark mode, and a persistent `localStorage` queue.

## Screenshots

<p align="center">
  <img src="S_C-1.png" alt="AuraAudio Dark Mode" width="48%" />
  <img src="S_C-2.png" alt="AuraAudio Light Mode" width="48%" />
</p>

## What it does

- Accepts any YouTube URL (`watch`, `youtu.be`, `shorts`, `embed`, `live`) or raw 11-character video ID and extracts the ID client-side.
- Fetches video title, channel name, and thumbnail automatically via YouTube's public oEmbed endpoint with graceful fallbacks.
- Plays audio via the official YouTube IFrame Player API kept off-screen (without `display: none`) so the interface stays focused on the thumbnail and playback controls.
- Provides Play/Pause, Prev/Next, ±10s skip, an interactive seek bar, and a volume slider.
- Saves the playback queue and theme preference in `localStorage` using scoped keys (`youtube-audio-player:queue` and `youtube-audio-player:theme`).
- Includes a rounded favicon generated dynamically on an offscreen `<canvas>` from `YT Music.png`.
- Switches cleanly between dark and light themes using an accessible inline SVG slider toggle.

## How to use

1. Serve the folder over HTTP using **VS Code Live Server** or `python -m http.server 8000` (YouTube's embed player blocks `file://` origins with Error 153).
2. Open `http://localhost:8000` (or the Live Server URL for `youtube-audio-player/index.html`) in your browser.
3. Paste a YouTube link or 11-character video ID into the input box and click **Add & Play**.
4. Use the player controls to pause, seek, skip ±10s, adjust volume, or jump between tracks in the queue.
5. Toggle the sun/moon slider in the top-right corner to switch between dark and light themes.

## Concepts practiced

- Controlling embedded video playback programmatically with the **YouTube IFrame Player API**
- Parsing multiple URL formats with the `URL` API and regular expressions
- Fetching metadata without an API key via oEmbed and handling offline/error states cleanly
- Safe DOM rendering with `textContent` and `createElement` instead of unsafe `innerHTML`
- Scoped `localStorage` persistence with `try/catch` fallbacks
- Dynamic canvas clipping (`canvas.toDataURL()`) to generate a rounded favicon in code
- Accessible theming with CSS custom properties, `data-theme`, and inline SVG controls

## What I learned

- YouTube embeds require an `http://` or `https://` origin and will fail with Error 153 on `file://` URLs, and creators can disable third-party embedding (Errors 101/150).
- Keeping the YouTube iframe off-screen with `opacity: 0.01` allows reliable playback compared to `display: none`.
- Defining DOM helper functions like `$` at the top of an IIFE prevents `ReferenceError` issues when initializing UI controls and themes early.

## Credits

Built by [Parthbiswas9266](https://github.com/Parthbiswas9266). AI assistance was used to help build and document this project.