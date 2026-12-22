import { meadow } from "./summer-meadow.mjs";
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
const led = new T.MeshBasicMaterial({ color: 0xbaff69 });
function ball(p, c, x, y, z, w, h = w, d = w) {
  const o = mesh(p, new T.SphereGeometry(1, 18, 12), c, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
function band(p, c, r, h, y, x = 0, z = 0) {
  return mesh(p, new T.CylinderGeometry(r, r, h, 22), c, x, y, z);
}
// A wind-up bath toy with a tiny helicopter rotor.
function duck(parent) {
  const root = group(parent),
    body = group(root),
    head = group(body, -0.54, 0.46, 0);
  const vinyl = new T.MeshStandardMaterial({
    color: 0xffbd00,
    roughness: 0.27,
  });
  const beak = new T.MeshStandardMaterial({ color: 0xff4b08, roughness: 0.34 });
  const eyes = new T.MeshBasicMaterial({ color: 0x171427 });
  const white = new T.MeshBasicMaterial({ color: 0xfff9df });
  ball(body, vinyl, 0.18, -0.34, 0, 1.05, 0.64, 0.76);
  ball(body, vinyl, 0.93, -0.25, 0, 0.54, 0.32, 0.49).rotation.z = 0.62;
  ball(head, vinyl, 0, 0, 0, 0.72, 0.72, 0.7);
  const bill = group(head, -0.66, -0.16, 0);
  ball(bill, beak, -0.12, -0.08, 0, 0.37, 0.11, 0.39);
  ball(bill, 0x972d08, -0.13, -0.028, 0, 0.378, 0.048, 0.405);
  ball(bill, beak, -0.14, 0.043, 0, 0.405, 0.135, 0.426).rotation.z = -0.09;
  const wings = [];
  for (const k of [-1, 1]) {
    ball(head, eyes, -0.43, 0.09, k * 0.54, 0.117, 0.145, 0.094);
    ball(head, white, -0.487, 0.148, k * 0.608, 0.036);
    ball(bill, 0xa1330e, -0.15, 0.167, k * 0.115, 0.035, 0.018, 0.024);
    const wing = group(body, -0.245, -0.34, k * 0.625);
    ball(wing, vinyl, 0.52, 0, 0, 0.625, 0.334, 0.222);
    wings.push(wing);
  }
  band(head, 0x1147b8, 0.253, 0.099, 0.69);
  band(head, chrome, 0.044, 0.27, 0.823);
  const rotor = group(head, 0, 0.965, 0);
  for (const k of [-1, 1]) {
    ball(rotor, 0xff293c, 0.53 * k, 0, 0, 0.57, 0.047, 0.142);
    ball(rotor, ivory, 0.99 * k, 0, 0, 0.128, 0.045, 0.089);
  }
  ball(rotor, chrome, 0, 0, 0, 0.126, 0.118, 0.126);
  return {
    root,
    pose(t, x, y, kick) {
      const u = 1 - kick,
        flip = ease(u, 0, 1),
        jump = sin(pi * flip);
      root.rotation.set(
        0.16 + 0.07 * sin(t * 2) - 0.08 * y,
        0.57 + x * 0.39 + 0.12 * sin(t),
        -0.09 + 0.084 * sin(t * 1.8),
      );
      body.rotation.x = 2 * pi * flip;
      head.rotation.z = sin(t * 1.9) * 0.082 + y * 0.16;
      bill.rotation.z = 0.12 * jump * sin(t * 26);
      rotor.rotation.y = t * 6 + flip * pi * 6;
      wings.forEach((v, i) => {
        v.rotation.z = 0.23 + 0.1 * sin(t * 3);
        v.rotation.y = (i ? 1 : -1) * jump * 0.75;
      });
      return jump;
    },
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
// Use the same line drawing on the CRT and the physical keycaps.
function drawArrow(ctx, x, y, angle, size, enter = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  ctx.strokeStyle = ctx.fillStyle;
  ctx.lineWidth = 8;
  ctx.lineJoin = ctx.lineCap = "round";
  ctx.beginPath();
  if (enter) ctx.moveTo(-26, 22);
  ctx.lineTo(-26, 0);
  ctx.lineTo(26, 0);
  ctx.moveTo(5, -21);
  ctx.lineTo(26, 0);
  ctx.lineTo(5, 21);
  ctx.stroke();
  ctx.restore();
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
      [
        "Esc",
        ...Array.from({ length: 12 }, (_, i) => "F" + (i + 1)),
        "Pr",
        "Del",
      ],
      ["~", ..."1234567890-=", "←"],
      ["Tab", ..."QWERTYUIOP[]", "↲"],
      ["Caps", ..."ASDFGHJKL;'", "Enter"],
      ["Shift", ..."ZXCVBNM,./", "Shift"],
      ["Ctrl", "Alt", "◆", "", "◆", "Alt", "Ctrl"],
    ];
  const extra = [
    ["Ins", "Hm", "Pg", "N", "/", "*", "−"],
    ["Del", "End", "Pg", "7", "8", "9", "+"],
    ["", "", "", "4", "5", "6", "+"],
    ["", "", "", "1", "2", "3", "↲"],
    ["", "↑", "", "0", "0", ".", "↲"],
    ["←", "↓", "→", "0", "0", ".", "↲"],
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
      keys.push([x + w * 0.5, j * 0.206 - 0.5, w - 0.021, labels[j][i] || ""]);
      x += w;
    }
    for (let i = 0; i < 7; i++)
      if (!(j === 3 && i < 3) && !(j === 4 && i !== 1 && i < 3))
        keys.push([
          0.976 + i * 0.19 + (i > 2 ? 0.06 : 0),
          j * 0.206 - 0.5,
          0.174,
          extra[j][i],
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
      const px = (x / 4.86 + 0.5) * 1024,
        py = 160 + (z / 1.48) * 320;
      const turn = ["→", "↓", "←", "↑", "↲"].indexOf(str);
      if (turn < 0) c.fillText(str, px, py + 5);
      else
        drawArrow(
          c,
          px,
          py,
          turn === 4 ? Math.PI : (turn * Math.PI) / 2,
          0.27,
          turn === 4,
        );
    });
  });
  // Share one glyph atlas and a single indexed draw across the keyboard.
  const positions = [],
    uv = [],
    indices = [];
  keys.forEach(([x, z, w], i) => {
    for (const [dx, dz] of [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, -1],
    ]) {
      const px = x + (dx * w) / 2,
        pz = z + dz * 0.089;
      positions.push(px, 0.244, pz);
      uv.push(0.5 + px / 4.86, 0.5 - pz / 1.48);
    }
    const a = 4 * i;
    indices.push(a, a + 1, a + 2, a, a + 2, a + 3);
  });
  const glyphs = new T.BufferGeometry();
  const vertices = new T.Float32BufferAttribute(positions, 3);
  glyphs.setAttribute("position", vertices);
  glyphs.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  glyphs.setIndex(indices);
  keyboard.add(new T.Mesh(glyphs, label));
  const held = new Map(),
    tmp = new T.Matrix4(),
    ink = new T.Color();
  function press(id, down = true) {
    if (down) held.set(id, { start: performance.now(), release: Infinity });
    else if (held.has(id)) {
      const hit = held.get(id);
      hit.release = Math.max(hit.start + 105, performance.now());
    }
  }
  function animateKeys() {
    if (!held.size) return;
    const now = performance.now();
    for (const [i, state] of held) {
      const amount =
        ease(now - state.start, 0, 56) *
        (1 - ease(now - state.release, 0, 145));
      inst.getMatrixAt(i, tmp);
      tmp.elements[13] = 0.174 - amount * 0.067;
      inst.setMatrixAt(i, tmp);
      inst.setColorAt(
        i,
        ink.setHex(i % 6 === 0 ? 0xc7bcb1 : 0xfff9ea).lerp(glow, amount),
      );
      for (let j = 0; j < 4; j++)
        vertices.setY(i * 4 + j, 0.244 - 0.067 * amount);
      if (now >= state.release + 145) held.delete(i);
    }
    inst.instanceMatrix.needsUpdate =
      inst.instanceColor.needsUpdate =
      vertices.needsUpdate =
        true;
  }
  const glow = new T.Color(0x86e5ff),
    localRay = new T.Ray(),
    plane = new T.Plane(new T.Vector3(0, 1, 0), -0.244),
    keyPoint = new T.Vector3();
  function keyAt(ray) {
    const point = localRay
      .copy(ray)
      .applyMatrix4(tmp.copy(keyboard.matrixWorld).invert())
      .intersectPlane(plane, keyPoint);
    if (!point || Math.abs(point.x) > 2.43 || Math.abs(point.z) > 0.72)
      return -1;
    return keys.findIndex(
      ([x, z, w]) =>
        Math.abs(x - point.x) <= w / 2 + 0.01 && Math.abs(z - point.z) <= 0.103,
    );
  }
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
  return { tv, pc, keyboard, keyAt, press, animateKeys, held };
}
export function create(stage, sky, maker) {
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

  const toy = duck(day),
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
  const sprite = bitmap(maker);
  sprite.magFilter = sprite.minFilter = T.NearestFilter;
  sprite.generateMipmaps = false;
  const guide = panel(
    day,
    new T.ShaderMaterial({
      transparent: true,
      uniforms: { picture: { value: sprite } },
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;uniform sampler2D picture;
void main(){
 vec4 ink=texture2D(picture,v);
 if(ink.a<.45)discard;
 float grain=fract(sin(dot(floor(v*195.),vec2(12.9898,78.233)))*43758.5453)-.5;
 float m=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)m+=texture2D(picture,v+vec2(float(i),float(j))/155.).a;
 vec3 tint=mix(vec3(.067,.043,.061),ink.rgb,.94);
 gl_FragColor=vec4(tint*(1.+grain*.33),smoothstep(3.,7.,m));
 #include <colorspace_fragment>
}`,
    }),
    1,
    1,
    0,
    0,
    150,
  );
  const toyShadow = shade(day, 0, -200, 1, 1, 0);
  toyShadow.rotation.set(0, 0, 0);
  const bg = bitmap(sky);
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
  const { tv, pc, keyboard, keyAt, press, animateKeys, held } =
    roomObjects(office);
  const screen = new T.ShaderMaterial({
    uniforms: {
      picture: { value: null },
      prior: { value: null },
      wipe: { value: 1 },
      crop: { value: new T.Vector2(1, 1) },
      power: { value: 0 },
      shine: { value: 0 },
      flash: { value: 0 },
      focus: { value: -1 },
    },
    vertexShader:
      "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 v;uniform sampler2D picture;uniform sampler2D prior;uniform float wipe;uniform vec2 crop;uniform float power;uniform float shine;uniform float flash;uniform float focus;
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
 float beam=1.-smoothstep(power*.56,power*.56+.025,abs(q.y));
 rgb=mix(vec3(.015,.007,.033)*(1.+.13*cos(v.y*1200.)),rgb,beam*power)+vec3(.37,.45,.8)*beam*(1.-power)*sin(3.14159*power);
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
    const { size: sizeY, x, y, feet } = meadow(w, h);
    guide.scale.set(sizeY, sizeY, 1);
    guide.position.set(x - w / 2 + sizeY / 2, h / 2 - y - sizeY / 2, 150);
    sh.scale.set(sizeY * 0.68, sizeY * 0.089, 1);
    sh.position.set(guide.position.x + sizeY * 0.095, h / 2 - feet, -200);

    toyShadow.scale.set(dim * 0.31, dim * 0.038, 1);
    toyShadow.position.set(0, -0.335 * h, -202);
  }
  function draw(p, t, x, y, hi, wave, index, cover, name, stamp, total, demo) {
    const u = screen.uniforms;
    if (p < 0.48) {
      const jump = toy.pose(t, x, y, wave);
      toy.root.scale.setScalar(Math.min(h * 0.117, w * 0.157));
      toy.root.position.set(
        dim * (x * 0.022 + 0.009 * sin(0.75 * t)),
        -h * (mob ? -0.015 : 0.097) +
          dim * (0.017 * sin(t * 1.58) + jump * 0.047 - y * 0.017),
        10,
      );
      toyShadow.material.opacity = 0.29 - jump * 0.13;
      stars.forEach((v, i) => {
        const r =
          dim *
          [0.012, 0.021, 0.011, 0.018, 0.009, 0.014][i] *
          (0.94 + 0.14 * sin(t * 2 + i));
        v.position.set(
          w * [-0.157, 0.196, 0.254, -0.2, -0.31, 0.338][i],
          h *
            (mob
              ? i === 4
                ? 0.118
                : 0.328
              : [0.068, 0.042, -0.04, -0.105, 0.19, 0.26][i]) +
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
      renderer.render(day, ortho);
      return;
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
        c.fillText(
          (demo ? "D:  /  Демо  /  " : "D:  /  Кейсы  /  ") + name,
          46,
          59,
        );
        c.font = "39px monospace";
        c.fillText(
          "0" + (index + 1) + " / " + String(total).padStart(2, "0"),
          970,
          58,
        );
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
        ["", demo ? "Открыть сайт" : "Открыть кейс", ""].forEach((label, i) => {
          const start = [20, 214, 1000][i],
            len = i === 1 ? 768 : 180;
          c.fillStyle = "#fff";
          c.fillRect(start, 602, len, 89);
          c.fillStyle = "#504f5e";
          c.fillRect(start + 5, 607, len, 89);
          c.fillStyle = "#d5d4cb";
          c.fillRect(start + 5, 607, len - 10, 79);
          c.fillStyle = "#151333";
          const center = start + len * 0.5;
          if (i === 1) {
            c.fillText(label, center - 30, 662);
            drawArrow(
              c,
              center + c.measureText(label).width * 0.5 + 14,
              646,
              -Math.PI / 4,
              0.83,
            );
          } else drawArrow(c, center, 646, i === 0 ? Math.PI : 0, 1);
        });
      });
      previous?.dispose();
      previous = tex;
      tex = m.map;
      m.dispose();
    }
    // The computer enters as a physical object. Only project images reach its CRT.
    const arrival = ease(p, 0.58, 1.04),
      close = ease(p, 1.23, 1.63);
    const impact = Math.max(0, p - 1.04);
    const bounce =
      impact < 0.15
        ? 0.11 * sin((impact / 0.15) * pi) * (1 - impact / 0.15)
        : 0;
    pc.position.y = (1 - arrival) * (mob ? 12 : 7) + bounce;
    pc.rotation.y = (1 - arrival) * -1.4;
    pc.rotation.z = (1 - arrival) * 0.12;
    u.prior.value = previous || tex;
    u.wipe.value = !previous ? 1 : 1 - stamp;
    u.picture.value = tex;
    u.power.value = ease(p, 0.98, 1.105);
    const aspect = w / h,
      fit = Math.max(1, 1.695 / aspect);
    const z = mix(
      0.81 + Math.max(11.3, 12.85 / aspect),
      0.84 + (mob ? 4.85 : 5.69) * fit,
      close,
    );
    const angle = (1 - arrival) * 0.24 + 0.081 * (1 - close) + 0.03 * x;
    const cy = mix(1.92, 2.73, close);
    camera.position.set(angle * z, cy + (1 - close) * 2.12 + y * 0.133, z);
    camera.lookAt(0, cy, 0);
    u.shine.value = 1;
    u.flash.value = 0.032 * stamp;
    animateKeys();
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
    if (!button) {
      const id = keyAt(ray.ray);
      if (id >= 0) return "key-" + id;
    }
    return button;
  }
  return { resize, draw, hit, press, held };
}
