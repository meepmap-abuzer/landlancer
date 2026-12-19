const done = [false, false, false],
  chapters = [...document.querySelectorAll("section")],
  actions = chapters.slice(0, 3).map((s) => s.querySelector("button"));
const reducedFlight = matchMedia("(prefers-reduced-motion: reduce)").matches;
function jump(i) {
  window.scrollTo({
    top:
      i < 0
        ? 0
        : chapters[i].offsetHeight / 2 +
          chapters[i].getBoundingClientRect().top +
          scrollY -
          innerHeight / 2,
    behavior: reducedFlight ? "instant" : "smooth",
  });
}
function record() {
  const n = done.filter(Boolean).length;
  logbook.textContent =
    n === 3
      ? "Письмо доставлено. В ответ звёздочёты прислали координаты нового маршрута. Три печати в журнале — рейс завершён."
      : "Печатей в журнале — " +
        n +
        " из 3. Вернитесь за пропущенными отметками, чтобы закончить рейс.";
  document.querySelector(".end strong").textContent = done
    .map((v) => (v ? "✦" : "✧"))
    .join("　");
  finish.textContent =
    n === 3 ? "Пролететь ещё раз ↺" : "К следующей отметке ↑";
  finish.onclick = () => {
    if (n < 3) return jump(done.indexOf(false));
    done.fill(false);
    actions.forEach((b, j) => {
      b.textContent = b.dataset.title;
      b.setAttribute("aria-pressed", "false");
    });
    record();
    jump(-1);
  };
}
actions.forEach((b, i) => {
  b.dataset.title = b.textContent;
  b.onclick = () => {
    if (done[i]) return jump(i + 1);
    done[i] = true;
    b.textContent = [
      "Маяк горит · дальше ↓",
      "Есть ветер · дальше ↓",
      "Письмо доставлено ↓",
    ][i];
    b.setAttribute("aria-pressed", "true");
    record();
  };
});
record();
function explore(state) {
  free = state;
  document.body.classList.toggle("free", free);
  document.body.classList.remove("flying");
  tour.textContent = free ? "К полёту ↙" : "Карта ⤢";
  leave.textContent = free ? "Выйти из карты" : "Начать полёт ↓";
  reset.onclick();
}
tour.onclick = () => explore(!free);
leave.onclick = () => (free ? explore(false) : jump(0));
pins.forEach(
  (b, i) =>
    (b.onclick = () => {
      if (!free) explore(true);
      select(i);
    }),
);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && free) explore(false);
});
const beam = group(tower, 0, 3.1, 0);
const cone = mesh(
  beam,
  new T.ConeGeometry(1.05, 6, 24),
  new T.MeshBasicMaterial({
    color: 0xffe57a,
    transparent: true,
    opacity: 0.43,
    depthWrite: false,
  }),
  3,
  0,
  0,
);
cone.rotation.z = Math.PI / 2;
const birds = Array.from({ length: 11 }, () => {
  let p = group(scene);
  for (let s of [-1, 1]) box(p, 0x243b59, 0.29, 0.045, 0.093, s * 0.135, 0, 0);
  return p;
});
const constellation = group(dome, 0, 3.5, 0);
const path = [
  [-2, 0.7],
  [-1.2, 0.35],
  [-0.4, 0.53],
  [0, 0],
  [0.5, 0.5],
  [1, 0.54],
  [1.75, 1],
].map(([x, y]) => new T.Vector3(x, y, 0));
for (let pt of path)
  ball(
    constellation,
    new T.MeshBasicMaterial({ color: 0xffe389 }),
    0.09,
    pt.x,
    pt.y,
    0,
  );
constellation.add(
  new T.Line(
    new T.BufferGeometry().setFromPoints(path),
    new T.LineBasicMaterial({ color: 0xfff0ac }),
  ),
);
const smoke = [];
for (const p of isles)
  for (let i = 0; i < 5; i++) {
    let puff = mesh(
      p,
      new T.IcosahedronGeometry(0.1),
      new T.MeshBasicMaterial({ color: 0xffffff, transparent: true }),
    );
    smoke.push(puff);
  }
let progress = 0,
  smoothTrip = 0;
