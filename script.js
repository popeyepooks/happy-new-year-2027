/* ==========================================================================
   Happy New Year 2027 — Mobile-First Audio-Synced Experience
   Customize the arrays below to match your song & personal notes.
   ========================================================================== */

// 1. GUIDED AUTO-SCROLL TIMESTAMPS (seconds)
// Tuned for the current ./music.mp3 duration (~24.1s):
// [Screen1 Flip Card, Screen2 Burn, Screen3 Love Note, Screen4 Ticket, Screen5 Receipt/Drop]
const SCROLL_TIMESTAMPS = [0, 4.5, 9.0, 14.0, 19.0];

// Beat drop timestamp (seconds) that triggers the fireworks climax
const BIG_DROP_TIMESTAMP = 19.0;

// 2. STARTING TAG(S) FOR "BURN THE COMPARISON"
const DEFAULT_BURN_TAGS = ["Feeling behind"];

// 3. AFFIRMATIONS FOR "SEND ME A LITTLE BOOST"
const AFFIRMATIONS = [
  "You are allowed to grow at your own pace and still be proud right now.",
  "Every quiet hour you put in is already adding up.",
  "You've already made it through 100% of your hardest days.",
  "Someone out there is genuinely glad you exist. (Hi.)",
  "You don't need a perfect day to deserve gentleness.",
  "May 2027 bring calm mornings, loud wins, and the right kind of love.",
  "Stop shrinking for rooms that weren't built for your light.",
  "Keep showing up — your future self is going to thank you.",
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

const flipCard = document.getElementById("flip-card");
const flipHint = document.getElementById("flip-hint");

const burnTagsEl = document.getElementById("burn-tags");
const burnForm = document.getElementById("burn-form");
const burnInput = document.getElementById("burn-input");

const yesBtn = document.getElementById("yes-btn");
const doubtBtn = document.getElementById("doubt-btn");
const readyFeedback = document.getElementById("ready-feedback");

const boostBtn = document.getElementById("boost-btn");
const boostToast = document.getElementById("boost-toast");

const playToggle = document.getElementById("play-toggle");
const autoScrollToggle = document.getElementById("autoscroll-toggle");
const muteToggle = document.getElementById("mute-toggle");
const replayBtn = document.getElementById("replay-btn");
const eqBars = Array.from(document.querySelectorAll(".eq-bars span"));

const fxCanvas = document.getElementById("fx-canvas");
const ctx = fxCanvas.getContext("2d");

/* ==========================================================================
   State & Lightweight Performance Caps
   ========================================================================== */
const MAX_PARTICLES = 180;
const MAX_SPARKLES = 48;
const GOLD_PALETTE = ["#fff5f8", "#f4b8c8", "#e598ad", "#d8839b", "#fce4ec"];

let audioCtx = null;
let analyser = null;
let freqData = null;

let started = false;
let isPlaying = false;
let autoScrollEnabled = true;
let activeSectionIndex = 0;
let lastAutoIndex = -1;
let dropTriggered = false;

let smoothedBeat = 0;
let prevBass = 0;
let lastBeatBurst = 0;
let climaxInterval = null;

let dodgeCount = 0;
let boostIndex = 0;

/* ==========================================================================
   60fps Canvas Setup (capped DPR <= 2)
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
window.addEventListener("resize", resizeCanvas);

const dust = [];
const sparkles = [];
const particles = [];

function seedDust() {
  dust.length = 0;
  const count = Math.min(44, Math.floor((W * H) / 14000));
  for (let i = 0; i < count; i++) {
    dust.push({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.4 + 0.5,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -(Math.random() * 0.22 + 0.06),
      alpha: Math.random() * 0.4 + 0.12,
      twinkle: Math.random() * Math.PI * 2,
    });
  }
}
seedDust();

function pushParticle(p) {
  if (particles.length >= MAX_PARTICLES) particles.shift();
  particles.push(p);
}

function spawnSparkle(x, y, count = 2) {
  for (let i = 0; i < count; i++) {
    if (sparkles.length >= MAX_SPARKLES) sparkles.shift();
    sparkles.push({
      x: x + (Math.random() - 0.5) * 10,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6 - 0.2,
      r: Math.random() * 1.7 + 0.7,
      life: 1,
      decay: Math.random() * 0.03 + 0.02,
      color: GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)],
    });
  }
}

function launchFirework(x, y, count = 38, spread = 4.2) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
    const speed = Math.random() * spread + 0.9;
    pushParticle({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: Math.random() * 2 + 0.9,
      life: 1,
      decay: Math.random() * 0.015 + 0.01,
      gravity: 0.045,
      drag: 0.972,
      shape: "circle",
      color: GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)],
    });
  }
}

function launchDustShatter(x, y, count = 30) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 2.5 + 0.4;
    pushParticle({
      x: x + (Math.random() - 0.5) * 28,
      y: y + (Math.random() - 0.5) * 12,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.2,
      r: Math.random() * 2 + 0.8,
      life: 1,
      decay: Math.random() * 0.016 + 0.01,
      gravity: -0.024,
      drag: 0.985,
      shape: "circle",
      color: GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)],
    });
  }
}

function launchConfetti(count = 46) {
  for (let i = 0; i < count; i++) {
    pushParticle({
      x: Math.random() * W,
      y: -12 - Math.random() * 32,
      vx: (Math.random() - 0.5) * 3.1,
      vy: Math.random() * 2.4 + 1.5,
      r: Math.random() * 4 + 2.2,
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 0.14,
      life: 1,
      decay: Math.random() * 0.005 + 0.004,
      gravity: 0.04,
      drag: 0.992,
      shape: "rect",
      color: GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)],
    });
  }
}

/* ==========================================================================
   Web Audio API Beat Pulsing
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

    const src = audioCtx.createMediaElementSource(audio);
    src.connect(analyser);
    analyser.connect(audioCtx.destination);
  } catch (err) {
    console.warn("Web Audio API fallback:", err);
  }
}

function updateBeat(now) {
  let bass = 0;
  if (analyser && freqData && isPlaying) {
    analyser.getByteFrequencyData(freqData);
    let sum = 0;
    for (let i = 0; i < 10; i++) sum += freqData[i];
    bass = sum / (10 * 255);

    eqBars.forEach((bar, i) => {
      const bin = freqData[i * 4 + 2] || 0;
      bar.style.height = `${(4 + (bin / 255) * 11).toFixed(1)}px`;
    });
  } else if (isPlaying) {
    bass = 0.24 + 0.14 * Math.sin(now * 0.006);
  } else {
    eqBars.forEach((bar) => (bar.style.height = "4px"));
  }

  const target = Math.max(0, Math.min(1, bass * 1.15));
  smoothedBeat += (target - smoothedBeat) * 0.22;
  document.documentElement.style.setProperty("--beat", smoothedBeat.toFixed(3));

  const delta = bass - prevBass;
  if (isPlaying && delta > 0.1 && bass > 0.4 && now - lastBeatBurst > 560) {
    lastBeatBurst = now;
    if (activeSectionIndex === 4) {
      launchFirework(W * (0.18 + Math.random() * 0.64), H * (0.14 + Math.random() * 0.34), 34, 3.8);
    } else {
      spawnSparkle(Math.random() * W, Math.random() * H, 4);
    }
  }
  prevBass = bass;
}

function render(now) {
  updateBeat(now);
  ctx.clearRect(0, 0, W, H);

  for (let i = 0; i < dust.length; i++) {
    const p = dust[i];
    p.x += p.vx;
    p.y += p.vy - smoothedBeat * 0.22;
    p.twinkle += 0.02;
    if (p.y < -10) {
      p.y = H + 10;
      p.x = Math.random() * W;
    }
    if (p.x < -10) p.x = W + 10;
    if (p.x > W + 10) p.x = -10;

    const a = p.alpha * (0.65 + 0.35 * Math.sin(p.twinkle)) + smoothedBeat * 0.16;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r + smoothedBeat * 0.6, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(244, 184, 200, ${Math.min(0.85, a).toFixed(3)})`;
    ctx.fill();
  }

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

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.vx *= p.drag;
    p.vy = p.vy * p.drag + p.gravity;
    p.x += p.vx;
    p.y += p.vy;
    p.life -= p.decay;
    if (p.life <= 0 || p.y > H + 28) {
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
   Touch Sparkles & Tap-Anywhere Fireworks
   ========================================================================== */
let lastTrail = 0;
window.addEventListener(
  "pointermove",
  (e) => {
    const now = performance.now();
    if (now - lastTrail > 28) {
      spawnSparkle(e.clientX, e.clientY, 1);
      lastTrail = now;
    }
  },
  { passive: true }
);

window.addEventListener("pointerdown", (e) => {
  if (!started) return;
  if (!e.target.closest("button, input, .control-bar, .side-dots")) {
    launchFirework(e.clientX, e.clientY, 32, 3.6);
  }
});

/* ==========================================================================
   Snap Scroll Observer & Beat-Synced Auto-Scroll
   ========================================================================== */
function scrollToSection(index) {
  const target = sections[Math.max(0, Math.min(sections.length - 1, index))];
  if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
}

function setActiveSection(index) {
  activeSectionIndex = index;
  sections.forEach((sec, i) => sec.classList.toggle("active", i === index));
  sideDots.forEach((dot, i) => dot.classList.toggle("active", i === index));

  if (index === sections.length - 1) {
    triggerClimaxFireworks();
  } else {
    stopClimaxLoop();
    resetRunawayButton();
  }
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.55) {
        setActiveSection(Number(entry.target.dataset.index));
      }
    });
  },
  { root: storyContainer, threshold: [0.55, 0.8] }
);
sections.forEach((sec) => observer.observe(sec));

