# Random Number Generator

Draw a number from your own range with a slot-reel lottery animation and saved limits.

## What it does
- Draws one random whole number from a custom inclusive range between 0 and 999999 using `crypto.getRandomValues()` with rejection sampling.
- Animates the result across one slot-style reel per digit of the End value, zero-padded and stopping left to right over 2 to 3 seconds.
- Shows the result immediately when `prefers-reduced-motion` is enabled.
- Validates Start and End with specific inline messages, and disables Draw and the inputs while the reels spin.
- Saves valid limits, the last 10 draws (newest first, with a Clear button), the mute choice, and the theme in `localStorage` using `random-number-generator:` keys.
- Plays optional Web Audio API ticks and a win chime only after a user gesture, with a sound toggle and sound on by default.
- Follows the system color scheme on first visit, then remembers the chosen light or dark theme.

## How to use
1. Open `index.html` directly in a modern web browser.
2. Enter whole numbers from 0 to 999999 for Start and End, with Start less than End.
3. Click "Draw" or press Enter in either field to spin the reels and reveal the number.
4. Review the newest results in "Recent draws" (the last 10 are saved) and use "Clear" to empty the list.
5. Use the speaker button to mute or unmute sound, and the moon/sun button to switch themes.

## Concepts practiced
- Cryptographically secure random numbers with `crypto.getRandomValues()` and rejection sampling to avoid modulo bias
- Range parsing and validation with accessible, specific inline error messages
- `requestAnimationFrame` slot-reel animation with easing and staggered left-to-right stops
- Web Audio API oscillators for sound effects without audio files
- Safe, prefixed `localStorage` persistence with fallbacks for corrupt or blocked storage
- Theme handling with `prefers-color-scheme`, `localStorage`, and accessible keyboard-friendly controls

## What I learned
Reading through this project gave me a clearer picture of how careful small vanilla JavaScript apps need to be. In `JS/random.js`, taking `value % span` directly on a 32-bit random integer introduces bias when `span` does not divide `2^32` evenly, so re-rolling values at or above the largest multiple of `span` that fits in `2^32` keeps every outcome equally likely. 
In `JS/storage.js` and `JS/sound.js`, browser APIs are treated as fallible: storage calls are wrapped in `try/catch` with validation on saved data, and Web Audio is unlocked on user interaction while using smooth gain ramps to avoid clicks. 
I also appreciated how accessibility is built right into the flow, with spinning reels marked `aria-hidden`, the final result announced via `aria-live`, focus restored after a spin, and `prefers-reduced-motion` skipping the animation.


## Credits
Built by [Mamtaa-dev](https://github.com/Mamtaa-dev). AI assistance was used to help build and test this project.
