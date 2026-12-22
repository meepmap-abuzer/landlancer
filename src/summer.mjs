import { flatMeadow, rooftop } from "./summer-meadow.mjs";
import Lenis from "lenis";
import "./summer-panels.mjs";
import { create } from "./summer-world.mjs";
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const demos = ["aero", "forma", "lot", "moss"];
const items = [...demos, "loyalty", "maverick", "tailcare", "gift-roulette"],
  names = [
    "Aeria",
    "FORMA",
    "LOT",
    "MOSS",
    "12К",
    "Maverick",
    "TailCare",
    "Gift Roulette",
  ];
const stage = $("#stage"),
  icons = all(".shortcut"),
  canvas = $("#wind"),
  c = canvas.getContext("2d");
const smooth = (x, a, b) => {
  x = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
let pageHeight = innerHeight,
  dirty = true,
  world,
  w,
  h,
  points,
  p = 0,
  t = 0,
  last = 0,
  px = 0,
  py = 0,
  x = 0,
  y = 0,
  hi = [0, 0, 0, 0],
  hover = -1,
  project = Number(history.state?.summerProject) || 0,
  kick = 0,
  flash = 0,
  warm = 0;
let lite =
  (location.protocol === "file:" && !window.summerFiles) ||
  reduced ||
  navigator.deviceMemory <= 2 ||
  location.search.includes("lite");
function img(src) {
  let im = new Image();
  im.onload = () => (dirty = true);
  im.src = window.summerFiles?.[src] || src;
  return im;
}
const maker = img("assets/pixel/maker-guide-stable-v6.png"),
  sky = img("summer/day.webp"),
  dusk = img("summer/dusk.webp");
const covers = items.map((k) => "summer/" + k + "-cover.webp"),
  images = [];
let warmedCovers = false;
function load() {
  const index = project;
  images[index] ??= img(covers[index]);
  $("#synopsis").textContent = [
    "Aeria · Демо · Почтовый маршрут по островам",
    "FORMA · Демо · Наушники с шумоподавлением",
    "LOT · Демо · Кофе малой обжарки",
    "MOSS · Демо · Дом у озера в Карелии",
    "12К · Баллы и кэшбэк в одной программе лояльности",
    "Maverick · От кода на упаковке до выбора награды",
    "TailCare · Поиск пропавших собак и нового дома",
    "Gift Roulette · Игры и коллекция подарков",
  ][index];
  $("#open").textContent = names[index];
  $("#open").href =
    (window.summerBase || "") +
    "showcase/" +
    (index < demos.length
      ? items[index] + "/index.html"
      : "stories/" + items[index] + ".html");
  $("#print").style.backgroundImage = 'url("' + images[index].src + '")';
  flash = 1;
  dirty = true;
  try {
    history.replaceState({ ...history.state, summerProject: project }, "");
  } catch {}
}
load();
import { createDeck, tunnel } from "./summer-audio.mjs";
const fly = tunnel($("#transfer"));
const ids = ["top", "works", "about", "contact"];
// Keep only a short tail of wheel input while the camera is moving.
// A reversal cancels that tail. Touch and keyboard retain native scrolling.
const glide = reduced
  ? null
  : new Lenis({
      lerp: 0.084,
      prevent: (el) => el.matches("textarea, input[type=range]"),
      virtualScroll(input) {
        if (input.event.type !== "wheel" || input.event.ctrlKey) return;
        const delta = input.deltaY;
        if (!delta) return;
        const pending = glide.targetScroll - glide.animatedScroll;
        const opening = glide.animatedScroll < pageHeight * 2.35;
        const limit = pageHeight * (opening ? 0.37 : 0.88);
        const target =
          (pending * delta < 0 ? 0 : pending) + delta * (opening ? 0.84 : 1);
        const bounded = Math.min(limit, Math.max(-limit, target)) - pending;
        // A zero delta makes Lenis release the native event. Keep wheel bursts
        // inside the same animation even when its pending travel is already full.
        input.deltaY = bounded || Math.sign(delta) * 0.001;
      },
    });
function go(id) {
  $("#folder").hidden = true;
  $("#play").hidden = true;
  const pos =
    typeof id === "number"
      ? id
      : document.getElementById(id)
        ? ($("#" + id).getBoundingClientRect().top + scrollY) / pageHeight
        : 0;
  const top = pos * pageHeight;
  if (glide) {
    const screens = Math.abs(scrollY - top) / pageHeight;
    glide.scrollTo(top, {
      duration: Math.min(1.45, 0.65 + screens * 0.36),
      easing: (n) => n * n * (3 - 2 * n),
    });
  } else scrollTo({ top, behavior: "instant" });
  hide();
}
function hide() {
  $("#start").hidden = true;
  $("#menu").setAttribute("aria-expanded", "false");
}
$("#menu").onclick = () => {
  $("#start").hidden = !$("#start").hidden;
  $("#menu").setAttribute("aria-expanded", !$("#start").hidden);
};
addEventListener("pointerdown", (e) => {
  if (!e.target.closest("#menu,#start")) hide();
});
all("[data-go]").forEach((el) => (el.onclick = () => go(el.dataset.go)));
$("#prev").onclick = () => {
  project = (project + items.length - 1) % items.length;
  load();
};
$("#next").onclick = () => {
  project = (project + 1) % items.length;
  load();
};
$("#zoom").onclick = () => go(p > 1.43 ? 1.14 : 1.66);
$("#print").onclick = () => $("#open").click();
$("#pet").onclick = () => {
  if (kick > 0) return;
  kick = 1;
  if (lite && !reduced)
    $("#dayLight i").animate([{ rotate: "0deg" }, { rotate: "360deg" }], {
      duration: 1250,
      easing: "ease-in-out",
    });
  chirp(720, 0.09);
  setTimeout(() => chirp(965, 0.12), 105);
};
icons.forEach((v, i) => {
  v.onpointerenter = () => (hover = i);
  v.onpointerleave = () => (hover = -1);
});
addEventListener("pointermove", (e) => {
  if (e.pointerType === "touch" || !w || !h || reduced || lite) return;
  dirty = true;
  px = (e.clientX / w) * 2 - 1;
  py = (e.clientY / h) * 2 - 1;
  stage.style.cursor =
    world && p > 1.04 && p < 2.04 && world.hit(e.clientX, e.clientY)
      ? "pointer"
      : "default";
});
const pressed = new Map();
stage.onpointerdown = (e) => {
  if (!world || e.button !== 0 || p < 1.04 || p > 1.5) return;
  const target = world.hit(e.clientX, e.clientY);
  if (!target?.startsWith("key-")) return;
  const id = Number(target.slice(4));
  pressed.set(e.pointerId, id);
  world.press(id);
  stage.setPointerCapture(e.pointerId);
  dirty = true;
};
stage.onlostpointercapture =
  stage.onpointercancel =
  stage.onpointerup =
    (e) => {
      if (!pressed.has(e.pointerId)) return;
      world.press(pressed.get(e.pointerId), false);
      pressed.delete(e.pointerId);
      dirty = true;
    };
stage.onclick = (e) => {
  if (!world || p < 1.04 || p > 2.04) return;
  let act = world.hit(e.clientX, e.clientY);
  if (act && !act.startsWith("key-")) $("#" + act).click();
};
$("textarea").oninput = (e) =>
  ($("#send").href =
    "https://t.me/LancerManager?text=" + encodeURIComponent(e.target.value));
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText("@LancerManager");
    $("#copy").textContent = "Скопировано";
  } catch {
    $("#copy").textContent = "@LancerManager";
  }
};
function size() {
  pageHeight = $("#about").offsetTop / 3;
  w = $("#sky").clientWidth;
  h = $("#sky").clientHeight;
  canvas.width = w;
  canvas.height = h;
  points =
    w / h < 0.85
      ? [
          [0.139, 0.454],
          [0.867, 0.454],
          [0.83, 0.71],
          [0.13, 0.71],
        ]
      : [
          [0.158, 0.546],
          [0.824, 0.516],
          [0.815, 0.805],
          [0.182, 0.805],
        ];
  icons.forEach((el, i) => {
    el.style.setProperty("--x", points[i][0] * 100 + "%");
    el.style.setProperty("--y", points[i][1] * 100 + "%");
    el.style.setProperty("--symbol", '"' + ["📁", "💾", "✉", "💿"][i] + '"');
  });
  if (lite || !world) flatMeadow(w, h);
  world?.resize(w, h, points);
  dirty = true;
}
function mode() {
  document.body.classList.toggle("lite", lite || !world);
  $("#quality").textContent = $("#quality").disabled
    ? "Режим без WebGL"
    : lite
      ? "Включить 3D"
      : "Облегчённый режим";
  dirty = true;
  size();
  warm = 10;
}
function init() {
  if (location.protocol === "file:" && !window.summerFiles) {
    lite = true;
    $("#quality").disabled = true;
    $("#quality").title = "Откройте Lancer.html или запустите сервер";
  }
  if (!lite && !world) {
    try {
      world = create(stage, sky, maker);
      stage.firstChild.addEventListener("webglcontextlost", () => {
        lite = true;
        mode();
      });
    } catch (error) {
      console.warn(error.stack);
      lite = true;
      $("#quality").disabled = true;
      $("#quality").title = "WebGL недоступен";
    }
  }
  mode();
}
$("#quality").onclick = () => {
  lite = !lite;
  init();
  hide();
};
addEventListener("resize", size);
function birds() {
  c.clearRect(0, 0, w, h);
  c.fillStyle = "#ffefa9";
  for (let i = 0; i < 60; i++) {
    const a = t * 0.3 + i * 8.92;
    c.globalAlpha = 0.5 + 0.45 * Math.sin(a * 2);
    c.fillRect(
      w * (0.5 + 0.48 * Math.sin(33 * i)) + 20 * Math.cos(a),
      h * (0.5 + 0.49 * Math.cos(i * 25)) + 10 * Math.sin(a),
      2,
      2,
    );
  }
  if (current === 3) {
    c.fillStyle = "#ffddb7";
    for (let i = 0; i < 140; i++) {
      c.globalAlpha = 0.5 + 0.4 * Math.cos(i + t * 2);
      c.fillRect(
        w * ((i * 0.3561) % 1),
        h * 0.63 * ((i * 0.3939) % 1),
        i % 4 ? 1 : 2,
        2,
      );
    }
    const a = (t % 10) / 2;
    if (a < 1) {
      c.globalAlpha = Math.sin(a * 3.14);
      let tail = c.createLinearGradient(
        w * (0.77 - a * 0.43),
        h * (0.04 + a * 0.3),
        w * (0.87 - a * 0.43),
        h * (-0.03 + a * 0.3),
      );
      tail.addColorStop(0, "#fffae5");
      tail.addColorStop(1, "#fffae500");
      c.strokeStyle = tail;
      c.beginPath();
      c.moveTo(w * (0.77 - a * 0.43), h * (0.04 + a * 0.3));
      c.lineTo(w * (0.87 - a * 0.43), h * (-0.03 + a * 0.3));
      c.stroke();
    }
    return;
  }
  c.globalAlpha = 0.84;
  c.strokeStyle = "#25132c";
  c.lineWidth = 1.6;
  for (let i = 0; i < 7; i++) {
    const l = ((t * 17 + w * 0.15 + i * 19) % (w + 180)) - 30,
      r = h * 0.195 + Math.sin(i * 12) * 34 + Math.sin(t * 0.51 + i) * 10,
      f = Math.sin(t * 5 + i) * 4;
    c.beginPath();
    c.moveTo(l - 6, r + f);
    c.lineTo(l, r + 2);
    c.lineTo(l + 6, r + f);
    c.stroke();
  }
}
let deck,
  preparing = false,
  current = -1,
  shown = "",
  msec = 0;
