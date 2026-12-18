import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
const env = new T.PMREMGenerator(renderer).fromScene(
  new RoomEnvironment(),
  0.04,
).texture;
const blue = 0x143cff,
  ivory = 0xe9e6da,
  dark = 0x252631,
  grey = 0xaaa99f;
const chrome = new T.MeshStandardMaterial({
  color: 0xffffff,
  metalness: 1,
  roughness: 0.14,
});
const materials = new Map();
function mat(c) {
  if (c.isMaterial) return c;
  if (!materials.has(c))
    materials.set(
      c,
      new T.MeshStandardMaterial({
        color: c,
        roughness: c === blue ? 0.24 : 0.58,
      }),
    );
  return materials.get(c);
}
function put(p, o, x = 0, y = 0, z = 0) {
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
function group(p, ...xyz) {
  return put(p, new T.Group(), ...xyz);
}
function mesh(p, g, c, ...xyz) {
  return put(p, new T.Mesh(g, mat(c)), ...xyz);
}
function box(p, c, w, h, d, x, y, z, r = 0.04) {
  return mesh(p, new RoundedBoxGeometry(w, h, d, 3, r), c, x, y, z);
}
function paint(w, h, draw) {
  const a = document.createElement('canvas');
  a.width = w;
  a.height = h;
  draw(a.getContext('2d'));
  const t = new T.CanvasTexture(a);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return new T.MeshBasicMaterial({
    map: t,
    transparent: true,
    depthWrite: false,
  });
}
function panel(p, c, w, h, ...xyz) {
  return mesh(p, new T.PlaneGeometry(w, h), c, ...xyz);
}
const shade = paint(256, 256, (c) => {
  const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, '#1c1932bf');
  g.addColorStop(0.52, '#211d3644');
  g.addColorStop(1, '#231d4100');
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 256);
});
function shadow(p, w, d, x, z, alpha = 1, y = 0) {
  const m = shade.clone();
  m.opacity = alpha;
  panel(p, m, w, d, x, y, z).rotation.x = -Math.PI / 2;
}
function cord(p, c, points, r) {
  const path = new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a)));
  return mesh(p, new T.TubeGeometry(path, 100, r, 12), c);
}
function textLabel(p, str, w, h, x, y, z, color = '#14151d') {
  return panel(
    p,
    paint(512, 128, (c) => {
      c.fillStyle = color;
      c.font = 'bold 100px monospace';
      c.textAlign = 'center';
      c.fillText(str, 256, 100, 500);
    }),
    w,
    h,
    x,
    y,
    z,
  );
}
function face(blink) {
  return paint(768, 600, (c) => {
    const g = c.createRadialGradient(380, 310, 25, 380, 310, 470);
    g.addColorStop(0, '#426cff');
    g.addColorStop(0.68, '#173eff');
    g.addColorStop(1, '#04126b');
    c.fillStyle = g;
    c.fillRect(0, 0, 768, 600);
    c.fillStyle = '#edffff';
    c.shadowColor = '#88caff';
    c.shadowBlur = 22;
    for (const x of [278, 440])
      c.fillRect(x, blink ? 256 : 157, 50, blink ? 20 : 118);
    for (const [x, y, w, h] of [
      [230, 322, 37, 48],
      [267, 370, 44, 36],
      [311, 406, 146, 36],
      [457, 370, 44, 36],
      [501, 322, 37, 48],
    ])
      c.fillRect(x, y, w, h);
    c.shadowBlur = 0;
    c.fillStyle = '#00125544';
    for (let j = 0; j < 600; j += 5) c.fillRect(0, j, 768, 1.6);
    const shine = c.createLinearGradient(0, 0, 180, 400);
    shine.addColorStop(0, '#ffffff60');
    shine.addColorStop(0.62, '#ffffff00');
    c.fillStyle = shine;
    c.fillRect(0, 0, 768, 600);
  });
}
function cursor(p) {
  const a = group(p, -3.04, 3.55, 1.35);
  const shape = new T.Shape(
    [
      [-0.52, 0.88],
      [0.67, 0.02],
      [0.2, -0.04],
      [0.52, -0.65],
      [0.19, -0.82],
      [-0.12, -0.2],
      [-0.5, 0.14 - 0.7],
    ].map((v) => new T.Vector2(...v)),
  );
  const arrow = mesh(
    a,
    new T.ExtrudeGeometry(shape, {
      depth: 0.26,
      bevelThickness: 0.045,
      bevelSize: 0.04,
      bevelSegments: 5,
    }),
    blue,
  );
  arrow.rotation.y = -0.42;
  arrow.rotation.z = 0.14;
  return a;
}
function spark(p, x, y, z, size) {
  const a = group(p, x, y, z);
  const curve = [];
  for (let i = 0; i <= 40; i++) {
    const v = (i - 20) / 20;
    curve.push(new T.Vector2(0.012 + Math.pow(1 - Math.abs(v), 3) * 0.33, v));
  }
  for (const rot of [0, Math.PI / 2]) {
    const m = mesh(a, new T.LatheGeometry(curve, 48), chrome);
    m.rotation.z = rot;
  }
  a.scale.setScalar(size);
  return a;
}
function mac(root) {
  const unit = group(root, 0, 0, -0.22);
  shadow(unit, 8, 6, 0.45, -0.08, 0.7);
  shadow(unit, 5.6, 4.6, 0, 0);
  box(unit, grey, 3.65, 0.42, 2.95, 0, 0.26, 0, 0.1);
  box(unit, ivory, 3.72, 0.35, 3.08, 0, 0.4, 0, 0.09);
  box(unit, 0x726f67, 3.62, 0.12, 3, 0, 0.59, 0);
  box(unit, 0xd3cfc2, 3.94, 4.36, 2.82, 0, 2.79, -0.32, 0.26);
  box(unit, 0x867f74, 3.97, 4.41, 0.2, 0, 2.79, 1.03, 0.095);
  box(unit, ivory, 4.08, 4.5, 0.65, 0, 2.79, 1.385, 0.23);
  for (let i = 0; i < 12; i++) {
    const z = -1.24 + i * 0.16;
    box(unit, 0x625f57, 0.022, 0.86, 0.075, 1.968, 1.42, z, 0.01);
    box(unit, 0x68665e, 0.026, 0.55, 0.062, 1.967, 4.29, z, 0.012);
  }
  for (let i = 0; i < 20; i++)
    box(
      unit,
      0x7d796e,
      0.066,
      0.015,
      0.48,
      -1.34 + 0.14 * i,
      4.968,
      -1.03,
      0.007,
    );
  box(unit, 0xbeb9ac, 3.64, 3.05, 0.26, 0, 3.27, 1.637, 0.13);
  box(unit, 0x5c5a54, 3.45, 2.85, 0.32, 0, 3.27, 1.66, 0.16);
  box(unit, 0x171820, 3.38, 2.78, 0.44, 0, 3.27, 1.67, 0.22);
  const screens = [face(false), face(true)];
  const screen = panel(unit, screens[0], 3.08, 2.46, 0, 3.27, 1.91);
  const g = new T.PlaneGeometry(3.08, 2.46, 64, 48),
    v = g.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      y = v.getY(i),
      a = x / 1.54,
      b = y / 1.23;
    v.setXYZ(
      i,
      x * (1 - 0.055 * b ** 6),
      y * (1 - 0.061 * a ** 6),
      0.105 * (1 - a * a) * (1 - b * b),
    );
  }
  screen.geometry = g;
  box(unit, 0xaaa79c, 1.61, 0.17, 0.05, 0.82, 1.29, 1.708);
  box(unit, 0x242322, 1.52, 0.084, 0.055, 0.82, 1.3, 1.724);
  box(unit, 0x918e85, 0.29, 0.135, 0.064, 1.41, 1.04, 1.72);
  box(unit, ivory, 0.25, 0.085, 0.092, 1.41, 1.046, 1.74);
  box(
    unit,
    new T.MeshBasicMaterial({ color: 0x42ee74 }),
    0.105,
    0.056,
    0.03,
    0.127,
    1.05,
    1.71,
  );
  textLabel(unit, 'Lancer', 0.73, 0.19, -1.02, 1.22, 1.717);
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 5; i++)
      if (['10001', '01110', '11011', '11111', '01010'][j][i] === '1')
        box(
          unit,
          blue,
          0.057,
          0.057,
          0.026,
          -1.73 + i * 0.056,
          1.34 - j * 0.056,
          1.718,
          0.003,
        );
  for (let i = 0; i < 7; i++)
    box(
      unit,
      0x99978c,
      0.058,
      0.18,
      0.018,
      -1.7 + 0.12 * i,
      0.413,
      1.54,
      0.008,
    );
  const keys = group(unit, -0.12, 0, 2.92);
  keys.rotation.y = 0.035;
  shadow(keys, 6, 2.65, 0, 0.04);
  shadow(keys, 5, 2.1, 0, 0);
  box(keys, 0xb8b4a9, 4.64, 0.21, 1.53, 0, 0.155, 0, 0.095);
  box(keys, ivory, 4.66, 0.17, 1.53, 0, 0.26, 0, 0.065);
  box(keys, 0x5b5956, 4.4, 0.045, 1.32, 0, 0.348, 0, 0.02);
  for (let j = 0; j < 5; j++) {
    const sizes = [
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
      [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.5],
      [1.8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 3.2],
      [2.3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.7],
      [1.5, 1.5, 1.4, 6.6, 1.5, 1.5, 1, 1],
    ][j];
    let x = -2.16;
    sizes.forEach((s, i) => {
      const w = s * 0.27,
        k = x + w / 2,
        z = (j - 2) * 0.258;
      x += w;
      const special = (j === 0 && !i) || (j === 2 && s > 3);
      box(
        keys,
        special ? blue : s === 1 || s > 4 ? 0xfaf8ed : 0xc9c6bb,
        w - 0.018,
        0.155,
        0.237,
        k,
        0.43,
        z,
        0.034,
      );
      if (s < 3 && !special)
        box(
          keys,
          0x514f49,
          0.06,
          0.004,
          0.024,
          k - 0.035,
          0.509,
          z - 0.044,
          0.001,
        );
    });
  }
  cord(
    unit,
    0x959084,
    [
      [1.5, 0.2, -0.6],
      [2.85, 0.075, -0.12],
      [3.58, 0.075, 0.82],
      [2.96, 0.075, 1.77],
      [3, 0.12, 2.61],
    ],
    0.046,
  );
  const mouse = group(unit, 3, 0, 2.92);
  mouse.rotation.y = -0.18;
  shadow(mouse, 1.5, 1.9, 0, 0);
  box(mouse, grey, 0.71, 0.24, 1.05, 0, 0.16, 0, 0.12);
  box(mouse, ivory, 0.73, 0.33, 1.06, 0, 0.26, 0, 0.158);
  box(mouse, 0xb2aea5, 0.56, 0.05, 0.41, 0, 0.41, -0.196, 0.024);
  box(mouse, 0xe3e0d5, 0.52, 0.06, 0.36, 0, 0.44, -0.196, 0.028);
  cord(
    unit,
    0xa5a298,
    [
      [-1, 0.1, 0],
      [-2.56, 0.075, 0.37],
      [-2.79, 0.075, 1.38],
      [-1.95, 0.08, 1.85],
      [-1.81, 0.18, 2.4],
    ],
    0.05,
  );
  const arrow = cursor(root),
    star = spark(root, 2.67, 4.85, 0.88, 0.72),
    small = spark(root, 3.27, 4.25, 0.92, 0.3);
  return (t, s, x, y) => {
    unit.rotation.y = -0.47 + x * 0.18 + s * 0.77;
    screen.material = screens[t % 4.5 > 4.33 ? 1 : 0];
    arrow.position.y = 3.45 + 0.12 * Math.sin(t * 1.6) + y * 0.2 - s * 2;
    arrow.rotation.z = -0.12 + 0.09 * Math.sin(t) + s * 2;
    star.rotation.z = small.rotation.z = 0.18 * Math.sin(t) + s * 3;
    star.rotation.y = t * 0.48;
    keys.position.z = 2.92 + s * 1.2;
    root.rotation.x = 0.31 + y * 0.048 + s * 0.25;
    root.rotation.z = -0.035 + s * 0.12;
    root.position.set(0.32, -2.16 + Math.sin(t * 1.25) * 0.045, 0);
  };
}
function create(el) {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
  camera.position.z = 20;
  scene.environment = env;
  scene.environmentIntensity = 0.43;
  put(scene, new T.HemisphereLight(0xfffaff, 0xaaa6bd, 0.87));
  put(scene, new T.DirectionalLight(0xfffbef, 1.48), -4, 7, 4);
  put(scene, new T.DirectionalLight(0xc8d7ff, 0.85), 3, 3, -4);
  const root = group(scene),
    type = el.dataset.model;
  const update = type === 'mac' ? mac(root) : object(root, type);
  const canvas = document.createElement('canvas'),
    ctx = canvas.getContext('2d');
  el.append(canvas);
  return (r, t) => {
    const scale = Math.min(devicePixelRatio * 1.2, 2, 1150 / r.width),
      w = Math.round(r.width * scale),
      h = Math.round(r.height * scale);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const size = type === 'mac' ? 8.55 : type === 'disk' ? 6 : 5;
    camera.right = Math.max(size / 2, (size * 0.42 * w) / h);
    camera.left = -camera.right;
    camera.top = (camera.right * h) / w;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    update(
      t,
      reduced
        ? 0
        : type === 'mac'
          ? Math.max(0, Math.min(1, scrollY / innerHeight))
          : (innerHeight / 2 - r.top - r.height / 2) / innerHeight,
      px,
      py,
    );
    if (renderer.domElement.width !== w || renderer.domElement.height !== h)
      renderer.setSize(w, h, false);
    renderer.render(scene, camera);
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(renderer.domElement, 0, 0);
    el.style.backgroundImage = 'none';
  };
}
let px = 0,
  py = 0,
  last = -100,
  dirty = true;
