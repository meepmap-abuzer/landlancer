(() => {
  const $ = (s) => document.querySelector(s);
  const dusk = $("#dusk"),
    sound = $("#sound");
  dusk.onclick = () => {
    const night = $("#top").classList.toggle("dark");
    dusk.setAttribute("aria-pressed", night);
    dusk.textContent = night ? "☀　Вернуть день" : "☾　Включить ночь";
  };
  const points = [...document.querySelectorAll(".point")];
  points.forEach(
    (point, i) =>
      (point.onclick = () => {
        const open = point.getAttribute("aria-pressed") === "false";
        points.forEach((b) =>
          b.setAttribute("aria-pressed", b === point && open),
        );
        const caption = $("figcaption");
        const [title, copy] = open
          ? [
              [
                "У кровати",
                "Постель уже застелена. Полотенца и уборка входят в стоимость.",
              ],
              [
                "На озере",
                "Тропинка от дома ведёт к причалу. В сезон лодка в вашем распоряжении.",
              ],
              [
                "Время для себя",
                "В доме есть настольные игры и книги. Кофе и кофемолка ждут на кухне.",
              ],
            ][i]
          : ["Утро в MOSS", "Нажмите на метку, чтобы осмотреться"];
        $("figcaption i").textContent = title;
        $("figcaption small").textContent = copy;
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
          caption.animate(
            [
              { opacity: 0.15, translate: "0 9px" },
              { opacity: 1, translate: "0" },
            ],
            { duration: 420 },
          );
      }),
  );
  let ctx,
    timer,
    playing = false,
    master;
  function breeze() {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    let noise = ctx.createBuffer(2, ctx.sampleRate * 8, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const channel = noise.getChannelData(c);
      for (let i = 0; i < channel.length; i++)
        channel[i] = 2 * Math.random() - 1;
    }
    const source = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      wind = ctx.createOscillator(),
      gain = ctx.createGain();
    source.buffer = noise;
    source.loop = true;
    filter.type = "lowpass";
    filter.frequency.value = 670;
    wind.frequency.value = 0.135;
    gain.gain.value = 320;
    wind.connect(gain).connect(filter.frequency);
    source.connect(filter).connect(master);
    wind.start();
    source.start();
  }
  function bird() {
    const t = ctx.currentTime,
      base = 1800 + Math.random() * 800;
    for (let i = 0; i < 3; i++) {
      const start = t + i * 0.19,
        o = ctx.createOscillator(),
        g = ctx.createGain();
      o.frequency.setValueAtTime(base, start);
      o.frequency.exponentialRampToValueAtTime(
        base * (i === 2 ? 0.8 : 1.55),
        start + 0.13,
      );
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(0.017, start + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.15);
      o.connect(g).connect(master);
      o.start(start);
      o.stop(start + 0.17);
    }
    timer = setTimeout(bird, 3800 + Math.random() * 7000);
  }
  sound.onclick = () => {
    if (!ctx) breeze();
    playing = !playing;
    clearTimeout(timer);
    sound.dataset.start = playing ? "pause" : "play";
    sound.textContent = playing ? "Тишина" : "Звуки леса";
    sound.setAttribute("aria-pressed", playing);
    master.gain.setTargetAtTime(playing ? 0.36 : 0, ctx.currentTime, 0.18);
    if (playing) {
      ctx.resume();
      timer = setTimeout(bird, 1100);
    } else timer = setTimeout(() => ctx.suspend(), 1000);
  };
  document.addEventListener("visibilitychange", () => {
    if (ctx && playing) document.hidden ? ctx.suspend() : ctx.resume();
  });
})();
