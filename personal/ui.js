const menu = document.querySelector('#menu'),
  burger = document.querySelector('#burger');
function toggle(on) {
  menu.classList.toggle('open', on);
  burger.setAttribute('aria-expanded', on);
}
burger.onclick = () => toggle(!menu.classList.contains('open'));
document.addEventListener('click', (e) => {
  if (!burger.contains(e.target)) toggle(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') toggle(false);
});
let audio,
  enabled = false;
const sound = document.querySelector('#sound');
sound.onclick = () => {
  audio ??= new AudioContext();
  audio.resume();
  enabled = !enabled;
  sound.setAttribute('aria-pressed', enabled);
  sound.lastChild.textContent = enabled ? ' Звук вкл' : ' Звук выкл';
};
document.addEventListener('click', (e) => {
  if (!enabled || !e.target.closest('button,a')) return;
  const o = audio.createOscillator(),
    g = audio.createGain(),
    t = audio.currentTime;
  o.type = 'triangle';
  o.frequency.value = 560;
  o.frequency.setValueAtTime(840, t + 0.06);
  g.gain.value = 0.09;
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
  o.connect(g).connect(audio.destination);
  o.start();
  o.stop(t + 0.23);
});
const projects = [...document.querySelectorAll('.project')],
  gallery = document.querySelector('.gallery');
gallery.setAttribute('aria-live', 'polite');
let current = 0;
const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
function show(step) {
  current = (current + step + projects.length) % projects.length;
  projects.forEach((p, i) => (p.hidden = i !== current));
  if (step && motion)
    projects[current].animate(
      [
        {
          transform:
            'perspective(900px) translateX(' +
            step * 30 +
            'px) rotateY(' +
            step * 10 +
            'deg)',
          opacity: 0.3,
        },
        {},
      ],
      { duration: 480, easing: 'ease-out' },
    );
}
show(0);
document
  .querySelectorAll('.controls button')
  .forEach((b, i) => (b.onclick = () => show(i ? 1 : -1)));
let finger;
gallery.ontouchstart = (e) => (finger = e.touches[0].clientX);
gallery.ontouchend = (e) => {
  const d = finger - e.changedTouches[0].clientX;
  if (Math.abs(d) > 60) show(Math.sign(d));
};
if (motion) {
  function tilt(x = 0, y = 0) {
    const r = gallery.getBoundingClientRect();
    gallery.style.setProperty('--ry', x * 10 + 'deg');
    gallery.style.setProperty(
      '--rx',
      Math.max(
        -10,
        Math.min(10, ((r.top + r.height / 2) / innerHeight - 0.5) * 24 - y * 8),
      ) + 'deg',
    );
  }
  gallery.onpointermove = (e) =>
    tilt(e.clientX / innerWidth - 0.4, e.clientY / innerHeight - 0.5);
  gallery.onpointerleave = () => tilt();
  addEventListener('scroll', () => tilt(), { passive: true });
  tilt();
}

// Keep the pre-rendered scenes for software rendering and reduced motion.
function loadScenes() {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return;
  const details = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = details ? gl.getParameter(details.UNMASKED_RENDERER_WEBGL) : '';
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  if (!/swiftshader|llvmpipe|software/i.test(gpu)) {
    import('/personal/objects.js').catch(() => {});
  } else {
    document.body.classList.add('light');
  }
}
if (motion) loadScenes();
const disk = document.querySelector('[data-model=disk]'),
  steps = [...document.querySelectorAll('.steps article')];
const hero = document.querySelector('.heroArt');
function updateStep() {
  const line = innerWidth <= 760 ? 245 : innerHeight * 0.5;
  const i = Math.max(
    0,
    steps.filter((el) => el.getBoundingClientRect().top <= line).length - 1,
  );
  if (disk.dataset.index !== String(i)) {
    disk.dataset.index = i;
    steps.forEach((s, j) => s.classList.toggle('current', j === i));
  }
  if (motion)
    hero.style.setProperty(
      '--spin',
      Math.min(1, scrollY / innerHeight) * 10 + 'deg',
    );
}
if (motion) {
  document.querySelector('.steps').classList.add('active');
  addEventListener('pointermove', (e) =>
    hero.style.setProperty(
      '--yaw',
      (e.clientX / innerWidth - 0.5) * 15 + 'deg',
    ),
  );
}
addEventListener('scroll', updateStep, { passive: true });
addEventListener('resize', updateStep);
updateStep();