if (!reduced)
  addEventListener('pointermove', (e) => {
    px = e.clientX / innerWidth - 0.5;
    py = e.clientY / innerHeight - 0.5;
  });
const views = [...document.querySelectorAll('.stage')].map((el) => ({ el }));
function frame(time) {
  if (time - last > 31 || dirty) {
    last = time;
    dirty = false;
    for (const v of views) {
      const r = v.el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || !r.width) continue;
      v.draw ??= create(v.el);
      v.draw(r, reduced ? 0 : time / 1000);
    }
  }
  if (!reduced) requestAnimationFrame(frame);
}
if (reduced)
  for (const e of ['resize', 'scroll'])
    addEventListener(e, () => {
      if (!dirty) requestAnimationFrame(frame);
      dirty = true;
    });
requestAnimationFrame(frame);
function object(root, type) {
  const parts = [];
  if (type === 'window') {
    box(root, ivory, 3.3, 2.35, 0.27, 0, 0, 0, 0.13);
    box(root, blue, 3.32, 0.48, 0.29, 0, 0.94, 0, 0.09);
    for (let i = 0; i < 3; i++)
      mesh(
        root,
        new T.SphereGeometry(0.077),
        ivory,
        -1.34 + 0.25 * i,
        0.95,
        0.15,
      );
    box(root, 0x263153, 1.46, 0.21, 0.08, -0.63, 0.19, 0.16);
    for (let j = 0; j < 2; j++)
      box(root, grey, 1.26, 0.085, 0.07, -0.73, -0.17 - j * 0.23, 0.16);
    box(root, blue, 0.83, 0.26, 0.12, -0.94, -0.77, 0.16);
    box(root, 0xaab8ff, 1.06, 1.38, 0.14, 0.83, -0.2, 0.17);
    const a = cursor(root);
    a.position.set(1, -0.7, 0.5);
    a.scale.setScalar(0.78);
  } else if (type === 'layers') {
    for (let j = 0; j < 3; j++) {
      const m = box(
        root,
        [blue, chrome, ivory][j],
        2.65,
        0.22,
        2.65,
        0,
        0,
        0,
        0.1,
      );
      parts.push(m);
    }
  } else if (type === 'search') {
    mesh(root, new T.TorusGeometry(1, 0.22, 32, 72), chrome, 0, 0.46, 0);
    mesh(
      root,
      new T.CylinderGeometry(0.91, 0.91, 0.08, 64),
      blue,
      0,
      0.46,
      0,
    ).rotation.x = Math.PI / 2;
    const a = spark(root, 0, 0.45, 0.17, 0.59);
    a.rotation.z = 0.16;
    box(root, ivory, 0.42, 1.36, 0.42, 0, -1.25, 0, 0.19);
  } else if (type === 'disk') {
    box(root, blue, 3.42, 3.44, 0.32, 0, 0, 0, 0.13);
    box(root, dark, 2.38, 1.32, 0.085, 0.05, 1, 0.155);
    box(root, chrome, 1.88, 1.3, 0.12, 0.27, 1, 0.174);
    box(root, dark, 0.37, 0.98, 0.088, 0.78, 1.05, 0.212);
    box(root, ivory, 2.72, 1.76, 0.08, 0, -0.8, 0.164);
    box(root, 0x262633, 2.72, 0.24, 0.1, 0, -1.525, 0.165);
    for (let i = 0; i < 2; i++)
      box(root, dark, 0.16, 0.17, 0.04, i ? 1.52 : -1.52, -1.41, 0.16);
    for (const [j, label] of [
      'Бриф',
      'Схема',
      'Макет',
      'Код',
      'Запуск',
    ].entries()) {
      const a = group(root);
      textLabel(
        a,
        '0' + (j + 1) + ' / 05',
        1.29,
        0.3,
        -0.48,
        -0.22,
        0.212,
        '#244aff',
      );
      textLabel(a, label, 2.24, 0.62, 0, -0.83, 0.212);
      parts.push(a);
    }
    spark(root, 1.96, 1.28, 0.6, 0.51);
    spark(root, -2, -1, 0.6, 0.38);
  } else {
    box(root, 0x0925ba, 3.68, 2.7, 0.82, 0, 0, 0, 0.22);
    box(root, blue, 3.38, 2.42, 0.84, 0, 0, 0.31, 0.26);
    textLabel(root, 'Enter', 1.69, 0.55, -0.48, -0.55, 0.742, 'white');
    cord(
      root,
      ivory,
      [
        [1, 0.68, 0.78],
        [1, 0.26, 0.78],
        [0.95, 0.16, 0.78],
        [0.83, 0.15, 0.78],
        [0.14, 0.15, 0.78],
      ],
      0.055,
    );
    for (let i of [-1, 1])
      cord(
        root,
        ivory,
        [
          [0.42, 0.15 + 0.27 * i, 0.78],
          [0.12, 0.15, 0.78],
        ],
        0.056,
      );
    spark(root, -1.85, 1.08, 0.7, 0.53);
  }
  const steps = [...document.querySelectorAll('.steps article')];
  return (t, s, x) => {
    root.rotation.set(
      0.21 + Math.sin(t) * 0.08,
      -0.35 + x * 0.3 + s * 1.6,
      0.1 + s * 0.45,
    );
    root.position.y = 0.09 * Math.sin(t * 1.3);
    if (type === 'layers') {
      root.rotation.set(0.51, 0.68 + s, 0.05);
      parts.forEach((m, i) => {
        m.position.y = (i - 1) * (0.78 + Math.sin(t) * 0.075 + s * 0.4);
        m.rotation.y = (i - 1) * s * 0.9;
      });
    }
    if (type === 'search') root.rotation.z = 0.72 + s * 0.8;
    if (type === 'key') root.rotation.set(-0.42 + s, -0.5 + s, 0.19);
    if (type === 'disk') {
      const line = innerWidth <= 760 ? 245 : innerHeight * 0.5;
      const rects = steps.map((el) => el.getBoundingClientRect());
      const n = Math.max(
        0,
        Math.min(4, rects.filter((r) => r.top <= line).length - 1),
      );
      parts.forEach((p, i) => (p.visible = i === n));
      const r = rects[n];
      const local = (line - r.top) / r.height;
      const progress = Math.max(
        0,
        Math.min(
          4,
          n + Math.max(0, local - 0.75) * 2 + Math.min(0, local - 0.25) * 2,
        ),
      );
      root.rotation.y =
        -0.37 +
        (reduced
          ? 0
          : Math.PI * 2 * progress + 0.37 * Math.sin(progress * Math.PI) ** 2);
      root.rotation.z = -0.16 + 0.1 * Math.sin(t);
    }
  };
}
