let spin = 0.52;
let free = false;
const pins = [...stage.querySelectorAll("button")],
  info = document.querySelector("aside"),
  isles = [],
  red = 0xe34a25,
  cream = 0xffefc6,
  wood = 0x613b35,
  blue = 0x185578;
let seed = 9,
  rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
camera.position.set(0, 14, 24);
camera.lookAt(0, 0, 0);
camera.updateMatrixWorld();
for (let i = 0; i < 3; i++) {
  let p = group(scene);
  isles.push(p);
  cyl(p, 0x755356, 2.43, 0.5, 2.1, 0, -1.23, 0, 12);
  cyl(p, 0x8dbd49, 2.45, 2.38, 0.36, 0, -0.17, 0, 12);
  cyl(p, 0xeccd80, 1.38, 1.4, 0.05, 0, 0.01, 0, 16);
  for (let j = 0; j < 24; j++) {
    let a = (j * Math.PI) / 12,
      x = Math.sin(a) * 2,
      z = Math.cos(a) * 2;
    let rock = mesh(
      p,
      new T.DodecahedronGeometry(0.42 + rnd() * 0.37),
      [0x79535a, 0x956858, 0x594459][j % 3],
      x,
      -0.71,
      z,
    );
    rock.scale.y = 1 + rnd() * 1.25;
    if (j < 3 || j > 21 || j % 5 === 0) continue;
    let h = 0.42 + rnd() * 1.28;
    cyl(p, wood, 0.06, 0.085, 0.38, x, 0.17, z);
    for (let k = 0; k < 2; k++)
      cyl(
        p,
        [0x087564, 0x219457, 0x456f4f][j % 3],
        0,
        h * (0.27 - 0.05 * k),
        h * 0.67,
        x,
        0.26 + h * (0.27 + 0.29 * k),
        z,
        7,
      );
  }
  for (let k of [-1, 1]) {
    let home = group(p, k * 1.04, 0.02, 0.78);
    home.rotation.y = k * 0.45;
    box(home, cream, 0.67, 0.59, 0.65, 0, 0.3, 0);
    cyl(home, red, 0.02, 0.65, 0.55, 0, 0.86, 0, 4).rotation.y = Math.PI / 4;
    box(home, wood, 0.19, 0.39, 0.04, 0, 0.2, 0.33);
    box(home, wood, 0.13, 0.36, 0.15, 0.22, 1, 0);
  }
  for (let j = 0; j < 6; j++)
    box(p, wood, 0.59, 0.07, 0.19, 0, 0.058, 1.2 + j * 0.25);
  for (let j = 0; j < 24; j++) {
    let a = rnd() * 6.28;
    mesh(
      p,
      new T.IcosahedronGeometry(0.06),
      j % 2 ? 0xffcf14 : cream,
      Math.sin(a) * 1.62,
      0.08,
      Math.cos(a) * 1.62,
    );
  }
}
const [tower, mill, dome] = isles;
for (let j = 0; j < 5; j++)
  cyl(
    tower,
    j % 2 ? red : cream,
    0.72 - (j + 1) * 0.067,
    0.72 - j * 0.067,
    0.53,
    0,
    0.27 + j * 0.53,
    0,
    12,
  );
cyl(tower, blue, 0.74, 0.64, 0.19, 0, 2.72, 0);
cyl(tower, 0xffbc38, 0.41, 0.41, 0.64, 0, 3.1, 0);
cyl(tower, red, 0.03, 0.69, 0.59, 0, 3.7, 0);
for (let i = 0; i < 6; i++)
  cyl(
    tower,
    wood,
    0.038,
    0.038,
    0.75,
    0.43 * Math.sin(i * 1.047),
    3.1,
    0.43 * Math.cos(i * 1.047),
  );
cyl(mill, cream, 0.64, 1, 2.1, 0, 1.06, 0, 10);
cyl(mill, red, 0, 1, 1.2, 0, 2.7, 0, 10);
box(mill, wood, 0.48, 1, 0.26, 0, 0.55, 0.88);
const blades = group(mill, 0, 2.25, 1.06);
for (let j = 0; j < 4; j++) {
  let g = group(blades);
  g.rotation.z = (j * Math.PI) / 2;
  box(g, wood, 0.084, 1.8, 0.11, 0, 0.9, 0);
  box(g, cream, 0.38, 1.25, 0.04, 0.2, 1.12, 0);
}
ball(blades, red, 0.21);
cyl(dome, cream, 1, 1.08, 1.49, 0, 0.78, 0, 16);
ball(dome, blue, 1.02, 0, 1.5, 0);
cyl(dome, wood, 1.16, 1.16, 0.19, 0, 1.5, 0);
const scope = group(dome, 0, 1.65, 0);
scope.rotation.z = -1.05;
scope.rotation.x = 0.45;
cyl(scope, 0xdd8b25, 0.32, 0.2, 1.9, 0, 1.24, 0);
cyl(scope, blue, 0.36, 0.36, 0.23, 0, 2.21, 0);
for (let j = -2; j < 3; j++)
  box(
    dome,
    blue,
    0.18,
    0.56,
    0.14,
    Math.sin(j * 0.55),
    0.87,
    Math.cos(j * 0.55),
  ).rotation.y = j * 0.55;
