const ALPHABET = "abcdefghijklmnopqrstuvwxyz";

// Small built-in word lists (easy to extend later)
const WORDS = {
  2: ["me", "we", "us", "in", "to", "of", "by", "on"],
  3: ["one", "all", "sea", "sky", "you", "die", "eat", "map", "now"],
  4: ["same", "atom", "body", "life", "meat", "dust", "rule", "loop", "echo"],
  5: ["forev", "world", "human", "orbit", "heart", "cells", "being", "water"],
  6: ["always", "repeat", "system", "nature", "matter", "return", "humans"],
  7: ["forever", "recycle", "animals", "meaning"],
  8: ["stardust", "infinity", "repeating", "together"],
};
const API_URL = "https://api.datamuse.com/words";
const MAX_API_WORDS = 1000;

function $(id) {
  return document.getElementById(id);
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function randomInt(maxExclusive) {
  return Math.floor(Math.random() * maxExclusive);
}

function randomLetters(len) {
  let s = "";
  for (let i = 0; i < len; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return s;
}

function formatInt(n) {
  return new Intl.NumberFormat(undefined).format(n);
}

function pow26(len) {
  // 26^len can exceed Number.MAX_SAFE_INTEGER for larger lens; we cap at 12 anyway.
  return 26 ** len;
}

function safeWord(w) {
  return (w ?? "")
    .toLowerCase()
    .replace(/[^a-z]/g, "")
    .slice(0, 12);
}

function pickTarget(len) {
  const list = WORDS[len];
  if (!list?.length) return randomLetters(len);
  return list[randomInt(list.length)];
}

function probabilityPercent(len) {
  const p = (1 / pow26(len)) * 100;
  return p.toFixed(Math.max(6, Math.min(12, len + 2)));
}

function setStatus(kind, text) {
  const dot = $("statusDot");
  const label = $("statusText");
  label.textContent = text;

  if (kind === "win") {
    dot.style.background = "var(--accent2)";
    dot.style.boxShadow = "0 0 0 4px rgba(0,230,167,.18)";
    return;
  }
  if (kind === "running") {
    dot.style.background = "var(--accent)";
    dot.style.boxShadow = "0 0 0 4px rgba(124,92,255,.16)";
    return;
  }
  if (kind === "error") {
    dot.style.background = "var(--danger)";
    dot.style.boxShadow = "0 0 0 4px rgba(255,77,109,.16)";
    return;
  }

  dot.style.background = "var(--muted)";
  dot.style.boxShadow = "0 0 0 4px rgba(167,176,214,.15)";
}

function renderStats(len) {
  const chance = pow26(len);
  $("chance").textContent = `1 / ${formatInt(chance)}`;
  $("expected").textContent = formatInt(chance);
}

function setResult(kind, message) {
  const el = $("result");
  el.classList.remove("win", "lose");
  if (kind === "win") el.classList.add("win");
  if (kind === "lose") el.classList.add("lose");
  el.textContent = message ?? "";
}

function setMode(mode) {
  const builtInWrap = $("builtInWrap");
  const customWrap = $("customWrap");
  const builtInBtn = $("modeBuiltIn");
  const customBtn = $("modeCustom");

  const isBuiltIn = mode === "builtIn";
  builtInWrap.classList.toggle("hidden", !isBuiltIn);
  customWrap.classList.toggle("hidden", isBuiltIn);

  builtInBtn.classList.toggle("active", isBuiltIn);
  customBtn.classList.toggle("active", !isBuiltIn);
  builtInBtn.setAttribute("aria-selected", String(isBuiltIn));
  customBtn.setAttribute("aria-selected", String(!isBuiltIn));
}

function populateBuiltIn(len) {
  const select = $("builtInWord");
  select.innerHTML = "";

  const list = WORDS[len];
  if (!list?.length) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "(no list for this length — will use random target)";
    select.appendChild(opt);
    select.disabled = true;
    return;
  }

  select.disabled = false;
  for (const w of list) {
    const opt = document.createElement("option");
    opt.value = w;
    opt.textContent = w.toUpperCase();
    select.appendChild(opt);
  }
}

function getLen() {
  const raw = Number.parseInt($("length").value, 10);
  const len = clamp(Number.isFinite(raw) ? raw : 4, 2, 12);
  $("length").value = String(len);
  return len;
}

function isCustomMode() {
  return !$("customWrap").classList.contains("hidden");
}

function getTarget(len) {
  if (isCustomMode()) {
    const typed = safeWord($("customWord").value);
    if (typed.length !== len) return null;
    return typed;
  }

  const list = WORDS[len];
  if (!list?.length) return null;
  const selected = safeWord($("builtInWord").value);
  return selected.length === len ? selected : null;
}

let attempts = 0;
let current = "";
let autoTimer = null;

function stopAuto() {
  if (autoTimer) {
    clearInterval(autoTimer);
    autoTimer = null;
  }
  const btn = $("auto");
  btn.textContent = "Auto: Off";
  btn.setAttribute("aria-pressed", "false");
}

function startAuto() {
  stopAuto();
  const btn = $("auto");
  btn.textContent = "Auto: On";
  btn.setAttribute("aria-pressed", "true");

  autoTimer = setInterval(() => {
    shuffleOnce({ fromAuto: true });
  }, 60);
}

function setLetters(s) {
  current = s;
  $("letters").textContent = s.toUpperCase();
  renderAtoms(s.length);
}

function renderAtoms(len) {
  const atoms = $("atoms");
  atoms.innerHTML = "";
  for (let i = 0; i < len; i++) {
    const d = document.createElement("div");
    d.className = "atom";
    d.style.animationDelay = `${(i % 7) * 0.12}s`;
    atoms.appendChild(d);
  }
}

function updateProbabilityPanels(len) {
  $("combos").textContent = formatInt(pow26(len));
  $("hitProb").textContent = `${probabilityPercent(len)}%`;
  const humanCombos = pow26(5);
  $("humanChanceLine").textContent =
    `The word "Human" chances is this (1 / ${formatInt(humanCombos)}), ` +
    `this is how random and rare you and me are.`;
}

function updatePoolSize() {
  const len = getLen();
  const source = $("source").value;
  const n = source === "api" ? (state.apiPools.get(len)?.length ?? 0) : (WORDS[len]?.length ?? 0);
  $("poolSize").textContent = n ? formatInt(n) : "loading...";
}

function reset({ keepMode = true } = {}) {
  stopAuto();
  attempts = 0;
  $("attempts").textContent = "0";
  setResult("", "");
  setStatus("ready", "Ready");

  const len = getLen();
  renderStats(len);
  updateProbabilityPanels(len);

  if (!keepMode) setMode("builtIn");

  populateBuiltIn(len);
  updatePoolSize();
  if (!isCustomMode() && state.fixedTarget && state.fixedTargetLen === len) {
    $("builtInWord").value = state.fixedTarget;
  }

  setLetters("-".repeat(len));
}

function shuffleOnce({ fromAuto = false } = {}) {
  const len = getLen();
  renderStats(len);
  setResult("", "");

  // Validate / normalize target inputs
  populateBuiltIn(len);

  const typed = getTarget(len);
  if (isCustomMode() && typed == null) {
    stopAuto();
    setStatus("error", "Need a word");
    setResult("lose", `Type a ${len}-letter word (A–Z only).`);
    return;
  }

  if (!fromAuto) setStatus("running", "Shuffling");

  const next = randomLetters(len);
  setLetters(next);

  attempts += 1;
  $("attempts").textContent = String(attempts);

  const fixed =
    isCustomMode()
      ? typed
      : state.fixedTarget && state.fixedTargetLen === len
        ? state.fixedTarget
        : pickNewTarget() || state.fixedTarget;

  const won = next === fixed;
  if (won) {
    stopAuto();
    setStatus("win", "Matched");
    setResult(
      "win",
      `You matched “${fixed.toUpperCase()}” in ${formatInt(attempts)} attempt${attempts === 1 ? "" : "s"}.`
    );
  } else if (!fromAuto) {
    setStatus("ready", "Ready");
  }
}

const state = {
  fixedTarget: null,
  fixedTargetLen: null,
  apiPools: new Map(),
  apiLoading: new Set(),
};

async function fetchWordsForLength(len, force = false) {
  if (!force && state.apiPools.has(len)) {
    return state.apiPools.get(len);
  }
  if (state.apiLoading.has(len)) return state.apiPools.get(len) ?? [];

  state.apiLoading.add(len);
  setStatus("running", "Loading dictionary");

  const query = new URLSearchParams({
    sp: "?".repeat(len),
    max: String(MAX_API_WORDS),
    md: "f",
  });

  try {
    const r = await fetch(`${API_URL}?${query.toString()}`);
    if (!r.ok) throw new Error(`Dictionary API failed (${r.status})`);
    const raw = await r.json();
    const words = raw
      .map((x) => safeWord(x.word))
      .filter((w) => w.length === len)
      .filter((w) => /^[a-z]+$/.test(w));

    const unique = [...new Set(words)];
    state.apiPools.set(len, unique);
    return unique;
  } catch {
    return [];
  } finally {
    state.apiLoading.delete(len);
    setStatus("ready", "Ready");
    updatePoolSize();
  }
}

function pickTargetFromPool(len) {
  const source = $("source").value;
  if (source === "builtIn") {
    const list = WORDS[len];
    return list?.length ? list[randomInt(list.length)] : randomLetters(len);
  }

  const pool = state.apiPools.get(len) ?? [];
  return pool.length ? pool[randomInt(pool.length)] : null;
}

function pickNewTarget() {
  const len = getLen();
  populateBuiltIn(len);

  if (isCustomMode()) {
    // custom mode target is whatever user typed
    state.fixedTarget = null;
    state.fixedTargetLen = null;
    return null;
  }

  const source = $("source").value;
  if (source === "builtIn") {
    const list = WORDS[len];
    if (list?.length) {
      const w = pickTarget(len);
      state.fixedTarget = w;
      state.fixedTargetLen = len;
      $("builtInWord").value = w;
      return w;
    }

    state.fixedTarget = randomLetters(len);
    state.fixedTargetLen = len;
    return state.fixedTarget;
  }

  const w = pickTargetFromPool(len);
  if (w) {
    state.fixedTarget = w;
    state.fixedTargetLen = len;
    return w;
  }
  state.fixedTarget = randomLetters(len);
  state.fixedTargetLen = len;
  return state.fixedTarget;
}

function onLenChange() {
  const len = getLen();
  renderStats(len);
  updateProbabilityPanels(len);
  setLetters("-".repeat(len));
  attempts = 0;
  $("attempts").textContent = "0";
  setResult("", "");
  setStatus("ready", "Ready");

  populateBuiltIn(len);
  updatePoolSize();
  if (isCustomMode()) {
    const cur = safeWord($("customWord").value);
    $("customWord").value = cur.slice(0, len);
  } else {
    pickNewTarget();
  }
}

async function prepareDictionary(force = false) {
  if ($("source").value !== "api") return;
  const len = getLen();
  const words = await fetchWordsForLength(len, force);
  if (!words.length) {
    setStatus("error", "API unavailable");
    setResult("lose", "Dictionary API not reachable right now. Using fallback random target.");
    return;
  }
  setResult("", "");
  setStatus("ready", "Dictionary ready");
  if (!isCustomMode()) pickNewTarget();
}

async function initSpaceBackground() {
  const init = async () => {
    if (!window.tsParticles) return false;
    await window.tsParticles.load({
      id: "spaceBg",
      options: {
      fullScreen: { enable: false },
      fpsLimit: 60,
      background: { color: { value: "transparent" } },
      detectRetina: true,
      interactivity: {
        events: {
          onHover: { enable: true, mode: "repulse" },
          resize: { enable: true },
        },
        modes: {
          repulse: { distance: 80, duration: 0.2 },
        },
      },
      particles: {
        number: { value: 160, density: { enable: true, width: 1600, height: 900 } },
        color: { value: ["#ffffff", "#9cb8ff", "#d4c4ff", "#a9ffff"] },
        shape: { type: "circle" },
        opacity: {
          value: { min: 0.2, max: 0.9 },
          animation: { enable: true, speed: 0.6, sync: false },
        },
        size: {
          value: { min: 0.4, max: 2.6 },
          animation: { enable: true, speed: 2, sync: false },
        },
        links: {
          enable: true,
          distance: 115,
          color: "#7a7cff",
          opacity: 0.14,
          width: 1,
          triangles: { enable: true, opacity: 0.02 },
        },
        move: {
          enable: true,
          speed: { min: 0.08, max: 0.45 },
          direction: "none",
          outModes: { default: "out" },
          attract: { enable: false },
          trail: { enable: false },
        },
      },
      emitters: [
        {
          position: { x: 100, y: 15 },
          rate: { quantity: 1, delay: 0.8 },
          particles: {
            move: { speed: 10, direction: "left", outModes: { default: "destroy" }, straight: true },
            size: { value: { min: 1.2, max: 2.8 } },
            opacity: { value: 0.9 },
            color: { value: "#ffffff" },
            life: { count: 1, duration: { value: 1.2 } },
          },
        },
      ],
      },
    });
    return true;
  };

  try {
    const ok = await init();
    if (!ok) {
      setTimeout(() => {
        init().catch(() => {});
      }, 350);
    }
  } catch {
    // Keep gradient fallback if particle engine fails.
  }
}

function initWelcomeScreen() {
  const screen = $("welcomeScreen");
  const beginBtn = $("beginCycleBtn");
  if (!screen || !beginBtn) return;

  const dismiss = () => {
    screen.classList.add("hidden");
  };

  beginBtn.addEventListener("click", dismiss);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !screen.classList.contains("hidden")) {
      e.preventDefault();
      dismiss();
    }
  });
}

