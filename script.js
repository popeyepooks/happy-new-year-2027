/* ==========================================================================
   Happy New Year 2027 — Interactive Audio-Synced Experience
   Customize the sections below (timestamps, tags, notes, affirmations)
   to personalize every moment.
   ========================================================================== */

// 1. CUSTOMIZABLE SONG TIMESTAMPS (in seconds)
// Match each index to the screen you want Guided Auto-Scroll to visit:
// [Screen1, Screen2, Screen3, Screen4, Screen5, Screen6(Burn), Screen7(Check-in), Screen8(2027 Drop)]
const SCROLL_TIMESTAMPS = [0, 6, 12, 18, 24, 30, 38, 46];

// Extra beat-drop fireworks surge timestamp (seconds into the song)
const BIG_DROP_TIMESTAMP = 46;

// 2. CUSTOMIZABLE "BURN THE 2026 OVERTHINKING" PILL TAGS
const DEFAULT_BURN_TAGS = [
  "Self-doubt",
  "Comparing myself",
  "Overthinking",
  "Bad days",
  "Imposter syndrome",
  "Second-guessing",
  "Old regrets",
  "2am spirals",
];

// 3. CUSTOMIZABLE SCRATCH-TO-REVEAL "TINY TRUTH" NOTES
const TINY_TRUTHS = [
  "Plot twist: you were actually the main character the whole time, even on the days you wore sweatpants and ignored your texts.",
  "You have a rare habit of making ordinary moments feel calmer and brighter just by showing up. Never underestimate that.",
];

// 4. CUSTOMIZABLE AFFIRMATIONS FOR "SEND ME A LITTLE BOOST"
const AFFIRMATIONS = [
  "You are allowed to take up space and dream ridiculously big in 2027.",
  "Your quiet consistency is going to surprise everyone — especially you.",
  "Friendly reminder: you've already survived 100% of your hardest days.",
  "Good things are quietly making their way to you right now.",
  "You don't need to be perfect to be deeply proud of yourself.",
  "May your coffee be strong, your mind be calm, and your wins be loud.",
  "You are someone's favorite person to root for. (Hi, that's me.)",
  "Slow progress is still progress. Keep going, superstar.",
];

/* ==========================================================================
   DOM References
   ========================================================================== */
const audio = document.getElementById("bg-audio");
const startOverlay = document.getElementById("start-overlay");
const startBtn = document.getElementById("start-btn");
const audioStatus = document.getElementById("audio-status");

const storyContainer = document.getElementById("story-container");
const sections = Array.from(document.querySelectorAll(".story-section"));
const sideDots = Array.from(document.querySelectorAll(".side-dots .dot"));
const progressFill = document.getElementById("progress-fill");

const playToggle = document.getElementById("play-toggle");
const autoScrollToggle = document.getElementById("autoscroll-toggle");
const muteToggle = document.getElementById("mute-toggle");
const replayBtn = document.getElementById("replay-btn");
const eqBars = Array.from(document.querySelectorAll("#eq-bars span"));

const burnTagsEl = document.getElementById("burn-tags");
const burnForm = document.getElementById("burn-form");
const burnInput = document.getElementById("burn-input");
const burnCounterEl = document.getElementById("burn-counter");

const yesBtn = document.getElementById("yes-btn");
const doubtBtn = document.getElementById("doubt-btn");
const readyFeedback = document.getElementById("ready-feedback");

const boostBtn = document.getElementById("boost-btn");
const boostToast = document.getElementById("boost-toast");

const fxCanvas = document.getElementById("fx-canvas");
const ctx = fxCanvas.getContext("2d");

/* ==========================================================================
   State
   ========================================================================== */
let audioCtx = null;
let analyser = null;
let freqData = null;
let mediaSource = null;

let started = false;
let isPlaying = false;
let autoScrollEnabled = true;
let activeSectionIndex = 0;
let lastAutoIndex = -1;
let dropTriggered = false;
let beatEnergy = 0;
let smoothedBeat = 0;
let prevBass = 0;
let lastBeatBurstTime = 0;

