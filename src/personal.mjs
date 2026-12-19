import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
const env = new T.PMREMGenerator(renderer).fromScene(
  new RoomEnvironment(),
  0.04,
).texture;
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
    box(root, 0xc2d6ae, 1.06, 1.38, 0.14, 0.83, -0.2, 0.17);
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
        '#384409',
      );
      textLabel(a, label, 2.24, 0.62, 0, -0.83, 0.212);
      parts.push(a);
    }
    spark(root, 1.96, 1.28, 0.6, 0.51);
    spark(root, -2, -1, 0.6, 0.38);
  } else {
    box(root, 0x456909, 3.68, 2.7, 0.82, 0, 0, 0, 0.22);
    box(root, blue, 3.38, 2.42, 0.84, 0, 0, 0.31, 0.26);
    textLabel(root, 'Enter', 1.69, 0.55, -0.48, -0.55, 0.742, '#151515');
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
  return (t, s, x) => {
    root.rotation.set(
      0.21 + Math.sin(t) * 0.08,
      -0.35 + x * 0.3 + s * 1.6,
      0.1 + s * 0.45,
    );
    if (type === 'layers') {
      root.rotation.set(0.51, 0.68 + s, 0.05);
      parts.forEach((m, i) => {
        m.position.y = (i - 1) * (0.78 + Math.sin(t) * 0.075 + s * 0.4);
        m.rotation.y = (i - 1) * s * 0.9;
      });
    }
    if (type === 'search') root.rotation.z = 0.72 + s * 0.8;
    if (type === 'key') root.rotation.set(-0.42 + s, -0.5 + s, 0.19);
    if (type === 'disk') parts.forEach((m, i) => (m.visible = i === 0));
  };
}
const shell = new T.MeshStandardMaterial({
  color: 0xf2f5ff,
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
  color: 0x9cdb14,
  metalness: 0.4,
  roughness: 0.2,
});
const led = new T.MeshBasicMaterial({ color: 0xd6ff7c });
function ball(p, c, x, y, z, w, h = w, d = w) {
  const o = mesh(p, new T.SphereGeometry(1, 56, 40), c, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
function band(p, c, r, h, y, x = 0, z = 0) {
  return mesh(p, new T.CylinderGeometry(r, r, h, 56), c, x, y, z);
}
function robot(p) {
  const body = group(p, 0, -0.94, 0);
  box(body, alloy, 1.55, 1.7, 0.74, 0, 0, -0.59, 0.23);
  box(body, cobalt, 1.61, 1.13, 0.6, 0, 0, -0.65, 0.18);
  ball(body, shell, 0, -0.13, 0, 0.81, 0.97, 0.66);
  band(body, rubber, 0.695, 0.2, 0.61);
  band(body, alloy, 0.748, 0.105, 0.68);
  band(body, cobalt, 0.72, 0.07, 0.5);
  box(body, alloy, 0.85, 0.53, 0.19, 0, -0.1, 0.61, 0.09);
  box(body, rubber, 0.78, 0.46, 0.16, 0, -0.1, 0.65, 0.08);
  textLabel(body, 'LANCER', 0.6, 0.2, 0, -0.03, 0.74, '#ffffff');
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
  box(head,shell,2.77,2.76,1.93,0,0,0,.24);
  box(head,alloy,2.47,2.43,.93,0,.015,-.81,.22);
  box(head,shell,2.38,2.32,.89,0,.015,-.89,.2);
  box(head,alloy,2.51,2.05,.32,0,.195,.84,.16);
  box(head,rubber,2.43,1.97,.34,0,.195,.87,.16);
  box(head,0x050d13,2.27,1.81,.35,0,.195,.9,.16);
  // Disk slot, eject button, speaker grille, and power indicator.
  box(head,alloy,1.32,.13,.06,.42,-1.025,.966,.03);
  box(head,rubber,1.24,.073,.04,.42,-1.025,.986,.018);
  box(head,cobalt,.17,.052,.045,.94,-1.17,.965,.018);
  box(head,alloy,.29,.26,.055,-.89,-1.03,.96,.04);
  box(head,led,.16,.13,.04,-.89,-1.03,.99,.025);
  for(let i=0;i<8;i++){
    box(head,alloy,.068,.025,.59,-.76+i*.22,1.377,-.2,.01);
    for(const k of [-1,1])box(head,rubber,.025,.31,.057,k*1.383,-.88,-.43+i*.115,.01);
  }
  box(head,rubber,2.25,.18,1.53,0,-1.395,0,.052);
  box(head,shell,2.56,.19,1.82,0,-1.529,.01,.065);
  box(head,alloy,2.36,.063,1.63,0,-1.63,.02,.025);
  const eyes = [];
  const glow = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0, '#d5ff11');
    g.addColorStop(0.24, '#aaff0099');
    g.addColorStop(0.55, '#adff0044');
    g.addColorStop(1, '#94ff0000');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  glow.blending = T.AdditiveBlending;
  const arms = [],
    gloves = [];
  for (const k of [-1, 1]) {
    const eye=group(head,k*.455,.205,1.09);
    panel(eye,glow,1,1.44,0,0,.005);
    ['01110','11111','11111','11111','11111','11111','01110'].forEach((row,i)=>{
      [...row].forEach((v,j)=>{if(v==='1')mesh(eye,new T.BoxGeometry(.091,.091,.012),led,(j-2)*.103,(3-i)*.103,.015)});
    });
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
  const antenna = group(head, 1.31, 0.48, -0.23);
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
    const lid = Math.min(1, Math.abs((t % 4.8) - 4.65) / .125);
    eyes.forEach((e) => (e.scale.y = .09 + .91 * lid * lid * (3 - 2 * lid)));
    arms[0].rotation.z =
      -1.38 + Math.sin(t * 2) * 0.17 + Math.min(0, reach) * 0.28;
    arms[1].rotation.z = 0.82 + Math.sin(t) * 0.12 + Math.max(0, reach) * 0.88;
  };
}
function rocket(root) {
  const craft = group(root);
  ball(craft, shell, 0, 0.24, 0, 0.86, 1.94, 0.86);
  band(craft, cobalt, 0.85, 0.14, -0.2);
  band(craft, alloy, 0.741, 0.36, -0.97);
  band(craft, rubber, 0.62, 0.18, -1.23);
  const nozzle = mesh(
    craft,
    new T.CylinderGeometry(0.42, 0.56, 0.45, 48),
    chrome,
    0,
    -1.48,
    0,
  );
  const glass = group(craft, 0, 0.52, 0.79);
  glass.rotation.x = Math.PI / 2 - 0.09;
  band(glass, alloy, 0.458, 0.16, 0.01);
  band(glass, cobalt, 0.402, 0.125, 0.095);
  ball(glass, rubber, 0, 0.13, 0, 0.35, 0.146, 0.35);
  ball(glass, led, -0.12, 0.26, 0.09, 0.045, 0.02, 0.08);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ball(glass, shell, 0.43 * Math.cos(a), 0.106, 0.43 * Math.sin(a), 0.022);
  }
  for (const k of [-1, 1]) {
    const fin = group(craft, k * 0.92, -0.62, 0);
    fin.rotation.z = k * 0.48;
    ball(fin, cobalt, 0, 0, 0, 0.273, 0.984, 0.28);
  }
  ball(craft, cobalt, 0, 1.9, 0, 0.45, 0.32, 0.45);
  const fire = group(craft, 0, -1.64, 0);
  for (let i = -1; i < 2; i++)
    ball(
      fire,
      i ? cobalt : led,
      i * 0.26,
      -0.46,
      0,
      0.16,
      i ? 0.52 : 0.83,
      0.155,
    );
  const sparks = [
    spark(root, -1.83, 0.5, 0, 0.37),
    spark(root, 1.84, -0.24, 0, 0.47),
  ];
  return (t, s, x) => {
    root.rotation.z = -0.42 - 0.08 * Math.sin(t);
    craft.rotation.y = Math.sin(t) * 0.32 + x * 0.6;
    fire.scale.y = 0.74 + 0.25 * Math.sin(t * 23);
    craft.position.y = 0.2 * Math.sin(t * 2);
    sparks.forEach((a) => (a.rotation.z = t));
  };
}

