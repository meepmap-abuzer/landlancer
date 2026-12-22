// Rebuild the three original loopable arrangements with Node + FFmpeg.
import { execFileSync } from "node:child_process";
const rate = 44100,
  pi = Math.PI * 2;
const chords = [
  [
    [45, 52, 60, 64, 71],
    [41, 48, 57, 60, 64],
    [48, 55, 59, 64, 67],
    [43, 50, 59, 62, 69],
  ],
  [
    [38, 45, 53, 60, 64],
    [43, 50, 59, 62, 65],
    [36, 43, 52, 59, 62],
    [45, 52, 55, 60, 64],
  ],
  [
    [40, 47, 55, 59, 62],
    [36, 43, 52, 59, 67],
    [43, 50, 55, 62, 71],
    [38, 45, 54, 57, 64],
  ],
];
const tunes = [
  [76, 72, 71, 69, 67, 69, 72, 76, 79, 76, 74, 72, 71, 67, 69, 71],
  [69, 72, 76, 77, 74, 71, 69, 67, 64, 67, 71, 74, 72, 67, 64, 60],
  [71, 67, 64, 66, 67, 71, 74, 76, 79, 78, 74, 71, 69, 66, 64, 62],
];
for (const [k, name] of ["august", "balcony", "yards"].entries()) {
  const beat = 60 / [87, 76, 102][k],
    n = Math.round(rate * beat * 32),
    buf = new Float32Array(n);
  let seed = 1;
  function play(at, duration, amp, sample) {
    const pos = Math.floor(at * rate * beat),
      len = duration * rate;
    for (let i = 0; i < len; i++)
      buf[(pos + i) % n] +=
        amp * sample(i / rate, i / len) * Math.min(1, (len - i) / 600);
  }
  function note(at, n, duration, amp, tone = 0) {
    const freq = pi * 440 * 2 ** ((n - 69) / 12);
    play(at, duration, amp, (t, p) => {
      const a = t * freq;
      if (tone === 1)
        return (
          Math.min(1, t * 5) *
          Math.exp(-2 * p) *
          (0.5 * Math.sin(a) +
            0.32 * Math.sin(a * 1.004) +
            0.19 * Math.sin(2 * a))
        );
      if (tone === 2)
        return (
          Math.min(1, t * 38) *
          Math.exp(-2 * p) *
          (Math.sin(a) + 0.34 * Math.sin(2 * a) + 0.14 * Math.sin(3 * a))
        );
      return (
        Math.min(1, t * 125) *
        Math.exp(-4 * p) *
        (Math.sin(a + 0.7 * Math.sin(2 * a) * Math.exp(-10 * t)) +
          0.22 * Math.sin(2.003 * a) +
          0.1 * Math.sin(3 * a))
      );
    });
  }
  for (let bar = 0; bar < 8; bar++) {
    const a = bar * 4,
      ch = chords[k][bar % 4];
    ch.slice(1).forEach((v, i) => note(a + 0.046 * i, v, beat * 5, 0.08, 1));
    note(a, ch[0], beat * 2.7, 0.25, 2);
    note(a + 2.55, ch[0] + 7, beat * 1.5, 0.18, 2);
    for (let j = 0; j < 8; j++) {
      const pos = a + j * 0.5 + (j % 2 ? 0.052 : 0);
      note(
        pos,
        ch[1 + [0, 2, 1, 3, 2, 1, 3, 1][(j + k) % 8]] + (bar >= 4 ? 12 : 0),
        beat * 1.4,
        0.09,
      );
      if (bar > 0 || k === 2)
        play(
          pos,
          0.09,
          j % 2 ? 0.047 : 0.022,
          (t) =>
            Math.exp(-59 * t) *
            ((2 * (seed = (seed * 16807) % 2147483647)) / 2147483647 - 1),
        );
    }
    for (let i = 0; i < 4; i++) {
      const pos = a + [0, 0.78, 1.55, 3][i],
        v = tunes[k][(bar % 4) * 4 + (bar >= 4 && i === 2 ? 3 : i)];
      note(pos, v, 1.65, 0.21);
      note(pos + 0.75, v, 1.2, 0.046);
    }
    if (bar === 0 && k !== 2) continue;
    for (const d of [0, 2.52, ...(k === 2 ? [1.5] : [])])
      play(
        a + d,
        0.41,
        0.42,
        (t) =>
          Math.sin(pi * (51 * t + 1.24 * (1 - Math.exp(-45 * t)))) *
          Math.exp(-10 * t),
      );
    for (const d of [1, 3])
      play(
        a + d,
        0.23,
        0.124,
        (t) =>
          Math.exp(-21 * t) *
          (((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 -
            1 +
            0.5 * Math.sin(pi * 191 * t)),
      );
  }
  execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-y",
      "-f",
      "f32le",
      "-ar",
      String(rate),
      "-i",
      "pipe:",
      "-af",
      "loudnorm=I=-15:TP=-1.6:LRA=8",
      "-ar",
      "44100",
      "-b:a",
      "112k",
      "summer/" + name + ".mp3",
    ],
    { input: Buffer.from(buf.buffer) },
  );
}
