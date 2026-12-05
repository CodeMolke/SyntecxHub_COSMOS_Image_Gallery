import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/space-grotesk/latin-400.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-700.css";
import "@fontsource/orbitron/latin-400.css";
import { data } from "./src/data.js";
const $ = (id) => document.getElementById(id);
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const storage = {
  get(key, fallback, session = false) {
    try {
      return (
        JSON.parse((session ? sessionStorage : localStorage).getItem(key)) ??
        fallback
      );
    } catch {
      return fallback;
    }
  },
  set(key, value, session = false) {
    try {
      (session ? sessionStorage : localStorage).setItem(
        key,
        JSON.stringify(value),
      );
    } catch {}
  },
};
let motion = !reduce.matches,
  category = "All",
  savedOnly = false,
  visible = [],
  index = 0,
  zoom = 1,
  opener = null,
  scene = null;
const themeToggle = $("theme-toggle");
let themeBusy = false;
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  scene?.setTheme(theme);
  const light = theme === "light";
  themeToggle.setAttribute("aria-pressed", light);
  themeToggle.setAttribute(
    "aria-label",
    `Switch to ${light ? "dark" : "light"} theme`,
  );
  themeToggle.title = themeToggle.getAttribute("aria-label");
  themeToggle.querySelector(".theme-icon").textContent = light ? "☾" : "☀";
  themeToggle.querySelector(".theme-label").textContent = light
    ? "Dark"
    : "Light";
  document.querySelector('meta[name="theme-color"]').content = light
    ? "#e7eef5"
    : "#050508";
  storage.set("cosmos-theme", theme);
}
applyTheme(
  document.documentElement.dataset.theme === "light" ? "light" : "dark",
);
themeToggle.onclick = async (event) => {
  if (themeBusy) return;
  const theme =
    document.documentElement.dataset.theme === "light" ? "dark" : "light";
  if (reduce.matches || !motion) {
    applyTheme(theme);
    return;
  }
  themeBusy = true;
  const root = document.documentElement;
  const rect = themeToggle.getBoundingClientRect();
  const x = event.detail ? event.clientX : rect.left + rect.width / 2;
  const y = event.detail ? event.clientY : rect.top + rect.height / 2;
  root.style.setProperty("--theme-x", `${x}px`);
  root.style.setProperty("--theme-y", `${y}px`);
  root.style.setProperty(
    "--theme-radius",
    `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`,
  );
  root.classList.add("theme-changing");
  try {
    if (document.startViewTransition) {
      await document.startViewTransition(() => applyTheme(theme)).finished;
    } else {
      root.classList.add("theme-fallback");
      applyTheme(theme);
      await new Promise((resolve) => setTimeout(resolve, 650));
    }
  } finally {
    root.classList.remove("theme-changing", "theme-fallback");
    themeBusy = false;
  }
};
let saved = new Set(storage.get("cosmos-favorites", []));
const dialog = $("viewer");
const toast = document.createElement("div");
toast.className = "save-toast";
toast.setAttribute("role", "status");
document.body.append(toast);
let toastTimer;
function announce(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("visible");
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2600);
}
const spotlights = [data[2], data[1], data[3], data[5]];
let spotlight = 0;
const spotlightImage = document.querySelector(".featured-art > img");
for (const [i, item] of spotlights.entries()) {
  const button = document.createElement("button");
  button.setAttribute("aria-label", `Spotlight: ${item.name}`);
  button.setAttribute("aria-pressed", i === 0);
  const thumb = document.createElement("img");
  thumb.src = item.src.replace(".png", ".webp");
  thumb.alt = "";
  thumb.width = 70;
  thumb.height = 44;
  button.append(thumb);
  button.onclick = () => {
    spotlight = i;
    spotlightImage.src = thumb.src;
    spotlightImage.alt = `${item.name} — artistic illustration`;
    $("spotlight-title").textContent = item.name;
    $("spotlight-description").textContent = item.desc;
    $("spotlight-category").textContent =
      `ART SPOTLIGHT / ${item.cat.toUpperCase()}`;
    $("spotlight-position").textContent =
      `${String(i + 1).padStart(2, "0")} / 04`;
    for (const [n, choice] of [...$("spotlight-choices").children].entries())
      choice.setAttribute("aria-pressed", n === i);
    if (motion)
      spotlightImage.animate([{ opacity: 0.4 }, { opacity: 1 }], {
        duration: 500,
      });
  };
  $("spotlight-choices").append(button);
}
$("spotlight-open").onclick = () => {
  $("reset").click();
  const i = visible.indexOf(spotlights[spotlight]);
  open(i, $("grid").querySelectorAll(".tile")[i]);
};
$("surprise").onclick = () => {
  if (!visible.length) {
    announce("Choose another filter to discover more artwork.");
    return;
  }
  const i = Math.floor(Math.random() * visible.length);
  open(i, $("grid").querySelectorAll(".tile")[i]);
};
for (const layout of ["grid", "immersive"]) {
  $("view-" + layout).onclick = () => {
    $("grid").classList.toggle("immersive", layout === "immersive");
    for (const option of ["grid", "immersive"])
      $("view-" + option).setAttribute("aria-pressed", option === layout);
    scene?.clearHover();
  };
}
function save(item) {
  const returnToSave = document.activeElement?.classList.contains("save");
  saved.has(item.src) ? saved.delete(item.src) : saved.add(item.src);
  storage.set("cosmos-favorites", [...saved]);
  announce(
    saved.has(item.src)
      ? "♥ Added to your collection"
      : "Removed from your collection",
  );
  render();
  if (returnToSave) {
    const button = [...document.querySelectorAll(".save")].find(
      (element) => element.dataset.source === item.src,
    );
    (button || $("favorites")).focus({ preventScroll: true });
  }
  if (dialog.open) updateSave();
}
function updateSave() {
  const active = saved.has(visible[index]?.src);
  $("viewer-save").textContent = active ? "♥ Saved artwork" : "♡ Save artwork";
  $("viewer-save").setAttribute("aria-pressed", active);
}
function render() {
  scene?.clearHover();
  const query = $("search").value.trim().toLowerCase();
  visible = data.filter(
    (x) =>
      (category === "All" ||
        x.cat === category ||
        x.tags?.includes(category)) &&
      (!savedOnly || saved.has(x.src)) &&
      `${x.name} ${x.cat} ${x.desc}`.toLowerCase().includes(query),
  );
  $("count").textContent =
    `${String(visible.length).padStart(2, "0")} / ${data.length} DISCOVERIES`;
  $("empty").hidden = visible.length > 0;
  $("grid").replaceChildren(
    ...visible.map((x, i) => {
      const card = document.createElement("article");
      card.className = "card";
      card.style.setProperty("--i", Math.min(i, 8));
      const b = document.createElement("button");
      b.className = "tile";
      b.setAttribute("aria-label", `View ${x.name}`);
      const img = document.createElement("img");
      img.src = x.src.replace(".png", ".webp");
      img.alt = x.name + " — artistic illustration";
      img.loading = "lazy";
      img.decoding = "async";
      img.width = 800;
      img.height = 450;
      const caption = document.createElement("span");
      caption.className = "caption";
      const cat = document.createElement("small");
      cat.textContent = x.cat.toUpperCase();
      caption.append(cat, document.createTextNode(x.name));
      b.append(img, caption);
      b.onclick = () => open(i, b);
      b.onpointermove = (e) => {
        if (!motion || e.pointerType === "touch") return;
        const r = b.getBoundingClientRect(),
          px = (e.clientX - r.left) / r.width - 0.5,
          py = (e.clientY - r.top) / r.height - 0.5;
        b.style.setProperty("--rx", `${-py * 5}deg`);
        b.style.setProperty("--ry", `${px * 5}deg`);
        b.style.setProperty("--dx", `${px * 6}px`);
        b.style.setProperty("--dy", `${py * 6}px`);
        b.style.setProperty("--px", `${(px + 0.5) * 100}%`);
        b.style.setProperty("--py", `${(py + 0.5) * 100}%`);
        scene?.hoverCard(b, img, px, py);
      };
      b.onpointerleave = () => {
        b.style.cssText = "";
        scene?.clearHover();
      };
      const heart = document.createElement("button");
      heart.className = "save";
      heart.dataset.source = x.src;
      heart.textContent = saved.has(x.src) ? "♥" : "♡";
      heart.setAttribute("aria-label", `Save ${x.name}`);
      heart.setAttribute("aria-pressed", saved.has(x.src));
      heart.onclick = () => save(x);
      const meta = document.createElement("div");
      meta.className = "card-meta";
      const a = document.createElement("span");
      a.textContent = x.cat.toUpperCase();
      const n = document.createElement("span");
      n.textContent = `ILLUSTRATION / ${String(data.indexOf(x) + 1).padStart(2, "0")}`;
      meta.append(a, n);
      card.append(b, heart, meta);
      return card;
    }),
  );
}
const cats = [
  "All",
  "Planets",
  "Galaxies",
  "Nebulae",
  "Black Holes",
  "Astronauts",
  "Space Missions",
  "Cosmic Phenomena",
];
// Existing panorama and eclipse also appear under the broader thematic categories.
data.find((x) => x.name === "Solar Eclipse").cat = "Cosmic Phenomena";
const mission = data.find((x) => x.name === "Astronaut Gazing at Earthrise");
mission.tags = ["Space Missions"];
for (const cat of cats) {
  const b = document.createElement("button");
  b.textContent = cat;
  b.dataset.category = cat;
  b.setAttribute("aria-pressed", cat === "All");
  b.classList.toggle("active", cat === "All");
  b.onclick = () => {
    category = cat;
    for (const el of $("filters").children) {
      const active = el === b;
      el.classList.toggle("active", active);
      el.setAttribute("aria-pressed", active);
    }
    render();
  };
  $("filters").append(b);
}
// Tag the mission artwork without duplicating its image in the archive.
$("search").oninput = render;
$("favorites").onclick = () => {
  savedOnly = !savedOnly;
  $("favorites").setAttribute("aria-pressed", savedOnly);
  render();
};
$("reset").onclick = () => {
  $("search").value = "";
  savedOnly = false;
  $("favorites").setAttribute("aria-pressed", "false");
  $("filters").firstChild.click();
};
function setZoom(v) {
  zoom = Math.max(1, Math.min(4, v));
  panX = 0;
  panY = 0;
  $("full").style.setProperty("--zoom", zoom);
  $("full").style.setProperty("--pan-x", "0px");
  $("full").style.setProperty("--pan-y", "0px");
  $("zoom-level").textContent = Math.round(zoom * 100) + "%";
}
function show() {
  const x = visible[index];
  if (!x) return;
  setZoom(1);
  $("full").src = x.src.replace(".png", ".webp");
  $("full").alt = x.name + " — artistic illustration";
  $("name").textContent = x.name;
  $("desc").textContent = x.desc;
  $("viewer-category").textContent = x.cat;
  $("viewer-position").textContent = `${index + 1} / ${visible.length}`;
  updateSave();
}
function open(i, b) {
  index = i;
  opener = b;
  show();
  scene?.clearHover();
  const reveal = () => {
    dialog.showModal();
    document.body.style.overflow = "hidden";
    $("close").focus();
  };
  if (motion && document.startViewTransition) {
    const thumbnail = b.querySelector("img");
    thumbnail.style.viewTransitionName = "cosmic-artwork";
    const transition = document.startViewTransition(() => {
      thumbnail.style.viewTransitionName = "";
      $("full").style.viewTransitionName = "cosmic-artwork";
      reveal();
    });
    transition.finished.finally(() => {
      $("full").style.viewTransitionName = "";
    });
  } else reveal();
}
function move(n) {
  index = (index + n + visible.length) % visible.length;
  show();
}
$("close").onclick = () => {
  if (motion) {
    dialog
      .animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 180,
        easing: "ease-in",
      })
      .finished.then(() => dialog.close());
  } else dialog.close();
};
dialog.onclose = () => {
  document.body.style.overflow = "";
  if (document.fullscreenElement === dialog)
    document.exitFullscreen().catch(() => {});
  const target = opener?.isConnected
    ? opener
    : $("grid").querySelector(".tile");
  target?.focus({ preventScroll: true });
};
$("prev").onclick = () => move(-1);
$("next").onclick = () => move(1);
$("viewer-save").onclick = () => {
  const item = visible[index];
  const oldIndex = index;
  save(item);
  if (!visible.length) {
    dialog.close();
    return;
  }
  index = Math.min(oldIndex, visible.length - 1);
  show();
};
$("zoom-in").onclick = () => setZoom(zoom + 0.5);
$("zoom-out").onclick = () => setZoom(zoom - 0.5);
$("fullscreen").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await dialog.requestFullscreen();
  } catch {
    $("fullscreen").title = "Fullscreen is unavailable in this browser";
  }
};
if (!dialog.requestFullscreen) $("fullscreen").hidden = true;
dialog.onkeydown = (e) => {
  if (e.key === "ArrowLeft") {
    e.preventDefault();
    move(-1);
  }
  if (e.key === "ArrowRight") {
    e.preventDefault();
    move(1);
  }
  if (e.key === "+" || e.key === "=") setZoom(zoom + 0.5);
  if (e.key === "-") setZoom(zoom - 0.5);
};
let drag = null,
  panX = 0,
  panY = 0;
