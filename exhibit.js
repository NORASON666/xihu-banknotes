const gallery = document.querySelector(".gallery");
const track = document.querySelector(".track");
const slides = [...track.children];
const stage = document.querySelector(".stage");
const toolbar = document.querySelector(".toolbar");
const play = document.querySelector(".play");
const playIcon = document.querySelector(".play-icon");
const playLabel = document.querySelector(".play-label");
const counter = document.querySelector(".counter");
const status = document.querySelector("[role=status]");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const picker = document.querySelector(".picker");
const activities = document.querySelector(".activities");
const catalogue = document.querySelector(".catalogue");
const cover = document.querySelector(".library-cover");
const library = document.querySelector("#library");
const album = document.querySelector(".library-album");
const exchange = document.querySelector(".exchange-class");
const enter = document.querySelector("#enter");
const replayButtons = [...track.querySelectorAll(".replay-collage")];
const turtlePreview = location.hash === "#turtle";
const duration = 9000;
let scene;
let current = 0;
let playing = !reducedMotion.matches && !turtlePreview;
let playbackTimer;
let settleTimer;
let lastScroll = 0;
let coverTimer;
let resumeAfterCover;

function schedule() {
  clearTimeout(playbackTimer);
  delete toolbar.dataset.playing;
  scene?.motion(playing && cover.hidden, reducedMotion.matches);
  if (!playing || document.hidden || !cover.hidden) return;
  const delay = duration + (!reducedMotion.matches ? scene?.duration(slides[current]) || 0 : 0);
  // 換頁時讓進度條與播放計時同步歸零。
  toolbar.style.setProperty("--duration", `${delay}ms`);
  void toolbar.offsetWidth;
  toolbar.dataset.playing = "";
  playbackTimer = setTimeout(() => show(current + 1), delay);
}

function nearbySlides() {
  return [0, 1, 2, -1].map((offset) => slides[(current + offset + slides.length) % slides.length]);
}

