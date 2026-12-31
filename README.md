# Happy New Year 2027

A mobile-first, audio-reactive, single-page New Year website built with pure **HTML, CSS, and JavaScript** — zero backend, zero build steps, ready for GitHub Pages.

## Files

- `index.html` — Start overlay, 5 full-screen snap-scrolling story screens (Flip Card, Burn the Comparison, Quiet Note About Love, Keepable Ticket, 2027 Receipt + Climax), and floating bottom control pill.
- `style.css` — Mobile-first `100dvh` layout, `env(safe-area-inset-*)` padding, fluid `clamp()` typography, 44×44px minimum touch targets, and warm obsidian/champagne/ivory styling.
- `script.js` — Web Audio API beat pulsing, customizable auto-scroll timestamps, haptics (`navigator.vibrate`), runaway doubt button, capped 60fps fireworks canvas, and affirmations.
- `music.mp3` — Soundtrack copied from `OneDrive\Desktop\THE\Loving Machine - TV Girl #shorts #lyrics #edit.mp3` (~945 KB, ~24.1s).

## Customizing

Open `script.js` and edit the top three constants:

- `SCROLL_TIMESTAMPS` — Seconds into `./music.mp3` when each screen auto-scrolls into view (currently `[0, 4.5, 9.0, 14.0, 19.0]` for the 24.1s track).
- `BIG_DROP_TIMESTAMP` — Second that triggers the fireworks climax (currently `19.0`).
- `DEFAULT_BURN_TAGS` — Starting pill tags on Screen 2 (currently `["Feeling behind"]`).
- `AFFIRMATIONS` — Notes fired by the **Send Me a Little Boost** button.

## Enabling GitHub Pages

1. Push this branch to GitHub.
2. Open your repository **Settings → Pages**.
3. Under **Source**, choose **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.
4. Visit `https://<your-username>.github.io/<repo-name>/` on your phone with headphones on.
