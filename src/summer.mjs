import { create } from "./summer-world.mjs";
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const items = ["loyalty", "maverick", "tailcare", "gift-roulette"],
  names = ["12К", "Maverick", "TailCare", "Gift Roulette"];
const stage = $("#stage"),
  icons = all(".shortcut"),
  canvas = $("#wind"),
  c = canvas.getContext("2d");
const smooth = (x, a, b) => {
  x = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
let pageHeight = $("#top").offsetHeight,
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
const sky = img("summer/day.webp"),
  dusk = img("summer/dusk.webp");
const covers = items.map((k) => "assets/scenes/" + k + "-cover.webp"),
  images = [];
function load() {
  const index = project;
  images[index] ??= img(covers[index]);
  $("#synopsis").textContent = [
    "12К · Баллы и кэшбэк в одной программе лояльности",
    "Maverick · От кода на упаковке до выбора награды",
    "TailCare · Поиск пропавших собак и нового дома",
    "Gift Roulette · Игры и коллекция подарков",
  ][index];
  $("#open").textContent = names[index] + " ↗";
  $("#open").href =
    (window.summerBase || "") + "showcase/stories/" + items[index] + ".html";
  $("#print").style.backgroundImage = 'url("' + images[index].src + '")';
  flash = 1;
  dirty = true;
  try {
    history.replaceState({ ...history.state, summerProject: project }, "");
  } catch {}
}
load();
const ids = ["top", "works", "about", "contact"];
function go(id) {
  $("#folder").hidden = true;
  $("#play").hidden = true;
  const pos =
    typeof id === "number"
      ? id
      : ids.includes(id)
        ? $("#" + id).offsetTop / pageHeight
        : 0;
  scrollTo({ top: pos * pageHeight, behavior: reduced ? "instant" : "smooth" });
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
  project = (project + 3) % 4;
  load();
};
$("#next").onclick = () => {
  project = (project + 1) % 4;
  load();
};
$("#zoom").onclick = () => go(p > 1.45 ? 1 : 1.9);
$("#print").onclick = () => $("#open").click();
$("#pet").onclick = () => {
  kick = 1;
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
    world && p > 0.69 && p < 2.31 && world.hit(e.clientX, e.clientY)
      ? "pointer"
      : "default";
});
stage.onclick = (e) => {
  if (!world || p < 0.69 || p > 2.31) return;
  let act = world.hit(e.clientX, e.clientY);
  if (act) $("#" + act).click();
};
function tab(i) {
  all("#tabs button").forEach((el, j) => {
    el.classList.toggle("active", i === j);
    el.setAttribute("aria-pressed", i === j);
    all("#notes .paper>div")[j].hidden = i !== j;
  });
  $("#notes .paper").scrollTop = 0;
}
all("#tabs button").forEach((el, i) => (el.onclick = () => tab(i)));
tab(0);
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
  pageHeight = $("#top").offsetHeight;
  w = $("#sky").clientWidth;
  h = $("#sky").clientHeight;
  canvas.width = w;
  canvas.height = h;
  points =
    w / h < 0.85
      ? [
          [0.16, 0.47],
          [0.84, 0.47],
          [0.83, 0.77],
          [0.17, 0.77],
        ]
      : [
          [0.158, 0.546],
          [0.824, 0.516],
          [0.681, 0.756],
          [0.282, 0.765],
        ];
  icons.forEach((el, i) => {
    el.style.setProperty("--x", points[i][0] * 100 + "%");
    el.style.setProperty("--y", points[i][1] * 100 + "%");
    el.style.setProperty("--symbol", '"' + ["📁", "💾", "✉", "💿"][i] + '"');
  });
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
      world = create(stage, sky, dusk);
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
let current = -1,
  shown = "",
  msec = 0;
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) return;
  const dt = Math.max(0.001, Math.min(0.12, (now - last) / 1000));
  last = now;
  const goal = Math.max(0, scrollY / pageHeight),
    coef = 1 - Math.exp(-dt * 12);
  const moving = Math.abs(p - goal) > 0.0005;
  if (reduced || !moving) p = goal;
  else p += (goal - p) * coef;
  if (!reduced) t += dt;
  x += (px - x) * coef;
  y += (py - y) * coef;
  hi.forEach((v, i) => (hi[i] += (+(hover === i) - v) * coef));
  flash = reduced ? 0 : Math.max(0, flash - dt * 2.7);
  kick = Math.max(0, kick - dt * 0.72);
  const scene = p < 0.66 ? 0 : p < 2.31 ? 1 : p < 3.27 ? 2 : 3;
  if (current !== scene) {
    current = scene;
    ids.forEach((id, i) => {
      $('nav [data-go="' + id + '"]')?.classList.toggle("active", i === scene);
    });
    $("#home").hidden = scene !== 0;
    $("#desktop").hidden = scene < 2;
    $("#gallery").hidden = scene !== 1;
    $("#chat").hidden = scene !== 3;
    $("#notes").hidden = scene !== 2;
    $("#dayLight").hidden = scene !== 0;
    $("#player").hidden = scene !== 2;
    if (scene >= 2 && !reduced)
      $(scene === 3 ? "#chat" : "#notes").animate(
        [
          { opacity: 0, translate: "0 18px" },
          { opacity: 1, translate: "0 0" },
        ],
        { duration: 480, easing: "ease-out" },
      );
    dirty = true;
  }
  if (moving || dirty) warm = 6;
  if (
    !moving &&
    !dirty &&
    warm <= 0 &&
    (reduced ||
      (scene === 1 &&
        Math.abs(x - px) + Math.abs(y - py) < 0.003 &&
        flash === 0))
  )
    return;
  warm--;
  const evening = smooth(p, 2.52, 2.72);
  if (moving || dirty || shown !== p) {
    $("#sky").style.opacity = 1 - evening;
    stage.style.opacity = 1 - evening;
    stage.style.pointerEvents = scene >= 2 ? "none" : "auto";
    $("#dusk").style.opacity = lite ? +(scene > 1) : evening;
    $("#home").style.opacity = lite ? 1 : 1 - smooth(p, 0, 0.26);
    $("#home").inert = !lite && p > 0.23;
    $("#desktop").inert = !lite && p < 2.5;
    $("#gallery").style.opacity = lite
      ? 1
      : smooth(p, 0.66, 0.85) * (1 - smooth(p, 2.11, 2.31));
    $("#desktop").style.opacity = lite ? 1 : smooth(p, 2.5, 2.73);
    const night = smooth(p, 2.78, 3.62);
    $("#dusk").style.setProperty("--night", night);
    $("#dusk").style.backgroundPosition = 50 - night * 17 + "% center";
    $("#gallery").classList.toggle("zoomed", p > 1.45);
    $("#zoom").textContent = p > 1.45 ? "Дальше −" : "Ближе +";
    $("#print").style.width = p > 1.45 ? "min(95%,108vh)" : "";
    shown = p;
  }
  if (scene === 1 && !images[1])
    for (let i = 1; i < 4; i++) images[i] ??= img(covers[i]);
  if (world && !lite && evening < 1) {
    let cover = images[project];
    world.draw(
      p,
      t,
      x,
      y,
      hi,
      Math.sin(kick * Math.PI),
      project,
      cover.naturalWidth ? cover : null,
      names[project],
      flash,
    );
  }
  if (scene >= 2 && (now - msec > 38 || dirty)) {
    birds();
    msec = now;
  }
  dirty = false;
}
function clock() {
  $("time").textContent = new Date().toTimeString().slice(0, 5);
}
clock();
setInterval(clock, 10000);
mode();
Promise.all([sky.decode(), dusk.decode()])
  .then(init)
  .catch(() => {
    lite = true;
    mode();
  });