$("image-pan").onpointerdown = (e) => {
  drag = { x: e.clientX, y: e.clientY, px: panX, py: panY };
  e.currentTarget.setPointerCapture(e.pointerId);
};
$("image-pan").onpointermove = (e) => {
  if (!drag || zoom === 1) return;
  panX = Math.max(-350, Math.min(350, drag.px + e.clientX - drag.x));
  panY = Math.max(-250, Math.min(250, drag.py + e.clientY - drag.y));
  $("full").style.setProperty("--pan-x", panX + "px");
  $("full").style.setProperty("--pan-y", panY + "px");
};
$("image-pan").onpointerup = (e) => {
  if (
    drag &&
    zoom === 1 &&
    Math.abs(e.clientX - drag.x) > 55 &&
    Math.abs(e.clientY - drag.y) < 70
  )
    move(e.clientX < drag.x ? 1 : -1);
  drag = null;
};
$("image-pan").onpointercancel = () => (drag = null);
$("menu").onclick = () => {
  const active = $("navigation").classList.toggle("open");
  $("menu").setAttribute("aria-expanded", active);
};
document.querySelectorAll("nav a").forEach(
  (a) =>
    (a.onclick = () => {
      $("navigation").classList.remove("open");
      $("menu").setAttribute("aria-expanded", "false");
    }),
);
new IntersectionObserver(
  (entries) => {
    for (const e of entries)
      if (e.isIntersecting) {
        document
          .querySelectorAll("nav a")
          .forEach((a) =>
            a.classList.toggle("active", a.hash === "#" + e.target.id),
          );
      }
  },
  { rootMargin: "-15% 0px -65% 0px" },
).observe($("home"));
const navObserver = new IntersectionObserver(
  (entries) => {
    for (const e of entries)
      if (e.isIntersecting)
        document
          .querySelectorAll("nav a")
          .forEach((a) =>
            a.classList.toggle("active", a.hash === "#" + e.target.id),
          );
  },
  { rootMargin: "-10% 0px -60% 0px" },
);
["explore", "gallery", "solar", "about"].forEach((id) =>
  navObserver.observe($(id)),
);
function applyMotion() {
  document.body.classList.toggle("has-motion", motion);
  $("graphics").setAttribute("aria-pressed", motion);
  $("graphics").textContent = motion ? "◉ Motion on" : "○ Motion off";
  scene?.setMotion(motion);
}
$("graphics").onclick = () => {
  motion = !motion;
  applyMotion();
};
reduce.onchange = () => {
  motion = !reduce.matches;
  applyMotion();
  if (!motion) finishIntro();
};
let introStart = 0,
  introFrame = 0,
  priorFocus = null;