sideDots.forEach((dot) => {
  dot.addEventListener("click", () => scrollToSection(Number(dot.dataset.target)));
});

audio.addEventListener("timeupdate", () => {
  const t = audio.currentTime || 0;
  const dur = audio.duration || 24.13;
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

function triggerClimaxFireworks() {
  launchFirework(W * 0.28, H * 0.24, 44, 4.4);
  setTimeout(() => launchFirework(W * 0.72, H * 0.22, 44, 4.4), 240);
  setTimeout(() => launchFirework(W * 0.5, H * 0.16, 52, 4.8), 500);

  if (!climaxInterval) {
    climaxInterval = setInterval(() => {
      if (activeSectionIndex !== sections.length - 1) return;
      launchFirework(W * (0.16 + Math.random() * 0.68), H * (0.12 + Math.random() * 0.34), 36, 4.0);
    }, 1850);
  }
}

function stopClimaxLoop() {
  if (climaxInterval) {
    clearInterval(climaxInterval);
    climaxInterval = null;
  }
}

/* ==========================================================================
   Start Overlay & Bottom Controls
   ========================================================================== */
function updatePlayIcon() {
  playToggle.querySelector(".icon-pause").style.display = isPlaying ? "block" : "none";
  playToggle.querySelector(".icon-play").style.display = isPlaying ? "none" : "block";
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
  } catch (_) {
    audioStatus.textContent = "Playing silently — make sure ./music.mp3 is available.";
  }

  startOverlay.classList.add("hidden");
  setActiveSection(0);
  launchFirework(W * 0.5, H * 0.34, 30, 3.2);
});