function conversation(root) {
  const bubbles = [];
  for (const k of [-1, 1]) {
    const g = group(root, -k * 0.51, k * 0.59, k * 0.35);
    bubbles.push(g);
    const c = k === 1 ? cobalt : shell;
    box(g, c, 3.04, 1.74, 0.56, 0, 0, 0, 0.276);
    const tail = box(g, c, 0.74, 0.71, 0.37, -k * 0.89, -0.71, 0, 0.125);
    tail.rotation.z = Math.PI / 4;
    for (let j = 0; j < 3; j++)
      ball(g, k === 1 ? rubber : alloy, (j - 1) * 0.52, 0.04, 0.268, 0.16);
  }
  spark(root, 1.66, 1.45, 0.42, 0.46);
  return (t, s, x) => {
    root.rotation.set(0.13, -0.32 + x * 0.26 + s * 0.6, 0.14);
    bubbles.forEach((g, i) => {
      const sign = i === 0 ? -1 : 1;
      g.rotation.y = sign * 0.31;
      g.position.y = sign * (0.64 + 0.1 * Math.sin(t * 2) + Math.abs(s) * 0.58);
      g.position.z = sign * (0.36 + s);
      for (let j = 2; j < 5; j++)
        g.children[j].scale.y = 0.155 + 0.045 * Math.sin(j * 1.6 + t * 4);
    });
  };
}
function radar(root) {
  const circle = (r, w, z, c) =>
    mesh(root, new T.TorusGeometry(r, w, 16, 84), c, 0, 0, z);
  mesh(root, new T.CylinderGeometry(2.07, 2.07, 0.49, 88), alloy).rotation.x =
    Math.PI / 2;
  mesh(root, new T.CylinderGeometry(1.95, 1.95, 0.52, 88), rubber).rotation.x =
    Math.PI / 2;
  circle(1.97, 0.112, 0.27, chrome);
  for (const n of [1, 2, 3])
    circle(n * 0.584, 0.017, 0.278, n === 3 ? cobalt : alloy);
  for (let j = 0; j < 48; j++) {
    const a = (j * Math.PI) / 24;
    box(
      root,
      j % 4 ? alloy : led,
      0.024,
      j % 4 ? 0.075 : 0.16,
      0.03,
      1.65 * Math.sin(a),
      1.65 * Math.cos(a),
      0.28,
      0.01,
    ).rotation.z = -a;
  }
  for (const a of [0, Math.PI / 2])
    box(root, alloy, 0.016, 3.3, 0.018, 0, 0, 0.278).rotation.z = a;
  const sweep = group(root, 0, 0, 0.325);
  for (let i = 0; i < 32; i++) {
    const c = new T.MeshBasicMaterial({
      color: 0xabff40,
      transparent: true,
      opacity: 0.43 * (1 - i / 32) ** 2,
      depthWrite: false,
      side: T.DoubleSide,
    });
    mesh(
      sweep,
      new T.RingGeometry(0.08, 1.72, 7, 1, -0.037 * (i + 1), 0.038),
      c,
    );
  }
  box(sweep, led, 1.72, 0.05, 0.05, 0.86, 0, 0, 0.025);
  ball(root, chrome, 0, 0, 0.36, 0.15);
  const targets = [
    [0.68, 1.02],
    [-0.64, 0.52],
    [-0.89, -0.77],
    [0.54, -0.58],
  ].map(([x, y]) => ball(root, cobalt, x, y, 0.39, 0.135));
  return (t, s, x) => {
    root.rotation.set(0.47 + s * 0.4, 0.26 + x * 0.4 + s * 0.6, 0.04);
    sweep.rotation.z = t * 1.17 + 0.77 + s * 4;
    targets.forEach((m, i) =>
      m.scale.setScalar(0.137 + 0.047 * Math.sin(t * 3 + i * 1.4)),
    );
  };
}
function network(root) {
  const nodes = [];
  const central = ball(root, cobalt, 0, 0, 0, 0.76);
  const ring = mesh(root, new T.TorusGeometry(0.92, 0.044, 16, 60), chrome);
  ring.rotation.x = 0.72;
  for (let j = 0; j < 7; j++) {
    const a = (j * Math.PI * 2) / 7 + 0.22;
    const g = group(root);
    g.rotation.z = a;
    g.rotation.x = ((j % 3) - 1) * 0.65;
    const length = j % 2 ? 1.62 : 2.08;
    mesh(
      g,
      new T.CylinderGeometry(0.038, 0.038, length, 12),
      chrome,
      0,
      length / 2,
      0,
    );
    const n = ball(
      g,
      j % 3 === 0 ? cobalt : shell,
      0,
      length,
      0,
      j % 2 ? 0.28 : 0.37,
    );
    if (j % 2 === 0)
      mesh(
        g,
        new T.TorusGeometry(0.42, 0.027, 12, 48),
        alloy,
        0,
        length,
        0,
      ).rotation.x = 1;
    nodes.push(g);
  }
  return (t, s, x) => {
    root.rotation.set(
      0.22 * Math.sin(t * 0.7),
      x * 0.5 + 0.32 * Math.cos(t * 0.56) + s,
      0.18 * t + s * 1.6,
    );
    ring.rotation.y = 0.62 * t;
    nodes.forEach((g, i) =>
      g.scale.setScalar(
        0.98 + 0.07 * Math.sin(t * 1.22 + i) - Math.abs(s) * 0.54,
      ),
    );
    central.scale.setScalar(0.76 + 0.08 * Math.sin(t * 1.5));
  };
}
function metrics(root) {
  const bars = [];
  for (let i = 0; i < 4; i++) {
    const g = group(root, (i - 1.5) * 0.98, -1.47, 0);
    const height = [0.82, 1.59, 2.03, 3.02][i];
    box(
      g,
      [alloy, shell, chrome, cobalt][i],
      0.79,
      height,
      1.06,
      0,
      height / 2,
      0,
      0.1,
    );
    bars.push(g);
  }
  box(root, rubber, 4.52, 0.24, 1.5, 0, -1.56, 0, 0.11);
  const path = [
    [-1.95, -0.2, 1.02],
    [-0.9, 0.85, 1.02],
    [-0.31, 0.45, 1.02],
    [1.45, 2.25, 1.02],
  ];
  function segment(a, b) {
    const pa = new T.Vector3(...a),
      pb = new T.Vector3(...b);
    const mid = pa.clone().lerp(pb, 0.5),
      dir = pb.clone().sub(pa);
    const stick = mesh(
      root,
      new T.CapsuleGeometry(0.08, dir.length(), 5, 12),
      cobalt,
      ...mid.toArray(),
    );
    stick.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      dir.normalize(),
    );
  }
  for (let i = 1; i < path.length; i++) segment(path[i - 1], path[i]);
  segment([0.75, 2.25, 1.02], path[3]);
  segment([1.45, 1.55, 1.02], path[3]);
  return (t, s, x) => {
    root.rotation.set(0.27, -0.42 + x * 0.33 + s * 0.53, -0.075);
    bars.forEach(
      (g, j) =>
        (g.scale.y = Math.max(
          0.04,
          1 + Math.sin(t * 1.5 - j) * 0.08 - Math.abs(s) * (1 + j * 0.29),
        )),
    );
  };
}