const phases = [
  ["01 / THE VOID", "Every journey begins<br>in the unknown."],
  ["02 / HYPERSPACE", "Beyond the speed<br>of imagination."],
  ["03 / EVENT HORIZON", "Where light<br>meets infinity."],
  ["04 / INTO THE UNKNOWN", "Through the dark.<br>Into the extraordinary."],
  ["05 / ARRIVAL", "COSMOS<br><small>BEYOND THE VISIBLE UNIVERSE</small>"],
];
function finishIntro() {
  cancelAnimationFrame(introFrame);
  $("intro").hidden = true;
  document.body.classList.remove("intro-active");
  $("main").inert = false;
  document.querySelector("header").inert = false;
  document.querySelector("footer").inert = false;
  scene?.setIntro(-1);
  storage.set("cosmos-intro-seen", true, true);
  if (priorFocus) priorFocus.focus({ preventScroll: true });
  priorFocus = null;
}
function startIntro() {
  if (!motion) return;
  priorFocus = document.activeElement;
  $("intro").hidden = false;
  document.body.classList.add("intro-active");
  $("main").inert = true;
  document.querySelector("header").inert = true;
  document.querySelector("footer").inert = true;
  $("skip-intro").focus();
  introStart = performance.now();
  function frame(now) {
    const t = Math.max(0, (now - introStart) / 1000);
    if (t >= 10) {
      finishIntro();
      return;
    }
    const p = phases[Math.min(4, Math.floor(t / 2))];
    $("intro-phase").textContent = p[0];
    $("intro-text").innerHTML = p[1];
    $("intro-progress").style.width = t * 10 + "%";
    scene?.setIntro(t);
    $("intro").style.background =
      t < 2 ? "rgba(0,0,0," + (1 - t / 2) + ")" : "transparent";
    introFrame = requestAnimationFrame(frame);
  }
  introFrame = requestAnimationFrame(frame);
}
$("skip-intro").onclick = finishIntro;
$("intro").onkeydown = (e) => {
  if (e.key === "Escape") finishIntro();
  if (e.key === "Tab") {
    e.preventDefault();
    $("skip-intro").focus();
  }
};
$("replay").onclick = () => {
  if (!motion) {
    $("graphics-status").textContent =
      "Turn motion on to replay the cinematic introduction.";
    return;
  }
  window.scrollTo({ top: 0, behavior: "instant" });
  startIntro();
};
const cursor = $("cursor");
let mx = 0,
  my = 0,
  cx = 0,
  cy = 0;
