// Orthographic diorama. Static objects share geometry, material and draw calls.
function archipelago(stage) {
  const gpu = new T.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  stage.prepend(gpu.domElement);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-16, 16, 10, -10, 0.1, 140);
  scene.background = new T.Color(0x71cfde);
  const sun = new T.DirectionalLight(0xffedc3, 2.44);
  sun.position.set(-17, 25, -8);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -20,
    right: 20,
    top: 17,
    bottom: -17,
    near: 0.1,
    far: 69,
  });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.00023;
  sun.shadow.normalBias = 0.023;
  gpu.shadowMap.enabled = true;
  gpu.shadowMap.type = T.PCFShadowMap;
  gpu.shadowMap.autoUpdate = false;
  gpu.shadowMap.needsUpdate = true;
  scene.add(sun, new T.HemisphereLight(0xfffaff, 0x939bd5, 1.98));
  let seed = 756;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
    pick = (arr) => arr[Math.floor(arr.length * r())],
    tau = Math.PI * 2;
  const batches = new Map(),
    tmp = new T.Object3D(),
    material = new T.MeshLambertMaterial({ flatShading: true }),
    elements = [];
  const block = new T.BoxGeometry(),
    stone = new T.DodecahedronGeometry(1),
    cone = new T.ConeGeometry(1, 1, 7),
    post = new T.CylinderGeometry(1, 1, 1, 12),
    bell = new T.CylinderGeometry(0.68, 1, 1, 12);
  function piece(g, c, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) {
    tmp.position.set(x, y, z);
    tmp.rotation.set(rx, ry, rz, "YXZ");
    tmp.scale.set(w, h, d);
    tmp.updateMatrix();
    if (!batches.has(g)) batches.set(g, []);
    batches.get(g).push([tmp.matrix.clone(), new T.Color(c)]);
  }
  const box = (...a) => piece(block, ...a),
    cyl = (g, c, x, y, z, w, h) => piece(g, c, x, y, z, w, h, w);
  const rock = (
    x,
    y,
    z,
    s,
    c = pick([0x8c7c75, 0x907263, 0xbc9981, 0x695966]),
  ) =>
    piece(
      stone,
      c,
      x,
      y,
      z,
      s,
      s * (0.63 + r() * 0.68),
      s * 0.9,
      r() * 6,
      0.23,
      0.12,
    );
  const ivory = 0xffebbc,
    ochre = 0xffc15c,
    wood = 0x673d2e,
    tile = 0xf45822,
    ink = 0x233359,
    leaf = 0x78ae36,
    sea = 0x44d9cd;
  function dynamic(g, c, x, y, z, parent = scene) {
    const m = new T.Mesh(
      g,
      new T.MeshLambertMaterial({ color: c, flatShading: true }),
    );
    parent.add(m);
    m.position.set(x, y, z);
    return m;
  }
  function group(x, y, z) {
    const obj = new T.Group();
    scene.add(obj);
    obj.position.set(x, y, z);
    return obj;
  }
  function branch(x, y, z, s) {
    cyl(post, wood, x, y + 0.31 * s, z, 0.085 * s, 0.62 * s);
    let tone = pick([0x117958, 0x228245, 0x30873a, 0x489e36, 0x156457]);
    if (r() < 0.7) {
      cyl(cone, tone, x, y + 0.78 * s, z, 0.44 * s, 1.03 * s);
      cyl(
        cone,
        new T.Color(tone).multiplyScalar(1.34),
        x,
        y + 1.16 * s,
        z,
        0.35 * s,
        1.01 * s,
      );
    } else {
      piece(
        stone,
        pick([0x98c336, 0x51a135, 0x429537]),
        x,
        y + 0.77 * s,
        z,
        0.52 * s,
        0.66 * s,
        0.52 * s,
        r(),
      );
    }
  }
  const islands = [];
  function island(x, z, a, b, h, trees, phase = 0) {
    islands.push({ x, z, a, b, h });
    const n = 48,
      rings = [
        [1.19, -0.24, 0xf8e8ad],
        [1.09, 0.025, 0xeccd88],
        [1.02, 0.16, 0xffdb94],
        [0.97, 0.23, 0xeabe78],
        [0.91, h * 0.72, 0x97644c],
        [0.86, h - 0.19, 0x9b775e],
        [0.84, h, 0x96bf35],
        [0.75, h, 0x8bc836],
        [0, h, 0xa2df42],
      ],
      points = [],
      colors = [];
    const ray = Array.from(
      { length: n },
      (_, i) =>
        1 +
        0.053 * Math.sin((i * tau * 5) / n + phase) +
        0.036 * Math.sin((i * tau * 3) / n - phase) +
        r() * 0.053,
    );
    function pt(i, j) {
      const f = rings[j],
        t = (i * tau) / n,
        s = f[0] * ray[i % n];
      return [x + Math.cos(t) * a * s, f[1], z + Math.sin(t) * b * s];
    }
    for (let i = 0; i < n; i++)
      for (let j = 0; j < rings.length - 1; j++) {
        const tint = new T.Color(rings[j][2]).multiplyScalar(
          j === 7 ? 0.988 + r() * 0.018 : 0.84 + r() * 0.31,
        );
        for (const v of [
          pt(i, j),
          pt(i, j + 1),
          pt(i + 1, j),
          pt(i + 1, j),
          pt(i, j + 1),
          pt(i + 1, j + 1),
        ]) {
          points.push(...v);
          colors.push(tint.r, tint.g, tint.b);
        }
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    let land = new T.Mesh(
      geo,
      new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    );
    land.receiveShadow = land.castShadow = true;
    scene.add(land);
    for (let i = 0; i < a * 8; i++) {
      const t = r() * tau,
        s = 0.89 + r() * 0.26;
      rock(
        x + Math.cos(t) * a * s,
        0.04,
        z + Math.sin(t) * b * s,
        0.09 + r() * 0.41,
      );
    }
    for (let i = 0; i < trees; i++) {
      const t = r() * tau,
        s = 0.61 + r() * 0.19,
        X = x + Math.sin(t) * a * s,
        Z = z + Math.cos(t) * b * s;
      if (Math.abs(Math.cos(t)) < 0.17 || Math.abs(Math.sin(t)) < 0.18)
        continue;
      branch(X, h, Z, (0.48 + r() * 0.82) * (a < 2 ? 0.55 : 1));
    }
    for (let i = 0; i < a * b * 6; i++) {
      const t = r() * tau,
        s = Math.sqrt(r()) * 0.78;
      const X = x + Math.sin(t) * a * s,
        Z = z + Math.cos(t) * b * s;
      if (s > 0.5 && r() < 0.32)
        piece(
          stone,
          pick([0x609627, 0x7db128, 0x578620]),
          X,
          h + 0.065,
          Z,
          0.15,
          0.13,
          0.15,
        );
      else
        box(
          pick([0xffdb31, 0xffefb8, 0x60972b, 0xb5d23c]),
          X,
          h + 0.016,
          Z,
          0.07,
          0.04,
          0.065,
          r(),
        );
    }
  }
  island(0, 0, 6.42, 5.48, 1.38, 54, 1);
  island(-9.85, 3.5, 4.1, 3.75, 1, 26, 2);
  island(9.3, 1.65, 4.46, 4.4, 1.75, 35, 3);
  island(-5, -6.8, 4.95, 4.8, 2.72, 44, 4);
  island(5.1, -6.6, 4.3, 3.4, 1.45, 46, 5);
  for (const [x, z, a] of [
    [-13, -5, 2.25],
    [5.3, 7.3, 1.7],
    [-4.7, 7.9, 1.34],
    [14, -4, 2.16],
    [14, 9, 2.8],
    [-17, 9, 3],
    [-1, -13, 2.35],
    [-18, -9, 4],
    [19, 4, 2.2],
    [11, -11, 3.7],
    [-9, -14, 2.4],
    [2, 14, 2.1],
    [-13, 14, 2],
  ]) {
    island(x, z, a, a * 0.83, 0.53 + a * 0.27, a * 6, x);
    if (z < 0) peak(x, 0.55 + a * 0.27, z, 1.25);
  }
  function peak(x, y, z, s) {
    cyl(cone, 0x78667a, x, y + s * 0.84, z, s * 0.87, s * 2.52);
    cyl(cone, 0xfff6dd, x, y + s * 1.76, z, s * 0.24, s * 0.7);
  }
  for (let j = 0; j < 6; j++)
    peak(-7.45 + j * 0.89, 2.71, -8.7 + r() * 0.67, 0.7 + r() * 1.03);
  for (let j = 0; j < 7; j++)
    peak(3 + j * 0.75, 1.45, -7 + r(), 0.73 + r() * 1.15);
  function beam(x, z, y, X, Z, Y, w, t, c) {
    const d = Math.hypot(X - x, Z - z, Y - y),
      rot = Math.atan2(X - x, Z - z),
      slant = -Math.asin((Y - y) / d);
    box(c, (x + X) / 2, (y + Y) / 2, (z + Z) / 2, w, t, d, rot, slant);
  }
  function path(x, z, X, Z, y, w = 0.62) {
    beam(x, z, y + 0.014, X, Z, y + 0.014, w, 0.049, 0xf2c67b);
  }
  function bridge(x, z, y, X, Z, Y) {
    const count = Math.ceil(Math.hypot(X - x, Z - z) / 0.22),
      rot = Math.atan2(X - x, Z - z);
    for (let i = 0; i <= count; i++) {
      const t = i / count,
        a = x + (X - x) * t,
        b = z + (Z - z) * t,
        H = y + (Y - y) * t + 0.27 * Math.sin(t * Math.PI) + 0.055;
      box(i % 2 ? 0xb77942 : 0xdf9853, a, H, b, 1.12, 0.11, 0.214, rot);
      if (i % 3 === 0)
        for (let k of [-0.54, 0.54])
          cyl(
            post,
            wood,
            a + k * Math.cos(rot),
            H - 0.16,
            b - k * Math.sin(rot),
            0.062,
            1.02,
          );
    }
    for (let k of [-0.54, 0.54])
      beam(
        x + k * Math.cos(rot),
        z - k * Math.sin(rot),
        y + 0.52,
        X + k * Math.cos(rot),
        Z - k * Math.sin(rot),
        Y + 0.52,
        0.07,
        0.078,
        wood,
      );
  }
  bridge(-4.52, 1.58, 1.38, -7.03, 2.77, 1);
  bridge(4.44, 0.4, 1.38, 6.18, 1, 1.75);
  bridge(-2.33, -3, 1.38, -4.58, -4.9, 2.72);
  bridge(7, -1.03, 1.75, 5.44, -4.56, 1.45);
  const smoke = [];
  function house(x, y, z, s, angle = 0, c = tile) {
    const B = (col, a, b, d, w, h, l, rx = 0) =>
      box(
        col,
        x + (a * Math.cos(angle) + d * Math.sin(angle)) * s,
        y + b * s,
        z + (d * Math.cos(angle) - a * Math.sin(angle)) * s,
        w * s,
        h * s,
        l * s,
        angle,
        rx,
      );
    B(pick([ivory, 0xffce73, 0xfff1d0]), 0, 0.376, 0, 1.14, 0.75, 0.9);
    B(wood, 0, 0.098, 0, 1.19, 0.13, 0.95);
    for (const j of [-1, 1]) {
      B(c, 0, 0.927, j * 0.27, 1.39, 0.113, 0.768, j * 0.68);
      B(ink, j * 0.367, 0.4, 0.46, 0.188, 0.24, 0.055);
      B(ivory, j * 0.367, 0.4, 0.494, 0.024, 0.235, 0.02);
      B(wood, j * 0.555, 0.38, 0.454, 0.045, 0.71, 0.04);
      B(wood, j * 0.583, 0.39, 0, 0.038, 0.29, 0.26);
    }
    B(wood, 0, 0.305, 0.467, 0.239, 0.55, 0.055);
    B(c, 0, 1.17, 0, 1.41, 0.136, 0.128);
    // Triangular gable faces at each end of the ridge.
    for (let k = 0; k < 6; k++)
      B(ivory, 0, 0.75 + k * 0.065, 0, 1.145, 0.07, 0.89 - k * 0.14);
    B(wood, 0.33, 1.175, -0.06, 0.165, 0.46, 0.17);
    if (r() < 0.34) smoke.push([x + 0.33 * s, y + 1.37 * s, z]);
  }
  const roofs = [0xe95124, 0xa83120, 0xff6a28, 0x235773, 0xff9f22];
  for (let j = -1; j < 2; j++)
    for (let k of [-1, 1]) {
      let x = j * 1.53 + k * 0.36,
        z = k * 1.25;
      house(x, 1.38, z, 0.91 + r() * 0.12, r() * 0.51 - 0.23, pick(roofs));
    }
  path(-4.6, 1.6, 0, 0, 1.38);
  path(-0.1, 0, 4.86, 0.42, 1.38);
  path(0, -2.16, 0, 4.32, 1.38);
  path(-2.4, -3.04, 0, 0, 1.38);
  for (let k of [-1, 1]) {
    house(2.94 * k, 1.38, 0.05, 1.02, 0.5 * k);
    house(1.22 * k, 1.38, 2.68, 0.73, -0.24, 0x237680);
  }
  // Watchtowers, brass weather vanes and battlements.
  function turret(x, y, z, s, c = tile) {
    cyl(bell, ivory, x, y + 0.91 * s, z, 0.57 * s, 1.86 * s);
    cyl(post, wood, x, y + 1.73 * s, z, 0.49 * s, 0.16 * s);
    cyl(cone, c, x, y + 2.35 * s, z, 0.71 * s, 1.18 * s);
    cyl(post, wood, x, y + 3 * s, z, 0.035 * s, 0.63 * s);
    box(0xf64929, x + 0.18 * s, y + 3.18 * s, z, 0.4 * s, 0.21 * s, 0.04 * s);
    for (let j = 0; j < 8; j++)
      box(
        ink,
        x + 0.427 * s * Math.sin((j * tau) / 8),
        y + 1.43 * s,
        z + 0.427 * s * Math.cos((j * tau) / 8),
        0.115 * s,
        0.289 * s,
        0.065 * s,
        (j * tau) / 8,
      );
  }
  house(0, 1.38, -2.45, 1.66, 0, 0xc33625);
  turret(0, 1.38, -2.86, 1.48);
  for (let x of [-1.4, 1.4]) turret(x, 1.38, -2.52, 0.88, 0x245a77);
  // Striped light station.
  path(-9.8, 3.5, -7.02, 2.7, 1);
  house(-8.63, 1, 4.32, 0.89, 0.23);
  house(-11.13, 1, 3.73, 0.69, -0.38);
  for (let i = 0; i < 6; i++)
    cyl(
      post,
      i % 2 ? ivory : 0xe24320,
      -9.94,
      1.285 + i * 0.496,
      3.2,
      0.75 - i * 0.061,
      0.53,
    );
  cyl(post, ink, -9.94, 4.02, 3.2, 0.84, 0.16);
  cyl(post, ochre, -9.94, 4.4, 3.2, 0.47, 0.71);
  for (let j = 0; j < 8; j++)
    cyl(
      post,
      ink,
      -9.94 + 0.49 * Math.sin((j * tau) / 8),
      4.4,
      3.2 + 0.49 * Math.cos((j * tau) / 8),
      0.032,
      0.73,
    );
  cyl(cone, tile, -9.94, 5, 3.2, 0.75, 0.68);
  cyl(post, wood, -9.94, 5.43, 3.2, 0.033, 0.51);
  const lamp = dynamic(
    new T.SphereGeometry(0.55, 14, 8),
    0xffffab,
    -9.94,
    4.4,
    3.2,
  );
  lamp.material.emissive.set(0xffdf56);
  lamp.visible = false;
  // Wind farm with tiled roofs and terraces of grain.
  path(6, 1, 9.3, 1.65, 1.75);
  house(8, 1.75, 0.12, 1.05, 0.34);
  house(11.45, 1.75, 1.37, 0.78, -0.56);
  cyl(bell, ivory, 9.65, 2.97, 1.16, 0.94, 2.55);
  for (let j = 0; j < 3; j++)
    cyl(post, wood, 9.65, 2.11 + j * 1.04, 1.16, 0.95 - j * 0.14, 0.12);
  cyl(cone, tile, 9.65, 4.73, 1.16, 1.05, 1.12);
  const rotor = group(9.65, 4.04, 2.16);
  for (let j = 0; j < 4; j++) {
    const v = (j * tau) / 4,
      g = new T.Group();
    rotor.add(g);
    g.rotation.z = v;
    dynamic(new T.BoxGeometry(0.091, 1.98, 0.092), wood, 0, 0.97, 0, g);
    dynamic(new T.BoxGeometry(0.385, 1.4, 0.067), 0xffe6a4, 0.226, 1.25, 0, g);
    for (let k = 0; k < 4; k++)
      dynamic(
        new T.BoxGeometry(0.425, 0.026, 0.076),
        wood,
        0.219,
        0.61 + k * 0.445,
        0,
        g,
      );
  }
  dynamic(stone, wood, 0, 0, 0, rotor).scale.setScalar(0.24);
  for (let j = 0; j < 13; j++)
    box(
      j % 2 ? 0xffbe24 : 0xe58912,
      7.42 + j * 0.202,
      1.84,
      3.29,
      0.156,
      0.17,
      1.43,
      0.04,
    );
  for (let j = 0; j < 8; j++)
    box(wood, 7.27 + j * 0.414, 1.97, 4.12, 0.08, 0.51, 0.08);
  box(0xba6a31, 8.7, 2.11, 4.12, 3, 0.091, 0.06);
  // Observatory above the snow line.
  cyl(post, ivory, -5, 3.55, -6.33, 1.21, 1.73);
  cyl(post, ink, -5, 4.45, -6.33, 1.36, 0.18);
  for (let j = 0; j < 12; j++)
    box(
      0x184662,
      -5 + 1.19 * Math.sin((j * tau) / 12),
      3.7,
      -6.33 + 1.19 * Math.cos((j * tau) / 12),
      0.29,
      0.66,
      0.07,
      (j * tau) / 12,
    );
  piece(
    new T.SphereGeometry(1, 18, 8, 0, tau, 0, Math.PI / 2),
    0x22628a,
    -5,
    4.48,
    -6.33,
    1.22,
    1.22,
    1.22,
  );
  const scope = group(-5, 5.03, -6.33);
  for (const [y, w, h, c] of [
    [1.14, 0.295, 2.21, 0xdf9420],
    [2.12, 0.37, 0.31, ink],
    [2.31, 0.283, 0.11, 0x80e5ed],
  ]) {
    let m = dynamic(new T.CylinderGeometry(w, w, h, 16), c, 0, y, 0, scope);
  }
  house(-6.54, 2.72, -5.24, 0.79, 0.51, 0x234966);
  path(-5, -6.33, -4.56, -4.83, 2.72);
  // Port, piers, skiffs, and a cascade through the firs.
  for (let j = 0; j < 14; j++) {
    const z = 4 + j * 0.21;
    box(
      j % 2 ? 0xa35f39 : 0xe79149,
      0,
      1.42 - j * 0.071,
      z,
      1.03,
      0.095,
      0.198,
    );
    if (j % 3 === 0)
      for (let k of [-0.54, 0.54])
        cyl(post, wood, k, 0.72 - j * 0.029, z, 0.077, 2.1 - j * 0.07);
  }
  for (let j = -10; j <= 10; j++)
    box(j % 2 ? 0xe59857 : 0xc68047, j * 0.21, 0.48, 6.99, 0.193, 0.14, 0.95);
  for (let x of [-2, -1, 0, 1, 2]) cyl(post, wood, x, 0.38, 7.44, 0.073, 1.02);
  for (let j = 0; j < 3; j++)
    box(0xb46731, 1.12 + j * 0.29, 0.69, 7, 0.28, 0.3, 0.28, 0.35 + j);
  const sails = [];
  for (let [x, z, a, s] of [
    [-1.6, 8.2, 0.19, 0.82],
    [3.3, 6.55, -0.25, 0.78],
    [-7, 8, 0.35, 0.85],
    [-13.6, -0.5, -0.35, 0.67],
    [13.2, 5.83, 0.41, 0.76],
    [7.3, -1.7, -0.9, 0.45],
  ]) {
    const boat = group(x, 0.2, z);
    boat.scale.setScalar(s);
    boat.rotation.y = a;
    dynamic(stone, wood, 0, 0.03, 0, boat).scale.set(1.33, 0.33, 0.51);
    dynamic(new T.CylinderGeometry(0.036, 0.054, 2.8), wood, 0, 1.32, 0, boat);
    for (let k = 0; k < 2; k++) {
      const shade = new T.Shape();
      shade.moveTo(k ? 0.07 : -0.07, 0.53);
      shade.lineTo(k ? 0.88 : -1.13, 0.53);
      shade.lineTo(k ? 0.07 : -0.07, k ? 1.99 : 2.46);
      const m = dynamic(
        new T.ShapeGeometry(shade),
        k ? 0xff562e : 0xfff1cd,
        0,
        0,
        0.05,
        boat,
      );
      m.material.side = T.DoubleSide;
    }
    dynamic(new T.BoxGeometry(0.61, 0.26, 0.04), tile, 0.29, 2.57, 0, boat);
    sails.push(boat);
  }
  for (let j = 0; j < 30; j++) {
    const v = r() * tau;
    rock(5.2 + Math.cos(v) * 1.32, 1.48, -5.7 + Math.sin(v) * 0.84, 0.26);
  }
  cyl(post, sea, 5.21, 1.49, -5.68, 1.17, 0.085);
  const spray = [];
  for (let j = 0; j < 12; j++) {
    const x = 4.69 + j * 0.093;
    box(j % 3 ? sea : 0xaafaff, x, 1.516, -4.59, 0.102, 0.069, 2.53);
    box(j % 3 ? 0x2fdef0 : 0xcdf9fc, x, 0.8, -3.22, 0.11, 1.53, 0.39, 0, -0.18);
    const drop = dynamic(stone, 0xbdfbff, x, 1.26, -3, scene);
    drop.scale.set(0.05, 0.17, 0.05);
    spray.push(drop);
    piece(stone, 0xdcfff9, x, 0.085, -2.81 + r() * 0.21, 0.23, 0.14, 0.32);
  }
  // Little islands on the outer sea.
  for (const [x, z, a] of [
    [-5, -19, 4],
    [7, 19, 4.2],
    [-8, 25, 4],
    [3, -24, 2],
    [9, -19, 3],
    [0, 21, 2.4],
  ]) {
    island(x, z, a, 0.81 * a, 0.65, 19);
    house(x, 0.65, z, 0.88);
  }
  for (let i = 0; i < 320; i++) {
    const a = r() * tau,
      d = 11 + r() * 14;
    if (i % 4 === 0)
      rock(Math.cos(a) * d, 0.01, Math.sin(a) * d, 0.11 + r() * 0.54);
  }
  // Shore outcrops and meadow tufts break the soil profile into ledges.
  for (const { x, z, a, b, h } of islands) {
    for (let j = 0; j < Math.ceil(a * 7); j++) {
      let t = r() * tau,
        px = x + Math.sin(t) * a * 0.9,
        pz = z + Math.cos(t) * b * 0.9;
      if (Math.sin(5 * t) < 0.11 || Math.abs(Math.cos(t)) < 0.17) continue;
      let sz = 0.23 + r() * 0.42;
      piece(
        stone,
        pick([0x86695d, 0xc68a61, 0xd3986c, 0x967064]),
        px,
        0.31,
        pz,
        sz,
        h * (0.35 + r() * 0.45),
        sz,
        r() * tau,
      );
    }
    for (let j = 0; j < a * 26; j++) {
      let t = r() * tau,
        f = 0.48 + r() * 0.33,
        X = x + Math.sin(t) * a * f,
        Z = z + Math.cos(t) * b * f;
      let col = pick([0xffdf59, 0xfffdca, 0x568b20, 0xff9a31, 0xb7e13b]);
      for (let k = 0; k < 3; k++)
        piece(
          cone,
          col,
          X + r() * 0.17,
          h + 0.069,
          Z + r() * 0.17,
          0.045,
          0.138,
          0.047,
          r(),
          0.4,
          r() * 0.6,
        );
    }
  }
  for (const [geo, items] of batches) {
    const m = new T.InstancedMesh(geo, material, items.length);
    items.forEach(([matrix, col], i) => {
      m.setMatrixAt(i, matrix);
      m.setColorAt(i, col);
    });
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
  }
  const clouds = smoke.flatMap(([x, y, z]) =>
    [0, 1, 2].map((j) => ({
      x,
      y,
      z,
      j,
      m: dynamic(stone, 0xffefd5, x, y, z),
    })),
  );
  const postman = group(0, 0, 0);
  for (let i = 0; i < 12; i++) {
    let g = new T.SphereGeometry(0.8, 5, 14, (i * tau) / 12, tau / 12 + 0.003);
    dynamic(g, i % 2 ? 0xef4827 : 0xffec94, 0, 0, 0, postman).scale.y = 1.13;
  }
  dynamic(
    new T.CylinderGeometry(0.26, 0.17, 0.42, 8),
    wood,
    0,
    -1.34,
    0,
    postman,
  );
  for (let i of [-1, 1])
    dynamic(
      new T.CylinderGeometry(0.017, 0.017, 0.68),
      wood,
      i * 0.163,
      -0.98,
      0,
      postman,
    );
  const birds = Array.from({ length: 7 }, () => {
    const g = group(0, 0, 0);
    for (let i of [-1, 1])
      dynamic(
        new T.BoxGeometry(0.28, 0.047, 0.095),
        0xfff6cf,
        i * 0.12,
        0,
        0,
        g,
      );
    return g;
  });
  // The shallows are based on the same shoreline coordinates as the solid meshes.
  const waterMat = new T.ShaderMaterial({
    uniforms: {
      t: { value: 0 },
      at: { value: islands.map(({ x, z, a, b }) => new T.Vector4(x, z, a, b)) },
    },
    vertexShader:
      "varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 p;uniform float t;uniform vec4 at[${islands.length}];
 void main(){
 vec2 q=vec2(p.x,-p.y);float d=50.;
 for(int i=0;i<${islands.length};i++){vec4 k=at[i];d=min(d,(length((q-k.xy)/k.zw)-1.04)*k.z);}
 float v=sin(p.x*3.+t)*.06+sin(p.y*6.-t)*.04+sin(p.x*1.3+p.y*2.7)*.087;
 float f=d+v;
 vec3 c=mix(vec3(.12,.79,.69),vec3(.008,.33,.57),smoothstep(.15,4.,f));
 c=mix(c,vec3(.007,.16,.41),smoothstep(3.,11.,f));
 c+=.011*sin(.99*p.y+.4*p.x+t*.37)+.006*sin(p.y*37.+sin(2.*p.x+t)+t);
 c+=vec3(.42,.32,.28)*(1.-smoothstep(.01,.08,abs(f-.18-.13*sin(t*1.4))))*.76;
 float g=sin(8.*p.x+sin(25.*p.y+t)+t*.7)*cos(p.y*47.+1.9*t)+.64*sin(p.x*1.8+p.y*3.+t);
 c+=vec3(.8)*smoothstep(1.44,1.62,g);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
  });
  const water = new T.Mesh(new T.PlaneGeometry(200, 200), waterMat);
  water.rotation.x = -Math.PI * 0.5;
  scene.add(water);
  const shadow = new T.Mesh(
    water.geometry,
    new T.ShadowMaterial({ opacity: 0.24 }),
  );
  shadow.rotation.x = water.rotation.x;
  shadow.receiveShadow = true;
  shadow.position.y = 0.008;
  scene.add(shadow);
  let speed = 0.114,
    tilt = 1.12;
  return {
    gpu,
    camera,
    paint(t, dt, done) {
      waterMat.uniforms.t.value = t;
      speed += ((done[1] ? 1.45 : 0.115) - speed) * (1 - Math.exp(-dt * 3));
      if (dt === 1) rotor.rotation.z = done[1] ? 1.21 : 0.57;
      else rotor.rotation.z += dt * speed;
      lamp.visible = done[0];
      lamp.scale.setScalar(1 + 0.15 * Math.sin(t * 3));
      tilt += ((done[2] ? -0.54 : 1.12) - tilt) * (1 - Math.exp(-dt * 3));
      scope.rotation.set(0.34, 0, -tilt);
      postman.position.set(
        5.5 + Math.sin(t * 0.19) * 3,
        5.15 + 0.23 * Math.sin(t * 1.2),
        4 + Math.sin(t * 0.32),
      );
      postman.rotation.z = 0.055 * Math.sin(t);
      sails.forEach((g, i) => {
        g.position.y = 0.23 + 0.042 * Math.sin(t * 2 + i);
        g.rotation.x = 0.066 * Math.cos(t * 2 + i);
      });
      birds.forEach((g, i) => {
        const a = t * 0.3 + i * 0.12;
        g.position.set(
          Math.sin(a) * 7,
          4.7 + Math.sin(i) * 0.45,
          Math.cos(a) * 5 + i * 0.38,
        );
        g.rotation.y = a;
        g.children.forEach(
          (w, k) => (w.rotation.z = (k ? 1 : -1) * Math.sin(t * 6 + i) * 0.58),
        );
      });
      clouds.forEach(({ m, x, y, z, j }) => {
        let v = (t * 0.33 + j / 3 + x + 12) % 1;
        m.position.set(x + v * v * 0.44, y + v * 1.35, z);
        m.scale.setScalar(0.05 + 0.12 * Math.sin(v * Math.PI));
      });
      spray.forEach(
        (m, i) => (m.position.y = 1.42 - ((t * 1.41 + i * 0.24) % 1) * 1.28),
      );
      gpu.render(scene, camera);
    },
  };
}
