(() => {
  const stage = document.querySelector("header"),
    scene = new T.Scene(),
    camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 80);
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return;
  }
  const canvas = renderer.domElement;
  stage.append(canvas);
  canvas.className = "product";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = new T.Group();
  scene.add(root);
  camera.position.z = 20;
  const light = new T.DirectionalLight(0xfff1de, 2.38);
  light.position.set(-5, 8, 7);
  const rim = new T.DirectionalLight(0xffeef3, 2.26);
  rim.position.set(6, 5, -4);
  scene.add(light, rim, new T.HemisphereLight(0xfffdfb, 0xffcfb1, 1.66));
  const add = (geo, mat, y = 0, parent = root) => {
    let m = new T.Mesh(geo, mat);
    parent.add(m);
    m.position.y = y;
    return m;
  };
  const tex = document.createElement("canvas");
  tex.width = 2048;
  tex.height = 1024;
  const c = tex.getContext("2d"),
    skin = new T.CanvasTexture(tex);
  skin.colorSpace = T.SRGBColorSpace;
  skin.anisotropy = 4;
  function label(i) {
    const [title, , bg] = lots[i];
    c.fillStyle = bg;
    c.fillRect(0, 0, 2048, 1024);
    c.textAlign = "center";
    c.fillStyle = "#ffefd5";
    c.font = "1000 248px Arial";
    c.letterSpacing = "-18px";
    c.fillText("LOT", 1015, 302);
    c.letterSpacing = "0px";
    c.beginPath();
    for (let n = 0; n < 40; n++) {
      const a = (n * Math.PI) / 20,
        r = n % 2 ? 175 : 212;
      c.lineTo(1024 + Math.cos(a) * r, 579 + Math.sin(a) * r);
    }
    c.fill();
    c.strokeStyle = bg;
    c.lineWidth = 17;
    c.lineCap = "round";
    c.beginPath();
    c.arc(1024, 560, 107, 0.37, Math.PI - 0.37);
    c.stroke();
    for (let x of [-43, 43]) {
      c.beginPath();
      c.moveTo(1024 + x, 519);
      c.lineTo(1024 + x, 549);
      c.stroke();
    }
    c.font = "bold 34px monospace";
    c.fillText(title.toUpperCase() + "   /   250 Г", 1024, 901);
    c.font = "bold 54px Arial";
    c.fillText("LOT   0" + (i + 1), 1570, 224);
    c.font = "32px monospace";
    c.fillText("100% АРАБИКА", 1570, 296);
    for (let k = 0; k < 57; k++)
      c.fillRect(1450 + 4 * k, 717, 1 + Math.cos(k * 11) * 1.25, 99);
    c.font = "bold 42px Arial";
    c.fillText("СВЕЖАЯ ОБЖАРКА", 494, 436);
    c.font = "28px monospace";
    c.fillText("МАЛЫМИ ПАРТИЯМИ", 494, 515);
    skin.needsUpdate = true;
  }
  const steel = new T.MeshStandardMaterial({
    color: 0xbdb9b5,
    metalness: 0.34,
    roughness: 0.27,
  });
  const metal = new T.MeshStandardMaterial({
    color: 0xf0f1f3,
    metalness: 0.36,
    roughness: 0.17,
  });
  const can = add(
    new T.CylinderGeometry(1.34, 1.34, 3.54, 112, 1, true, Math.PI),
    new T.MeshStandardMaterial({ map: skin, roughness: 0.42 }),
  );
  for (let k of [-1, 1]) {
    add(
      new T.CylinderGeometry(1.363, 1.36, k === 1 ? 0.203 : 0.094, 96),
      steel,
      1.76 * k,
    );
    for (const j of [1.71, 1.815])
      add(new T.TorusGeometry(1.339, 0.034, 12, 96), metal, j * k).rotation.x =
        Math.PI / 2;
  }
  for (let j of [1, 1.07, 1.26, 1.32])
    add(new T.TorusGeometry(j, 0.019, 10, 96), metal, 1.862).rotation.x =
      Math.PI / 2;
  const beanGeo = new T.SphereGeometry(1, 32, 28);
  const attr = beanGeo.attributes.position;
  for (let i = 0; i < attr.count; i++) {
    let x = attr.getX(i),
      y = attr.getY(i),
      z = attr.getZ(i);
    let f = x + 0.12 * Math.sin(y * 4);
    attr.setXYZ(
      i,
      x * 0.73,
      y,
      z * 0.66 - (z > 0 ? 0.21 * Math.exp(-f * f * 135) : 0),
    );
  }
  beanGeo.computeVertexNormals();
  const beans = Array.from({ length: 14 }, (_, i) => {
    const b = add(
      beanGeo,
      new T.MeshStandardMaterial({
        color: i % 3 === 0 ? 0x522312 : 0x301607,
        roughness: 0.48,
      }),
      0,
      scene,
    );
    b.scale.setScalar(0.095 + ((i * 3) % 7) * 0.021);
    return b;
  });
  let previous = -1,
    turn = 0,
    target = 0,
    grab = null,
    stamp = 0,
    phase = 0,
    needs = true;
  function resize() {
    let w = stage.clientWidth,
      h = stage.clientHeight,
      r = Math.max(3.43, (2.27 * h) / w);
    renderer.setPixelRatio(
      Math.min(1.6, devicePixelRatio, Math.sqrt(1500000 / w / h)),
    );
    renderer.setSize(w, h, false);
    Object.assign(camera, {
      top: r,
      bottom: -r,
      left: (-r * w) / h,
      right: (r * w) / h,
    });
    camera.updateProjectionMatrix();
    needs = true;
  }
  new ResizeObserver(resize).observe(stage);
  resize();
  stage.classList.add("model");
  canvas.onpointerdown = (e) => {
    grab = e.x;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (grab !== null) {
      target += (e.x - grab) * 0.012;
      grab = e.x;
      needs = true;
    }
  };
  canvas.onlostpointercapture = () => {
    grab = null;
    target = Math.round(target / (Math.PI * 2)) * Math.PI * 2;
    needs = true;
  };
  function draw(tm) {
    requestAnimationFrame(draw);
    if (document.hidden || stage.getBoundingClientRect().bottom < 0) return;
    const dt = Math.min(0.06, (tm - stamp) * 0.001);
    stamp = tm;
    if (previous !== index) {
      if (previous >= 0) target += Math.PI * 2;
      previous = index;
      label(index);
      needs = true;
    }
    if (reduced && !needs) return;
    needs = false;
    if (!reduced) phase += dt;
    turn += (target - turn) * (reduced ? 1 : 1 - Math.exp(-dt * 5.7));
    root.rotation.set(
      0.26 + 0.1 * Math.cos(phase * 0.82),
      turn + 0.12 * Math.sin(phase * 0.74),
      -0.22 + 0.09 * Math.sin(phase * 0.61),
      "ZXY",
    );
    root.position.y =
      (stage.clientWidth < 680 ? -0.18 : 0.16) + Math.sin(phase * 1.1) * 0.085;
    root.scale.setScalar(stage.clientWidth < 680 ? 0.86 : 1);
    beans.forEach((b, i) => {
      const a = phase * 0.15 + i * 2.39;
      b.position.set(
        Math.cos(a) * (2.68 + (i % 4) * 0.53),
        Math.sin(a) * 1.99,
        Math.sin(a) * 1.6,
      );
      b.rotation.set(a, i + phase * 0.47, i * 2.4 + phase * 0.37);
    });
    renderer.render(scene, camera);
  }
  requestAnimationFrame(draw);
})();
