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
// Feed the wheel, project controls and the camera from the same clock.
// Touch scrolling retains the browser's own momentum.
let glide,
  frameSeconds = 1 / 60,
  signedSpeed = 0;
function navigate(top) {
  if (!glide)
    return scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' });
  const distance = Math.abs(scrollY - top) / Math.max(1, innerHeight);
  glide.scrollTo(top, {
    duration: clamp(0.38 + 0.25 * Math.sqrt(distance), 0.44, 1.35),
    easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - 4 * (1 - t) ** 3),
  });
}
if (!reduced)
  import('/vendor/lenis.mjs')
    .then(({ default: Lenis }) => {
      glide = new Lenis({
        autoRaf: false,
        smoothWheel: true,
        syncTouch: false,
        lerp: 0.122,
        virtualScroll({ event, deltaY }) {
          if (event.type !== 'wheel' || event.ctrlKey || !deltaY) return;
          // Cancel the previous coast immediately on a reversal.
          if ((glide.targetScroll - glide.animatedScroll) * deltaY < 0)
            glide.reset();
        },
      });
      document.addEventListener('click', (e) => {
        if (
          e.defaultPrevented ||
          e.button ||
          e.ctrlKey ||
          e.shiftKey ||
          e.metaKey ||
          e.altKey
        )
          return;
        const a = e.target.closest('a[href^="#"]');
        if (!a || !a.hash) return;
        const dest = document.getElementById(a.hash.slice(1));
        if (!dest) return;
        e.preventDefault();
        if (location.hash !== a.hash) {
          try {
            history.pushState(null, '', a.hash);
          } catch {
            /* Local file previews can restrict history updates. */
          }
        }
        navigate(dest.offsetTop);
      });
      addEventListener('keydown', (e) => {
        if (
          [
            'PageUp',
            'PageDown',
            'ArrowUp',
            'ArrowDown',
            'Home',
            'End',
            ' ',
          ].includes(e.key)
        )
          glide.reset();
      });
      addEventListener('popstate', () => glide.reset());
    })
    .catch(() => {
      /* Native scrolling remains available. */
    });

const sections = all('section'),
  links = all('nav a'),
  scenes = all('.scene');