function makeModel(scene, type) {
  const carrier = group(scene),
    root = group(carrier);
  let size = 5.8,
    update;
  if (type === 'dialog') update = conversation(root);
  else if (type === 'radar') update = radar(root);
  else if (type === 'semantic') update = network(root);
  else if (type === 'chart') update = metrics(root);
  else if (type === 'rocket') {
    update = rocket(root);
    size = 6.2;
  } else if (type === 'astro') {
    update = robot(root);
    size = 6.88;
  } else if (type === 'pointer') {
    const a = cursor(root);
    a.position.set(0, 0, 0);
    a.children[0].material = shell;
    size = 2.5;
    update = (t, s) =>
      a.rotation.set(0.15, 0.16 + t * 0.0 + s * 3, -0.25 + Math.sin(t) * 0.14);
  } else if (type === 'star') {
    spark(root, 0, 0, 0, 1);
    size = 2.15;
    update = (t, s) =>
      root.rotation.set(0.1, 0.45 * Math.sin(t), 0.27 + t * 0.2 + s * 2);
  } else if (type === 'planet') {
    ball(root, cobalt, 0, 0, 0, 1);
    mesh(root, new T.TorusGeometry(1.48, 0.073, 20, 90), chrome).rotation.x =
      1.27;
    size = 3.45;
    update = (t, s) =>
      root.rotation.set(0.04, 0.12, -0.45 + 0.13 * Math.cos(t) + s * 2);
  } else update = object(root, type);
  // Move each component away from the assembly centre. Keep its original
  // transform so the same motion can be scrubbed in either direction.
  const pieces = root.children.map((o, i) => {
    const direction = o.position.clone();
    direction.z += Math.cos(i * 4.4) * 0.85;
    direction.x += Math.cos(i * 2.4) * 0.82;
    direction.y += Math.sin(i * 2.4) * 0.82;
    return {
      o,
      position: o.position.clone(),
      angles: o.rotation.clone(),
      direction: direction.normalize().multiplyScalar(2.4 + (i % 4)),
    };
  });
  return {
    carrier,
    root,
    pose(m, t, px, py) {
      const { x, y, z, side, roll, turn, burst, reach } = m;
      carrier.position.set(x, -y, z);
      carrier.rotation.z = -roll;
      carrier.scale.setScalar(side / size);
      if (m.assembly)
        for (const part of pieces) {
          part.o.position.copy(part.position);
          part.o.rotation.copy(part.angles);
        }
      update(t, turn, px, py, reach);
      if (m.assembly && burst)
        for (const [i, part] of pieces.entries()) {
          part.o.position.addScaledVector(part.direction, burst);
          part.o.rotation.x += burst * ((i % 3) + 1) * 1.3;
          part.o.rotation.y += burst * (i % 2 ? 3 : -3);
        }
    },
  };
}

