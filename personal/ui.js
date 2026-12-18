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
const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)];
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const sections = all('section'),
  links = all('nav a'),
  scenes = all('.scene');
let active = 0,
  hover,
  px = 0,
  py = 0,
  mx = 0,
  my = 0,
  spin = -9999;
function highlight() {
  const link = hover || links[active - 1],
    i = $('nav i');
  for (const a of links) a.classList.toggle('lit', a === link);
  i.style.opacity = link ? 1 : 0;
  if (link) {
    i.style.width = link.offsetWidth + 'px';
    i.style.transform = 'translateX(' + link.offsetLeft + 'px)';
  }
}
links.forEach(
  (a) =>
    (a.onpointerenter = () => {
      hover = a;
      highlight();
    }),
);
$('nav').onpointerleave = () => {
  hover = null;
  highlight();
};
$('#wave').onclick = () => {
  spin = performance.now();
};
addEventListener('pointermove', (e) => {
  mx = e.clientX / innerWidth - 0.5;
  my = e.clientY / innerHeight - 0.5;
});
const runs = [...all('#works,#services,#approach')].map((node, k) => {
  const items = [...node.querySelectorAll('article')],
    n = items.length;
  let position = 0;
  function go(i) {
    const p = clamp(i, 0, n - 1) / (n - 1);
    scrollTo({
      top: Math.round(
        node.offsetTop +
          p * (node.offsetHeight - node.firstElementChild.offsetHeight),
      ),
      behavior: reduced ? 'instant' : 'smooth',
    });
  }
  node
    .querySelectorAll('.controls button')
    .forEach(
      (b, j) => (b.onclick = () => go((position + (j ? 1 : -1) + n) % n)),
    );
  node
    .querySelectorAll('.timeline button,.shelf button')
    .forEach((b, j) => (b.onclick = () => go(j)));
  let finger;
  node.ontouchstart = (e) =>
    (finger = [e.touches[0].clientX, e.touches[0].clientY]);
  node.ontouchend = (e) => {
    const x = finger[0] - e.changedTouches[0].clientX,
      y = finger[1] - e.changedTouches[0].clientY;
    if (Math.abs(x) > Math.max(Math.abs(y), 45)) go(position + Math.sign(x));
  };
  return (p, entry) => {
    const raw = p * (n - 1),
      index = Math.round(raw);
    position = index;
    const value = reduced
      ? index
      : index +
        Math.sign(raw - index) * Math.pow(Math.abs(raw - index) * 2, 2) * 0.5;
    const counter = node.querySelector('.controls span');
    if (counter) counter.textContent = '0' + (index + 1) + ' / 0' + n;
    const small = innerWidth < 681;
    items.forEach((item, i) => {
      let d = i - value;
      if (k === 0 && Math.abs(d) > 2) d -= Math.sign(d) * 4;
      const a = Math.abs(d),
        on = i === index;
      item.style.zIndex = String(10 - Math.round(a * 5));
      const desc = item.querySelector('div:not(.model),h3');
      if (k === 0) {
        const shot = item.querySelector('.shot');
        shot.style.transform =
          'translate(-50%,-50%) translate3d(' +
          d * (small ? 91 : 105) +
          '%,0,' +
          (-a * 240 - entry * 500) +
          'px) rotateY(' +
          (-d * 39 + px * 6) +
          'deg) rotateX(' +
          (entry * 24 - py * 5) +
          'deg)';
        shot.style.opacity = clamp(1.15 - a * 0.55);
        shot.tabIndex = on ? 0 : -1;
        shot.onclick = (e) => {
          if (!on) {
            e.preventDefault();
            go(i);
          }
        };
        desc.style.opacity = clamp(1 - a * 2);
        desc.style.visibility = on ? 'visible' : 'hidden';
      } else if (k === 1) {
        const b = item.querySelector('button');
        b.style.transform =
          'translate(-50%,-50%) translate3d(' +
          d * (small ? 92 : 117) +
          '%, ' +
          Math.sin(d * 1.6) * 12 +
          '%, ' +
          (-a * 310 - entry * 350) +
          'px) rotateZ(' +
          d * 24 +
          'deg) scale(' +
          (1 - 0.16 * a) +
          ')';
        b.style.opacity = clamp(1.3 - a * 0.66);
        for (const el of item.querySelectorAll('h3,p'))
          el.style.opacity = clamp(1 - a * 2);
      } else {
        $('.digits span:last-child').textContent = 5 - index;
        $('.dial').style.transform =
          'translate(-50%,-50%) rotate(' + value * 144 + 'deg)';
        item.style.opacity = clamp(1 - a * 1.55);
        item.style.transform =
          'translate3d(' +
          d * 72 +
          '%,0,' +
          -a * 290 +
          'px) rotateY(' +
          d * -46 +
          'deg)';
        node
          .querySelectorAll('.timeline button')
          [i].setAttribute('aria-current', on);
      }
    });
  };
});
addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const item = sections[active];
  const buttons = item.querySelectorAll('.controls button');
  const step = e.key === 'ArrowRight' ? 1 : -1;
  if (buttons.length) buttons[step > 0 ? 1 : 0].click();
  else if (active === 3) {
    const timeline = [...item.querySelectorAll('.timeline button')];
    timeline[
      clamp(
        timeline.findIndex((b) => b.getAttribute('aria-current') === 'true') +
          step,
        0,
        4,
      )
    ].click();
  }
});
function stars() {
  const canvas = $('#stars'),
    w = innerWidth,
    h = innerHeight,
    ratio = Math.min(devicePixelRatio, 2);
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  const c = canvas.getContext('2d');
  c.scale(ratio, ratio);
  let seed = 5;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < (w * h) / 1850; i++) {
    const x = rnd() * w,
      y = rnd() * h,
      r = 0.24 + rnd() ** 5 * 1.24;
    c.fillStyle = 'rgba(255,255,255,' + (0.18 + rnd() * 0.7) + ')';
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    if (r > 1.3) {
      c.fillStyle = '#ffffff6b';
      c.fillRect(x - 4, y - 0.35, 8, 0.7);
      c.fillRect(x - 0.35, y - 4, 0.7, 8);
    }
  }
}
const models = all('.model').map((el) => ({
  el,
  type: el.dataset.model,
  section: el.closest('section'),
}));
function layout() {
  let tab = 0;
  const h = scenes[0].offsetHeight;
  sections.forEach((s, i) => {
    const top = s.offsetTop - scrollY,
      run = s.offsetHeight - h;
    if (top < h * 0.47) tab = i;
    const p = clamp(-top / (run || h)),
      entry = clamp(top / h);
    s.progress = p;
    s.entry = entry;
    if (top > innerHeight || top + s.offsetHeight < 0) return;
    if (i === 0) {
      const t = reduced ? 0 : p;
      $('h1').style.transform =
        'translate(-50%,-50%) scale(' + (1 + t * 1.45) + ')';
      $('.cosmos').style.opacity = 1 - t * 0.8;
      $('.intro').style.opacity = $('.scroll').style.opacity = 1 - t;
    } else if (i === 4) {
      $('.bye').style.opacity = 1 - entry;
    } else runs[i - 1](p, reduced ? 0 : entry);
  });
  active = tab;
  highlight();
  $('#counter strong').textContent = '0' + (active + 1);
  $('#counter i').style.setProperty('--progress', 20 * (active + 1) + '%');
  const landing = clamp(scrollY / h),
    end = clamp(1 - (sections[4].offsetTop - scrollY) / h);
  $('.horizon').style.transform =
    'translate(-50%,' + (landing - end) * 67 + '%)';
  $('.sunrise').style.opacity = 0.24 + 0.76 * (1 - landing + end);
  $('#stars').style.transform =
    'scale(1.16) translateY(' + (-scrollY / h) * 0.48 + '%)';
}
addEventListener('scroll', layout, { passive: true });
addEventListener('resize', () => {
  stars();
  layout();
});
stars();
layout();
document.fonts.ready.then(layout);
const cache = new Map();
let last = -1,
  create;