const clouds = [];
for (let j = 0; j < 23; j++) {
  let g = group(scene, rnd() * 36 - 18, rnd() * 15 - 10, -9 - rnd() * 5);
  clouds.push(g);
  for (let k = -2; k <= 2; k++)
    mesh(
      g,
      new T.SphereGeometry(0.48 + rnd() * 0.6, 14, 10),
      0xffffff,
      k * 0.68,
      0,
      0,
    ).scale.y = 0.65;
}
const air = group(scene);
ball(air, red, 0.59, 0, 1, 0).scale.y = 1.19;
cyl(air, cream, 0.56, 0.56, 0.22, 0, 0.88, 0);
cyl(air, wood, 0.21, 0.17, 0.29, 0, 0, 0);
for (let x of [-0.16, 0.16]) cyl(air, wood, 0.016, 0.016, 0.51, x, 0.32, 0);
let w,
  h,
  u,
  x = 0,
  y = 0,
  z = 1,
  target = 1,
  tx = 0,
  ty = 0,
  idx = -1,
  mobile,
  coords;
const poster = new Image();
if (!renderer) {
  poster.alt = "Воздушные острова";
  stage.prepend(poster);
}
function select(i) {
  idx = i;
  info.hidden = false;
  info.querySelector("b").textContent = "0" + (i + 1) + " / 03";
  info.querySelector("h2").textContent = pins[i].textContent;
  info.querySelector("p").textContent = [
    "На краю облачного моря смотритель зажигает янтарный огонь. По нему почтовые аэростаты находят путь к мельнице.",
    "Здесь ловят западный ветер. Когда лопасти делают полный круг, к обсерватории уходит ещё одно письмо с прогнозом.",
    "Латунная труба смотрит в просвет между облаками. Каждую ночь звёздочёты уточняют маршрут полёта к маяку.",
  ][i];
  target = mobile ? 1.54 : 1.85;
  tx = -coords[i][0] + (mobile ? 0 : 1.8);
  ty = -coords[i][1] - (mobile ? 1.91 : 0.6);
}
pins.forEach((b, i) => (b.onclick = () => select(i)));
next.onclick = () => select((idx + 1) % 3);
reset.onclick = closeInfo.onclick = () => {
  info.hidden = true;
  idx = -1;
  tx = ty = 0;
  target = 1;
};
const zoom = (f) => {
  target = Math.max(0.65, Math.min(4, target * f));
};
minus.onclick = () => zoom(0.8);
plus.onclick = () => zoom(1.25);
stage.onwheel = (e) => {
  if (!free) return;
  e.preventDefault();
  zoom(Math.exp(-e.deltaY * 0.0012));
};
let touches = new Map(),
  moved = 0;
const distance = () => {
  let [a, b] = touches.values();
  return Math.hypot(a.x - b.x, a.y - b.y);
};
stage.onpointerdown = (e) => {
  if (!free || e.target.closest("button")) return;
  stage.setPointerCapture(e.pointerId);
  touches.set(e.pointerId, e);
  moved = 0;
};
stage.onpointermove = (e) => {
  let old = touches.get(e.pointerId);
  if (!old) return;
  let d = touches.size === 2 ? distance() : 0;
  touches.set(e.pointerId, e);
  if (d) {
    zoom(distance() / d);
    moved = 100;
    return;
  }
  let dx = e.x - old.x,
    dy = e.y - old.y;
  moved += Math.abs(dx) + Math.abs(dy);
  tx += dx / (u * z);
  ty += dy / (u * z);
};
stage.onpointercancel = (e) => touches.delete(e.pointerId);
stage.onpointerup = (e) => {
  if (!touches.delete(e.pointerId) || moved > 5) return;
  coords.forEach(([a, b], i) => {
    if (
      Math.hypot((e.x - w / 2) / u / z - x - a, (e.y - h / 2) / u / z - y - b) <
      2.56
    )
      select(i);
  });
};
run(
  (width, height) => {
    w = width;
    h = height;
    mobile = w / h < 0.96;
    u = mobile ? Math.min(w / 9, h / 22) : Math.min(w / 20, h / 12);
    coords = mobile
      ? [
          [-1.43, -5.85],
          [1.35, 0.2],
          [-1.37, 6.17],
        ]
      : [
          [-6.3, 0.96],
          [0, -1],
          [6.3, 1.1],
        ];
    if (!renderer) {
      poster.src = mobile ? "portrait.webp" : "map.webp";
      poster.style.width = u * (mobile ? 9 : 20) + "px";
      poster.style.height = u * (mobile ? 22 : 12) + "px";
    }
    if (free) reset.onclick();
  },
  (t, ease, dt) => {
    if (typeof fly !== "function") return;
    fly(t, ease);
    x += (tx - x) * ease;
    y += (ty - y) * ease;
    z += (target - z) * ease;
    let a = w / (2 * u * z),
      b = h / (2 * u * z);
    const limit = (v, d) => Math.min(d, Math.max(-d, v));
    tx = limit(tx, mobile ? 2.5 : 7);
    ty = limit(ty, mobile ? 8.3 : 3);
    Object.assign(camera, {
      left: -a - x,
      right: a - x,
      top: b + y,
      bottom: -b + y,
    });
    camera.updateProjectionMatrix();
    if (!renderer) {
      poster.style.left = w / 2 - poster.width / 2 + x * u * z + "px";
      poster.style.top = h / 2 - poster.height / 2 + y * u * z + "px";
      poster.style.transform = "scale(" + z + ")";
    }
    spin += ((done[1] ? 3.35 : 0.52) - spin) * ease * 0.65;
    blades.rotation.z += spin * dt;
    scope.rotation.z +=
      ((done[2] ? -0.44 : -1.05 + Math.sin(t * 0.6) * 0.16) -
        scope.rotation.z) *
      ease;

    isles.forEach((p, i) => {
      let [a, b] = coords[i];
      b += 0.08 * Math.sin(t + i);
      p.position.set(a, -b / 0.864, 0);
      pins[i].style.left = w / 2 + (a + x) * u * z + "px";
      pins[i].style.top = h / 2 + (coords[i][1] + y + 1.6) * u * z + "px";
    });
  },
);
