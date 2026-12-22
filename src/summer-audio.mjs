import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const tau = Math.PI * 2;
// A vector tunnel drawn like an early media-player visualizer.
export function tunnel(canvas) {
  const c = canvas.getContext("2d", { alpha: false });
  let active = false;
  return (fade, p, t) => {
    if (fade <= 0) {
      if (active) canvas.style.opacity = 0;
      active = false;
      return;
    }
    active = true;
    canvas.style.opacity = fade;
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      r = Math.min(w, h);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    c.fillStyle = "#040222";
    c.fillRect(0, 0, w, h);
    c.save();
    c.translate(w * 0.5, h * 0.5);
    c.globalCompositeOperation = "lighter";
    const v = t * 0.13 + p * 3.4;
    for (let j = 0; j < 320; j++) {
      const u = (v * 0.36 + j * 0.397) % 1,
        a = j * 7.89,
        d = 0.08 + u ** 3 * 1.35;
      c.fillStyle = "rgba(180,220,255," + u + ")";
      c.fillRect(Math.cos(a) * r * d, Math.sin(a) * r * d, u * 2.7, u * 2.7);
    }
    for (let j = 0; j < 86; j++) {
      const f = (j / 86 + v * 0.11) % 1,
        z = 0.043 + 1.6 * f ** 3;
      c.beginPath();
      const hue = ((j / 86) * 360 + t * 21 + 200) % 360;
      for (let i = 0; i <= 124; i++) {
        const a = (i / 124) * tau,
          rad =
            z *
            r *
            (1 +
              0.19 * Math.sin(5 * a + 8 * f + v) +
              0.1 * Math.cos(3 * a + 5 * f - v));
        const x = Math.cos(a) * rad + Math.cos(v + f * 7) * r * 0.056;
        const y = Math.sin(a) * rad + Math.sin(v + f * 5) * r * 0.063;
        c.lineTo(x, y);
      }
      c.strokeStyle =
        "hsla(" +
        hue +
        ",100%,58%," +
        (0.07 + 0.76 * Math.sin(Math.PI * f)) +
        ")";
      c.lineWidth = 0.5 + f * 1.8;
      c.stroke();
      if (j % 4 === 0) {
        c.lineWidth = 7;
        c.globalAlpha = 0.13;
        c.stroke();
        c.globalAlpha = 1;
      }
    }
    c.restore();
  };
}

