import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
const blue = 0xa5ec20,
  ivory = 0xeef2ff,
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
  return mesh(p, new RoundedBoxGeometry(w, h, d, 1, r), c, x, y, z);
}
function paint(w, h, draw) {
  const a = document.createElement("canvas");
  a.width = w;
  a.height = h;
  draw(a.getContext("2d"));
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
function cord(p, c, points, r) {
  const path = new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a)));
  return mesh(p, new T.TubeGeometry(path, 100, r, 12), c);
}
const shell = new T.MeshStandardMaterial({
  color: 0xffefd2,
  metalness: 0.4,
  roughness: 0.245,
});
const alloy = new T.MeshStandardMaterial({
  color: 0x9cadcf,
  metalness: 0.91,
  roughness: 0.21,
});
const rubber = new T.MeshStandardMaterial({
  color: 0x101324,
  metalness: 0.48,
  roughness: 0.4,
});
const cobalt = new T.MeshStandardMaterial({
  color: 0x3970ee,
  metalness: 0.4,
  roughness: 0.2,
});
const led = new T.MeshBasicMaterial({ color: 0xbaff69 });
function ball(p, c, x, y, z, w, h = w, d = w) {
  const o = mesh(p, new T.SphereGeometry(1, 18, 12), c, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
function band(p, c, r, h, y, x = 0, z = 0) {
  return mesh(p, new T.CylinderGeometry(r, r, h, 22), c, x, y, z);
}
function robot(p) {
  const body = group(p, 0, -0.78, 0);
  box(body, alloy, 1.55, 1.7, 0.74, 0, 0, -0.59, 0.23);
  box(body, cobalt, 1.61, 1.13, 0.6, 0, 0, -0.65, 0.18);
  ball(body, shell, 0, -0.13, 0, 0.81, 0.97, 0.66);
  band(body, rubber, 0.695, 0.2, 0.61);
  band(body, alloy, 0.748, 0.105, 0.68);
  band(body, cobalt, 0.72, 0.07, 0.5);
  box(body, alloy, 0.85, 0.53, 0.19, 0, -0.1, 0.61, 0.09);
  box(body, rubber, 0.78, 0.46, 0.16, 0, -0.1, 0.65, 0.08);
  textLabel(body, "LANCER", 0.6, 0.2, 0, -0.03, 0.74, "#ffffff");
  for (let i = 0; i < 4; i++)
    box(
      body,
      [led, blue, blue, ivory][i],
      0.095,
      0.055,
      0.03,
      -0.21 + i * 0.14,
      -0.24,
      0.743,
    );
  // Compact CRT case with a recessed bezel and a stepped swivel plinth.
  const head = group(p, 0, 1.19, 0);
  box(head, shell, 2.77, 2.44, 1.93, 0, 0, 0, 0.24);
  box(head, alloy, 2.47, 2.11, 0.93, 0, 0.015, -0.81, 0.22);
  box(head, shell, 2.38, 2.0, 0.89, 0, 0.015, -0.89, 0.2);
  box(head, alloy, 2.51, 1.81, 0.32, 0, 0.155, 0.84, 0.16);
  box(head, rubber, 2.43, 1.73, 0.34, 0, 0.155, 0.87, 0.16);
  box(head, 0x050d13, 2.27, 1.57, 0.35, 0, 0.155, 0.9, 0.16);
  // Disk slot, eject button, speaker grille, and power indicator.
  box(head, alloy, 1.32, 0.13, 0.06, 0.42, -0.895, 0.966, 0.03);
  box(head, rubber, 1.24, 0.073, 0.04, 0.42, -0.895, 0.986, 0.018);
  box(head, cobalt, 0.17, 0.052, 0.045, 0.94, -1.04, 0.965, 0.018);
  box(head, alloy, 0.29, 0.26, 0.055, -0.89, -0.9, 0.96, 0.04);
  box(head, led, 0.16, 0.13, 0.04, -0.89, -0.9, 0.99, 0.025);
  for (let i = 0; i < 8; i++) {
    box(head, alloy, 0.068, 0.025, 0.59, -0.76 + i * 0.22, 1.217, -0.2, 0.01);
    for (const k of [-1, 1])
      box(
        head,
        rubber,
        0.025,
        0.31,
        0.057,
        k * 1.383,
        -0.76,
        -0.43 + i * 0.115,
        0.01,
      );
  }
  box(head, rubber, 2.25, 0.18, 1.53, 0, -1.235, 0, 0.052);
  box(head, shell, 2.56, 0.19, 1.82, 0, -1.369, 0.01, 0.065);
  box(head, alloy, 2.36, 0.063, 1.63, 0, -1.47, 0.02, 0.025);
  const eyes = [];
  const glow = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0, "#d5ff11");
    g.addColorStop(0.24, "#aaff0099");
    g.addColorStop(0.55, "#adff0044");
    g.addColorStop(1, "#94ff0000");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  glow.blending = T.AdditiveBlending;
  const arms = [],
    gloves = [];
  for (const k of [-1, 1]) {
    const eye = group(head, k * 0.455, 0.165, 1.09);
    panel(eye, glow, 1, 1.44, 0, 0, 0.005);
    ["01110", "11111", "11111", "11111", "11111", "11111", "01110"].forEach(
      (row, i) => {
        [...row].forEach((v, j) => {
          if (v === "1")
            mesh(
              eye,
              new T.BoxGeometry(0.091, 0.091, 0.012),
              led,
              (j - 2) * 0.103,
              (3 - i) * 0.103,
              0.015,
            );
        });
      },
    );
    eyes.push(eye);
    const ear = group(head, 1.34 * k, 0.1, -0.02);
    ear.rotation.z = (-k * Math.PI) / 2;
    band(ear, rubber, 0.585, 0.27, 0);
    band(ear, chrome, 0.545, 0.18, 0.152);
    band(ear, cobalt, 0.503, 0.21, 0.23);
    band(ear, shell, 0.41, 0.13, 0.34);
    band(ear, alloy, 0.255, 0.045, 0.411);
    band(ear, cobalt, 0.212, 0.05, 0.43);
    band(ear, led, 0.08, 0.05, 0.44);
    const arm = group(body, 0.69 * k, 0.21, 0);
    arms.push(arm);
    arm.rotation.z = k * (k < 0 ? 1.31 : 0.87);
    arm.rotation.x = -0.37;
    ball(arm, rubber, 0, 0, 0, 0.335);
    ball(arm, shell, 0, -0.35, 0, 0.327, 0.484, 0.336);
    band(arm, chrome, 0.302, 0.13, -0.65);
    const elbow = group(arm, 0, -0.73, 0);
    elbow.rotation.z = k * (k < 0 ? 0.95 : 0.36);
    elbow.rotation.x = -0.57;
    for (let j = 0; j < 3; j++)
      band(elbow, rubber, 0.262 - j * 0.009, 0.091, -j * 0.11);
    band(elbow, cobalt, 0.297, 0.21, -0.37);
    band(elbow, alloy, 0.302, 0.056, -0.49);
    gloves.push(ball(elbow, shell, 0, -0.684, 0, 0.277, 0.315, 0.25));
    for (let j = 0; j < 3; j++)
      ball(elbow, shell, 0, -0.89, (j - 1) * 0.146, 0.19, 0.175, 0.1);
    ball(
      elbow,
      shell,
      -k * 0.216,
      -0.65,
      0.09,
      0.124,
      0.211,
      0.119,
    ).rotation.z = k * 0.57;
    const leg = group(body, k * 0.4, -0.79, 0);
    leg.rotation.x = k > 0 ? -0.92 : -0.33;
    leg.rotation.z = k * (k > 0 ? 0.51 : 0.32);
    ball(leg, rubber, 0, -0.16, 0, 0.354);
    ball(leg, shell, 0, -0.46, 0, 0.371, 0.48, 0.374);
    band(leg, alloy, 0.344, 0.128, -0.73);
    band(leg, cobalt, 0.35, 0.15, -0.83);
    box(leg, shell, 0.762, 0.62, 1.05, 0, -1.13, 0.131, 0.253);
    box(leg, rubber, 0.779, 0.155, 1.053, 0, -1.39, 0.141, 0.076);
    for (let j = 0; j < 5; j++)
      box(leg, alloy, 0.616, 0.042, 0.085, 0, -1.47, -0.21 + j * 0.173, 0.02);
  }
  const antenna = group(head, 1.31, 0.32, -0.23);
  antenna.rotation.z = -0.16;
  band(antenna, chrome, 0.036, 0.89, 0.45);
  ball(antenna, cobalt, 0, 0.9, 0, 0.135);
  ball(antenna, led, 0, 0.98, 0.04, 0.067);
  panel(antenna, glow, 0.74, 0.74, 0, 0.98, 0.14);
  p.userData.gloves = gloves;
  return (t, s, x, y, reach = 0) => {
    p.rotation.set(
      -0.065 + s * 0.22,
      -0.32 + Math.sin(t * 0.7) * 0.09 + s * 1.06,
      -0.25 + Math.sin(t * 0.8) * 0.055 + s * 0.18,
    );
    head.rotation.y = 0.07 + x * 0.56;
    head.rotation.x = 0.04 + y * 0.36;
    const lid = Math.min(1, Math.abs((t % 4.8) - 4.65) / 0.125);
    eyes.forEach((e) => (e.scale.y = 0.09 + 0.91 * lid * lid * (3 - 2 * lid)));
    arms[0].rotation.z =
      -1.38 + Math.sin(t * 2) * 0.17 + Math.min(0, reach) * 0.28;
    arms[1].rotation.z = 0.82 + Math.sin(t) * 0.12 + Math.max(0, reach) * 0.88;
  };
}

const pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos,
  mix = T.MathUtils.lerp,
  ease = (x, a, b) => T.MathUtils.smoothstep(x, a, b);
function decal(w, h, draw) {
  const m = paint(w, h, draw);
  m.map.anisotropy = 2;
  return m;
}
function shade(p, x, z, w, d, y = 0.008) {
  const m = decal(128, 128, (c) => {
    let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "#060311fa");
    g.addColorStop(0.58, "#090316bb");
    g.addColorStop(1, "#0b061200");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const s = panel(p, m, w, d, x, y, z);
  s.rotation.x = -pi / 2;
  return s;
}
function shortcuts(root) {
  const a = group(root),
    b = group(root),
    m = group(root),
    d = group(root);
  box(a, 0xffaf12, 1.9, 1.24, 0.32, 0, 0, 0, 0.08);
  box(a, 0xffb414, 0.86, 0.27, 0.25, -0.52, 0.62, 0);
  box(a, ivory, 1.67, 1.13, 0.14, 0, 0.07, 0.18).rotation.z = 0.055;
  box(a, 0xffd833, 1.96, 1.03, 0.15, 0, -0.12, 0.33).rotation.x = -0.24;
  box(b, 0x3663de, 1.52, 1.59, 0.23, 0, 0, 0, 0.09);
  box(b, 0xfef1ce, 1.26, 0.73, 0.02, 0, -0.32, 0.12);
  box(b, 0xcacccd, 0.95, 0.56, 0.05, 0, 0.52, 0.127);
  box(b, dark, 0.24, 0.43, 0.02, 0.22, 0.52, 0.16);
  for (let j = 0; j < 3; j++)
    box(b, 0x6370a5, 0.92, 0.026, 0.015, 0, -0.21 - 0.15 * j, 0.14);
  box(m, 0xffdfa4, 1.9, 1.28, 0.2, 0, 0, 0, 0.08);
  panel(
    m,
    decal(320, 210, (c) => {
      c.fillStyle = "#fffbec";
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(160, 139);
      c.lineTo(320, 0);
      c.fill();
      c.strokeStyle = "#c7773c";
      c.lineWidth = 7;
      c.stroke();
      c.fillStyle = "#fa4153";
      c.fillRect(120, 98, 80, 40);
      c.fillRect(132, 86, 20, 20);
      c.fillRect(168, 86, 20, 20);
      c.fillRect(133, 138, 54, 14);
      c.fillRect(147, 152, 26, 13);
    }),
    1.85,
    1.24,
    0,
    0,
    0.11,
  );
  const disk = decal(320, 320, (c) => {
    const g = c.createConicGradient(0, 160, 160);
    [
      "#dbe1fa",
      "#95b3ff",
      "#affff9",
      "#fff1b1",
      "#ff97d2",
      "#95a9c8",
      "#faffff",
      "#7884b9",
      "#dbe1fa",
      "#a8f4ff",
      "#fff3b7",
      "#f9b9ee",
      "#dbe1fa",
    ].forEach((col, i) => g.addColorStop(i / 12, col));
    c.fillStyle = g;
    c.fillRect(0, 0, 320, 320);
    for (let i = 24; i < 160; i += 2) {
      c.strokeStyle = i < 48 ? "#3e5a945e" : "#58659725";
      c.beginPath();
      c.arc(160, 160, i, 0, pi * 2);
      c.stroke();
    }
  });
  mesh(d, new T.RingGeometry(0.16, 0.96, 48), disk);
  for (let i = 0; i < 2; i++)
    mesh(
      d,
      new T.TorusGeometry(i ? 0.16 : 0.96, 0.023, 6, 40),
      chrome,
      0,
      0,
      0,
    );
  return [a, b, m, d];
}
function cloud() {
  return decal(512, 160, (c) => {
    let rand = seed(26);
    for (let j = 0; j < 650; j++) {
      let x = rand() * 460 + 26,
        y =
          110 -
          (0.53 +
            0.21 * sin(x * 0.042) +
            0.19 * cos(x * 0.031) +
            0.18 * sin(x * 0.13)) *
            rand() *
            98 *
            sin((x * pi) / 512),
        r = rand() * 27 + 9;
      let g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "#ffffff3d");
      g.addColorStop(1, "#ebfdff00");
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
  });
}
function seed(s) {
  return () => (s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296;
}
function wallpaper(kind) {
  const rand = seed(94);
  const tex = decal(512, 512, (c) => {
    c.fillStyle = ["#d5bf98", "#714238", "#28443b"][kind];
    c.fillRect(0, 0, 512, 512);
    if (kind === 1)
      for (let y = 0; y < 512; y++) {
        c.strokeStyle = rand() < 0.5 ? "#17052346" : "#e08e5833";
        c.beginPath();
        for (let x = 0; x <= 512; x += 4)
          c.lineTo(
            x,
            y +
              sin((x * pi) / 128 + y * 0.065) * 2 +
              sin((x * pi) / 256) * 5 * sin(y * 0.04) +
              rand(),
          );
        c.stroke();
      }
    if (kind === 2)
      for (let j = 0; j < 5; j++)
        for (let i = -1; i < 5; i++) {
          c.save();
          c.translate((i + (j % 2) * 0.5) * 128 + 65, j * 102.4 + 56);
          c.fillStyle = "#a394624c";
          for (let k = 0; k < 3; k++)
            for (let sign of [-1, 1]) {
              c.beginPath();
              c.ellipse(sign * (9 + k), k * 13 - 13, 5, 12, sign * -0.8, 0, 7);
              c.fill();
            }
          c.beginPath();
          c.ellipse(0, -29, 5, 11, 0, 0, 7);
          c.fill();
          c.fillRect(-1, -23, 2, 49);
          c.restore();
        }
    let id = c.getImageData(0, 0, 512, 512);
    for (let j = 0; j < id.data.length; j += 4) {
      const n =
        (rand() - 0.5) * (kind === 0 ? 36 : 20) - (rand() < 0.004 ? 60 : 0);
      for (let i = 0; i < 3; i++) id.data[j + i] += n;
    }
    c.putImageData(id, 0, 0);
  }).map;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(
    ...[
      [1, 1],
      [2, 4],
      [13, 10],
    ][kind],
  );
  return new T.MeshPhongMaterial({
    map: tex,
    shininess: kind ? 5 : 15,
    specular: 0x090717,
  });
}
function roomObjects(scene) {
  const beige = wallpaper(0),
    wood = wallpaper(1),
    wall = wallpaper(2),
    recess = 0x30202a,
    edge = 0x897462;
  panel(scene, wall, 52, 36, 0, 4, -3.6);
  box(scene, wood, 12, 0.24, 7, 0, -0.12, 0.25, 0.055);
  for (let s of [-1, 1]) box(scene, wood, 0.38, 9, 5, s * 5.4, -4.5, 0);
  box(scene, 0x211323, 11.1, 8, 0.2, 0, -4.15, -1.7);
  const pc = group(scene, 0, 0, 0);
  shade(scene, 0, 0.08, 9, 4.6);
  for (let s of [-1, 1]) {
    box(pc, beige, 0.63, 0.24, 1.5, s * 2.18, 0.12, 0);
    shade(scene, s * 2.18, 0.22, 1.2, 2.1);
  }
  box(pc, edge, 5.55, 4.3, 1.22, 0, 2.42, -0.07, 0.15);
  box(pc, beige, 5.74, 4.52, 0.78, 0, 2.49, 0.27, 0.1);
  box(pc, beige, 4.55, 3.54, 2.5, 0, 2.58, -1.34, 0.26);
  for (let s of [-1, 1])
    for (let i = 0; i < 14; i++)
      box(
        pc,
        recess,
        0.018,
        0.041,
        1.37,
        s * 2.278,
        2.1 + i * 0.11,
        -1.36,
        0.002,
      );
  // Sloped, mitred CRT surround
  for (let j = 0; j < 4; j++) {
    const loop = (w, h, z) => [
      [-w, 2.89 - h, z],
      [w, 2.89 - h, z],
      [w, 2.89 + h, z],
      [-w, 2.89 + h, z],
    ];
    const strips = [
      loop(2.84, 1.82, 0.658),
      loop(2.8, 1.78, 0.74),
      loop(2.53, 1.54, 0.74),
      loop(2.39, 1.41, 0.671),
      loop(2.34, 1.36, 0.667),
    ];
    let verts = [],
      uv = [];
    for (let i = 0; i < 4; i++)
      for (let [n, k] of [
        [0, 0],
        [0, 1],
        [1, 1],
        [0, 0],
        [1, 1],
        [1, 0],
      ]) {
        let p = strips[j + n][(i + k) % 4];
        verts.push(...p);
        uv.push(p[0] / 4, p[1] / 4);
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    mesh(pc, geo, j === 3 ? recess : beige);
  }
  box(pc, recess, 5.6, 0.02, 0.018, 0, 1.062, 0.664);
  box(pc, edge, 1.94, 0.45, 0.05, 0, 0.66, 0.68);
  box(pc, recess, 1.88, 0.386, 0.033, 0, 0.66, 0.71);
  box(pc, beige, 1.83, 0.34, 0.03, 0, 0.66, 0.73);
  box(pc, recess, 0.3, 0.088, 0.03, 0.69, 0.586, 0.76);
  box(pc, beige, 0.245, 0.05, 0.04, 0.69, 0.59, 0.78);
  for (let s of [-1, 1]) {
    const grille = decal(260, 104, (c) => {
      for (let x = 0; x < 17; x++)
        for (let y = 0; y < 7; y++) {
          c.fillStyle = "#f0cca5";
          c.fillRect(15 * x, 15 * y, 10, 12);
          c.fillStyle = "#261d23";
          c.fillRect(15 * x, 15 * y, 10, 10);
        }
    });
    panel(pc, grille, 1.04, 0.46, s * 2.07, 0.65, 0.667);
  }
  for (let j = 0; j < 2; j++)
    band(
      pc,
      j ? beige : recess,
      0.155 - j * 0.03,
      0.046,
      0.73,
      1.23,
      0.68 + j * 0.04,
    ).rotation.x = pi / 2;
  panel(
    pc,
    decal(80, 80, (c) => {
      c.strokeStyle = "#4b3745";
      c.lineWidth = 8;
      c.beginPath();
      c.arc(40, 40, 25, -0.98, 4.12);
      c.moveTo(40, 8);
      c.lineTo(40, 40);
      c.stroke();
    }),
    0.21,
    0.21,
    1.23,
    0.73,
    0.75,
  );
  box(pc, led, 0.068, 0.054, 0.03, 1.23, 0.48, 0.68);
  // Convex glass with a dark rim
  const geo = new T.PlaneGeometry(4.78, 2.82, 64, 42),
    pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i) / 2.39,
      y = pos.getY(i) / 1.41;
    pos.setXYZ(
      i,
      x * 2.39 * (1 - 0.018 * y ** 8),
      y * 1.41 * (1 - 0.029 * x ** 8),
      0.16 * (1 - x * x) * (1 - y * y),
    );
  }
  const tv = mesh(
    pc,
    geo,
    new T.MeshBasicMaterial({ color: 0xffffff }),
    0,
    2.89,
    0.68,
  );
  const keyboard = group(scene, -0.46, 0.13, 2.53);
  keyboard.rotation.x = 0.095;
  box(keyboard, beige, 4.86, 0.19, 1.48, 0, 0, 0, 0.065);
  box(keyboard, edge, 4.72, 0.035, 1.32, 0, 0.096, 0);
  shade(scene, -0.46, 2.59, 6.85, 2.26);
  const keys = [],
    labels = [
      "Esc1234567890",
      "1234567890-=",
      "QWERTYUIOP[]",
      "ASDFGHJKL;",
      "ZXCVBNM,./",
      "",
    ];
  for (let j = 0; j < 6; j++) {
    const widths = [
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [...Array(13).fill(1), 2],
      [1.5, ...Array(12).fill(1), 1.5],
      [1.8, ...Array(11).fill(1), 2.2],
      [2.5, ...Array(10).fill(1), 2.5],
      [1.5, 1.5, 1, 7, 1, 1.5, 1.5],
    ][j];
    let x = -2.32;
    for (let i = 0; i < widths.length; i++) {
      const w = widths[i] * 0.209;
      keys.push([
        x + w * 0.5,
        j * 0.206 - 0.5,
        w - 0.021,
        j === 0 ? (i ? "F" + i : "Esc") : labels[j][i] || "",
      ]);
      x += w;
    }
    for (let i = 0; i < 7; i++)
      if (!(j === 3 && i < 3) && !(j === 4 && i !== 1 && i < 3))
        keys.push([
          0.976 + i * 0.19 + (i > 2 ? 0.06 : 0),
          j * 0.206 - 0.5,
          0.174,
          i > 2 ? String((24 - j * 4 + i) % 10) : "",
        ]);
  }
  const inst = new T.InstancedMesh(
    new RoundedBoxGeometry(1, 1, 1, 1, 0.135),
    beige,
    keys.length,
  );
  keyboard.add(inst);
  const label = decal(1024, 320, (c) => {
    c.fillStyle = "#352634";
    c.textAlign = "center";
    c.font = "bold 15px monospace";
    keys.forEach(([x, z, w, str], i) => {
      inst.setColorAt(i, new T.Color(i % 6 === 0 ? 0xc7bcb1 : 0xfff9ea));
      inst.setMatrixAt(
        i,
        new T.Matrix4().makeScale(w, 0.133, 0.178).setPosition(x, 0.174, z),
      );
      c.fillText(str, (x / 4.86 + 0.5) * 1024, 165 + (z / 1.48) * 320);
    });
  });
  panel(keyboard, label, 4.86, 1.48, 0, 0.242, 0).rotation.x = -pi / 2;
  const mouse = group(scene, 2.8, 0.05, 2.49);
  mouse.rotation.y = 0.18;
  shade(scene, 2.8, 2.51, 1.42, 1.65);
  box(mouse, edge, 0.72, 0.125, 0.94, 0, 0.06, 0, 0.062);
  ball(mouse, beige, 0, 0.121, 0.046, 0.388, 0.22, 0.555);
  cord(
    mouse,
    edge,
    [
      [-0.36, 0.175, -0.124],
      [-0.26, 0.271, -0.124],
      [0, 0.331, -0.124],
      [0.26, 0.271, -0.124],
      [0.36, 0.175, -0.124],
    ],
    0.011,
  );
  cord(
    mouse,
    edge,
    [
      [0, 0.331, -0.124],
      [0, 0.293, -0.29],
      [0, 0.22, -0.44],
      [0, 0.136, -0.51],
    ],
    0.011,
  );
  cord(
    scene,
    edge,
    [
      [1.31, 0.1, 1.81],
      [1.97, 0.055, 1.63],
      [1.66, 0.045, 1],
      [0.3, 0.04, 0.51],
      [0, 0.05, -1],
    ],
    0.03,
  );
  cord(
    scene,
    edge,
    [
      [2.71, 0.19, 2.03],
      [2.72, 0.05, 1.52],
      [3.25, 0.04, 1],
      [2.9, 0.05, 0.3],
      [1.8, 0.04, -1],
    ],
    0.028,
  );
  scene.add(new T.HemisphereLight(0xffdfd9, 0x8465aa, 0.43));
  put(scene, new T.PointLight(0xe9a1ff, 25, 11), -4.4, 4.85, 1.86);
  put(scene, new T.PointLight(0x8c88ff, 15, 12), 4, 5, 4);
  put(scene, new T.PointLight(0xb6b8ff, 1.75, 4), 0, 1.52, 1.3);
  put(scene, new T.PointLight(0xeca771, 10, 8), -1, 4, 6);
  return tv;
}
export function create(stage, sky, evening) {
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  stage.append(renderer.domElement);
  const day = new T.Scene(),
    office = new T.Scene(),
    camera = new T.PerspectiveCamera(34, 1, 0.05, 60),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 10000);
  ortho.position.z = 4000;
  const disk = new T.WebGLRenderTarget(1, 1, { depthBuffer: true });
  const bot = group(day),
    move = robot(bot),
    icons = shortcuts(day);
  day.environment = new T.PMREMGenerator(renderer).fromScene(
    new RoomEnvironment(),
    0.035,
  ).texture;
  day.environmentIntensity = 0.45;
  day.add(new T.HemisphereLight(0xfffaff, 0x85a662, 1.8));
  put(day, new T.DirectionalLight(0xfff6d6, 2.4), -4, 9, 5);
  put(day, new T.DirectionalLight(0x9beaff, 2.1), 5, 4, -3);
  function bitmap(img) {
    const t = new T.Texture(img);
    t.colorSpace = T.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  }
  const bg = bitmap(sky),
    sunset = bitmap(evening);
  day.background = bg;
  const title = panel(
    day,
    decal(2048, 600, (c) => {
      c.font = "italic 1000 500px Arial,sans-serif";
      c.textAlign = "center";
      c.letterSpacing = "-13px";
      c.lineJoin = "round";
      c.scale(1.04, 1.1);
      for (let y = 13; y >= 0; y--) {
        c.fillStyle = y > 7 ? "#1345a4" : y ? "#95d4ff" : "#fffef3";
        c.strokeStyle = c.fillStyle;
        c.lineWidth = 7;
        c.strokeText("Lancer", 927, 428 + y);
        c.fillText("Lancer", 927, 428 + y);
      }
    }),
    1,
    1,
    0,
    0,
    -2000,
  );
  const stars = Array.from({ length: 6 }, (_, i) => {
    const a = new T.Shape();
    for (let n = 0; n < 8; n++) {
      const k = (n * pi) / 4,
        r = n % 2 ? 0.24 : 1;
      a[n ? "lineTo" : "moveTo"](cos(k) * r, sin(k) * r * 1.25);
    }
    a.closePath();
    return mesh(
      day,
      new T.ExtrudeGeometry(a, {
        bevelSize: 0.045,
        bevelThickness: 0.05,
        bevelSegments: 1,
        depth: 0.12,
      }),
      i % 3 === 0 ? 0xffffe8 : 0xffc926,
    );
  });
  const clouds = [0, 1, 2].map(() => panel(day, cloud(), 1, 1, 0, 0, -2200));
  const sh = shade(day, 0, -200, 1, 1, 0);
  sh.rotation.set(0, 0, 0);
  sh.material.opacity = 0.52;
  let w,
    h,
    dim,
    mob,
    spots,
    tex,
    last = -1,
    ready = false,
    previous = null;
  const tv = roomObjects(office);
  const screen = new T.ShaderMaterial({
    uniforms: {
      picture: { value: disk.texture },
      prior: { value: disk.texture },
      wipe: { value: 1 },
      crop: { value: new T.Vector2(1, 1) },
      shine: { value: 0 },
      flash: { value: 0 },
      focus: { value: -1 },
    },
    vertexShader:
      "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 v;uniform sampler2D picture;uniform sampler2D prior;uniform float wipe;uniform vec2 crop;uniform float shine;uniform float flash;uniform float focus;
 void main(){
 vec2 q=v-.5;
 vec3 rgb=texture2D(picture,clamp(.5+q*crop,.001,.999)).rgb;
 if(wipe<1.){
 float edge=smoothstep(wipe*1.14-.14,wipe*1.14,1.-v.y);
 rgb=mix(rgb,texture2D(prior,v).rgb,edge)+.055*sin(edge*3.14159);
 }
 float rim=pow(abs(2.*q.x),10.)+pow(abs(2.*q.y),10.);
 rgb=mix(rgb,rgb*(.89+.065*cos(v.y*1400.)-.45*rim)+vec3(.017,.009,.043)+.047*pow(1.-v.x,5.)*v.y,shine);
 float zone=v.x<.18?0.:v.x>.82?2.:1.;
 if(focus==zone && v.y<.15 && v.y>.03)rgb=mix(rgb,vec3(.3,.5,1.),.29);
 gl_FragColor=vec4(rgb*(1.-flash)+vec3(.52,.56,.8)*flash,1.);
 #include <colorspace_fragment>
 }`,
  });
  tv.material = screen;
  const ray = new T.Raycaster();
  function resize(width, height, points) {
    w = width;
    h = height;
    spots = points;
    dim = Math.min(w, h);
    mob = w / h < 0.85;
    const density = Math.min(
      devicePixelRatio,
      mob ? 1.5 : 1.55,
      Math.sqrt((mob ? 810000 : 1510000) / w / h),
    );
    renderer.setPixelRatio(density);
    renderer.setSize(w, h, false);
    disk.setSize(Math.floor(w * density), Math.floor(h * density));
    ortho.left = -w / 2;
    ortho.right = w / 2;
    ortho.top = h / 2;
    ortho.bottom = -h / 2;
    ortho.updateProjectionMatrix();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const ar = sky.width / sky.height;
    bg.repeat.set(Math.min(1, w / h / ar), Math.min(1, (h / w) * ar));
    bg.offset.set((1 - bg.repeat.x) / 2, (1 - bg.repeat.y) / 2);
    const size = Math.min(w * (mob ? 0.99 : 0.71), h * 1.16);
    title.scale.set(size, size * 0.293, 1);
    title.position.y = h * (mob ? 0.237 : 0.239);
    sh.scale.set(dim * 0.41, h * 0.047, 1);
    sh.position.y = -h * 0.31;
  }
  function draw(p, t, x, y, hi, wave, index, cover, name, stamp) {
    const u = screen.uniforms,
      close = ease(p, 1.17, 1.89),
      end = ease(p, 2, 2.68),
      pull = ease(p, 0, 0.98);
    if (p < 0.74) {
      move(t, 0.06, x * 0.85, y, wave * (0.6 + 0.45 * sin(t * 12)));
      bot.scale.setScalar(Math.min(h * 0.071, w * 0.104));
      bot.position.set(
        x * dim * 0.022,
        -h * (mob ? 0.044 : 0.108) +
          dim * (0.019 * sin(t * 1.58) + wave * 0.04),
        0,
      );
      bot.rotation.y += wave * 0.34;
      stars.forEach((v, i) => {
        const r =
          dim *
          [0.012, 0.021, 0.011, 0.018, 0.009, 0.014][i] *
          (0.94 + 0.14 * sin(t * 2 + i));
        v.position.set(
          w * [-0.173, 0.142, 0.235, -0.19, -0.31, 0.338][i],
          h *
            (mob
              ? i === 4
                ? 0.118
                : 0.328
              : [0.04, -0.07, -0.04, -0.105, 0.19, 0.26][i]) +
            r * 0.35 * sin(t + i),
          230,
        );
        v.rotation.set(0.16, 0.3 * sin(t + i), sin(t + i) * 0.26);
        v.scale.setScalar(r * (mob && i < 4 ? 0 : 1));
      });
      clouds.forEach((v, i) => {
        v.position.x =
          w * ([-0.39, 0.31, -0.23][i] + sin(t * 0.084 + i * 2) * 0.08);
        v.position.y = h * [0.39, 0.075, -0.17][i];
        v.scale.set(dim * 0.46, dim * 0.14, 1);
        v.material.opacity = [0.26, 0.38, 0.27][i];
      });
      icons.forEach((a, i) => {
        let [l, b] = spots[i];
        a.position.set(
          w * (l - 0.5) + x * dim * 0.015,
          h * (0.5 - b) +
            dim * (mob ? 0.113 : 0.091) +
            dim * 0.009 * sin(t * 1.5 + i * 3),
          0,
        );
        a.rotation.set(
          -0.24 + 0.15 * sin(t + i),
          0.35 * sin(t * 0.8 + i) + x * 0.19,
          [0.22, -0.23, -0.19, 0.25][i] +
            0.09 * sin(t + i) +
            (i === 3 ? t * 0.37 : 0),
        );
        a.scale.setScalar(dim * (mob ? 0.072 : 0.056) * (1 + hi[i] * 0.26));
      });
      renderer.setRenderTarget(p <= 0 ? null : disk);
      renderer.render(day, ortho);
      renderer.setRenderTarget(null);
      if (p <= 0) return;
    }
    if (index !== last || cover !== ready) {
      last = index;
      ready = cover;
      const m = decal(1200, 710, (c) => {
        c.fillStyle = "#dedace";
        c.fillRect(0, 0, 1200, 710);
        c.fillStyle = "#252497";
        c.fillRect(0, 0, 1200, 84);
        c.fillStyle = "white";
        c.font = "bold 44px Arial";
        c.fillText("D:  /  Работы  /  " + name, 46, 59);
        c.font = "39px monospace";
        c.fillText("0" + (index + 1) + " / 04", 970, 58);
        if (cover) {
          const scale = Math.max(1200 / cover.width, 505 / cover.height);
          c.save();
          c.beginPath();
          c.rect(0, 84, 1200, 505);
          c.clip();
          c.drawImage(
            cover,
            (1200 - cover.width * scale) / 2,
            336 - (cover.height * scale) / 2,
            cover.width * scale,
            cover.height * scale,
          );
          c.restore();
        }
        c.font = "bold 46px Arial";
        c.textAlign = "center";
        ["←", "Открыть кейс ↗", "→"].forEach((label, i) => {
          const start = [20, 214, 1000][i],
            len = i === 1 ? 768 : 180;
          c.fillStyle = "#fff";
          c.fillRect(start, 602, len, 89);
          c.fillStyle = "#504f5e";
          c.fillRect(start + 5, 607, len, 89);
          c.fillStyle = "#d5d4cb";
          c.fillRect(start + 5, 607, len - 10, 79);
          c.fillStyle = "#151333";
          c.fillText(label, start + len * 0.5, 661);
        });
      });
      previous?.dispose();
      previous = tex;
      tex = m.map;
      m.dispose();
    }
    const photo = p < 0.66 || p > 2.31;
    if (photo) u.focus.value = -1;
    u.prior.value = previous || tex;
    u.wipe.value = photo || !previous ? 1 : 1 - stamp;
    u.picture.value = p < 0.66 ? disk.texture : p > 2.31 ? sunset : tex;
    const aspect = w / h,
      fit = Math.max(1, 1.695 / aspect);
    const zNear = 0.84 + 4.25 * Math.min(1, 1.69 / aspect),
      zFull = 0.81 + Math.max(11.3, 12.85 / aspect),
      zFocus = 0.84 + (mob ? 4.85 : 5.69) * fit;
    const z = mix(mix(mix(zNear, zFull, pull), zFocus, close), zNear, end);
    const angle =
      sin(pull * pi) * (mob ? 0.075 : 0.22) +
      0.081 * pull * (1 - close) +
      0.03 * x * pull * (1 - end);
    const cy = 2.89 - pull * (1 - close) * 0.97 - close * 0.16 * (1 - end);
    camera.position.set(
      angle * z,
      cy + pull * (1 - close) * 2.12 + y * 0.133 * pull * (1 - end),
      z,
    );
    camera.lookAt(0, cy, 0);
    u.crop.value.set(1, 1);
    if (photo) {
      const ar = p < 0.66 ? aspect : evening.width / evening.height;
      u.crop.value
        .set(Math.min(1, 1.695 / ar), Math.min(1, ar / 1.695))
        .multiplyScalar(1 + 0.077 * (1 - pull + end));
    }
    u.shine.value = ease(p, 0.02, 0.4) * (1 - end);
    u.flash.value =
      0.35 *
        (Math.max(0, 1 - Math.abs(p - 0.66) * 15) +
          Math.max(0, 1 - Math.abs(p - 2.31) * 15)) +
      0.032 * stamp;
    renderer.render(office, camera);
  }
  function hit(x, y) {
    ray.setFromCamera(new T.Vector2((2 * x) / w - 1, 1 - (2 * y) / h), camera);
    const v = ray.intersectObject(tv)[0]?.uv;
    const button = !v
      ? null
      : v.y > 0.17
        ? "open"
        : v.x < 0.18
          ? "prev"
          : v.x > 0.82
            ? "next"
            : "open";
    screen.uniforms.focus.value = ["prev", "open", "next"].indexOf(button);
    return button;
  }
  return { resize, draw, hit };
}
function textLabel(p, str, w, h, x, y, z, color = "#14151d") {
  return panel(
    p,
    paint(512, 128, (c) => {
      c.fillStyle = color;
      c.font = "bold 100px monospace";
      c.textAlign = "center";
      c.fillText(str, 256, 100, 500);
    }),
    w,
    h,
    x,
    y,
    z,
  );
}