playToggle.addEventListener("click", async () => {
  if (!audioCtx) setupAudioAnalyser();
  if (audioCtx && audioCtx.state === "suspended") await audioCtx.resume();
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
  flipCard.classList.remove("flipped");
  flipCard.setAttribute("aria-pressed", "false");
  flipHint.textContent = "Tap the card to turn it over";
  renderBurnTags();
  resetRunawayButton();
  readyFeedback.textContent = "";
  boostToast.classList.remove("show");
  scrollToSection(0);
  try {
    await audio.play();
  } catch (_) {}
});

/* ==========================================================================
   Screen 1: Flip Card
   ========================================================================== */
flipCard.addEventListener("click", () => {
  const flipped = flipCard.classList.toggle("flipped");
  flipCard.setAttribute("aria-pressed", String(flipped));
  flipHint.textContent = flipped ? "Tap again to flip back" : "Tap the card to turn it over";
  if (flipped && navigator.vibrate) navigator.vibrate(15);
  const r = flipCard.getBoundingClientRect();
  spawnSparkle(r.left + r.width / 2, r.top + r.height / 2, 10);
});

/* ==========================================================================
   Screen 2: Burn the Comparison (with haptic buzz)
   ========================================================================== */
function createBurnPill(label) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "burn-pill";
  btn.textContent = label;

  btn.addEventListener("click", () => {
    if (btn.classList.contains("dissolving")) return;
    if (navigator.vibrate) navigator.vibrate(20);
    const rect = btn.getBoundingClientRect();
    launchDustShatter(rect.left + rect.width / 2, rect.top + rect.height / 2, 32);
    btn.classList.add("dissolving");
    setTimeout(() => btn.remove(), 380);
  });

  return btn;
}