if (location.hash === "#services") tab(1);
if (location.hash === "#approach") tab(2);
p = scrollY / pageHeight;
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
  if (current === 1) {
    if (e.key === "ArrowRight") $("#next").click();
    if (e.key === "ArrowLeft") $("#prev").click();
  }
});
// A small two-voice loop, only started on demand.
let audio,
  beat,
  step = 0,
  track = 0,
  mixer,
  analyser;
function chirp(hz, len, vol = 0.035) {
  if (!audio || !beat) return;
  const a = audio.createOscillator(),
    g = audio.createGain(),
    now = audio.currentTime;
  a.type = "triangle";
  a.frequency.value = hz;
  a.connect(g);
  g.connect(mixer);
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(vol, now + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, now + len);
  a.start();
  a.stop(now + len);
}
$("#disc").onclick = $("#sound").onclick = () => {
  if (!audio) {
    audio = new AudioContext();
    mixer = audio.createGain();
    analyser = audio.createAnalyser();
    analyser.fftSize = 1024;
    mixer.gain.value = Number($("#volume").value) / 100;
    mixer.connect(analyser);
    analyser.connect(audio.destination);
  }
  audio.resume();
  if (beat) {
    clearInterval(beat);
    beat = null;
    audio.suspend();
  } else {
    beat = setInterval(() => {
      const n = [
        [9, 16, 24, 16, 19, 16, 12, 16, 5, 12, 19, 24, 21, 19, 16, 12],
        [12, 24, 19, 15, 12, 19, 26, 19, 10, 22, 17, 14, 12, 19, 15, 10],
        [4, 11, 16, 23, 19, 16, 11, 7, 5, 12, 19, 12, 17, 12, 21, 16],
      ][track][step % 16];
      chirp(110 * 2 ** (n / 12), 1.25);
      if (step % 4 === 0)
        chirp(
          55 *
            2 **
              ([
                [9, 7, 5, 5],
                [0, 0, 10, 7],
                [4, 4, 5, 5],
              ][track][(step % 16) / 4] /
                12),
          1.63,
          0.085,
        );
      step++;
    }, 345);
    chirp(330, 0.8);
  }
  $("#sound").classList.toggle("off", !beat);
  $("#sound").ariaLabel = beat ? "Выключить музыку" : "Включить музыку";
  $("#listen").textContent = beat ? "Ⅱ" : "▶";
  $("#disc").textContent = beat ? "Пауза" : "Музыка";
};
$("#sound").classList.add("off");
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
  ctx.fillStyle = "#fcf8de";
  ctx.fillRect(gx - 17, 199, 34, 25);
  ctx.fillStyle = "#253347";
  ctx.fillRect(gx - 14, 202, 28, 16);
  ctx.fillStyle = "#bbff65";
  for (let j of [-7, 4]) ctx.fillRect(gx + j, 206, 4, 8);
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
  if (mixer) mixer.gain.value = e.target.value / 100;
};
$("#listen").onclick = () => $("#disc").click();
function change(n) {
  track = (track + 3 + n) % 3;
  step = 0;
  $(".lcd b").textContent = ["01. Август", "02. Балкон", "03. Дворы"][track];
  if (!beat) $("#listen").click();
}
$(".deck button:first-child").onclick = () => change(-1);
$(".deck button:last-of-type").onclick = () => change(1);
const eq = $(".lcd canvas").getContext("2d"),
  samples = new Uint8Array(512);
setInterval(() => {
  if (current !== 2 || document.hidden) return;
  eq.clearRect(0, 0, 96, 44);
  if (beat) analyser.getByteFrequencyData(samples);
  for (let i = 0; i < 24; i++) {
    let n = beat && !reduced ? Math.floor(samples[i] / 24) : 1;
    for (let j = 0; j <= n; j++) {
      eq.fillStyle = j > 7 ? "#fc8f52" : j > 5 ? "#ffff95" : "#83ea77";
      eq.fillRect(i * 4, 42 - j * 4, 3, 3);
    }
  }
  let sec = Math.floor(step * 0.345);
  $(".lcd span").textContent = [Math.floor(sec / 60), sec % 60]
    .map((j) => String(j).padStart(2, "0"))
    .join(":");
}, 100);
for (const head of all("article header,.stripe,#folder header,#play header")) {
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