function renderDeck(offset) {
  try {
    deck ??= createDeck($("#walkman"), (direction) =>
      direction ? change(direction) : $("#listen").click(),
    );
    deck.update(
      reduced ? 0 : t,
      offset,
      x,
      y,
      track,
      step,
      !!beat,
      audio.duration,
    );
  } catch (error) {
    console.warn(error);
    deck = { update() {} };
    $("#walkman").classList.add("flat");
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) return;
  glide?.raf(now);
  const dt = Math.max(0.001, Math.min(0.068, (now - last) / 1000));
  last = now;
  const travel = Math.max(0, scrollY / pageHeight);
  const goal = Math.min(3, travel),
    coef = 1 - Math.exp(-dt * 15);
  const moving = Math.abs(p - goal) > 0.0005;
  if (reduced || !moving) p = goal;
  else if (travel > 2.65 || (p > 2.65 && travel < 1)) p = goal;
  else {
    const advance = (goal - p) * (1 - Math.exp(-dt * 11));
    const maxMove = dt * (glide?.isScrolling === "smooth" ? 2.45 : 1.75);
    p += Math.max(-maxMove, Math.min(maxMove, advance));
  }
  if (!reduced) t += dt;
  x += (px - x) * coef;
  y += (py - y) * coef;
  hi.forEach((v, i) => (hi[i] += (+(hover === i) - v) * coef));
  flash = reduced ? 0 : Math.max(0, flash - dt * 1.86);
  kick = Math.max(0, kick - dt * 0.72);
  const scene =
    p < 0.48
      ? 0
      : travel < 3
        ? 1
        : scrollY < $("#contact").offsetTop - pageHeight * 0.45
          ? 2
          : 3;
  if (current !== scene) {
    current = scene;
    ids.forEach((id, i) => {
      $('nav [data-go="' + id + '"]')?.classList.toggle("active", i === scene);
    });
    $("#home").hidden = scene !== 0;

    $("#gallery").hidden = scene !== 1;
    $("#dayLight").hidden = scene !== 0;

    dirty = true;
  }
  if (moving || dirty) warm = 6;
  if (
    !moving &&
    !dirty &&
    warm <= 0 &&
    !world?.held.size &&
    (reduced ||
      (scene === 1 &&
        p > 1.1 &&
        p < 2 &&
        Math.abs(x - px) + Math.abs(y - py) < 0.003 &&
        flash === 0))
  )
    return;
  warm--;
  const deskVisible = travel < 3;
  const fade = smooth(p, 0.04, 0.32) * (1 - smooth(p, 0.565, 0.79));
  if (!lite || !reduced) fly(fade, p, t);
  const album = $("#walkman").getBoundingClientRect();
  if (
    !deck &&
    !preparing &&
    !lite &&
    p > 1.07 &&
    p < 2 &&
    !moving &&
    !reduced &&
    "requestIdleCallback" in window
  ) {
    preparing = true;
    requestIdleCallback(() => {
      preparing = false;
      if (
        !deck &&
        !lite &&
        p > 1.07 &&
        p < 2 &&
        Math.abs(scrollY / pageHeight - p) < 0.01
      )
        renderDeck(0);
    });
  }
  if (album.top < h + 120 && album.bottom > 0 && !lite)
    renderDeck(reduced ? 0 : (album.top + album.height / 2 - h / 2) / h);
  if (moving || dirty || shown !== scrollY) {
    $("#sky").style.opacity = +(travel < 2);

    stage.style.pointerEvents = scene >= 2 ? "none" : "auto";

    $("#home").style.opacity = lite && reduced ? 1 : 1 - smooth(p, 0, 0.26);
    $("#home").inert = !(lite && reduced) && p > 0.23;
    $("#gallery").inert =
      p < (lite ? (reduced ? 0.48 : 0.74) : 1.01) || p > 2.12;
    $("#gallery").style.opacity = lite
      ? reduced
        ? 1
        : 1 - fade
      : smooth(p, 0.99, 1.12) * (1 - smooth(p, 1.9, 2.1));
    const roof = $("#profile").getBoundingClientRect().top < h + 100;
    $("#dusk").style.visibility = roof ? "visible" : "hidden";
    $("#dusk").style.opacity = +roof;
    $("#transfer").hidden = lite && reduced;

    const night = smooth(
      scrollY,
      $("#contact").offsetTop - pageHeight * 1.8,
      $("#contact").offsetTop,
    );
    $("#dusk").style.setProperty("--night", night);
    $("#dusk").style.backgroundPosition = 50 - night * 17 + "% center";
    $("#gallery").classList.toggle("zoomed", p > 1.45);
    $("#zoom").textContent = p > 1.45 ? "Дальше −" : "Ближе +";
    $("#print").style.width = p > 1.45 ? "min(95%,108vh)" : "";
    shown = scrollY;
  }
  if (scene === 1 && !warmedCovers) {
    warmedCovers = true;
    for (let i = 0; i < items.length; i++) images[i] ??= img(covers[i]);
  }
  if (
    world &&
    !lite &&
    fade < 1 &&
    deskVisible &&
    (p < 2.1 || dirty || moving || world.held.size)
  ) {
    let cover = images[project];
    world.draw(
      p,
      t,
      x,
      y,
      hi,
      reduced ? 0 : kick,
      project,
      cover.naturalWidth ? cover : null,
      names[project],
      flash,
      items.length,
      project < demos.length,
    );
  }
  if (
    scene >= 2 &&
    $("#profile").getBoundingClientRect().top < h &&
    (now - msec > 38 || dirty)
  ) {
    birds();
    msec = now;
  }
  dirty = false;
}
function clock() {
  $("time").textContent = new Date().toTimeString().slice(0, 5);
}
clock();
rooftop();
setInterval(clock, 10000);
mode();
Promise.all([sky.decode(), dusk.decode(), maker.decode()])
  .then(init)
  .catch(() => {
    lite = true;
    mode();
  });