function renderBurnTags() {
  burnTagsEl.innerHTML = "";
  DEFAULT_BURN_TAGS.forEach((tag) => burnTagsEl.appendChild(createBurnPill(tag)));
}
renderBurnTags();

burnForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const value = burnInput.value.trim();
  if (!value) return;
  const pill = createBurnPill(value);
  burnTagsEl.appendChild(pill);
  burnInput.value = "";
  setTimeout(() => pill.click(), 180);
});

/* ==========================================================================
   Screen 5: Runaway "Doubt" Button (strictly inside viewport bounds)
   ========================================================================== */
const dodgeLines = [
  "Nice try — not an option.",
  "Oops, too slow!",
  "That button refuses to cooperate.",
  "Okay fine, you know the answer.",
];

function resetRunawayButton() {
  dodgeCount = 0;
  doubtBtn.classList.remove("is-escaping");
  doubtBtn.style.left = "";
  doubtBtn.style.top = "";
  doubtBtn.textContent = "Maybe later...";
}

function dodgeDoubtButton(e) {
  if (e) e.preventDefault();
  dodgeCount += 1;

  if (dodgeCount >= 4) {
    doubtBtn.textContent = "Okay fine, yes!";
    readyFeedback.textContent = dodgeLines[3];
    return;
  }

  const bw = doubtBtn.offsetWidth || 132;
  const bh = doubtBtn.offsetHeight || 44;
  const pad = 16;
  const maxX = Math.max(pad, W - bw - pad);
  const maxY = Math.max(80, H - bh - 96); // keep clear of floating control pill

  const nextX = pad + Math.random() * (maxX - pad);
  const nextY = 72 + Math.random() * Math.max(20, maxY - 72);

  doubtBtn.classList.add("is-escaping");
  doubtBtn.style.left = `${Math.round(nextX)}px`;
  doubtBtn.style.top = `${Math.round(nextY)}px`;
  readyFeedback.textContent = dodgeLines[(dodgeCount - 1) % dodgeLines.length];
  if (navigator.vibrate) navigator.vibrate(12);
}

doubtBtn.addEventListener("pointerdown", (e) => {
  if (dodgeCount >= 4) {
    yesBtn.click();
  } else {
    dodgeDoubtButton(e);
  }
});

yesBtn.addEventListener("click", () => {
  resetRunawayButton();
  const r = yesBtn.getBoundingClientRect();
  launchFirework(r.left + r.width / 2, r.top + r.height / 2, 46, 4.4);
  launchConfetti(40);
  readyFeedback.textContent = "That's the spirit. Happy 2027.";
  if (navigator.vibrate) navigator.vibrate([18, 40, 18]);
});

/* ==========================================================================
   Screen 5: "Send Me a Little Boost" Affirmations + Confetti
   ========================================================================== */
boostBtn.addEventListener("click", () => {
  const msg = AFFIRMATIONS[boostIndex % AFFIRMATIONS.length];
  boostIndex += 1;

  boostToast.classList.remove("show");
  setTimeout(() => {
    boostToast.textContent = `“${msg}”`;
    boostToast.classList.add("show");
  }, 60);

  launchConfetti(48);
  launchFirework(W * (0.25 + Math.random() * 0.5), H * 0.24, 42, 4.6);
  if (navigator.vibrate) navigator.vibrate(20);
});