let burnedCount = 0;
let dodgeCount = 0;
let boostIndex = 0;
let climaxInterval = null;

const GOLD_PALETTE = ["#f5f1e8", "#e5cfa3", "#d4b47a", "#c9a86c", "#fff6dc"];

/* ==========================================================================
   Canvas Sizing & Particle Systems
   (Ambient Dust · Cursor Sparkle Trail · Fireworks · Confetti)
   ========================================================================== */
let W = window.innerWidth;
let H = window.innerHeight;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  fxCanvas.width = Math.floor(W * dpr);
  fxCanvas.height = Math.floor(H * dpr);
  fxCanvas.style.width = W + "px";
  fxCanvas.style.height = H + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeCanvas();
window.addEventListener("resize", () => {
  resizeCanvas();
  initScratchCards();
});

const dust = [];
const sparkles = [];
const particles = [];

function seedDust() {
  dust.length = 0;
  const count = Math.min(72, Math.floor((W * H) / 18000));
  for (let i = 0; i < count; i++) {
    dust.push({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.5 + 0.5,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -(Math.random() * 0.26 + 0.08),
      alpha: Math.random() * 0.45 + 0.12,
      twinkle: Math.random() * Math.PI * 2,
    });
  }
}
seedDust();

function spawnSparkle(x, y, count = 2) {
  for (let i = 0; i < count; i++) {
    sparkles.push({
      x: x + (Math.random() - 0.5) * 10,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 0.65,
      vy: (Math.random() - 0.5) * 0.65 - 0.25,
      r: Math.random() * 1.8 + 0.7,
      life: 1,
      decay: Math.random() * 0.028 + 0.018,
      color: GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)],
    });
  }
}

function launchFirework(x, y, count = 52, spread = 4.6) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
    const speed = Math.random() * spread + 1.1;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: Math.random() * 2.1 + 0.9,
      life: 1,
      decay: Math.random() * 0.012 + 0.008,
      gravity: 0.045,
      drag: 0.975,
      shape: "circle",
      color: GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)],
    });
  }
}

function launchDustShatter(x, y, count = 34) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 2.8 + 0.4;
    particles.push({
      x: x + (Math.random() - 0.5) * 32,
      y: y + (Math.random() - 0.5) * 14,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.35,
      r: Math.random() * 2.1 + 0.8,
      life: 1,
      decay: Math.random() * 0.015 + 0.009,
      gravity: -0.025, // floats softly upward into space
      drag: 0.985,
      shape: "circle",
      color: GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)],
    });
  }
}

function launchConfetti(count = 70) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * W,
      y: -10 - Math.random() * 40,
      vx: (Math.random() - 0.5) * 3.4,
      vy: Math.random() * 2.6 + 1.8,
      r: Math.random() * 4.5 + 2.5,
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 0.14,
      life: 1,
      decay: Math.random() * 0.004 + 0.003,
      gravity: 0.04,
      drag: 0.992,
      shape: "rect",
      color: GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)],
    });
  }
}

/* ==========================================================================
   Web Audio API Beat Detection
   ========================================================================== */
function setupAudioAnalyser() {
  if (audioCtx) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  try {
    audioCtx = new AudioContextClass();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.78;
    freqData = new Uint8Array(analyser.frequencyBinCount);

    mediaSource = audioCtx.createMediaElementSource(audio);
    mediaSource.connect(analyser);
    analyser.connect(audioCtx.destination);
  } catch (err) {
    // Gracefully continue even if Web Audio API cannot hook into the audio element
    console.warn("Web Audio API fallback:", err);
  }
}

