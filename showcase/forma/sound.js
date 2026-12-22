select(choice);
cart.onclick = buy.onclick;
let batteryMode = false;
function calculate() {
  const h = +use.value,
    capacity = batteryMode ? 32 : 48;
  hours.textContent = h + " ч";
  days.textContent = Math.floor(capacity / h) + " дн.";
  document
    .querySelector(".battery")
    .style.setProperty("--level", Math.floor(capacity / h) / 48);
  days.style.setProperty("--charge", (capacity / 48) * 100 + "%");
  quiet.textContent = batteryMode
    ? "Выключить шумоподавление"
    : "Включить шумоподавление";
  watt.textContent =
    capacity + " ч воспроизведения · полная зарядка за два часа";
}
quiet.onclick = () => {
  batteryMode = !batteryMode;
  calculate();
};
use.oninput = calculate;
calculate();
let audio,
  noise,
  muted = false,
  playing = false,
  beat,
  timer;
const bars = Array.from({ length: 94 }, () =>
  waveform.appendChild(document.createElement("i")),
);
function draw() {
  bars.forEach((v, i) => {
    v.style.height =
      5 +
      Math.abs(
        Math.sin(0.093 * i) * Math.cos(0.25 * i + performance.now() / 900),
      ) *
        (muted ? 35 : 93) +
      "%";
  });
}
draw();
function pulse() {
  const t = audio.currentTime,
    osc = audio.createOscillator(),
    gain = audio.createGain();
  osc.frequency.value = [220, 330, 440, 554, 493, 330, 277, 392][beat++ % 8];
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.052, t + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.77);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(t + 0.8);
}
play.onclick = async () => {
  if (!audio) {
    audio = new AudioContext();
    noise = audio.createGain();
    const buffer = audio.createBuffer(
        1,
        audio.sampleRate * 3,
        audio.sampleRate,
      ),
      channel = buffer.getChannelData(0);
    for (let i = 0; i < channel.length; i++) channel[i] = 2 * Math.random() - 1;
    let train = audio.createBufferSource(),
      filter = audio.createBiquadFilter();
    filter.frequency.value = 420;
    train.buffer = buffer;
    train.loop = true;
    train.connect(filter).connect(noise).connect(audio.destination);
    noise.gain.value = muted ? 0.016 : 0.24;
    train.start();
  }
  playing = !playing;
  play.dataset.start = playing ? "pause" : "play";
  play.textContent = playing ? "Пауза" : "Слушать";
  if (playing) {
    await audio.resume();
    beat = 0;
    pulse();
    timer = setInterval(() => {
      pulse();
      draw();
    }, 390);
  } else {
    clearInterval(timer);
    await audio.suspend();
  }
};
anc.onclick = () => {
  muted = !muted;
  anc.setAttribute("aria-pressed", muted);
  anc.textContent = "Шумоподавление " + (muted ? "вкл." : "выкл.");
  if (noise)
    noise.gain.setTargetAtTime(muted ? 0.016 : 0.24, audio.currentTime, 0.11);
  draw();
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden && playing) play.click();
});