function measureTrip() {
  progress =
    (scrollY + innerHeight * 0.5 - journey.offsetTop) /
      chapters[0].offsetHeight +
    0.5;
}
addEventListener("scroll", measureTrip);
addEventListener("resize", measureTrip);
measureTrip();
function fly(t, ease) {
  drops.forEach((v, j) => {
    if (j % 23 < 7) v.scale.y = 1 + 0.09 * Math.sin(t * 5 + j);
    else {
      let a = (t * 0.9 + j * 0.217) % 1;
      v.position.y = -1.42 - a * 1.7;
      v.scale.setScalar(1 - a);
    }
  });
  if (!renderer)
    fallbackFx.forEach((v, i) => {
      v.hidden = !done[i];
      v.style.left = w / 2 + (coords[i][0] + x) * u * z + "px";
      v.style.top =
        h / 2 + (coords[i][1] + y - [3.1, 2.4, 3.55][i]) * u * z + "px";
    });
  smoothTrip += (progress - smoothTrip) * ease;
  const s = free ? 0 : Math.min(4, Math.max(0, smoothTrip));
  const phone = mobile || w < 721,
    night = Math.min(1, Math.max(0, s - 1.85));
  document.body.classList.toggle("flying", s > 0.36);
  view.style.setProperty("--night", night);
  if (!free && s > 0) {
    const focus = coords.map(([a, b], i) => [
      -a + (phone ? 0 : (((i === 1 ? -1 : 1) * w) / u) * 0.123),
      -b - (phone ? 1.52 : -0.56),
      phone ? 1.23 : 1.47,
    ]);
    const stops = [[0, 0, 1], ...focus, [0, 0, 0.87]],
      j = Math.min(3, Math.floor(s)),
      f = Math.min(1, Math.max(0, (s - j - 0.12) / 0.76)),
      k = f * f * (3 - 2 * f);
    [tx, ty, target] = stops[j].map((v, i) => v + (stops[j + 1][i] - v) * k);
  }
  if (!free && !s) {
    tx = ty = 0;
    target = 1;
  }
  light.intensity = 2.4 - night * 1.6;
  beam.visible = done[0];
  beam.scale.x += ((done[0] ? 1 : 0.01) - beam.scale.x) * ease;
  beam.rotation.y = t * 1.8;
  constellation.visible = done[2];
  constellation.scale.setScalar(
    constellation.scale.x +
      ((done[2] ? 1 : 0.01) - constellation.scale.x) * ease,
  );
  air.position.set(
    free
      ? 3 + Math.sin(t * 0.27)
      : -x + (phone ? 2.45 : 3.98) + 0.32 * Math.cos(t * 0.43),
    y / 0.864 + 1.6 + Math.cos(t * 0.75) * 0.57,
    1.5,
  );
  birds.forEach((p, i) => {
    p.position.set(
      ((t * 1.55 + i * 0.85) % 23) - 11,
      -0.5 + Math.sin(t * 0.53 + i * 0.27) * 1.3 + i * 0.21,
      3,
    );
    p.children.forEach(
      (wing, j) =>
        (wing.rotation.z = Math.sin(t * 7 + i) * 0.59 * (j ? 1 : -1)),
    );
  });
  clouds.forEach((g, i) => {
    g.userData.x ??= g.position.x;
    g.position.x = g.userData.x + 2 * Math.sin(t * 0.18 + i);
    g.children.forEach((m) => m.material.color.setScalar(1 - 0.72 * night));
  });
  smoke.forEach((m, i) => {
    let r = (t * 0.46 + i * 0.2) % 1;
    m.position.set(1.15 + 0.45 * r, 1.2 + r * 1.4, 0.65);
    m.material.opacity = 0.65 * (1 - r);
    m.scale.setScalar(1 + r * 1.4);
  });
}
const drops = [];
for (const island of [tower, dome]) {
  const river = box(island, 0x6adefc, 0.45, 0.05, 1.3, -0.74, 0.06, 1.66);
  river.rotation.y = -0.09;
  for (let j = 0; j < 7; j++) {
    let stripe = box(
      island,
      new T.MeshBasicMaterial({
        color: j % 3 === 0 ? 0xcffaff : 0x44c6eb,
        transparent: true,
        opacity: 0.83,
      }),
      0.07,
      1.6,
      0.1,
      -1.03 + j * 0.065,
      -0.77,
      2.32,
    );
    drops.push(stripe);
  }
  for (let j = 0; j < 16; j++)
    drops.push(
      mesh(
        island,
        new T.IcosahedronGeometry(0.049),
        0xc4f4ff,
        -1.06 + rnd() * 0.54,
        -1.6,
        2.36,
      ),
    );
}
const fallbackFx = pins.map((_, i) => {
  const el = document.createElement("span");
  el.className = "fx fx" + i;
  el.textContent = ["", "≋", "✦ · ✧ · ✦"][i];
  if (!renderer) stage.append(el);
  return el;
});
// Bake static triangles into one coloured buffer per island, in island space.
function bake(root, skip) {
  const vertices = [],
    colors = [],
    normals = [],
    parts = [];
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert();
  function collect(node) {
    if (skip.includes(node)) return;
    if (node.isMesh && !node.material.transparent) {
      const g = node.geometry.index
        ? node.geometry.toNonIndexed()
        : node.geometry.clone();
      g.applyMatrix4(
        new T.Matrix4().multiplyMatrices(inverse, node.matrixWorld),
      );
      const { position, normal } = g.attributes;
      for (let i = 0; i < position.count; i++) {
        vertices.push(position.getX(i), position.getY(i), position.getZ(i));
        normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
        colors.push(...node.material.color.toArray());
      }
      parts.push(node);
      g.dispose();
    }
    node.children.forEach(collect);
  }
  collect(root);
  for (const m of parts) {
    m.removeFromParent();
    m.geometry.dispose();
    m.material.dispose();
  }
  const g = new T.BufferGeometry();
  for (const [name, array] of Object.entries({
    position: vertices,
    normal: normals,
    color: colors,
  }))
    g.setAttribute(name, new T.Float32BufferAttribute(array, 3));
  mesh(root, g, new T.MeshStandardMaterial({ vertexColors: true }));
}
if (renderer) {
  isles.forEach((p) => bake(p, [scope, blades, beam, constellation, ...drops]));
  bake(blades, []);
  bake(air, []);
  clouds.forEach((g) => bake(g, []));
}