document.addEventListener("pointermove", (e) => {
  mx = e.clientX;
  my = e.clientY;
  const el = e.target.closest("a,button");
  cursor.classList.toggle("hover", !!el);
  cursor.firstChild.textContent = el?.classList.contains("tile")
    ? "VIEW"
    : el
      ? "↗"
      : "";
});
function cursorFrame() {
  cx += (mx - cx) * 0.2;
  cy += (my - cy) * 0.2;
  cursor.style.transform = `translate(${cx - 16}px,${cy - 16}px)`;
  if (motion && !document.hidden) requestAnimationFrame(cursorFrame);
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && motion) cursorFrame();
});
$("graphics").addEventListener("click", () => {
  if (motion) cursorFrame();
});
render();
applyMotion();
if (motion) cursorFrame();
import("./src/space.js")
  .then(async ({ createSpace }) => {
    scene = await createSpace({ motion });
    applyMotion();
    if (!storage.get("cosmos-intro-seen", false, true)) startIntro();
  })
  .catch((err) => {
    $("graphics-status").textContent =
      "Static observation mode. The archive and planet atlas remain available.";
    console.warn("COSMOS graphics fallback:", err.message);
  });
// Planet information stays available even without WebGL.
import("./src/planets.js").then(({ planets }) => {
  for (const [i, p] of planets.entries()) {
    const b = document.createElement("button");
    b.textContent = p.name;
    b.onclick = () => select(i);
    $("planet-buttons").append(b);
  }
  function select(i) {
    const p = planets[i];
    $("planet-number").textContent =
      `${String(i).padStart(2, "0")} / OBSERVATION`;
    $("planet-name").textContent = p.name;
    $("planet-description").textContent = p.description;
    $("planet-diameter").textContent = p.diameter;
    $("planet-period").textContent = p.period;
    $("planet-type").textContent = p.type;
    [...$("planet-buttons").children].forEach((b, j) =>
      b.setAttribute("aria-pressed", j === i),
    );
    scene?.selectPlanet(i);
  }
  select(6);
});
$("orbit-speed").oninput = (e) => {
  $("speed-output").textContent = e.target.value + "×";
  scene?.setSpeed(Number(e.target.value));
};
let paused = false;
$("pause-orbits").onclick = () => {
  paused = !paused;
  $("pause-orbits").setAttribute("aria-pressed", paused);
  $("pause-orbits").textContent = paused ? "▶ Resume orbits" : "Ⅱ Pause orbits";
  scene?.pauseOrbits(paused);
};

