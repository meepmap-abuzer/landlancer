(() => {
  if (!window.T || matchMedia("(prefers-reduced-motion:reduce)").matches)
    return;
  const hero = document.querySelector(".hero"),
    mav = document.body.classList.contains("maverick"),
    club = document.body.classList.contains("loyalty");
  const canvas = document.createElement("canvas"),
    gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      failIfMajorPerformanceCaveat: true,
    });
  if (!gl) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  hero.append(canvas);
  canvas.setAttribute("aria-hidden", "true");
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(35, 1, 0.1, 60);
  camera.position.z = 10;
  const studio = document.createElement("canvas");
  studio.width = 512;
  studio.height = 256;
  const ctx = studio.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  for (const [i, c] of [
    [0, "#343857"],
    [0.25, "#fdffff"],
    [0.27, "#494965"],
    [0.45, "#0e1223"],
    [0.47, "#ffffff"],
    [0.51, "#000000"],
    [0.68, "#595972"],
    [1, "#ffffff"],
  ])
    grad.addColorStop(i, c);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = "white";
  for (let i of [25, 55, 210, 358, 403])
    ctx.fillRect(i, 40, i === 210 ? 45 : 9, 142);
  const tex = new T.CanvasTexture(studio);
  tex.mapping = T.EquirectangularReflectionMapping;
  tex.colorSpace = T.SRGBColorSpace;
  scene.environment = tex;
  const light = new T.DirectionalLight(0xfff8ea, 3.8);
  light.position.set(-5, 5, 4);
  scene.add(light, new T.HemisphereLight(0xffffff, 0x535690, 1.25));
  const metal = (color) =>
    new T.MeshStandardMaterial({
      color,
      roughness: 0.2,
      metalness: 0.76,
      envMapIntensity: 1.55,
    });
  const gold = metal(0xffb52b),
    silver = metal(0x87baff),
    lime = metal(0xbaff22),
    violet = metal(0xaf6bff);
  function star() {
    const path = new T.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 + Math.PI / 2,
        r = i % 2 ? 0.55 : 1;
      path[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
    }
    path.closePath();
    const geo = new T.ExtrudeGeometry(path, {
      depth: 0.22,
      bevelSegments: 6,
      bevelSize: 0.09,
      bevelThickness: 0.11,
    });
    geo.center();
    return new T.Mesh(geo, gold);
  }
  function token() {
    const g = new T.Group();
    const edge = new T.Mesh(new T.CylinderGeometry(1, 1, 0.17, 56), silver);
    edge.rotation.x = Math.PI / 2;
    g.add(edge);
    for (let sign of [-1, 1]) {
      const rim = new T.Mesh(new T.TorusGeometry(0.92, 0.044, 8, 56), silver);
      rim.position.z = 0.086 * sign;
      g.add(rim);
      const raised = star();
      raised.material = silver;
      raised.scale.set(0.55, 0.55, 0.13);
      raised.position.z = 0.103 * sign;
      g.add(raised);
    }
    return g;
  }
  function parcel() {
    const p = new T.Group();
    function part(w, h, d, m, y) {
      const o = new T.Mesh(new T.BoxGeometry(w, h, d), m);
      o.position.y = y;
      p.add(o);
    }
    part(1.46, 1.25, 1.46, violet, -0.15);
    part(1.57, 0.32, 1.57, violet, 0.43);
    part(0.3, 1.39, 1.59, lime, -0.09);
    part(1.59, 1.38, 0.29, lime, -0.09);
    for (let sign of [-1, 1]) {
      const bow = new T.Mesh(new T.TorusGeometry(0.29, 0.075, 8, 28), lime);
      bow.scale.y = 0.65;
      bow.rotation.z = sign * 0.55;
      bow.position.set(0.32 * sign, 0.81, 0);
      p.add(bow);
    }
    return p;
  }
  const placements = mav
    ? [
        [0.84, 0.49, 0.5],
        [0.12, 0.54, 0.27],
      ]
    : club
      ? [
          [0.08, 0.63, 0.24],
          [0.88, 0.28, 0.19],
        ]
      : [
          [0.18, 0.19, 0.3],
          [0.91, 0.73, 0.38],
          [0.52, 0.68, 0.2],
        ];
  const pieces = placements.map(([x, y, r], j) => {
    const o = mav ? star() : club ? token() : parcel();
    scene.add(o);
    return o;
  });
  function resize() {
    const w = hero.clientWidth,
      h = hero.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(
      Math.min(1.25, devicePixelRatio, Math.sqrt(920000 / w / h)),
    );
    renderer.setSize(w, h);
  }
  new ResizeObserver(resize).observe(hero);
  resize();
  let visible = true,
    last = 0,
    t = 0,
    travel = 0;
  new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(
    hero,
  );
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden || !hero.classList.contains("alternate")) return;
    const dt = Math.min(48, now - last);
    last = now;
    t += dt * 0.001;
    const mobile = camera.aspect < 0.94;
    travel +=
      (Math.max(0, Math.min(1, scrollY / hero.clientHeight)) - travel) *
      (1 - Math.exp(-dt / 76));
    pieces.forEach((m, i) => {
      const [x, y, r] = placements[i],
        dx = i === 1 ? -1 : 1;
      let left = x,
        top = y;
      if (mobile) {
        left = [0.87, 0.13, 0.86][i];
        top = (mav ? [0.37, 0.68] : club ? [0.24, 0.66] : [0.16, 0.45, 0.72])[
          i
        ];
      }
      m.scale.setScalar(r * (mobile ? 0.53 : 1));
      m.position.set(
        (left - 0.5) * 6.3 * camera.aspect + Math.sin(t * 0.56 + i) * 0.075,
        (0.5 - top) * 6.3 +
          Math.sin(t * 1.14 + i * 2) * 0.13 +
          travel * dx * 0.94,
        0,
      );
      m.rotation.set(
        0.28 + 0.26 * Math.cos(t + i),
        Math.sin(t * 0.65 + i) * 0.58 + travel * 2 + i * 0.7,
        t * 0.13 * dx + i * 2,
      );
    });
    renderer.render(scene, camera);
  }
  hero.classList.add("rendered");
  requestAnimationFrame(frame);
})();
