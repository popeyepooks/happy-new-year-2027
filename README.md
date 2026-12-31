# Happy New Year 2027

A minimalist, audio-reactive, single-page New Year experience built with pure **HTML, CSS, and JavaScript** — zero backend, zero build steps, ready to drop straight onto GitHub Pages.

## Files

- `index.html` — Full-screen story screens, interactive widgets, start overlay, and floating glassmorphic control bar.
- `style.css` — Dark-mode minimalist typography, beat-reactive ambient glow, snap-scrolling layout, and mobile responsiveness.
- `script.js` — Web Audio API beat detection, timestamped guided scroll, burn-the-overthinking tags, scratch-to-reveal cards, runaway "doubt" button, canvas fireworks, and affirmations.
- `music.mp3` — Your soundtrack (copied from `Desktop/THE/Loving Machine Tvgirl csm edit .mp3`).

## 1. Swapping the Song

Replace `./music.mp3` with any `.mp3` file you like, keeping the exact filename `music.mp3` (next to `index.html`).

> Tip: If you open `index.html` via `file://` directly, some browsers restrict Web Audio API beat analysis on local files. For full audio-reactive visuals, test it via a local server (`python -m http.server 8000` or VS Code Live Server) or directly on GitHub Pages.

## 2. Syncing Scroll Timestamps to the Song

Open `script.js` and edit the top two constants:

```js
// Seconds into the song when each screen should smoothly scroll into view:
// [Screen1, Screen2, Screen3, Screen4, Screen5, Screen6(Burn), Screen7(Check-in), Screen8(2027 Drop)]
const SCROLL_TIMESTAMPS = [0, 6, 12, 18, 24, 30, 38, 46];

// Exact second of the big drop for the fireworks finale:
const BIG_DROP_TIMESTAMP = 46;
```

She can also toggle **Auto** off in the floating control bar anytime and manually snap-scroll at her own pace.

## 3. Customizing the Notes & Quirky Pop-Ups

Everything you might want to personalize lives right at the top of `script.js`:

- `DEFAULT_BURN_TAGS` — Floating pill tags for **Burn the 2026 Overthinking**.
- `TINY_TRUTHS` — The two hidden notes inside the **Scratch-to-Reveal / Tap-to-Pop** cards.
- `AFFIRMATIONS` — Random affirmations fired by the **Send Me a Little Boost** button.

To tweak the story headlines or closing note, edit the text inside `index.html`.

## 4. Deploying on GitHub Pages

1. Create a new public repository on GitHub (e.g. `happy-new-year-2027`).
2. Upload `index.html`, `style.css`, `script.js`, and `music.mp3` to the root of the repository.
3. Go to **Settings → Pages**.
4. Under **Source**, choose **Deploy from a branch**, select `main` and `/ (root)`, and click **Save**.
5. Share the live `https://<your-username>.github.io/happy-new-year-2027/` link!