function updateBeatMetrics(now) {
  let bass = 0;
  if (analyser && freqData && isPlaying) {
    analyser.getByteFrequencyData(freqData);
    // Focus on sub-bass & bass bins (0..9)
    let sum = 0;
    for (let i = 0; i < 10; i++) sum += freqData[i];
    bass = sum / (10 * 255);

    // Update tiny equalizer bars
    eqBars.forEach((bar, idx) => {
      const bin = freqData[idx * 4 + 2] || 0;
      const h = 4 + (bin / 255) * 12;
      bar.style.height = `${h.toFixed(1)}px`;
    });
  } else if (isPlaying) {
    // Subtle fallback pulse if browser restricts analyser node
    bass = 0.25 + 0.15 * Math.sin(now * 0.006);
  } else {
    eqBars.forEach((bar) => (bar.style.height = "4px"));
  }

  beatEnergy = Math.max(0, Math.min(1, bass * 1.15));
  smoothedBeat += (beatEnergy - smoothedBeat) * 0.22;
  document.documentElement.style.setProperty("--beat", smoothedBeat.toFixed(3));

  // Detect punchy beat transients for gentle particle bursts
  const delta = bass - prevBass;
  if (isPlaying && delta > 0.11 && bass > 0.42 && now - lastBeatBurstTime > 520) {
    lastBeatBurstTime = now;
    if (activeSectionIndex === 7) {
      launchFirework(
        W * (0.18 + Math.random() * 0.64),
        H * (0.15 + Math.random() * 0.45),
        42,
        4.2
      );
    } else {
      spawnSparkle(Math.random() * W, Math.random() * H, 6);
    }
  }
  prevBass = bass;
}

/* ==========================================================================
   Main Animation Loop
   ========================================================================== */