export function createDeck(mount, press) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(33, 1, 0.1, 65);
  scene.environment = new T.PMREMGenerator(renderer).fromScene(
    new RoomEnvironment(),
    0.03,
  ).texture;
  scene.environmentIntensity = 0.39;
  const pearl = new T.MeshStandardMaterial({
    color: 0xfaf8f1,
    roughness: 0.27,
  });
  const metal = new T.MeshStandardMaterial({
    color: 0xd9e1eb,
    metalness: 0.93,
    roughness: 0.17,
  });
  const gray = new T.MeshStandardMaterial({ color: 0xa2acbd, roughness: 0.52 });
  const charcoal = new T.MeshStandardMaterial({
    color: 0x263344,
    roughness: 0.51,
  });
  function put(parent, obj, x = 0, y = 0, z = 0) {
    parent.add(obj);
    obj.position.set(x, y, z);
    return obj;
  }
  function obj(parent, geo, mat, ...xyz) {
    return put(parent, new T.Mesh(geo, mat), ...xyz);
  }
  function box(parent, mat, w, h, d, x, y, z, bevel) {
    return obj(parent, new RoundedBoxGeometry(w, h, d, 4, bevel), mat, x, y, z);
  }
  function disc(parent, mat, r, d, x, y, z) {
    const m = obj(parent, new T.CylinderGeometry(r, r, d, 64), mat, x, y, z);
    m.rotation.x = Math.PI / 2;
    return m;
  }
  function label(w, h) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return [
      canvas.getContext("2d"),
      new T.MeshBasicMaterial({ map, transparent: true }),
    ];
  }
  put(scene, new T.HemisphereLight(0xfffcfa, 0xb4bdde, 0.79));
  put(scene, new T.DirectionalLight(0xfff7dc, 1.55), -5, 7, 5);
  put(scene, new T.DirectionalLight(0xa7ddff, 2.5), 6, -3, -4);
  const deck = put(scene, new T.Group());
  box(deck, metal, 2.58, 4.23, 0.46, 0, 0, -0.08, 0.22);
  box(deck, pearl, 2.57, 4.22, 0.31, 0, 0, 0.15, 0.15);
  box(deck, gray, 2.21, 1.72, 0.05, 0, 1.025, 0.301, 0.025);
  box(deck, charcoal, 2.17, 1.68, 0.04, 0, 1.025, 0.32, 0.017);
  const [lcd, material] = label(512, 384);
  obj(deck, new T.PlaneGeometry(2.07, 1.56), material, 0, 1.025, 0.349);
  disc(deck, metal, 1.012, 0.025, 0, -0.916, 0.302);
  disc(deck, gray, 0.991, 0.033, 0, -0.916, 0.31);
  disc(deck, metal, 0.407, 0.04, 0, -0.916, 0.32);
  disc(deck, pearl, 0.392, 0.052, 0, -0.916, 0.33);
  const [wheel, print] = label(512, 512);
  wheel.textAlign = "center";
  wheel.fillStyle = "#414c63";
  wheel.font = "bold 34px Arial";
  wheel.fillText("MENU", 256, 86);
  function triangle(x, y, s) {
    wheel.beginPath();
    wheel.moveTo(x - 10 * s, y - 15);
    wheel.lineTo(x + 10 * s, y);
    wheel.lineTo(x - 10 * s, y + 15);
    wheel.fill();
  }
  for (const k of [-1, 1]) {
    const x = 256 + k * 187;
    triangle(x - 8, 256, k);
    triangle(x + 11, 256, k);
    wheel.fillRect(x + 23 * k, 241, 4, 30);
  }
  triangle(239, 446, 1);
  wheel.fillRect(257, 431, 6, 30);
  wheel.fillRect(269, 431, 6, 30);
  obj(deck, new T.PlaneGeometry(2, 2), print, 0, -0.916, 0.334);
  const plug = put(deck, new T.Group(), 0.78, 2.1, 0);
  obj(plug, new T.CylinderGeometry(0.104, 0.104, 0.33, 24), pearl, 0, 0.14);
  obj(plug, new T.CylinderGeometry(0.055, 0.078, 0.21, 24), gray, 0, 0.39);
  const ears = [];
  for (const k of [-1, 1]) {
    const ear = put(deck, new T.Group(), k * 1.93, k < 0 ? 0.12 : -0.28, 0.25);
    ears.push(ear);
    ear.rotation.set(0.16, k * -0.44, k * 0.53);
    const cap = obj(ear, new T.SphereGeometry(0.31, 36, 22), pearl);
    cap.scale.z = 0.91;
    disc(ear, gray, 0.302, 0.109, 0, 0, 0.113);
    disc(ear, pearl, 0.28, 0.11, 0, 0, 0.133);
    disc(ear, charcoal, 0.236, 0.014, 0, 0, 0.193);
    const [grille, g] = label(154, 154);
    grille.fillStyle = "#d5d9d8";
    grille.beginPath();
    grille.arc(77, 77, 76, 0, tau);
    grille.fill();
    grille.fillStyle = "#4b4d57";
    for (let i = -9; i <= 9; i++)
      for (let j = -9; j <= 9; j++) {
        if (i * i + j * j > 77) continue;
        grille.beginPath();
        grille.arc(77 + i * 8, 77 + j * 8, 2.8, 0, tau);
        grille.fill();
      }
    obj(ear, new T.PlaneGeometry(0.468, 0.468), g, 0, 0, 0.202);
    obj(
      ear,
      new T.CylinderGeometry(0.103, 0.081, 0.76, 28),
      pearl,
      0,
      -0.49,
      -0.085,
    );
    obj(
      ear,
      new T.CylinderGeometry(0.078, 0.061, 0.14, 24),
      gray,
      0,
      -0.9,
      -0.085,
    );
    const [letter, stamp] = label(64, 64);
    letter.fillStyle = "#56586a";
    letter.font = "bold 52px Arial";
    letter.fillText(k === 1 ? "R" : "L", 12, 52);
    obj(ear, new T.PlaneGeometry(0.13, 0.13), stamp, 0, -0.63, 0.012);
  }
  function wire(path) {
    const curve = new T.CatmullRomCurve3(path.map((a) => new T.Vector3(...a)));
    return obj(deck, new T.TubeGeometry(curve, 110, 0.032, 10, false), pearl);
  }
  const fork = [-0.4, -2.62, -0.25];
  wire([
    [0.78, 2.56, 0],
    [0.7, 2.96, 0],
    [-0.13, 3.18, -0.15],
    [-1.85, 2.38, -0.6],
    [-1.67, 0.63, -0.75],
    [-1.34, -1.62, -0.42],
    fork,
  ]);
  obj(deck, new T.CylinderGeometry(0.074, 0.076, 0.24, 16), pearl, ...fork);
  ears.forEach((ear, i) => {
    const start = new T.Vector3(0, -0.94, -0.085)
      .applyEuler(ear.rotation)
      .add(ear.position);
    const k = i === 0 ? -1 : 1;
    wire([
      start.toArray(),
      [start.x + k * 0.21, start.y - 0.46, 0.08],
      [k * 2.38, -2.17, 0.23],
      [k * 1.5, -2.97, 0.28],
      [k * 0.45, -2.74, 0.06],
      fork,
    ]);
  });
  const ray = new T.Raycaster(),
    spot = new T.Vector2(),
    plane = new T.PlaneGeometry(2.08, 2.08);
  const buttons = obj(
    deck,
    plane,
    new T.MeshBasicMaterial({ visible: false }),
    0,
    -0.916,
    0.37,
  );
  const center = new T.Vector2(0.5, 0.5);
  const area = (e) => {
    const b = mount.getBoundingClientRect();
    spot.set(
      ((e.clientX - b.left) / b.width) * 2 - 1,
      1 - ((e.clientY - b.top) / b.height) * 2,
    );
    ray.setFromCamera(spot, camera);
    const pt = ray.intersectObject(buttons)[0]?.uv;
    return !pt || pt.distanceTo(center) > 0.5
      ? null
      : pt.y > 0.75
        ? "menu"
        : pt.x < 0.28
          ? -1
          : pt.x > 0.72
            ? 1
            : 0;
  };
  const el = renderer.domElement;
  el.onpointermove = (e) =>
    (el.style.cursor = area(e) === null ? "default" : "pointer");
  let menu = false,
    prev = "",
    lastTime = -1;
  el.onclick = (e) => {
    const key = area(e);
    if (key === "menu") {
      menu = !menu;
      prev = "";
      paint();
      renderer.render(scene, camera);
    } else if (key !== null) {
      menu = false;
      press(key);
    }
  };
  let duration = 22,
    song = 0,
    ticks = 0,
    playing = false;
  const names = ["Август", "Балкон", "Дворы"];
  function paint() {
    const d = lcd;
    d.fillStyle = "#b9daf4";
    d.fillRect(0, 0, 512, 384);
    d.fillStyle = "#163a69";
    d.font = "bold 35px Arial";
    d.textAlign = "center";
    d.fillText(menu ? "Плейлист" : "Сейчас играет", 256, 43);
    d.fillRect(0, 58, 512, 4);
    d.fillRect(452, 18, 40, 21);
    d.fillRect(494, 24, 4, 10);
    if (menu) {
      names.forEach((s, i) => {
        d.fillStyle = "#15396c";
        if (song === i) {
          d.fillRect(0, i * 90 + 78, 512, 84);
          d.fillStyle = "#d4ecff";
        }
        d.fillText("0" + (i + 1) + "   " + s, 256, 134 + i * 90);
      });
    } else {
      d.font = "bold 32px monospace";
      if (playing) {
        d.beginPath();
        d.moveTo(145, 94);
        d.lineTo(167, 106);
        d.lineTo(145, 118);
        d.fill();
      } else {
        d.fillRect(145, 94, 7, 24);
        d.fillRect(158, 94, 7, 24);
      }
      d.fillText("0" + (song + 1) + " / 03", 283, 119);
      d.font = "bold 62px Arial";
      d.fillText(names[song], 256, 200);
      d.font = "32px Arial";
      d.fillText("Булат   /   Lancer", 256, 250);
      d.strokeStyle = "#15396c";
      d.lineWidth = 4;
      d.strokeRect(40, 284, 432, 26);
      d.fillRect(42, 286, Math.min(1, ticks / (duration * 10)) * 428, 22);
      d.font = "30px monospace";
      const time = (n) =>
        Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
      d.fillText(time(ticks / 10), 80, 356);
      d.fillText(time(duration), 432, 356);
    }
    material.map.needsUpdate = true;
  }
  mount.append(el);
  let width, height;
  function update(t, amount, x, y, index, step, isPlaying, length) {
    duration = Number.isFinite(length) ? length : 22;
    const w = mount.clientWidth,
      h = mount.clientHeight;
    if (!w || !h) return;
    if (w !== width || h !== height) {
      prev = "";
      width = w;
      height = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(
        Math.min(1.55, devicePixelRatio, Math.sqrt(760000 / w / h)),
      );
      renderer.setSize(w, h, false);
      camera.position.z = Math.max(11.9, 10.2 / camera.aspect);
    }
    const key = [index, step, isPlaying].join(".");
    if (prev !== key) {
      prev = key;
      song = index;
      ticks = step;
      playing = isPlaying;
      paint();
    } else if (lastTime === t || t - lastTime < 0.014) return;
    lastTime = t;
    deck.rotation.set(
      0.12 + y * 0.16 + amount * 0.23,
      -0.19 + x * 0.42 + amount * 0.88,
      0.095 + 0.04 * Math.sin(t * 0.92) - amount * 0.27,
    );
    deck.position.y = 0.045 * Math.sin(t * 1.44);
    renderer.render(scene, camera);
  }
  return { update };
}