function frame(now) {
  if (!reduced) requestAnimationFrame(frame);
  if (now - last < 30 && !reduced) return;
  last = now;
  const t = reduced ? 0 : now / 1000;
  trails(t);
  px += (mx - px) * 0.1;
  py += (my - py) * 0.1;
  const wave = clamp((now - spin) / 1050),
    pulse = Math.sin(wave * Math.PI);
  for (const [j, m] of models.entries()) {
    const { section: s, el, type } = m;
    if (
      s.offsetTop - scrollY > innerHeight ||
      s.offsetTop + s.offsetHeight < scrollY
    )
      continue;
    const hero = s === sections[0],
      bye = s === sections[4];
    const f = reduced
      ? 0
      : hero
        ? s.progress
        : bye
          ? s.entry
          : s.progress - 0.5;
    const drift = Math.sin(t * 1.24 + j * 1.8);
    const origin = el.closest('.shelf') ? '' : 'translate(-50%,-50%)';
    const r = el.getBoundingClientRect();
    if (
      r.right < 0 ||
      r.left > innerWidth ||
      r.top > innerHeight ||
      r.bottom < 0
    )
      continue;
    const spinAngle = hero && type === 'astro' ? wave * 360 : 0;
    let rot = type === 'astro' ? drift * 4 : drift * 9;
    let scale = 1,
      tx = px * 18,
      ty = py * 12 + drift * 9;
    if (hero) {
      scale += type === 'astro' ? f * 1.1 + pulse * 0.26 : f * 1.5;
      tx +=
        f *
        (r.left < innerWidth * 0.5 ? -1 : 1) *
        (type === 'astro' ? 0 : innerWidth * 0.5);
      rot += f * 58;
    } else if (bye) rot += f * 120;
    else rot += f * 38;
    if (reduced) {
      rot = tx = ty = 0;
    }
    if (!reduced && type === 'rocket' && s.progress > 0.95) {
      ty -=
        Math.pow(
          clamp(
            (scrollY - s.offsetTop - s.offsetHeight + innerHeight) /
              innerHeight,
          ),
          2,
        ) * innerHeight;
    }
    el.style.transform =
      origin +
      ' translate3d(' +
      tx +
      'px,' +
      ty +
      'px,0) rotate(' +
      (rot + spinAngle) +
      'deg) scale(' +
      scale +
      ')';
    if (!create || reduced || el.clientWidth < 60) continue;
    if (el.closest('.steps') && +el.parentElement.style.opacity < 0.05)
      continue;
    if (!m.draw) {
      m.draw = cache.get(type) || create(type);
      cache.set(type, m.draw);
      m.canvas = document.createElement('canvas');
      el.append(m.canvas);
    }
    m.draw(
      m.canvas,
      t,
      f * (hero ? 1 : 0.45),
      px,
      py,
      type === 'astro'
        ? Math.min(980, Math.ceil(innerHeight * 0.95))
        : type === 'star'
          ? 160
          : 420,
    );
    el.style.backgroundImage = 'none';
  }
}
if (!reduced) {
  const gl = document.createElement('canvas').getContext('webgl2');
  const info = gl?.getExtension('WEBGL_debug_renderer_info');
  const gpu = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  if (gl && !/swiftshader|llvmpipe|software/i.test(gpu))
    import('/personal/objects.js')
      .then((m) => (create = m.create))
      .catch(() => {});
}
requestAnimationFrame(frame);
const speed = $('#speed'),
  ctx = speed.getContext('2d');