const [
  home,
  works,
  services,
  research,
  competitors,
  semantics,
  steps,
  metrics,
  contact,
] = sections;
const chapters = all('.feature');
for (const section of chapters) {
  const choices = [...section.querySelectorAll('.choices button')];
  const answers = [...section.querySelectorAll('.answers p')];
  function select(i, animate = true) {
    section.choice = i;
    choices.forEach((b, j) => {
      b.setAttribute('aria-pressed', i === j);
      answers[j].hidden = i !== j;
    });
    if (animate && !reduced) {
      section.changedAt = performance.now();
      answers[i].animate(
        [
          { opacity: 0, transform: 'translateY(7px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 270, easing: 'ease-out' },
      );
    }
  }
  if (choices.length) select(0, false);
  choices.forEach((b, i) => (b.onclick = () => select(i)));
}
function placeFeature(s, w, h) {
  const phone = w <= 680,
    reverse = s.classList.contains('reverse');
  const small = h <= 740;
  const side = phone
    ? Math.min(w * 0.8, h * (small ? 0.23 : 0.292))
    : Math.min(w * 0.438, h * 0.693);
  const x = w * (phone ? 0.5 : reverse ? 0.252 : 0.748);
  const y = h * (phone ? (small ? 0.204 : 0.216) : 0.48);
  return { x, y, side, reverse, phone };
}
function guide(s, w, h) {
  const { x, y, side, reverse, phone } = placeFeature(s, w, h);
  const dir = reverse ? -1 : 1;
  const a = s.progress - 0.5;
  const width = Math.min(w * (phone ? 0.19 : 0.134), h * 0.188);
  return [
    clamp(
      x + dir * side * (0.42 + 0.04 * Math.cos(a * 4)),
      width * 0.48,
      w - width * 0.48,
    ),
    y + side * (phone ? 0.095 + a * 0.17 : 0.22 + a * 0.28),
    width,
    -0.28 * dir,
    -0.46 * dir,
    -dir,
  ];
}
function researchMotion(m, s, t, w, h, drift) {
  const { x, y, side, phone } = placeFeature(s, w, h);
  const rel = reduced ? 0 : s.entry - s.exit;
  const shift = performance.now() - (s.changedAt ?? -2000);
  const beat = shift < 760 ? Math.sin((shift * Math.PI) / 760) : 0;
  const f = clamp(1 - Math.abs(rel) * 1.12);
  const offset = s.top > 0 ? s.top : Math.min(0, s.top + s.fullHeight - h);
  const size = side * (0.76 + 0.24 * smooth(f) + 0.08 * beat);
  const a = rel * 1.1 + (s.progress - 0.5) * 0.24;
  Object.assign(m, {
    visible: true,
    x: x + px * side * 0.04,
    y: y + offset + drift * side * 0.021,
    side: size,
    roll: drift * 0.056 + a * 0.42,
    turn: a + beat * 0.4,
    z: 0,
    burst: 0,
  });
  if (reduced) {
    m.roll = m.turn = 0;
    m.x = x;
  }
  if (f > 0.75)
    connect(
      x + Math.sign(pilot.x - x) * side * 0.28,
      m.y,
      0.45 * smooth((f - 0.75) * 4),
    );
  if (beat && shift < 530) burstAt(x, m.y, side * 0.73, shift / 530, 38, 2);
}

let active = 0,
  hover,
  px = 0,
  py = 0,
  mx = 0,
  my = 0,
  spin = -9999;
function highlight() {
  const link =
      hover ||
      links.find(
        (a) =>
          a.hash ===
          '#' + (sections[active].dataset.nav || sections[active].id),
      ),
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
const smooth = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const lerp = (a, b, f) => a + (b - a) * f;
const TAU = Math.PI * 2;
const host = $('#flight'),
  waveButton = $('#wave');
document.body.append(waveButton);
const title = $('h1 path');
const letters = title
  .getAttribute('d')
  .split(/ (?=M(?:140|343|705|716|876) )/)
  .map((d) => {
    const part = title.cloneNode();
    part.setAttribute('d', d);
    title.parentNode.append(part);
    return part;
  });
title.remove();
// The glass stays in viewport space, outside the clipped and rotating cards.
const shots = all('.shot');
const lens = document.createElement('div');
lens.className = 'lens';
lens.setAttribute('aria-hidden', 'true');
lens.innerHTML = '<canvas></canvas><i></i><small>2×</small>';
const glass = lens.firstElementChild;
const lensContext = glass.getContext('2d');
const hint = document.createElement('span');
hint.className = 'cursor-hint';
hint.setAttribute('aria-hidden', 'true');
document.body.append(lens, hint);
let hoverShot = null,
  lensFrame = 0,
  mousePoint = null;
// Four projected corners give a homography for the current card, including
// the perspective of its ancestors. Invert it at the actual pointer position.
const corners = shots.map((shot) =>
  [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ].map(([u, v]) => {
    const mark = document.createElement('span');
    mark.setAttribute('aria-hidden', 'true');
    mark.style.cssText =
      'position:absolute;width:0;height:0;pointer-events:none;left:' +
      u * 100 +
      '%;top:' +
      v * 100 +
      '%';
    shot.append(mark);
    return mark;
  }),
);
function cardUV(i, x, y) {
  const [a, b, c, d] = corners[i].map((el) => el.getBoundingClientRect());
  const rx = a.x - b.x + c.x - d.x,
    ry = a.y - b.y + c.y - d.y;
  const den = (b.x - c.x) * (d.y - c.y) - (b.y - c.y) * (d.x - c.x);
  if (Math.abs(den) < 0.001) return;
  const g = (rx * (d.y - c.y) - ry * (d.x - c.x)) / den;
  const h = ((b.x - c.x) * ry - (b.y - c.y) * rx) / den;
  const ax = b.x - a.x + g * (b.x - x),
    ay = b.y - a.y + g * (b.y - y);
  const bx = d.x - a.x + h * (d.x - x),
    by = d.y - a.y + h * (d.y - y);
  const det = ax * by - ay * bx;
  if (Math.abs(det) < 0.001) return;
  return [
    clamp(((x - a.x) * by - (y - a.y) * bx) / det),
    clamp((ax * (y - a.y) - ay * (x - a.x)) / det),
  ];
}
function hideLens() {
  hoverShot?.classList.remove('inspecting');
  hoverShot = null;
  lens.classList.remove('open');
}
function resetMouse() {
  mousePoint = null;
  hideLens();
  hint.classList.remove('open');
}
function inspect() {
  lensFrame = 0;
  if (!mousePoint) return;
  const { x, y } = mousePoint;
  const target = document.elementFromPoint(x, y);
  const shot = target?.closest('.shot');
  const i = shots.indexOf(shot);
  const isCurrent = shot && i === works.index;
  const img = shot?.querySelector('img');
  if (!isCurrent || !img?.naturalWidth) {
    hideLens();
    let symbol = '';
    if (shot)
      symbol = shot.getBoundingClientRect().left < innerWidth * 0.5 ? '←' : '→';
    else if (target?.closest('a[target="_blank"],a[href^="https:"]'))
      symbol = '↗';
    else if (target?.closest('#wave,#planet-action')) symbol = '✦';
    hint.classList.toggle('open', !!symbol);
    if (symbol) {
      hint.textContent = symbol;
      hint.style.transform =
        'translate3d(' +
        clamp(x + 14, 0, innerWidth - 38) +
        'px,' +
        clamp(y + 12, 0, innerHeight - 38) +
        'px,0)';
    }
    return;
  }
  hint.classList.remove('open');
  const uv = cardUV(i, x, y);
  if (!uv) {
    hideLens();
    return;
  }
  if (hoverShot !== shot) {
    hoverShot?.classList.remove('inspecting');
    hoverShot = shot;
    shot.classList.add('inspecting');
  }
  const rect = img.getBoundingClientRect();
  const size = Math.round(
    clamp(Math.min(rect.width * 0.36, rect.height * 0.59), 96, 218),
  );
  const ratio = Math.min(2.5, Math.max(1.5, devicePixelRatio));
  const res = Math.round(size * ratio);
  if (glass.width !== res) {
    glass.width = glass.height = res;
    lensContext.imageSmoothingQuality = 'high';
    lens.style.width = lens.style.height = size + 'px';
  }
  const r = size / 2;
  lens.style.transform = 'translate3d(' + (x - r) + 'px,' + (y - r) + 'px,0)';
  const crop = (img.naturalWidth * size) / (2 * rect.width);
  const sx = img.naturalWidth * uv[0] - crop / 2,
    sy = img.naturalHeight * uv[1] - crop / 2;
  // The portion outside the actual photo remains tinted glass. Never shift
  // the magnification centre away from the crosshair, even on the last pixel.
  lensContext.clearRect(0, 0, res, res);
  lensContext.drawImage(img, sx, sy, crop, crop, 0, 0, res, res);
  // Feather only the exposed edge of the source photo into the glass.
  const k = res / crop;
  const edges = [
    [-sx * k, 0, 1, 0],
    [0, -sy * k, 0, 1],
    [(img.naturalWidth - sx) * k, 0, -1, 0],
    [0, (img.naturalHeight - sy) * k, 0, -1],
  ];
  lensContext.globalCompositeOperation = 'destination-in';
  for (const [a, b, u, v] of edges) {
    if ((u ? a : b) < 0 || (u ? a : b) > res) continue;
    const fade = lensContext.createLinearGradient(
      a,
      b,
      a + u * res * 0.085,
      b + v * res * 0.085,
    );
    fade.addColorStop(0, 'transparent');
    fade.addColorStop(1, 'black');
    lensContext.fillStyle = fade;
    lensContext.fillRect(0, 0, res, res);
  }
  lensContext.globalCompositeOperation = 'source-over';
  lens.classList.add('open');
}
function scheduleLens() {
  if (mousePoint && !lensFrame) lensFrame = requestAnimationFrame(inspect);
}
addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType === 'touch') {
      resetMouse();
      return;
    }
    mousePoint = { x: e.clientX, y: e.clientY };
    scheduleLens();
  },
  { passive: true },
);
addEventListener(
  'pointerdown',
  (e) => {
    if (e.pointerType === 'touch') resetMouse();
  },
  { passive: true },
);
document.addEventListener('pointerleave', resetMouse);
addEventListener('blur', resetMouse);
addEventListener('resize', scheduleLens);
addEventListener('scroll', scheduleLens, { passive: true });
for (const el of shots)
  el.querySelector('img').addEventListener('load', scheduleLens);

