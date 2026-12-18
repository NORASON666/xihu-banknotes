const gallery = document.querySelector(".gallery");
const track = document.querySelector(".track");
const slides = [...track.children];
const markers = document.querySelector(".markers");
const buttons = [...markers.querySelectorAll("button")];
const play = document.querySelector(".play");
const playIcon = document.querySelector(".play-icon");
const playLabel = document.querySelector(".play-label");
const counter = document.querySelector(".counter");
const status = document.querySelector("[role=status]");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const duration = 9000;
let current = 0;
let playing = !reducedMotion.matches;
let playbackTimer;
let settleTimer;
let lastScroll = 0;

function schedule() {
  clearTimeout(playbackTimer);
  delete markers.dataset.playing;
  if (!playing || document.hidden) return;
  // 重新進場時，讓進度條與計時器同時歸零。
  void markers.offsetWidth;
  markers.dataset.playing = "";
  playbackTimer = setTimeout(() => show(current + 1), duration);
}

function update(index, announce = false) {
  current = index;
  slides.forEach((slide, position) => {
    const active = position === current;
    slide.classList.toggle("is-current", active);
    slide.inert = !active;
    if (active) buttons[position].setAttribute("aria-current", "true");
    else buttons[position].removeAttribute("aria-current");
  });
  counter.textContent = `${String(current + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
  if (announce) status.textContent = `第 ${current + 1} 張，共 ${slides.length} 張。${slides[current].dataset.name}`;
  schedule();
}

function show(index, announce = false) {
  const next = (index + slides.length) % slides.length;
  track.scrollLeft = slides[next].offsetLeft;
  lastScroll = track.scrollLeft;
  update(next, announce);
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
buttons.forEach((button, index) => button.addEventListener("click", () => browse(index)));
gallery.addEventListener("focusin", ({ target }) => {
  if (target.matches(":focus-visible") && target !== play) setPlayback(false);
});
track.addEventListener("pointerdown", () => setPlayback(false), { passive: true });

function settleScroll() {
  const index = Math.round(track.scrollLeft / track.clientWidth);
  if (slides[index] && index !== current) update(index, !playing);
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
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.target.closest("a, button")) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    browse(current + (event.key === "ArrowRight" ? 1 : -1));
  }
});
document.addEventListener("visibilitychange", schedule);
reducedMotion.addEventListener("change", ({ matches }) => {
  if (matches) setPlayback(false);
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
markers.style.setProperty("--duration", `${duration}ms`);
document.querySelector(".toolbar").hidden = false;
update(0);
setPlayback(playing);