function render(now) {
  updateBeatMetrics(now);

  ctx.clearRect(0, 0, W, H);

  // Ambient dust motes
  for (let i = 0; i < dust.length; i++) {
    const p = dust[i];
    p.x += p.vx;
    p.y += p.vy - smoothedBeat * 0.28;
    p.twinkle += 0.02;

    if (p.y < -10) {
      p.y = H + 10;
      p.x = Math.random() * W;
    }
    if (p.x < -10) p.x = W + 10;
    if (p.x > W + 10) p.x = -10;

    const a = p.alpha * (0.65 + 0.35 * Math.sin(p.twinkle)) + smoothedBeat * 0.18;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r + smoothedBeat * 0.7, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(229, 207, 163, ${Math.min(0.85, a).toFixed(3)})`;
    ctx.fill();
  }

  // Cursor / touch sparkles
  for (let i = sparkles.length - 1; i >= 0; i--) {
    const s = sparkles[i];
    s.x += s.vx;
    s.y += s.vy;
    s.life -= s.decay;
    if (s.life <= 0) {
      sparkles.splice(i, 1);
      continue;
    }
    ctx.globalAlpha = s.life;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = s.color;
    ctx.fill();
  }

  // Fireworks, dust shatter & confetti
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.vx *= p.drag;
    p.vy = p.vy * p.drag + p.gravity;
    p.x += p.vx;
    p.y += p.vy;
    p.life -= p.decay;

    if (p.life <= 0 || p.y > H + 30) {
      particles.splice(i, 1);
      continue;
    }

    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;

    if (p.shape === "rect") {
      p.rot += p.vrot;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9);
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.globalAlpha = 1;
  requestAnimationFrame(render);
}
requestAnimationFrame(render);

/* ==========================================================================
   Pointer Trail & Tap-Anywhere Fireworks
   ========================================================================== */
let lastTrail = 0;
window.addEventListener("pointermove", (e) => {
  const now = performance.now();
  if (now - lastTrail > 22) {
    spawnSparkle(e.clientX, e.clientY, 1);
    lastTrail = now;
  }
});

window.addEventListener("pointerdown", (e) => {
  if (!started) return;
  // Don't hijack fireworks directly over form inputs or buttons
  const tag = e.target.closest("button, input, .scratch-card, .control-bar, .side-dots");
  if (!tag) {
    launchFirework(e.clientX, e.clientY, 44, 4.1);
  }
});

/* ==========================================================================
   Guided Scroll / Beat Sync & Section Observer
   ========================================================================== */
function scrollToSection(index) {
  const target = sections[Math.max(0, Math.min(sections.length - 1, index))];
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function setActiveSection(index) {
  activeSectionIndex = index;
  sections.forEach((sec, i) => sec.classList.toggle("active", i === index));
  sideDots.forEach((dot, i) => dot.classList.toggle("active", i === index));

  if (index === sections.length - 1) {
    triggerClimaxFireworks();
  } else {
    stopClimaxLoop();
  }
}

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.55) {
        const idx = Number(entry.target.dataset.index);
        setActiveSection(idx);
      }
    });
  },
  { root: storyContainer, threshold: [0.55, 0.8] }
);
sections.forEach((sec) => sectionObserver.observe(sec));

sideDots.forEach((dot) => {
  dot.addEventListener("click", () => {
    const idx = Number(dot.dataset.target);
    scrollToSection(idx);
  });
});

// Update progress bar & handle timestamp-based auto-scroll
audio.addEventListener("timeupdate", () => {
  const t = audio.currentTime || 0;
  const dur = audio.duration || 60;
  progressFill.style.width = `${Math.min(100, (t / dur) * 100).toFixed(2)}%`;

  if (autoScrollEnabled && isPlaying) {
    let targetIdx = 0;
    for (let i = 0; i < SCROLL_TIMESTAMPS.length; i++) {
      if (t >= SCROLL_TIMESTAMPS[i]) targetIdx = i;
    }
    if (targetIdx !== lastAutoIndex && targetIdx < sections.length) {
      lastAutoIndex = targetIdx;
      scrollToSection(targetIdx);
    }
  }

  if (!dropTriggered && t >= BIG_DROP_TIMESTAMP) {
    dropTriggered = true;
    scrollToSection(sections.length - 1);
    triggerClimaxFireworks();
  }
});

audio.addEventListener("play", () => {
  isPlaying = true;
  updatePlayIcon();
});

audio.addEventListener("pause", () => {
  isPlaying = false;
  updatePlayIcon();
});

audio.addEventListener("ended", () => {
  isPlaying = false;
  updatePlayIcon();
  triggerClimaxFireworks();
});

/* ==========================================================================
   Climax Fireworks Surge
   ========================================================================== */
function triggerClimaxFireworks() {
  launchFirework(W * 0.28, H * 0.3, 64, 5.2);
  setTimeout(() => launchFirework(W * 0.72, H * 0.28, 64, 5.2), 260);
  setTimeout(() => launchFirework(W * 0.5, H * 0.22, 80, 5.8), 540);

  if (!climaxInterval) {
    climaxInterval = setInterval(() => {
      if (activeSectionIndex !== sections.length - 1) return;
      launchFirework(
        W * (0.15 + Math.random() * 0.7),
        H * (0.14 + Math.random() * 0.42),
        48,
        4.4
      );
    }, 1700);
  }
}

function stopClimaxLoop() {
  if (climaxInterval) {
    clearInterval(climaxInterval);
    climaxInterval = null;
  }
}

/* ==========================================================================
   Start Overlay & Controls
   ========================================================================== */
function updatePlayIcon() {
  const pauseIcon = playToggle.querySelector(".icon-pause");
  const playIcon = playToggle.querySelector(".icon-play");
  pauseIcon.style.display = isPlaying ? "block" : "none";
  playIcon.style.display = isPlaying ? "none" : "block";
}

startBtn.addEventListener("click", async () => {
  started = true;
  setupAudioAnalyser();

  if (audioCtx && audioCtx.state === "suspended") {
    try {
      await audioCtx.resume();
    } catch (_) {}
  }

  try {
    await audio.play();
    audioStatus.textContent = "";
  } catch (err) {
    audioStatus.textContent = "Playing silently — check that music.mp3 is next to index.html.";
  }

  startOverlay.classList.add("hidden");
  setActiveSection(0);
  launchFirework(W * 0.5, H * 0.38, 36, 3.6);
});

playToggle.addEventListener("click", async () => {
  if (!audioCtx) setupAudioAnalyser();
  if (audioCtx && audioCtx.state === "suspended") {
    await audioCtx.resume();
  }
  if (audio.paused) {
    try {
      await audio.play();
    } catch (_) {}
  } else {
    audio.pause();
  }
});

autoScrollToggle.addEventListener("click", () => {
  autoScrollEnabled = !autoScrollEnabled;
  autoScrollToggle.classList.toggle("is-on", autoScrollEnabled);
  autoScrollToggle.title = autoScrollEnabled ? "Auto-Scroll: On" : "Auto-Scroll: Off";
});

muteToggle.addEventListener("click", () => {
  audio.muted = !audio.muted;
  muteToggle.querySelector(".icon-vol").style.display = audio.muted ? "none" : "block";
  muteToggle.querySelector(".icon-mute").style.display = audio.muted ? "block" : "none";
});

replayBtn.addEventListener("click", async () => {
  audio.currentTime = 0;
  lastAutoIndex = -1;
  dropTriggered = false;
  scrollToSection(0);
  renderBurnTags();
  initScratchCards();
  readyFeedback.textContent = "";
  boostToast.classList.remove("show");
  dodgeCount = 0;
  doubtBtn.style.transform = "translate(0, 0)";
  doubtBtn.textContent = "Maybe later...";

  try {
    await audio.play();
  } catch (_) {}
});

/* ==========================================================================
   Widget 1: Burn the 2026 Overthinking
   ========================================================================== */
function updateBurnCounter() {
  burnCounterEl.textContent =
    burnedCount === 1
      ? "1 thought turned to stardust"
      : `${burnedCount} thoughts turned to stardust`;
}

function createBurnPill(label) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "burn-pill";
  btn.textContent = label;

  btn.addEventListener("click", () => {
    if (btn.classList.contains("dissolving")) return;
    const rect = btn.getBoundingClientRect();
    launchDustShatter(rect.left + rect.width / 2, rect.top + rect.height / 2, 36);
    btn.classList.add("dissolving");
    burnedCount += 1;
    updateBurnCounter();
    setTimeout(() => btn.remove(), 420);
  });

  return btn;
}

function renderBurnTags() {
  burnTagsEl.innerHTML = "";
  burnedCount = 0;
  updateBurnCounter();
  DEFAULT_BURN_TAGS.forEach((tag) => burnTagsEl.appendChild(createBurnPill(tag)));
}

burnForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const value = burnInput.value.trim();
  if (!value) return;
  const pill = createBurnPill(value);
  burnTagsEl.appendChild(pill);
  burnInput.value = "";
  // Immediately pop it into stardust for a satisfying release feel
  setTimeout(() => pill.click(), 220);
});

renderBurnTags();

/* ==========================================================================
   Widget 2: Scratch-to-Reveal / Tap-to-Pop Surprise Cards
   ========================================================================== */
function initScratchCards() {
  document.getElementById("note-0").textContent = TINY_TRUTHS[0];
  document.getElementById("note-1").textContent = TINY_TRUTHS[1];

  const cards = Array.from(document.querySelectorAll(".scratch-card"));
  cards.forEach((card) => {
    card.classList.remove("revealed");
    const canvas = card.querySelector(".scratch-cover");
    const rect = card.getBoundingClientRect();
    const w = Math.max(220, rect.width);
    const h = Math.max(118, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    const cctx = canvas.getContext("2d");
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Draw frosted champagne-obsidian foil
    const grad = cctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#1d1b18");
    grad.addColorStop(0.5, "#2a251d");
    grad.addColorStop(1, "#181715");
    cctx.globalCompositeOperation = "source-over";
    cctx.fillStyle = grad;
    cctx.fillRect(0, 0, w, h);

    // Subtle shimmer dots
    for (let i = 0; i < 45; i++) {
      cctx.fillStyle = `rgba(229, 207, 163, ${(Math.random() * 0.16 + 0.04).toFixed(3)})`;
      cctx.beginPath();
      cctx.arc(Math.random() * w, Math.random() * h, Math.random() * 1.4 + 0.4, 0, Math.PI * 2);
      cctx.fill();
    }

    let drawing = false;
    let moved = false;

    const revealCard = () => {
      if (card.classList.contains("revealed")) return;
      card.classList.add("revealed");
      const r = card.getBoundingClientRect();
      launchDustShatter(r.left + r.width / 2, r.top + r.height / 2, 26);
    };

    const scratchAt = (clientX, clientY) => {
      const r = canvas.getBoundingClientRect();
      const x = clientX - r.left;
      const y = clientY - r.top;
      cctx.globalCompositeOperation = "destination-out";
      cctx.beginPath();
      cctx.arc(x, y, 22, 0, Math.PI * 2);
      cctx.fill();
    };

    canvas.onpointerdown = (e) => {
      drawing = true;
      moved = false;
      scratchAt(e.clientX, e.clientY);
    };

    canvas.onpointermove = (e) => {
      if (!drawing) return;
      moved = true;
      scratchAt(e.clientX, e.clientY);
    };

    canvas.onpointerup = () => {
      if (!drawing) return;
      drawing = false;
      if (!moved) {
        // Quick tap also pops the card open gracefully
        revealCard();
        return;
      }
      // Estimate scratched ratio
      const pixels = cctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      const total = pixels.length / 4;
      for (let i = 3; i < pixels.length; i += 16) {
        if (pixels[i] === 0) cleared++;
      }
      if (cleared / (total / 4) > 0.32) revealCard();
    };

    canvas.onpointerleave = () => {
      drawing = false;
    };

    card.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        revealCard();
      }
    };
  });
}

requestAnimationFrame(initScratchCards);

/* ==========================================================================
   Widget 3: Runaway "Doubt" Button
   ========================================================================== */
const dodgeLines = [
  "Nice try — not an option.",
  "Oops, too slow!",
  "That button refuses to cooperate.",
  "Yeah, I think we both know the answer.",
];

function dodgeDoubtButton(e) {
  if (e) e.preventDefault();
  dodgeCount += 1;
  const maxX = Math.min(130, window.innerWidth * 0.28);
  const maxY = 58;
  const x = (Math.random() - 0.5) * 2 * maxX;
  const y = (Math.random() - 0.5) * 2 * maxY;
  doubtBtn.style.transform = `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px)`;
  readyFeedback.textContent = dodgeLines[(dodgeCount - 1) % dodgeLines.length];

  if (dodgeCount >= 4) {
    doubtBtn.textContent = "Okay fine, yes!";
  }
}

doubtBtn.addEventListener("pointerenter", dodgeDoubtButton);
doubtBtn.addEventListener("click", (e) => {
  if (dodgeCount >= 4) {
    yesBtn.click();
  } else {
    dodgeDoubtButton(e);
  }
});

yesBtn.addEventListener("click", () => {
  const rect = yesBtn.getBoundingClientRect();
  launchFirework(rect.left + rect.width / 2, rect.top + rect.height / 2, 54, 4.4);
  launchConfetti(42);
  readyFeedback.textContent = "That's the spirit. Let's go meet 2027.";
  setTimeout(() => scrollToSection(sections.length - 1), 950);
});

/* ==========================================================================
   Climax: "Send Me a Little Boost" Button
   ========================================================================== */
boostBtn.addEventListener("click", () => {
  const message = AFFIRMATIONS[boostIndex % AFFIRMATIONS.length];
  boostIndex += 1;

  boostToast.classList.remove("show");
  setTimeout(() => {
    boostToast.textContent = `“${message}”`;
    boostToast.classList.add("show");
  }, 60);

  launchConfetti(64);
  launchFirework(W * (0.25 + Math.random() * 0.5), H * 0.26, 60, 5);
});