const runs = [...all('#works,#services,#approach')].map((node, k) => {
  const items = [...node.querySelectorAll('article')],
    n = items.length;
  let position = 0;
  function go(i) {
    const p = clamp(i, 0, n - 1) / (n - 1);
    navigate(
      Math.round(
        node.offsetTop +
          p * (node.offsetHeight - node.firstElementChild.offsetHeight),
      ),
    );
  }
  node
    .querySelectorAll('.controls button')
    .forEach(
      (b, j) => (b.onclick = () => go((position + (j ? 1 : -1) + n) % n)),
    );
  node
    .querySelectorAll('.timeline button')
    .forEach((b, j) => (b.onclick = () => go(j)));
  let finger;
  if (k === 0)
    node.ontouchstart = (e) =>
      (finger = [e.touches[0].clientX, e.touches[0].clientY]);
  if (k === 0)
    node.ontouchend = (e) => {
      const x = finger[0] - e.changedTouches[0].clientX,
        y = finger[1] - e.changedTouches[0].clientY;
      if (Math.abs(x) > Math.max(Math.abs(y), 45)) go(position + Math.sign(x));
    };
  return (p, entry) => {
    const raw = p * (n - 1),
      index = Math.round(raw);
    const changed = node.index !== index;
    position = index;
    node.value = reduced ? index : raw;
    node.index = index;
    if (k === 2) {
      if (changed) $('.digits span:last-child').textContent = 5 - index;
      $('.dial').style.transform =
        'translate(-50%,-50%) rotate(' + node.value * 144 + 'deg)';
      all('.portal i').forEach((el, j) => {
        const travel = (node.value + j / 5) % 1;
        el.style.transform =
          'translate(-50%,-50%) scale(' +
          (0.16 + travel ** 2 * 2.7) +
          ') rotate(' +
          360 * travel +
          'deg)';
        el.style.opacity = 0.42 * Math.sin(Math.PI * travel);
      });
    }
    const value = reduced ? index : raw - Math.sin(TAU * raw) * 0.087;
    const counter = node.querySelector('.controls span');
    if (changed && counter)
      counter.textContent = '0' + (index + 1) + ' / 0' + n;
    const small = innerWidth < 681;
    items.forEach((item, i) => {
      let d = i - value;
      if (k === 0 && Math.abs(d) > n / 2) d -= Math.sign(d) * n;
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
        desc.style.opacity = on ? 1 - 0.3 * smooth(a * 2) : 0;
        desc.style.visibility = on ? 'visible' : 'hidden';
      } else {
        const distance = node.value - i;
        const opacity = on
          ? 1 - 0.19 * smooth((Math.abs(distance) - 0.27) / 0.23)
          : 0;
        item.style.opacity = opacity;
        item.setAttribute('aria-hidden', !on);
        item.style.transform = 'translateY(' + -distance * 2 + '%)';
        if (k === 1) {
          const button = item.querySelector('button');
          button.tabIndex = on ? 0 : -1;
          button.style.pointerEvents = on ? 'auto' : 'none';
          button.onclick = () => go((index + 1) % n);
          button.setAttribute('aria-label', 'Следующая услуга');
        } else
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
  else if (item === steps) {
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
const models = all('.model').map((el) => {
  const section = el.closest('section');
  const i = [...section.querySelectorAll('article')].indexOf(
    el.closest('article'),
  );
  const type = el.dataset.model;
  host.append(el);
  if (section === sections[2])
    el.texture = getComputedStyle(el).backgroundImage;
  el.classList.add('sprite');
  return {
    el,
    section,
    type,
    i,
    assembly: section === sections[2],
    visible: false,
  };
});
const pilot = models.find((m) => m.type === 'astro');
const shards = [];
let render3D;
let measures;
function measure() {
  const height = scenes[0].offsetHeight;
  measures = {
    height,
    card: shots[0].offsetWidth,
    sections: sections.map((s) => {
      s.fullHeight = s.offsetHeight;
      return { top: s.offsetTop, run: s.fullHeight - height };
    }),
  };
}
function layout() {
  let tab = 0;
  const h = measures.height;
  sections.forEach((s, i) => {
    const top = measures.sections[i].top - scrollY,
      run = measures.sections[i].run;
    if (top < h * 0.47) tab = i;
    const p = clamp(-top / (run || h)),
      entry = clamp(top / h);
    s.progress = p;
    s.entry = entry;
    s.top = top;
    s.exit = clamp((-top - run) / h);
    if (top > innerHeight || top + s.offsetHeight < 0) return;
    if (i === 0) {
      const t = reduced ? 0 : p;
      $('h1').style.transform =
        'translate(-50%,-50%) scale(' + (1 + t * 1.45) + ')';
      letters.forEach((el, j) => {
        const f = smooth((t - 0.02 * j) * 2.1);
        el.style.transform =
          'translate(' +
          (j - 2.5) * f * 65 +
          'px,' +
          (j % 2 ? 1 : -1) * f * 120 +
          'px) rotate(' +
          (j - 2.5) * f * 26 +
          'deg)';
      });
      $('.cosmos').style.opacity = 1 - t * 0.8;
      $('.intro').style.opacity = $('.scroll').style.opacity =
        1 - smooth(t * 3.3);
    } else if (s === works || s === services || s === steps) {
      runs[s === works ? 0 : s === services ? 1 : 2](p, reduced ? 0 : entry);
    }
  });
  if (active !== tab || !measures.ready) {
    active = tab;
    measures.ready = true;
    highlight();
    $('#counter strong').textContent = '0' + (active + 1);
    $('#counter i').style.setProperty(
      '--progress',
      (100 / sections.length) * (active + 1) + '%',
    );
  }
  const landing = clamp(scrollY / h),
    end = clamp(1 - (measures.sections.at(-1).top - scrollY) / h);
  $('.horizon').style.transform =
    'translate(-50%,' + ((landing - end) * 67 - end * 3.5) + '%)';
  $('.sunrise').style.opacity = 0.24 + 0.76 * (1 - landing + end);
  $('#stars').style.transform =
    'scale(1.16) translateY(' + (-scrollY / h) * 0.48 + '%)';
}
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

  const power =
    clamp(velocity / 31) + Math.max(0, 1 - (performance.now() - spin) / 1000);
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
const effects = $('#effects'),
  fx = effects.getContext('2d');
let last = -100;
let beam = null,
  launch = null;
const mixPose = (from, to, p) => from.map((v, i) => lerp(v, to[i], smooth(p)));
function flightPath(w, h, t) {
  const narrow = w <= 680,
    edge = Math.min(w, h);
  const atWork = works.progress,
    atService = services.progress,
    atStep = steps.progress;
  const small = Math.min(edge * 0.225, h * 0.226);
  const big = narrow
    ? Math.min(w * 0.88, h * 0.48)
    : Math.min(w * 0.48, h * 0.51);
  const contactSize = narrow
    ? Math.min(w * 0.69, h * 0.412)
    : Math.min(w * 0.44, h * 0.4);
  const homePose = [w * 0.5, h * (narrow ? 0.5 : 0.51), big, 0, 0, 0];
  const cardWidth = measures.card;
  const sweep = Math.sin(atWork * (shots.length - 1) * Math.PI);
  const galleryPose = [
    Math.min(
      w - small * 0.4,
      w * 0.5 + cardWidth * 0.5 + small * 0.27 + Math.abs(sweep) * small * 0.29,
    ),
    h * (narrow ? 0.25 : 0.31) +
      small * (narrow ? 0.36 : 0.78) * (1 - Math.cos(atWork * (shots.length - 1) * Math.PI)),
    small * (1 + 0.25 * sweep * sweep),
    -0.15 - sweep * 0.36,
    -0.46,
    -1,
  ];
  const dist = narrow ? w * 0.358 : Math.min(w * 0.33, h * 0.386);
  const a = atService * TAU;
  const buildPose = [
    w * 0.5 + Math.cos(a) * dist,
    h * 0.435 + Math.sin(a) * h * (narrow ? 0.085 : 0.094),
    small * (1 + 0.27 * Math.sin(a)),
    -Math.cos(a) * 0.38,
    -Math.cos(a) * 0.6,
    -Math.cos(a),
  ];
  const k = atStep * 4;
  const angle = k * 1.35 + 0.48;

  // Glide between the two sides of the launch ring during each change.
  const swing = Math.tanh(3 * Math.cos(angle));
  const dock = [
    w * 0.5 + dist * 0.86 * swing,
    h * (narrow ? 0.39 : 0.41) + Math.sin(angle) * h * 0.103,
    small * 0.92,
    -0.2 * swing,
    -0.56 * swing,
    -swing,
  ];
  const finish = [w * 0.5, h * 0.512, contactSize, 0, 0, 0];
  let pose = homePose;
  const path = [
    homePose,
    galleryPose,
    buildPose,
    guide(research, w, h),
    guide(competitors, w, h),
    guide(semantics, w, h),
    dock,
    guide(metrics, w, h),
    finish,
  ];
  for (let j = 1; j < path.length; j++) {
    const p = 1 - sections[j].entry;
    if (p <= 0) break;
    if (p >= 1) {
      pose = path[j];
      continue;
    }
    pose = mixPose(path[j - 1], path[j], p);
    const bend = Math.sin(p * Math.PI);
    if (j === 1) {
      pose[0] += bend * w * (narrow ? 0.04 : 0.11);
      pose[1] -= bend * h * (narrow ? 0.025 : 0.043);
      pose[3] -= bend * 1.08;
      pose[4] -= bend * 0.9;
    } else if (j === 2 || j === 3) {
      pose[0] = lerp(pose[0], w * (j === 2 ? 0.22 : 0.78), bend * bend);
      pose[1] += bend * h * 0.072;
      pose[2] += bend * small * 0.43;
      pose[3] += bend * (j === 2 ? -0.95 : 0.88);
    } else if (j < path.length - 1) {
      pose[1] -= bend * h * (narrow ? 0.045 : 0.125);
      pose[2] *= 1 - 0.29 * bend;
      pose[3] += (j % 2 ? 1 : -1) * bend * 0.8;
    } else {
      pose[0] += bend * w * 0.16;
      pose[1] -= bend * h * 0.14;
      pose[3] += bend * 0.85;
    }
    break;
  }
  if (reduced) pose = path[active];
  const progress = clamp((t * 1000 - spin) / 1120);
  const pulse = reduced ? 0 : Math.sin(progress * Math.PI);
  const [x, y, size, rot, turn, reach] = pose;
  Object.assign(pilot, {
    visible: true,
    x: clamp(x + (reduced ? 0 : px * 14), size * 0.426, w - size * 0.426),
    y:
      y +
      (reduced ? 0 : Math.sin(t * 1.65) * Math.min(size * 0.032, 10) + py * 10),
    side: size * (1 + pulse * 0.26),
    z: 1900,
    turn,
    reach,
    roll:
      rot +
      (reduced
        ? 0
        : Math.sin(t) * 0.05 +
          TAU * smooth(progress) -
          0.16 * Math.tanh(signedSpeed / 28)),
  });
  const hit = pilot.side * 0.56;
  waveButton.style.transform =
    'translate3d(' +
    (pilot.x - 60) +
    'px,' +
    (pilot.y - 60) +
    'px,0) scale(' +
    hit / 120 +
    ')';
}
function burstAt(x, y, spread, amount, count, seed = 0) {
  if (amount < 0.01 || reduced) return;
  for (let j = 0; j < count; j++) {
    const a = j * 2.39996 + seed + amount * 0.7 + Math.sin(j * 51) * 0.085,
      r = spread * amount * (0.19 + (0.81 * ((j * 73) % 103)) / 103);
    const depth = Math.cos(j * 2.79 + seed);
    shards.push({
      x: x + Math.cos(a) * r,
      y: y + Math.sin(a) * r * 0.58,
      z: 200 + depth * 400,
      theta: a + amount * (2 + depth * 6),
      size:
        (0.5 + (j % 8) * 0.16) *
        Math.min(11, innerWidth / 104) *
        Math.sin(Math.PI * amount * 0.93),
    });
  }
}
function connect(x, y, strength) {
  if (reduced || strength < 0.02) return;
  beam = { x, y, strength };
}
function advance(t) {
  const w = innerWidth,
    h = measures.height,
    small = w <= 680;

  beam = launch = null;
  shards.length = 0;
  flightPath(w, h, t);
  const v = works.progress * (shots.length - 1),
    tug = Math.sin(Math.PI * v) ** 2;
  if (works.entry < 0.45 && works.exit < 0.45) {
    const shot = shots[works.index || 0].getBoundingClientRect();
    connect(
      shot.right - 20,
      clamp(
        pilot.y + Math.cos(v * Math.PI) * pilot.side * 0.41,
        shot.top + 14,
        shot.bottom - 14,
      ),
      (0.7 + 0.3 * tug) * (1 - Math.max(works.entry, works.exit) * 2.22),
    );
  }
  const trick = clamp((t * 1000 - spin) / 1120);
  if (trick > 0 && trick < 1)
    burstAt(pilot.x, pilot.y, pilot.side * 1.35, trick, 46, 3.8);
  if (home.progress < 1) {
    const p = smooth(home.progress * 1.8);
    burstAt(w * 0.5, h * (0.42 - home.progress * 0.3), w * 0.68, p, 85);
  }
  const introCoords = [
    [
      small ? 0.89 : 0.79,
      small ? 0.37 : 0.6,
      small ? w * 0.21 : Math.min(w * 0.15, h * 0.24),
    ],
    [small ? 0.11 : 0.15, small ? 0.38 : 0.46, w * (small ? 0.13 : 0.076)],
    [small ? 0.88 : 0.86, small ? 0.16 : 0.19, w * (small ? 0.08 : 0.047)],
    [small ? 0.18 : 0.27, 0.67, small ? w * 0.13 : Math.min(w * 0.07, h * 0.1)],
  ];
  const dist = services.value || 0;
  const scatter = reduced
    ? 0
    : smooth((Math.abs(dist - Math.round(dist)) - 0.12) / 0.38);
  const serviceY = services.top > 0 ? services.top : -h * services.exit;
  const stepY = steps.top > 0 ? steps.top : -h * steps.exit;
  const centerY = h * (small ? 0.43 : 0.44) + serviceY;
  if (Math.abs(serviceY) < h * 0.6) {
    burstAt(
      w * 0.5,
      centerY,
      Math.min(w * 0.51, h * 0.47),
      scatter * 0.84,
      128,
    );
    const lock = 1 - clamp(Math.abs(serviceY) / (0.5 * h));
    connect(
      w * 0.5 +
        Math.sign(pilot.x - w * 0.5) *
          Math.min(w * 0.14, h * 0.125) *
          (1 - scatter),
      centerY,
      lock * (0.43 + 0.55 * scatter),
    );
    $('.scope').style.transform =
      'translate(-50%,-50%) scale(' +
      (1 + 0.29 * scatter) +
      ') rotate(' +
      90 * scatter +
      'deg)';
    $('.blueprint').style.backgroundSize =
      36 + scatter * 24 + 'px ' + (36 + scatter * 24) + 'px';
  }
  for (const [j, m] of models.entries()) {
    if (m === pilot) continue;
    const s = m.section;
    m.visible = false;
    if (s.top > innerHeight || s.top + s.fullHeight < 0) continue;
    const drift = reduced ? 0 : Math.sin(t * 1.15 + j * 2);
    if (s.classList.contains('feature')) {
      researchMotion(m, s, t, w, h, drift);
      continue;
    }
    let x = w * 0.5,
      y,
      side,
      roll = drift * 0.095,
      turn = 0,
      z = 0,
      burst = 0;
    if (s === home) {
      const f = reduced ? 0 : s.progress;
      const c = introCoords[j];
      x = c[0] * w + (c[0] > 0.5 ? 1 : -1) * w * f * f * 0.61 + px * 15;
      y = c[1] * h + s.top + drift * 8 + py * 15;
      side = c[2] * (1 + f * 1.1);
      turn = f;
      roll += f * 2.1;
      if (m.type === 'planet' && f > 0) {
        const slingshot = Math.sin(clamp(f / 0.64) * Math.PI);
        x = lerp(x, pilot.x + pilot.side * 0.36, slingshot * 0.72);
        y += slingshot * h * 0.126;
        roll += slingshot * 1.3;
        connect(x - side * 0.22, y, slingshot);
      }
    } else if (s === services) {
      if (m.i !== Math.round(dist)) continue;
      const c = dist - m.i;
      burst = scatter;
      y = centerY + drift * 6;
      side =
        Math.min(w * (small ? 0.67 : 0.49), h * (small ? 0.365 : 0.45)) *
        (1 - 0.38 * burst) *
        (1 - smooth((burst - 0.84) / 0.16));
      turn = c * 0.42;
      roll += c * 0.84;
    } else {
      const d = (s.value || 0) - m.i;
      if (Math.abs(d) > 0.5) continue;
      const phase =
        (reduced ? 0 : smooth((Math.abs(d) - 0.15) / 0.35)) * Math.sign(d);
      const f = Math.abs(phase);
      z = phase * 800;
      y = h * (small ? 0.39 : 0.41) + stepY + drift * 5;
      side =
        Math.min(w * (small ? 0.57 : 0.4), h * (small ? 0.32 : 0.36)) *
        (1 - f ** 3) *
        (1 + Math.max(phase, 0) * 1.3);
      turn = phase * 1.2;
      roll += phase * 2;
      if (m.type === 'rocket' && !reduced) {
        const lift = smooth(s.exit * 1.7);
        y -= h * 0.76 * lift;
        x += w * 0.29 * lift;
        if (lift < 0.9)
          launch = {
            x: x - side * 0.12,
            y: y + side * 0.238,
            width: side * 0.093,
            intensity: lift,
          };
      }
      if (s.entry < 0.38 && s.exit < 0.18) {
        burstAt(x, y, Math.min(w * 0.51, h * 0.47), f * 0.97, 75, 1.7);
        connect(
          x + Math.sign(pilot.x - x) * side * 0.21,
          y,
          (1 - f) * 0.65 * (1 - clamp((s.entry + s.exit) * 4)),
        );
      }
    }
    Object.assign(m, {
      visible:
        side > 1 && y > -side && y < h + side && x > -side && x < w + side,
      x,
      y,
      side,
      roll,
      turn,
      z,
      burst,
    });
  }
}
function sprite(m) {
  const el = m.el;
  el.style.visibility = m.visible ? 'visible' : 'hidden';
  if (!m.visible) return;
  const { x, y, side, roll, burst } = m;
  el.style.transform =
    'translate3d(' +
    (x - 128) +
    'px,' +
    (y - 128) +
    'px,0) rotate(' +
    roll +
    'rad) scale(' +
    side / 256 +
    ')';
  if (!m.assembly) return;
  if (burst > 0.01) {
    if (!m.tiles) {
      m.tiles = Array.from({ length: 16 }, (_, i) => {
        const part = document.createElement('i');
        const l = (i % 4) * 25,
          top = Math.floor(i / 4) * 25;
        part.style.cssText =
          'position:absolute;inset:0;background:center/contain no-repeat;clip-path:inset(' +
          top +
          '% ' +
          (75 - l) +
          '% ' +
          (75 - top) +
          '% ' +
          l +
          '%);';
        part.style.backgroundImage = el.texture;
        el.append(part);
        return part;
      });
    }
    el.style.backgroundImage = 'none';
    m.tiles.forEach((part, i) => {
      part.style.display = 'block';
      part.style.transform =
        'translate(' +
        ((i % 4) - 1.5) * burst * 83 +
        '%, ' +
        (Math.floor(i / 4) - 1.5) * burst * 55 +
        '%) rotate(' +
        Math.sin(i) * burst * 1.8 +
        'rad) scale(' +
        (1 - burst * 0.5) +
        ')';
    });
  } else if (m.tiles) {
    el.style.backgroundImage = '';
    m.tiles.forEach((part) => (part.style.display = 'none'));
  }
}
const historyTrail = [];
function radiance(x, y, r, alpha = 1) {
  const g = fx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.14, '#dcff9e');
  g.addColorStop(0.46, '#b4ff4255');
  g.addColorStop(1, '#a8ff2b00');
  fx.globalAlpha = alpha;
  fx.fillStyle = g;
  fx.fillRect(x - r, y - r, 2 * r, 2 * r);
  fx.globalAlpha = 1;
}
function overlay(t) {
  const w = innerWidth,
    h = innerHeight;
  if (effects.width !== w || effects.height !== h) {
    effects.width = w;
    effects.height = h;
  }
  fx.clearRect(0, 0, w, h);
  if (reduced) return;
  if (!render3D) {
    for (const [i, s] of shards.entries()) {
      fx.save();
      fx.translate(s.x, s.y);
      fx.rotate(s.theta);
      fx.fillStyle = ['#bcfa4a', '#fff', '#acbfac', '#86cd12'][i % 4];
      fx.fillRect(-s.size * 0.5, -s.size * 0.5, s.size, s.size * 0.7);
      fx.fillStyle = '#15370088';
      fx.fillRect(-s.size * 0.5, s.size * 0.2, s.size, s.size * 0.24);
      fx.restore();
    }
  }
  const { x, y, side, roll, reach } = pilot;
  const dir = reach > 0 ? 1 : -1;
  const glove = pilot.hand || [
    x + side * (dir * 0.26 * Math.cos(roll) - 0.06 * Math.sin(roll)),
    y + side * (dir * 0.26 * Math.sin(roll) + 0.055 * Math.cos(roll)),
  ];
  if (beam) {
    const [sx, sy] = glove,
      ex = beam.x,
      ey = beam.y;
    const bend = (ex - sx) * 0.31,
      off = 6 * Math.sin(t * 5);
    fx.save();
    fx.globalAlpha = beam.strength;
    for (let i = -1; i <= 1; i++) {
      fx.beginPath();
      fx.moveTo(sx, sy);
      fx.bezierCurveTo(
        sx + bend,
        sy + i * 12 + off,
        ex - bend,
        ey - i * 15,
        ex,
        ey,
      );
      fx.strokeStyle = i === 0 ? '#d9ff87' : '#ccff8666';
      fx.lineWidth = i === 0 ? 1.4 : 1;
      fx.stroke();
    }
    fx.restore();
    const q = (t * 1.55) % 1,
      r = 1 - q;
    radiance(
      sx * r ** 3 +
        3 * (sx + bend) * q * r * r +
        3 * (ex - bend) * q * q * r +
        ex * q ** 3,
      sy * r ** 3 +
        3 * (sy + off) * q * r * r +
        3 * ey * q * q * r +
        ey * q ** 3,
      8,
      beam.strength,
    );
    radiance(ex, ey, 17, beam.strength);
    radiance(sx, sy, 12, beam.strength);
  }
  if (launch) {
    const { x, y, width, intensity } = launch;
    for (let i = 0; i < 42; i++) {
      const a = (i / 42 + t * 1.95) % 1,
        d = a * width * (2 + intensity * 12);
      radiance(
        x - d * 0.4 + Math.sin(i * 31 + t) * (1 - a) * width * 0.59,
        y + d,
        width * (1 - a) * 0.49,
        0.62 * (1 - a),
      );
    }
  }
  const energy = clamp(velocity / 23);
  if (energy > 0.01) {
    fx.save();
    fx.translate(x, y);
    fx.rotate(roll);
    fx.globalCompositeOperation = 'lighter';
    for (const k of [-1, 1]) {
      const trail = fx.createLinearGradient(
        0,
        0.15 * side,
        0,
        0.15 * side + side * 0.78 * energy,
      );
      trail.addColorStop(0, '#e1ffacbb');
      trail.addColorStop(0.24, '#c7ff4b66');
      trail.addColorStop(1, '#b1fd4600');
      fx.fillStyle = trail;
      fx.beginPath();
      fx.moveTo((k * 0.17 - 0.035) * side, 0.15 * side);
      fx.lineTo(k * 0.21 * side, (0.15 + energy * 0.78) * side);
      fx.lineTo((k * 0.17 + 0.035) * side, 0.15 * side);
      fx.fill();
    }
    fx.restore();
  }
  if (energy > 0.06) historyTrail.push([x, y, side * 0.13, t]);
  while (historyTrail.length && t - historyTrail[0][3] > 0.44)
    historyTrail.shift();
  for (const [i, p] of historyTrail.entries()) {
    const age = (t - p[3]) / 0.44;
    for (let k = 0; k < 4; k++) {
      const angle = i * 2.39 + k * 1.57,
        dist = p[2] * (1 + age);
      radiance(
        p[0] + Math.cos(angle) * dist,
        p[1] + dist * Math.sin(angle),
        Math.max(1, (1 - age) * 7),
        0.76 * (1 - age),
      );
    }
  }
}
function tick(now) {
  if (!reduced) requestAnimationFrame(tick);
  frameSeconds = clamp((now - last) / 1000, 0.001, 0.064);
  glide?.raf(now);
  const delta = scrollY - lastY;
  if (delta) {
    layout();
    scheduleLens();
  }
  const speedPerFrame = delta / (frameSeconds * 60);
  lastY = scrollY;
  const response = 1 - Math.exp(-frameSeconds * 10);
  velocity = lerp(velocity, Math.abs(speedPerFrame), response);
  signedSpeed = lerp(signedSpeed, speedPerFrame, response);
  last = now;
  const t = reduced ? 0 : now / 1000;
  px = lerp(px, mx, 1 - Math.exp(-6 * frameSeconds));
  py = lerp(py, my, 1 - Math.exp(-6 * frameSeconds));
  advance(t);
  trails(t);
  spectacle(t);
  if (render3D) {
    try {
      render3D(models, shards, t, px, py);
      host.classList.add('live');
    } catch (e) {
      restore();
      console.warn(e);
    }
  }
  if (!render3D) models.forEach(sprite);
  overlay(t);
}
function restore() {
  render3D = null;
  host.classList.remove('live');
  host.querySelector('canvas')?.remove();
  pilot.hand = null;
}
function refresh() {
  measure();
  layout();
  if (reduced) {
    lastY = scrollY;
    tick(0);
  }
}
if (reduced) addEventListener('scroll', refresh, { passive: true });
addEventListener('resize', () => {
  stars();
  refresh();
});
stars();
refresh();
document.fonts.ready.then(refresh);
if (!reduced) {
  const gl = document.createElement('canvas').getContext('webgl2');
  const info = gl?.getExtension('WEBGL_debug_renderer_info');
  const gpu = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  if (gl && !/swiftshader|llvmpipe|software/i.test(gpu))
    import('/personal/objects.js')
      .then((m) => {
        render3D = m.flight(host);
        host
          .querySelector('canvas')
          .addEventListener('webglcontextlost', restore);
      })
      .catch(restore);
  requestAnimationFrame(tick);
}

// A projected belt of particles, a velocity-driven tunnel and the final
// unfolding wings share the same coordinates as the pilot, even without GL.
const dust = Array.from({ length: 1050 }, (_, i) => ({
  a: i * 2.39996323,
  n: Math.sin(i * 53.14) * Math.cos(i * 25.55),
  dz: Math.sin(i * 7.31),
  size: 0.5 + (1.6 * ((i * 47) % 113)) / 113,
  dx: 0,
  dy: 0,
}));
const pointer = { x: -999, y: -999 };
addEventListener(
  'pointermove',
  (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  },
  { passive: true },
);
document.addEventListener('pointerleave', () => (pointer.x = -999));
const comet = document.createElement('canvas');
comet.width = comet.height = 64;
const paint = comet.getContext('2d');
const halo = paint.createRadialGradient(32, 32, 1, 32, 32, 32);
for (const [k, c] of [
  [0, '#fff'],
  [0.11, '#ebffbd'],
  [0.24, '#c6ff6c99'],
  [0.52, '#b8ff4428'],
  [1, '#caff5a00'],
])
  halo.addColorStop(k, c);
paint.fillStyle = halo;
paint.fillRect(0, 0, 64, 64);
function sparkle(x, y, d) {
  ctx.drawImage(comet, x - d / 2, y - d / 2, d, d);
}
function orbit(t, w, h, opening, energy) {
  const radius = Math.min(w * 0.42, h * 0.79);
  const zoom = 1 + opening * 1.72;
  const tilt = -0.21 + 0.045 * Math.sin(t * 0.51) + py * 0.09 + opening * 1.28;
  const c = Math.cos(tilt),
    s = Math.sin(tilt);
  const cx = w * 0.5,
    cy = h * (0.51 - opening * 0.27);
  const response = 1 - Math.exp(-frameSeconds * 7);
  const reach = Math.min(w * 0.26, 148);
  const count = w < 680 ? 530 : dust.length;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < count; i++) {
    const p = dust[i];
    const angle = p.a + t * (0.16 + p.n * 0.016) + opening * 2.7;
    const depth = Math.sin(angle);
    const r =
      radius *
      (0.87 + p.n * 0.16 + Math.sin(angle * 3 + t * 0.71) * 0.031) *
      zoom;
    const x0 = Math.cos(angle) * r;
    const y0 = depth * r * (0.195 + 0.07 * p.n) + p.dz * p.n * radius * 0.029;
    let x = cx + x0 * c - y0 * s,
      y = cy + x0 * s + y0 * c;
    const dx = x - pointer.x,
      dy = y - pointer.y;
    const distance = Math.hypot(dx, dy);
    const force = distance < reach ? (1 - distance / reach) ** 2 : 0;
    p.dx = lerp(p.dx, (dx + dy * 0.82) * force * 3.1, response);
    p.dy = lerp(p.dy, (dy - dx * 0.82) * force * 3.1, response);
    x += p.dx;
    y += p.dy;
    const a =
      (1 - opening) *
      clamp((h * 0.738 - y) / (h * 0.07)) *
      (0.55 + depth * 0.24);
    if (a < 0.018 || x < 0 || x > w || y < 0) continue;
    const size = p.size * (0.77 + 0.28 * depth + force * 1.5);
    ctx.globalAlpha = clamp(
      a * (0.45 + 0.53 * Math.cos(i + t * 2) ** 2 + force),
    );
    ctx.fillStyle = i % 4 ? '#b9f763' : '#f1ffdb';
    ctx.fillRect(x, y, size, size);
    if (i % 27 === 0 || force > 0.36)
      sparkle(x, y, (7 + size * 5) * (1 + energy));
  }
  for (let i = 0; i < 3; i++) {
    const angle = t * 0.42 + (TAU * i) / 3 + opening * 2.7;
    const r = radius * (0.87 + Math.sin(angle * 3 + t * 0.71) * 0.031) * zoom;
    ctx.lineWidth = 0.85;
    for (let j = 0; j < 35; j++) {
      const a = angle - j * 0.013;
      const x0 = Math.cos(a) * r,
        y0 = Math.sin(a) * r * 0.195;
      const x = cx + x0 * c - y0 * s,
        y = cy + x0 * s + y0 * c;
      ctx.globalAlpha =
        (1 - opening) * clamp((h * 0.735 - y) / (h * 0.05)) * (1 - j / 35) ** 2;
      if (!j) sparkle(x, y, 28);
      else {
        ctx.strokeStyle = '#c6f979';
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(x, y);
      const xx = Math.cos(a - 0.013) * r,
        yy = Math.sin(a - 0.013) * r * 0.195;
      ctx.lineTo(cx + xx * c - yy * s, cy + xx * s + yy * c);
    }
  }
  ctx.restore();
}
function tunnel(t, w, h, energy) {
  const g = steps,
    stage = clamp(1 - 2.2 * (g.entry + g.exit));
  const boost = Math.max(0, 1 - (t * 1000 - spin) / 1050);
  const power = clamp(energy * 0.86 + stage * 0.34 + boost);
  if (power < 0.02) return;
  const x = w * 0.5 + px * w * 0.09,
    y = h * (0.48 - 0.075 * stage) + py * h * 0.07;
  const r = Math.hypot(w, h) * 0.61;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 0.4) * 0.06 + (scrollY / h) * 0.32);
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 13; i++) {
    const f = (i / 13 + (scrollY / h) * 0.64 + t * 0.057) % 1;
    const rad = r * (0.046 + f ** 2);
    ctx.globalAlpha = power * Math.sin(Math.PI * f) ** 1.4;
    ctx.rotate(0.39);
    ctx.lineWidth = 0.6 + 1.45 * f;
    ctx.strokeStyle = i % 3 ? '#98f6424a' : '#d7f8af88';
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const start = (k * TAU) / 6 + 0.065;
      ctx.moveTo(Math.cos(start) * rad, Math.sin(start) * rad);
      ctx.arc(0, 0, rad, start, start + 0.35 + 0.48 * Math.sin(i + k) ** 2);
    }
    ctx.stroke();
    if (i % 2 === 0) sparkle(rad, 0, 7 + f * 20);
  }
  ctx.restore();
}
let spread = 0;
const contactLink = $('#contact .cta');
function wings(t, w, h, open) {
  const hot = contactLink.matches(':hover,:focus-visible');
  spread = lerp(spread, hot ? 1 : 0, 1 - Math.exp(-frameSeconds * 5));
  const wide = Math.min(w * 0.435, h * 0.71) * (1 + 0.1 * spread) * open;
  const tall = Math.min(w * 0.29, h * 0.214) * open;
  const pulse = 0.085 * Math.sin(t * 1.75) + spread * 0.19;
  ctx.save();
  ctx.translate(pilot.x, pilot.y);
  ctx.globalCompositeOperation = 'lighter';
  for (const k of [-1, 1]) {
    ctx.save();
    ctx.scale(k, 1);
    for (let i = 0; i < 19; i++) {
      const f = i / 18;
      const x1 = Math.min(pilot.side * 0.086, wide * 0.2),
        y1 = tall * (0.05 + f * 0.15);
      const x2 = wide * (0.37 + f * 0.06),
        y2 = tall * (-0.68 + 0.72 * f - pulse);
      const x3 = wide * (0.73 - f * 0.38),
        y3 = tall * (-0.12 + f * 0.85 - pulse);
      const x4 = wide * (1 - f * 0.63),
        y4 =
          tall * (-0.93 + 1.72 * f - pulse + 0.044 * Math.sin(t * 2 + f * 7));
      ctx.globalAlpha = open * (1 - 0.48 * f);
      const g = ctx.createLinearGradient(x1, 0, x4, 0);
      g.addColorStop(0, '#e1ffbfbd');
      g.addColorStop(0.56, i % 4 ? '#a6fa4058' : '#e3ffba9a');
      g.addColorStop(1, '#c2ff42cb');
      ctx.strokeStyle = g;
      ctx.lineWidth = i % 4 ? 1.05 : 2.05;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.bezierCurveTo(x2, y2, x3, y3, x4, y4);
      ctx.stroke();
      for (let j = 0; j < 10; j++) {
        const u = (t * 0.36 + f * 0.34 + j * 0.1) % 1,
          b = 1 - u;
        const x =
          x1 * b ** 3 + 3 * x2 * b * b * u + 3 * x3 * b * u * u + x4 * u ** 3;
        const y =
          y1 * b ** 3 + 3 * y2 * b * b * u + 3 * y3 * b * u * u + y4 * u ** 3;
        sparkle(x, y, 3 + 6 * u + spread * 5);
      }
      sparkle(x4, y4, i % 4 ? 8 : 17);
    }
    ctx.restore();
  }
  ctx.restore();
}
const planetButton = document.createElement('button');
planetButton.id = 'planet-action';
planetButton.setAttribute('aria-label', 'Создать вспышку вокруг планеты');
document.body.append(planetButton);
let flash = -5000;
planetButton.onclick = () => {
  flash = performance.now();
};
function supernova(t) {
  const planet = models[0];
  if (!planet.visible || sections[0].progress > 0.5) {
    planetButton.hidden = true;
    return;
  }
  planetButton.hidden = false;
  const { x, y, side } = planet;
  planetButton.style.transform =
    'translate3d(' +
    (x - 50) +
    'px,' +
    (y - 50) +
    'px,0) scale(' +
    side / 119 +
    ')';
  const v = clamp((t * 1000 - flash) / 1540);
  const pop = Math.sin(v * Math.PI);
  planet.roll += TAU * smooth(v);
  planet.turn += pop;
  planet.side *= 1 + pop * 0.32;
  if (v >= 1 || v <= 0) return;
  const size = Math.hypot(innerWidth, innerHeight);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(x, y);
  for (let i = 0; i < 5; i++) {
    const age = clamp(v - i * 0.042);
    if (!age) continue;
    ctx.globalAlpha = (1 - age) ** 3;
    ctx.lineWidth = i === 0 ? 2 : 1;
    ctx.strokeStyle = i % 2 ? '#e4ffb4' : '#aeff32';
    ctx.beginPath();
    ctx.arc(0, 0, size * age ** 0.83, 0, TAU);
    ctx.stroke();
  }
  for (let i = 0; i < 98; i++) {
    const a = i * 2.39996,
      r = (1 - (1 - v) ** 3) * (side * 0.57 + (i % 11) * size * 0.058);
    ctx.globalAlpha = 1 - v;
    sparkle(Math.cos(a) * r, Math.sin(a) * r, (11 + (i % 15)) * (1 - v));
  }
  sparkle(0, 0, side * (3.3 - v));
  ctx.restore();
}

// The measuring grid, scan rings and query paths stay behind the meshes.
function instruments(t) {
  for (const m of models) {
    if (!m.visible || !m.section.classList.contains('feature')) continue;
    const { x, y, side, type, section } = m;
    const choice = section.choice || 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(side, side);
    ctx.lineWidth = 1 / side;
    ctx.globalAlpha = 0.6;
    if (type === 'radar') {
      for (let j = 0; j < 3; j++) {
        const phase = (j / 3 + t * 0.29) % 1;
        ctx.strokeStyle = 'rgba(194,255,109,' + 0.58 * (1 - phase) + ')';
        ctx.beginPath();
        ctx.arc(0, 0, 0.32 + phase * 0.28, 0, TAU);
        ctx.stroke();
      }
      for (let j = 0; j < 48; j++) {
        const a = (TAU * j) / 48;
        ctx.rotate(TAU / 48);
        ctx.fillStyle = j % 4 ? '#b8d48777' : '#dfff9c';
        ctx.fillRect(0.445, 0, j % 4 ? 0.012 : 0.028, 1.3 / side);
      }
    } else if (type === 'semantic') {
      for (let j = 0; j < 3; j++) {
        ctx.save();
        ctx.rotate((j * Math.PI) / 3 + t * 0.11);
        ctx.strokeStyle = choice === j ? '#cbff799c' : '#d6fbb14d';
        ctx.beginPath();
        ctx.ellipse(0, 0, 0.52, 0.24, 0, 0, TAU);
        ctx.stroke();
        const phase = t * (choice === j ? 1.4 : 0.6) + j;
        ctx.fillStyle = j === choice ? '#b9ff43' : '#fff';
        ctx.beginPath();
        ctx.arc(0.52 * Math.cos(phase), 0.24 * Math.sin(phase), 0.009, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    } else if (type === 'chart') {
      for (let j = -4; j <= 4; j++) {
        ctx.fillStyle = j === 2 - choice * 2 ? '#baff6b88' : '#d7fada38';
        ctx.fillRect(-0.46, j * 0.093, 0.92, 1 / side);
        ctx.fillStyle = '#cee7d323';
        ctx.fillRect(j * 0.102, -0.37, 1 / side, 0.74);
      }
      const a = ((t * 0.17) % 1) * 0.86 - 0.43;
      ctx.fillStyle = '#ceff77';
      ctx.fillRect(a, -0.37, 0.002, 0.74);
    } else {
      ctx.strokeStyle = '#c9fd794d';
      ctx.setLineDash([0.009, 0.013]);
      ctx.beginPath();
      ctx.ellipse(0, 0, 0.51, 0.288, -0.46, 0, TAU);
      ctx.stroke();
      const phase = t * 0.65;
      for (let j = 0; j < 3; j++) {
        ctx.rotate(-0.46);
        ctx.beginPath();
        ctx.arc(
          0.51 * Math.cos(phase - j * 0.13),
          0.288 * Math.sin(phase - j * 0.13),
          0.014 - 0.002 * j,
          0,
          TAU,
        );
        ctx.fillStyle = '#e7ffab';
        ctx.fill();
        ctx.rotate(0.46);
      }
    }
    ctx.restore();
  }
}

function spectacle(t) {
  if (reduced) return;
  const w = innerWidth,
    h = measures.height;
  const opening = smooth(sections[0].progress / 0.74);
  const energy = clamp(velocity / 30);
  if (opening < 1) orbit(t, w, h, opening, energy);
  instruments(t);
  supernova(t);
  tunnel(t, w, h, energy);
  const open = smooth(1 - contact.entry * 1.86);
  if (open > 0.01) wings(t, w, h, open);
}