p = Math.min(3, scrollY / pageHeight);
addEventListener("scroll", () => (dirty = true), { passive: true });
requestAnimationFrame(frame);
addEventListener("keydown", (e) => {
  if (e.target.matches("textarea,input")) return;
  if (e.key === "Escape") {
    hide();
    $("#folder").hidden = true;
    $("#play").hidden = true;
  }
  if (!$("#play").hidden) {
    if (e.key === "ArrowRight") gx += 19;
    if (e.key === "ArrowLeft") gx -= 19;
    return;
  }
  if (current === 1 && !$("#gallery").inert) {
    if (e.key === "ArrowRight") $("#next").click();
    if (e.key === "ArrowLeft") $("#prev").click();
  }
});
// A native media element keeps the music running while WebGL compiles.
const records = ["august", "balcony", "yards"].map((name) => {
  const path = "summer/" + name + ".mp3";
  return window.summerFiles?.[path] || path;
});
let beat = false,
  step = 0,
  track = 0;
const audio = new Audio();
audio.preload = "none";
audio.loop = true;
audio.volume = Number($("#volume").value) / 100;
audio.src = records[0];
function syncPlayback() {
  dirty = true;
  beat = !audio.paused && !audio.error;
  $("#sound").classList.toggle("off", !beat);
  $("#sound").ariaLabel = beat ? "Выключить музыку" : "Включить музыку";
  $("#listen").setAttribute("aria-pressed", beat);
  $("#listen").ariaLabel = beat ? "Пауза" : "Воспроизвести";
  $("#disc").textContent = beat ? "Пауза" : "Музыка";
}
function play() {
  if (!audio.volume) {
    audio.volume = 0.8;
    $("#volume").value = 80;
  }
  audio.play().catch((err) => {
    if (err.name === "AbortError") return;
    syncPlayback();
    $(".lcd span").textContent = "Ещё раз";
  });
}
audio.onplaying = audio.onpause = syncPlayback;
$("#disc").onclick = $("#sound").onclick = () =>
  audio.paused ? play() : audio.pause();