let lastY = scrollY,
  velocity = 0;
const streaks = Array.from({ length: 135 }, (_, i) => ({
  a: i * 2.4,
  r: Math.random(),
  length: Math.random(),
}));
function trails(t) {
  if (reduced) return;
  const w = innerWidth,
    h = innerHeight;
  if (speed.width !== w || speed.height !== h) {
    speed.width = w;
    speed.height = h;
  }
  velocity = velocity * 0.87 + Math.abs(scrollY - lastY) * 0.13;
  lastY = scrollY;
  const power =
    clamp(velocity / 53) + Math.max(0, 1 - (performance.now() - spin) / 1000);
  ctx.clearRect(0, 0, w, h);
  ctx.lineWidth = 1;
  for (const l of streaks) {
    const a = l.a + t * 0.007,
      d = (l.r + t * 0.013 + scrollY * 0.00012) % 1;
    const dx = Math.cos(a) * w * 0.73,
      dy = Math.sin(a) * h * 0.84;
    const r = d + 0.001 + l.length * power * 0.18;
    ctx.strokeStyle =
      'rgba(222,255,177,' + Math.min(1, d * (0.46 + power)) + ')';
    ctx.beginPath();
    ctx.moveTo(w / 2 + dx * d, h / 2 + dy * d);
    ctx.lineTo(w / 2 + dx * r, h / 2 + dy * r);
    ctx.stroke();
  }
}