function boot() {
  $("modeBuiltIn").addEventListener("click", () => {
    setMode("builtIn");
    pickNewTarget();
    reset({ keepMode: true });
  });

  $("modeCustom").addEventListener("click", () => {
    setMode("custom");
    state.fixedTarget = null;
    state.fixedTargetLen = null;
    reset({ keepMode: true });
    $("customWord").focus();
  });

  $("length").addEventListener("change", onLenChange);
  $("length").addEventListener("input", onLenChange);
  $("length").addEventListener("change", () => {
    prepareDictionary(false);
  });

  $("source").addEventListener("change", async () => {
    updatePoolSize();
    if ($("source").value === "api") await prepareDictionary(false);
    pickNewTarget();
    reset({ keepMode: true });
  });

  $("refreshPool").addEventListener("click", async () => {
    if ($("source").value !== "api") {
      setResult("", "Switch source to Dictionary API to refresh big word pool.");
      return;
    }
    await prepareDictionary(true);
    attempts = 0;
    $("attempts").textContent = "0";
  });

  $("customWord").addEventListener("input", () => {
    const len = getLen();
    const cleaned = safeWord($("customWord").value);
    $("customWord").value = cleaned.slice(0, len);
  });

  $("newWord").addEventListener("click", () => {
    pickNewTarget();
    attempts = 0;
    $("attempts").textContent = "0";
    setResult("", "");
    setStatus("ready", "Ready");
  });

  $("builtInWord").addEventListener("change", () => {
    if ($("source").value !== "builtIn") return;
    const len = getLen();
    const w = safeWord($("builtInWord").value);
    if (w.length === len) {
      state.fixedTarget = w;
      state.fixedTargetLen = len;
      attempts = 0;
      $("attempts").textContent = "0";
      setResult("", "");
      setStatus("ready", "Ready");
    }
  });

  $("shuffle").addEventListener("click", () => shuffleOnce());
  $("reset").addEventListener("click", () => {
    pickNewTarget();
    reset({ keepMode: true });
  });

  $("auto").addEventListener("click", () => {
    if (autoTimer) stopAuto();
    else startAuto();
  });

  // Keyboard: Space / Enter triggers shuffle (unless typing in input/select)
  window.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) ? String(e.target.tagName).toLowerCase() : "";
    const isTyping = tag === "input" || tag === "select" || tag === "textarea";
    if (isTyping) return;

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      shuffleOnce();
    }
    if (e.key.toLowerCase() === "r") {
      e.preventDefault();
      pickNewTarget();
      reset({ keepMode: true });
    }
  });

  setMode("builtIn");
  initSpaceBackground();
  initWelcomeScreen();
  updateProbabilityPanels(getLen());
  $("source").value = "api";
  prepareDictionary(false);
  pickNewTarget();
  reset({ keepMode: true });
}

boot();