// Subtle magnetic attraction is limited to precise pointers.
document.querySelectorAll(".magnetic").forEach((el) => {
  el.addEventListener("pointermove", (e) => {
    if (!motion || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    el.style.transform =
      "translate(" +
      (e.clientX - r.left - r.width / 2) * 0.12 +
      "px," +
      (e.clientY - r.top - r.height / 2) * 0.18 +
      "px)";
  });
  el.addEventListener("pointerleave", () => (el.style.transform = ""));
});
let trailTime = 0;
document.addEventListener(
  "pointermove",
  (e) => {
    if (
      !motion ||
      e.pointerType !== "mouse" ||
      performance.now() - trailTime < 90
    )
      return;
    trailTime = performance.now();
    const dot = document.createElement("i");
    dot.className = "cursor-dust";
    dot.style.left = e.clientX + "px";
    dot.style.top = e.clientY + "px";
    document.body.append(dot);
    dot
      .animate(
        [
          { opacity: 0.5, transform: "scale(1)" },
          { opacity: 0, transform: "translate(-8px,12px) scale(0)" },
        ],
        { duration: 650 },
      )
      .finished.then(() => dot.remove());
  },
  { passive: true },
);

let ambience = null,
  soundEnabled = false;
$("sound").onclick = async () => {
  try {
    if (!ambience) {
      const { createAmbience } = await import("./src/audio.js");
      ambience = createAmbience();
      ambience.volume(Number($("volume").value));
    }
    soundEnabled = !soundEnabled;
    if (soundEnabled) await ambience.play();
    else await ambience.pause();
    $("sound").setAttribute("aria-pressed", soundEnabled);
    $("sound").textContent = soundEnabled
      ? "? Mute ambience"
      : "? Enable ambience";
  } catch {
    $("sound").textContent = "Audio unavailable";
    $("sound").disabled = true;
  }
};
$("volume").oninput = (e) => ambience?.volume(Number(e.target.value));
document.addEventListener("visibilitychange", () => {
  if (!ambience) return;
  if (document.hidden) ambience.pause();
  else if (soundEnabled) ambience.play().catch(() => {});
});
addEventListener("pagehide", (e) => {
  if (!e.persisted) ambience?.dispose();
});

addEventListener(
  "scroll",
  () =>
    document.querySelector("header").classList.toggle("scrolled", scrollY > 80),
  { passive: true },
);