syncPlayback();
let effects;
function chirp(hz, len, vol = 0.09) {
  if (!beat || !window.AudioContext) return;
  effects ??= new AudioContext();
  const a = effects.createOscillator(),
    gain = effects.createGain(),
    now = effects.currentTime;
  a.type = "triangle";
  a.frequency.value = hz;
  a.connect(gain);
  gain.connect(effects.destination);
  gain.gain.setValueAtTime(Math.max(0.0001, audio.volume * vol), now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + len);
  a.start();
  a.stop(now + len);
}
// One minute of summer, a tiny original catch game.
const field = $("#play canvas"),
  ctx = field.getContext("2d");
let gx = 180,
  start,
  score,
  stars,
  run = 0;
$("#play button").onclick = () => ($("#play").hidden = true);
field.onpointermove = field.onpointerdown = (e) =>
  (gx = (e.offsetX / field.clientWidth) * 360);
function game(now) {
  if ($("#play").hidden) return;
  const seconds = (now - start) / 1000;
  gx = Math.max(18, Math.min(342, gx));
  ctx.fillStyle = "#101638";
  ctx.fillRect(0, 0, 360, 235);
  for (let i = 1; i < 76; i++) {
    ctx.fillStyle = i % 2 ? "#b49dff" : "#637fd3";
    ctx.fillRect((i * 37) % 360, (i * i) % 220, 1, 1);
  }
  ctx.fillStyle = "#fffdd0";
  ctx.font = "16px monospace";
  ctx.fillText("★ " + score, 12, 23);
  stars.forEach((s) => {
    const y = (seconds - s.born) * s.v;
    if (s.got || y < 0 || y > 222) return;
    if (y > 187 && y < 213 && Math.abs(gx - s.x) < 23) {
      s.got = true;
      score++;
      chirp(660 + score * 14, 0.3);
      return;
    }
    ctx.fillStyle = "#ffdd67";
    ctx.fillText("★", s.x - 7, y);
  });
  ctx.imageSmoothingEnabled = false;
  if (maker.naturalWidth) ctx.drawImage(maker, gx - 24, 190, 45, 45);
  if (seconds < 22) {
    run = requestAnimationFrame(game);
  } else {
    $("#play .status").textContent =
      "Поймано " + score + " из 32. Нажмите на поле для повтора";
    field.onclick = launch;
  }
}
function launch() {
  $("#folder").hidden = true;
  hide();
  cancelAnimationFrame(run);
  field.onclick = null;
  $("#play").hidden = false;
  $("#play .status").textContent =
    "Ловите звёзды пальцем, мышкой или стрелками";
  stars = Array.from({ length: 32 }, (_, i) => ({
    x: 18 + Math.random() * 324,
    born: i * 0.59,
    v: 82 + Math.random() * 44,
  }));
  score = 0;
  start = performance.now();
  run = requestAnimationFrame(game);
}
$("#game").onclick = launch;
$("#drafts").onclick = () => {
  hide();
  $("#play").hidden = true;
  $("#folder").hidden = false;
};
$("#folder button").onclick = () => ($("#folder").hidden = true);
$("#volume").oninput = (e) => {
  audio.volume = e.target.value / 100;
};
$("#listen").onclick = () => $("#disc").click();
function change(n) {
  dirty = true;
  track = (track + 3 + n) % 3;
  step = 0;
  $(".lcd b").textContent = ["01. Август", "02. Балкон", "03. Дворы"][track];
  audio.src = records[track];
  $(".lcd span").textContent = "00:00";
  play();
}
$(".deck button:first-child").onclick = () => change(-1);
$(".deck button:last-of-type").onclick = () => change(1);
const eq = $(".lcd canvas").getContext("2d");
setInterval(() => {
  if (document.hidden || !beat) return;
  const sec = audio.currentTime;
  const next = Math.floor(sec * 10);
  if (next === step) return;
  step = next;
  dirty = reduced || dirty;
  eq.clearRect(0, 0, 96, 44);
  const phase = (sec * [87, 76, 102][track]) / 60;
  eq.fillStyle = "#0457bb";
  for (let i = 0; i < 24; i++) {
    const height = reduced
      ? 1
      : Math.round(
          (3 + Math.sin(i * 0.65 + phase * 6) + 3 * (1 - ((phase * 2) % 1))) *
            audio.volume,
        );
    for (let j = 0; j < height; j++) eq.fillRect(i * 4, 42 - j * 4, 3, 3);
  }
  $(".lcd span").textContent = [Math.floor(sec / 60), Math.floor(sec % 60)]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}, 100);
for (const head of all("#folder header,#play header")) {
  const item = head.parentElement;
  let start;
  head.onpointerdown = (e) => {
    if (e.target.closest("button")) return;
    head.setPointerCapture(e.pointerId);
    const bounds = item.getBoundingClientRect();
    start = [e.clientX, e.clientY, bounds.left, bounds.top];
  };
  head.onpointermove = (e) => {
    if (!start || !head.hasPointerCapture(e.pointerId)) return;
    const [x0, y0, left, top] = start;
    const x1 = Math.max(
      0,
      Math.min(w - item.offsetWidth, left + e.clientX - x0),
    );
    const y1 = Math.max(
      0,
      Math.min(h - item.offsetHeight, top + e.clientY - y0),
    );
    item.style.setProperty(
      "--shift",
      x1 -
        left +
        (item.offX || 0) +
        "px," +
        (y1 - top + (item.offY || 0)) +
        "px",
    );
  };
  head.onlostpointercapture = () => {
    const v = item.style.getPropertyValue("--shift").split(",");
    item.offX = parseFloat(v[0]) || 0;
    item.offY = parseFloat(v[1]) || 0;
  };
  addEventListener("resize", () => {
    item.style.removeProperty("--shift");
    item.offX = item.offY = 0;
  });
}
