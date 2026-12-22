(() => {
  const $ = (s) => document.querySelector(s),
    stage = $("main"),
    note = $("aside"),
    pins = [...document.querySelectorAll(".markers button")];
  const data = [
    [
      -9.94,
      5.51,
      3.2,
      "Сигнальный огонь",
      "До заката нужно доставить письмо в обсерваторию. Включите фонарь, чтобы почтальон увидел пролив.",
      "Зажечь маяк",
      "Огонь виден даже с перевала. На следующем острове ждёт мельник.",
    ],
    [
      9.65,
      5.97,
      1.16,
      "Попутный ветер",
      "За перевалом полный штиль. Мельник направит ветер к воздушному шару, если разбудить старую мельницу.",
      "Запустить мельницу",
      "Лопасти набирают ход. Пора подняться к звёздному куполу.",
    ],
    [
      -5,
      6.45,
      -6.33,
      "Звёздный адрес",
      "В конверте лежит карта нового созвездия. Передайте её астроному и поверните телескоп на запад.",
      "Доставить письмо",
      "Астроном получил карту и навёл телескоп на Почтовую птицу.",
    ],
    [
      0,
      1.36,
      6.35,
      "Почтовая гавань",
      "С причала видны все три станции. Загляните на маяк, поднимите ветер у мельницы и доставьте карту звёзд на север.",
      "К следующей станции",
    ],
  ];
  let world;
  try {
    world = archipelago(stage);
  } catch (e) {
    console.warn(e);
    stage.querySelector("canvas")?.remove();
    $("#print").hidden = false;
    $("#turn").hidden = true;
  }
  const still =
    matchMedia("(prefers-reduced-motion: reduce)").matches || !world;
  const done = [false, false, false],
    touch = new Map(),
    initial = { x: 0, z: 0, zoom: 1, a: 0 },
    view = { ...initial },
    goal = { ...initial };
  let down = null,
    W,
    H,
    base,
    focus = -1,
    changed = true,
    prev = 0,
    t = 0,
    lastPaint = 0;
  const S = 0.71,
    C = Math.sqrt(1 - S * S),
    clamp = (v, l, h) => Math.max(l, Math.min(v, h));
  // Cache sizes on layout changes, never read layout in the camera loop.
  const widths = pins.map((el) => el.offsetWidth);
  const pinSizes = new ResizeObserver((entries) => {
    for (const entry of entries) {
      if (entry.target.offsetWidth)
        widths[pins.indexOf(entry.target)] = entry.target.offsetWidth;
    }
    changed = true;
  });
  pins.forEach((pin) => pinSizes.observe(pin));
  function resize() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    base = Math.min(W / (W < H * 0.8 ? 25 : 32), H / 21.5);
    if (world) {
      world.gpu.setPixelRatio(
        Math.min(1.5, devicePixelRatio, Math.sqrt(1610000 / W / H)),
      );
      world.gpu.setSize(W, H, false);
    }
    changed = true;
    if (focus >= 0) aim(focus);
  }
  function offset(dx, dy, cam = goal) {
    return [
      (dx * Math.cos(cam.a) + (dy * Math.sin(cam.a)) / S) / (base * cam.zoom),
      (-dx * Math.sin(cam.a) + (dy * Math.cos(cam.a)) / S) / (base * cam.zoom),
    ];
  }
  function move(dx, dy) {
    const [x, z] = offset(dx, dy);
    goal.x = clamp(goal.x - x, -16, 16);
    goal.z = clamp(goal.z - z, -13, 13);
    changed = true;
  }
  function zoom(factor, x = W / 2, y = H / 2) {
    const n = clamp(goal.zoom * factor, 0.74, 5.2);
    move((x - W / 2) * (goal.zoom / n - 1), (y - H / 2) * (goal.zoom / n - 1));
    goal.zoom = n;
  }
  function aim(i) {
    const portrait = W <= 760 && W / H < 1.32;
    const [x, y, z] = data[i];
    goal.zoom = clamp(
      Math.min(W / (portrait ? 11 : 20), H / (portrait ? 16 : 10)) / base,
      1.18,
      4.35,
    );
    const depth = ((y * 0.49 - 1.6) * C) / S;
    goal.x = x - depth * Math.sin(goal.a);
    goal.z = z - depth * Math.cos(goal.a);
    move(portrait ? 0 : -W * 0.195, portrait ? -H * 0.185 : 0);
  }
  function hide() {
    focus = -1;
    note.hidden = true;
    document.body.classList.remove("reading");
    changed = true;
  }
  function reset() {
    hide();
    Object.assign(goal, initial);
  }
  function panel(k, title, body, button, fn) {
    note.hidden = false;
    document.body.classList.add("reading");
    $("aside small").textContent = k;
    $("aside h2").textContent = title;
    $("aside p").textContent = body;
    if (button === "Дальше") $("#action").dataset.end = "right";
    else delete $("#action").dataset.end;
    $("#action").textContent = button;
    $("#action").onclick = fn;
    if (!still)
      note.animate(
        [
          { opacity: 0.3, transform: "translateY(14px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 420, easing: "ease-out" },
      );
  }
  function next() {
    const i = done.indexOf(false);
    if (i === -1) {
      reset();
      panel(
        "✦  ✦  ✦",
        "Письмо на месте",
        "Маяк освещает залив, мельница гонит ветер, а почта уже у астронома. Все три отметки в журнале.",
        "Повторить рейс",
        () => {
          done.fill(false);
          count();
          reset();
        },
      );
    } else show(i);
  }
  function count() {
    $("#start small").textContent = done.filter(Boolean).length + " / 3";
    $("#start span").textContent = done.every(Boolean)
      ? "Журнал"
      : done.some(Boolean)
        ? "Дальше"
        : "Начать рейс";
    pins.forEach((pin, i) => pin.classList.toggle("done", !!done[i]));
    changed = true;
  }
  function show(i) {
    focus = i;
    aim(i);
    const row = data[i],
      passed = done[i];
    panel(
      i === 3 ? "Бортовой журнал" : "Станция 0" + (i + 1) + " / 03",
      row[3],
      passed ? row[6] : row[4],
      passed ? (done.every(Boolean) ? "Итоги рейса" : "Дальше") : row[5],
      () => {
        if (passed || i === 3) return next();
        done[i] = true;
        count();
        show(i);
      },
    );
  }
  $("#start").onclick = next;
  $("#reset").onclick = reset;
  $("#close").onclick = reset;
  $("#plus").onclick = () => zoom(1.33);
  $("#minus").onclick = () => zoom(1 / 1.33);
  $("#turn").onclick = () => {
    goal.a += Math.PI / 4;
    changed = true;
  };
  $("#help").onclick = () => {
    hide();
    panel(
      "Управление",
      "Исследуйте острова",
      "Перетащите карту. Крутите колесо или разведите два пальца для приближения. Нажмите на подпись, чтобы заглянуть на станцию. Кнопка ⌖ вернёт общий вид.",
      "К карте",
      reset,
    );
  };
  pins.forEach((el, i) => (el.onclick = () => show(i)));
  stage.onwheel = (e) => {
    e.preventDefault();
    zoom(
      Math.exp(clamp(-e.deltaY * 0.0017, -0.55, 0.55)),
      e.clientX,
      e.clientY,
    );
  };
  function gesture() {
    const pts = [...touch.values()],
      a = pts[0],
      b = pts[1] || a;
    return {
      x: (a.x + b.x) * 0.5,
      y: (a.y + b.y) * 0.5,
      d: Math.hypot(a.x - b.x, a.y - b.y),
    };
  }
  stage.onpointerdown = (e) => {
    if (e.target.closest("button")) return;
    down = touch.size ? null : e;
    stage.setPointerCapture(e.pointerId);
    touch.set(e.pointerId, e);
  };
  stage.onpointermove = (e) => {
    if (!touch.has(e.pointerId)) return;
    const before = gesture();
    touch.set(e.pointerId, e);
    const after = gesture();
    if (before.d > 4 && after.d > 4)
      zoom(after.d / before.d, before.x, before.y);
    move(after.x - before.x, after.y - before.y);
  };
  stage.onlostpointercapture = stage.onpointercancel = (e) =>
    touch.delete(e.pointerId);
  stage.onpointerup = (e) => {
    touch.delete(e.pointerId);
    if (down && Math.hypot(down.x - e.x, down.y - e.y) < 6 && note.hidden) {
      const [x, z] = offset(e.x - W / 2, e.y - H / 2, view);
      const i = data.findIndex(
        ([X, Y, Z]) =>
          Math.hypot(
            view.x + x - X + (((Y * 0.55 - 1.6) * C) / S) * Math.sin(view.a),
            view.z + z - Z + (((Y * 0.55 - 1.6) * C) / S) * Math.cos(view.a),
          ) < 1.9,
      );
      if (i >= 0) show(i);
    }
    down = null;
  };
  addEventListener("keydown", (e) => {
    const key = e.key,
      steps = {
        ArrowUp: [0, 80],
        ArrowDown: [0, -80],
        ArrowLeft: [80, 0],
        ArrowRight: [-80, 0],
      };
    if (steps[key]) {
      e.preventDefault();
      move(...steps[key]);
    }
    if (key === "+" || key === "=") zoom(1.32);
    if (key === "-") zoom(0.76);
    if (key === "Escape" || key === "Home") reset();
  });
  function draw(time) {
    requestAnimationFrame(draw);
    if (document.hidden || (still && !changed)) return;
    if (!still && time - lastPaint < 14) return;
    lastPaint = time;
    const dt = Math.min(0.085, (time - prev) / 1000);
    prev = time;
    if (!still) t += dt;
    const fade = still ? 1 : 1 - Math.exp(-dt * (touch.size ? 23 : 6.7));
    changed = false;
    for (const k in view) view[k] += (goal[k] - view[k]) * fade;
    const { x, z, zoom: mag, a } = view,
      cs = Math.cos(a),
      sn = Math.sin(a),
      s = base * mag;
    if (world) {
      const cam = world.camera;
      Object.assign(cam, {
        left: -W / (2 * s),
        right: W / (2 * s),
        top: H / (2 * s),
        bottom: -H / (2 * s),
      });
      cam.position.set(x + 60 * C * sn, 1.6 + 60 * S, z + 60 * C * cs);
      cam.lookAt(x, 1.6, z);
      cam.updateProjectionMatrix();
      world.paint(t, still ? 1 : dt, done);
    } else {
      const poster = $("#print");
      poster.style.cssText =
        "width:" +
        s * 36 +
        "px;height:" +
        s * 24 +
        "px;left:" +
        (W / 2 - s * (18 + x)) +
        "px;top:" +
        (H / 2 - s * (12 + z * S)) +
        "px";
    }
    pins.forEach((el, i) => {
      const [X, Y, Z] = data[i],
        u = W * 0.5 + ((X - x) * cs - (Z - z) * sn) * s,
        v =
          H * 0.5 +
          (((X - x) * sn + (Z - z) * cs) * S - (Y - 1.6) * C) * s -
          18;
      el.hidden = !note.hidden || u < 0 || u > W || v < 16 || v > H;
      if (el.hidden) return;
      const half = widths[i] * 0.5,
        center = clamp(Math.round(u), half + 7, W - half - 7);
      const tip = clamp(Math.round(u) - center + half, 12, 2 * half - 12);
      el.style.setProperty("--tip", tip + "px");
      el.style.transform = `translate3d(${center}px,${Math.max(43, Math.round(v))}px,0)`;
    });
  }
  addEventListener("resize", resize);
  resize();
  requestAnimationFrame(draw);
})();
