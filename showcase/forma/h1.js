camera.position.z = 20;
let root = group(scene),
  coat = new T.MeshStandardMaterial({ roughness: 0.36, metalness: 0.18 }),
  soft = new T.MeshStandardMaterial({ roughness: 0.84 }),
  dark = 0x202126,
  metal = 0xa9adb3;
function arc(r, thickness, color, flat) {
  let a = mesh(
    root,
    new T.TorusGeometry(r, thickness, 32, 100, Math.PI),
    color,
    0,
    0.52,
    0,
  );
  a.scale.z = flat;
}
arc(2.26, 0.105, coat, 4.7);
arc(2.11, 0.16, soft, 2.95);
const layers = [];
for (let sign of [-1, 1]) {
  const g = group(root, sign * 2.18, -0.15, 0);
  g.rotation.z = -sign * 0.08;
  cyl(g, metal, 0.1, 0.1, 1.3, 0, 0.12, 0);
  cyl(g, coat, 0.17, 0.17, 0.83, sign * 0.08, 0.32, 0).scale.z = 2.9;
  const cup = group(root, 1.88 * sign, -1.23, 0);
  cup.rotation.z = sign * 0.23;
  cup.rotation.y = (Math.PI / 2) * sign;
  function ring(r, z, c, d) {
    let m = mesh(cup, new T.TorusGeometry(r, d, 32, 80), c, 0, 0, z);
    m.scale.y = 1.19;
  }
  function disk(r, z, c, depth) {
    let m = cyl(cup, c, r, r, depth, 0, 0, z, 80);
    m.rotation.x = Math.PI / 2;
    m.scale.z = 1.19;
  }
  layers.push(cup);
  ring(0.78, -0.42, soft, 0.334);
  disk(0.74, -0.23, dark, 0.09);
  disk(1.055, -0.07, dark, 0.09);
  disk(1.07, 0.06, coat, 0.2);
  ring(0.89, 0.14, coat, 0.18);
  disk(0.9, 0.26, coat, 0.12);
  ring(0.77, 0.32, dark, 0.014);
  disk(0.756, 0.327, coat, 0.02);
  for (let j = -1; j <= 1; j++)
    box(
      cup,
      dark,
      0.048,
      0.44 - Math.abs(j) * 0.16,
      0.024,
      j * 0.11,
      0,
      0.34,
    ).rotation.z = -0.22;
  for (let j = 0; j < 12; j++) {
    let a = j * 0.05 - 0.3;
    ball(cup, dark, 0.019, Math.sin(a) * 0.94, -1.117 * Math.cos(a), 0.31);
  }
  box(cup, metal, 0.32, 0.068, 0.12, 0.02, -1.27, 0.063);
}
let angle = -0.78,
  rot = angle,
  last,
  choice,
  still = new Image();
if (!renderer) {
  still.alt = "Наушники FORMA H1";
  stage.prepend(still);
  hint.textContent = "ВЫБЕРИТЕ ЦВЕТ";
}
let buttons = [...document.querySelectorAll("nav button")];
function select(i) {
  choice = i;
  const pack = document.querySelector(".pack img");
  if (pack) {
    pack.src = i + ".webp";
    cart.textContent = buttons[i].ariaLabel + " · 19 900 ₽";
  }
  coat.color.set(buttons[i].style.getPropertyValue("--tone"));
  soft.color.copy(coat.color).multiplyScalar(0.47);
  buttons.forEach((b, j) => b.setAttribute("aria-pressed", j === i));
  if (!renderer) still.src = i + ".webp";
}
buttons.forEach((b, i) => (b.onclick = () => select(i)));
select(0);
const dialog = document.querySelector("dialog");
buy.onclick = () => {
  dialog.querySelector("p").textContent =
    buttons[choice].ariaLabel + " · 1 шт. · 19 900 ₽";
  dialog.showModal();
};
stage.onpointerdown = (e) => {
  if (e.target.tagName === "CANVAS") {
    last = e.x;
    stage.setPointerCapture(e.pointerId);
  }
};
stage.onpointermove = (e) => {
  if (last != null) {
    angle += (e.x - last) * 0.012;
    last = e.x;
  }
};
stage.onlostpointercapture = () => (last = null);
run(
  (w, h) => {
    let r = Math.max(4.5, (3.8 * h) / w);
    Object.assign(camera, {
      top: r * 0.91,
      bottom: -r * 1.09,
      left: (-r * w) / h,
      right: (r * w) / h,
    });
  },
  (t, ease) => {
    const scroll = Math.max(
      0,
      Math.min(1, -parts.getBoundingClientRect().top / stage.clientHeight),
    );
    stage.style.setProperty("--s", scroll);
    stage.querySelector("footer").inert = scroll > 0.5;
    layers.forEach((cup) =>
      cup.children.forEach((m, j) => {
        m.userData.start ??= m.position.z;
        m.position.z =
          m.userData.start +
          scroll *
            (j === 0
              ? -0.92
              : j === 1
                ? -0.53
                : j === 2
                  ? -0.15
                  : j <= 5
                    ? 0.24
                    : 0.98);
      }),
    );
    rot += (angle - rot) * ease;
    root.rotation.set(
      0.18,
      rot + Math.sin(0.61 * t) * 0.095 + scroll * 0.46,
      -0.24 + scroll * 0.24,
    );
    root.position.y = 0.12 * Math.sin(1.5 * t) + scroll * 0.59;
    root.scale.setScalar(1 - 0.17 * scroll);
  },
);