function update(index, announce = false, direction = 1, animate = false) {
  current = index;
  slides.forEach((slide, position) => {
    const active = position === current;
    slide.classList.toggle("is-current", active);
    slide.inert = !active;
    if (!active) slide.classList.remove("has-flown");
  });
  const slide = slides[current];
  const nearby = nearbySlides();
  for (const item of nearby) item.querySelector("img").loading = "eager";
  stage.style.setProperty("--stage-accent", slide.style.getPropertyValue("--accent"));
  const allowMotion = animate && !reducedMotion.matches;
  const started = scene?.display(slide, direction, allowMotion);
  if (!reducedMotion.matches) scene?.prepare(nearby, (ready) => {
    if (allowMotion && !started && ready === slide && slides[current] === ready && cover.hidden && !reducedMotion.matches
      && scene.display(ready, direction, true)) schedule();
  });
  counter.textContent = `${String(current + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
  if (announce) status.textContent = `第 ${current + 1} 張，共 ${slides.length} 張。${slide.dataset.name}`;
  schedule();
}

function show(index, announce = false) {
  const next = (index + slides.length) % slides.length;
  if (next === current) return;
  track.scrollLeft = slides[next].offsetLeft;
  lastScroll = track.scrollLeft;
  update(next, announce, Math.sign(index - current), true);
}

function setPlayback(enabled) {
  playing = enabled;
  playIcon.textContent = playing ? "Ⅱ" : "▶";
  playLabel.textContent = playing ? "暫停" : "播放";
  if (playing) status.textContent = "";
  schedule();
}

function browse(index) {
  setPlayback(false);
  show(index, true);
}

play.addEventListener("click", () => setPlayback(!playing));
document.querySelector("#previous").addEventListener("click", () => browse(current - 1));
document.querySelector("#next").addEventListener("click", () => browse(current + 1));
track.addEventListener("click", ({ target }) => {
  if (!target.closest(".replay-collage")) return;
  setPlayback(false);
  playCollage();
});
gallery.addEventListener("focusin", ({ target }) => {
  if (target.matches(":focus-visible") && target !== play) setPlayback(false);
});
track.addEventListener("pointerdown", () => setPlayback(false), { passive: true });

function settleScroll() {
  const index = Math.round(track.scrollLeft / track.clientWidth);
  if (slides[index] && index !== current) update(index, !playing, Math.sign(index - current), true);
  else if (playing) schedule();
}
track.addEventListener("scroll", () => {
  if (track.scrollLeft === lastScroll) return;
  lastScroll = track.scrollLeft;
  clearTimeout(playbackTimer);
  if (!("onscrollend" in track)) {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(settleScroll, 140);
  }
}, { passive: true });
if ("onscrollend" in track) track.addEventListener("scrollend", settleScroll);

document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || picker.open || activities.open || album.open || exchange.open || !cover.hidden) return;
  if (event.target.closest("a, button")) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    browse(current + (event.key === "ArrowRight" ? 1 : -1));
  }
});

document.querySelector("#choose").addEventListener("click", () => {
  setPlayback(false);
  if (!catalogue.childElementCount) {
    slides.forEach((slide, index) => {
      const button = document.createElement("button");
      const image = document.createElement("img");
      image.src = slide.querySelector("img").src;
      image.alt = "";
      image.loading = "lazy";
      const label = document.createElement("span");
      label.textContent = slide.dataset.name.replaceAll("，", " · ");
      button.append(image, label);
      button.addEventListener("click", () => {
        picker.close();
        browse(index);
      });
      catalogue.append(button);
    });
  }
  [...catalogue.children].forEach((button, index) => {
    if (index === current) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  });
  picker.showModal();
  catalogue.children[current].scrollIntoView({ block: "nearest" });
});

document.querySelector("#learn").addEventListener("click", () => {
  setPlayback(false);
  const slide = slides[current];
  document.querySelector(".activity-note").textContent = slide.dataset.name.replaceAll("，", " · ");
  const content = slide.querySelector(".activity").content.cloneNode(true);
  document.querySelector("#activity-content").replaceChildren(content);
  const picture = document.querySelector("#activity-image");
  const source = slide.querySelector("img");
  picture.src = source.src;
  picture.alt = source.alt;
  activities.showModal();
});
const groupButtons = [...exchange.querySelectorAll("[data-groups]")];
const walletIn = exchange.querySelector(".wallet-in");
const walletOut = exchange.querySelector(".wallet-out");
const exchangeResult = exchange.querySelector(".exchange-result");
const exchangeAnswer = exchange.querySelector(".exchange-answer");

function illustrateExchange(groups) {
  groupButtons.forEach((button) => button.setAttribute("aria-pressed", Number(button.dataset.groups) === groups));
  walletIn.replaceChildren();
  walletOut.replaceChildren();
  for (let index = 0; index < groups; index += 1) {
    const coins = document.createElement("span");
    coins.className = "coin-group";
    for (let coin = 0; coin < 3; coin += 1) {
      const piece = document.createElement("b");
      piece.textContent = "10";
      coins.append(piece);
    }
    const dollar = document.createElement("b");
    dollar.textContent = "$1";
    walletIn.append(coins);
    walletOut.append(dollar);
  }
  exchangeResult.textContent = `${groups * 30} 元新臺幣可以換到 ${groups} 美元。`;
  exchangeAnswer.open = false;
  exchangeAnswer.querySelector("p").textContent = [
    "還不夠，還差 1 美元。",
    "剛剛好！2 美元可以買一張貼紙。",
    "買完一張貼紙，還剩 1 美元。",
  ][groups - 1];
}

function openExchange() {
  setPlayback(false);
  illustrateExchange(1);
  exchange.showModal();
}

document.querySelector("#exchange").addEventListener("click", openExchange);
groupButtons.forEach((button) => button.addEventListener("click", () => illustrateExchange(Number(button.dataset.groups))));

function openLibrary() {
  resumeAfterCover = playing;
  cover.hidden = false;
  track.inert = true;
  toolbar.inert = true;
  if (!reducedMotion.matches) coverTimer = setTimeout(() => closeLibrary(false), 4700);
  schedule();
}

function closeLibrary(manual) {
  clearTimeout(coverTimer);
  cover.hidden = true;
  track.inert = false;
  toolbar.inert = false;
  if (manual) play.focus();
  if (resumeAfterCover) setPlayback(true);
  playCollage();
}

function playCollage() {
  if (!scene || !cover.hidden || reducedMotion.matches || document.hidden) return;
  const slide = slides[current];
  if (scene.display(slide, 1, true)) return;
  scene.prepare(nearbySlides(), (ready) => {
    if (ready === slide && slides[current] === slide && cover.hidden && !reducedMotion.matches && !document.hidden
      && scene.display(slide, 1, true)) schedule();
  });
}

function showReplayButtons(visible) {
  if (!visible && document.activeElement?.matches(".replay-collage")) play.focus();
  for (const button of replayButtons) button.hidden = !visible;
}

library.hidden = false;
library.addEventListener("click", () => {
  clearTimeout(coverTimer);
  setPlayback(false);
  album.showModal();
});
document.querySelector("#replay").addEventListener("click", () => {
  album.close();
  cover.hidden = true;
  void cover.offsetWidth;
  openLibrary();
  enter.focus();
});
album.addEventListener("close", () => {
  if (!cover.hidden && !reducedMotion.matches && document.activeElement !== enter) {
    coverTimer = setTimeout(() => closeLibrary(false), 2200);
  }
});
enter.addEventListener("focus", () => clearTimeout(coverTimer));
enter.addEventListener("click", () => closeLibrary(true));
document.addEventListener("visibilitychange", () => {
  clearTimeout(coverTimer);
  if (!cover.hidden && !album.open && !reducedMotion.matches && !document.hidden && document.activeElement !== enter) {
    coverTimer = setTimeout(() => closeLibrary(false), 4700);
  }
  schedule();
});
reducedMotion.addEventListener("change", ({ matches }) => {
  if (matches) {
    showReplayButtons(false);
    clearTimeout(coverTimer);
    resumeAfterCover = false;
    setPlayback(false);
  }
  else {
    initScene();
    schedule();
    showReplayButtons(Boolean(scene?.duration(slides[current])));
  }
});

const fullscreen = document.querySelector(".fullscreen");
const fullscreenLabel = document.querySelector("#fullscreen-label");
const board = document.querySelector(".board");
if (document.fullscreenEnabled && board.requestFullscreen) {
  fullscreen.hidden = false;
  fullscreen.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await board.requestFullscreen();
    } catch {
      status.textContent = "目前無法切換全螢幕，請使用瀏覽器的全螢幕功能。";
    }
  });
  document.addEventListener("fullscreenchange", () => {
    fullscreenLabel.textContent = document.fullscreenElement ? "退出全螢幕" : "全螢幕";
  });
}

function initScene() {
  if (scene || reducedMotion.matches || location.protocol === "file:") return;
  scene = window.createCurrencyScene?.(stage);
  if (!scene) return;
  showReplayButtons(true);
  stage.querySelector(".world-scene").addEventListener("webglcontextlost", () => {
    showReplayButtons(false);
    schedule();
  });
  scene?.display(slides[current], 1, false);
  schedule();
  scene.prepare(nearbySlides(), (ready) => {
    if (ready === slides[0] && current === 0 && (playing || turtlePreview) && cover.hidden && !reducedMotion.matches && !document.hidden) {
      if (scene.display(ready, 1, true)) schedule();
    }
  });
}

toolbar.hidden = false;
update(0);
setPlayback(playing);
if (location.hash === "#exchange") openExchange();
else if (!reducedMotion.matches && !turtlePreview && location.hash !== "#show") openLibrary();
// 先呈現可用的票面與控制，再初始化 WebGL。
requestAnimationFrame(() => initScene());