// All mesh coordinates are in CSS pixels. One camera, one depth buffer,
// one robot throughout the flight.
export function flight(host) {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(0, 1, 0, -1, 0.1, 12000);
  camera.position.z = 6000;
  scene.environment = env;
  scene.environmentIntensity = 0.51;
  put(scene, new T.HemisphereLight(0xbcdcff, 0x505664, 0.87));
  put(scene, new T.DirectionalLight(0xfffaff, 1.6), -4, 7, 5);
  put(scene, new T.DirectionalLight(0xb4ed65, 4.7), 4, -2, -2);
  put(scene, new T.DirectionalLight(0x747b98, 3.15), -2, -4, -1);
  const registry = new Map(),
    hand = new T.Vector3();
  const fragments = new T.InstancedMesh(
    new T.BoxGeometry(1, 1, 1),
    new T.MeshStandardMaterial({ roughness: 0.27, metalness: 0.48 }),
    180,
  );
  fragments.frustumCulled = false;
  scene.add(fragments);
  const temp = new T.Object3D();
  for (let i = 0; i < 180; i++)
    fragments.setColorAt(
      i,
      new T.Color([0xc3ff56, 0xffffff, 0x85909b, 0x99d633][i % 4]),
    );
  host.append(renderer.domElement);
  let width, height;
  return (models, shards, t, px, py) => {
    if (width !== innerWidth || height !== innerHeight) {
      width = innerWidth;
      height = innerHeight;
      camera.right = width;
      camera.bottom = -height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(2, devicePixelRatio, 1900 / width));
      renderer.setSize(width, height, false);
    }
    for (const m of models) {
      let node = registry.get(m);
      if (!m.visible) {
        if (node) node.carrier.visible = false;
        continue;
      }
      if (!node) {
        node = makeModel(scene, m.type);
        registry.set(m, node);
      }
      node.carrier.visible = true;
      node.pose(m, t, px, py);
      if (m.type === 'astro') {
        node.root.userData.gloves[m.reach > 0 ? 1 : 0].getWorldPosition(hand);
        m.hand = [hand.x, -hand.y];
      }
    }
    fragments.count = Math.min(shards.length, 180);
    for (let i = 0; i < fragments.count; i++) {
      const a = shards[i];
      temp.position.set(a.x, -a.y, a.z);
      temp.rotation.set(a.theta, a.theta * 1.35, a.theta * 0.7);
      temp.scale.set(a.size, a.size * 0.72, a.size * 0.86);
      temp.updateMatrix();
      fragments.setMatrixAt(i, temp.matrix);
    }
    fragments.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  };
}
