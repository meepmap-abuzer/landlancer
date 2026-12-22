if (location.protocol === "file:")
  document.querySelector("#home").href = "../../../Lancer.html#works";
const pop = document.querySelector("#zoom");
if (innerWidth > document.documentElement.clientWidth)
  document.documentElement.style.scrollbarGutter = "stable";
const hero = document.querySelector(".hero"),
  line = document.querySelector("#progress");
const decor = hero.querySelector(".petals,.comets");
if (decor)
  for (let i = 0; i < 16; i++) {
    const el = document.createElement("i");
    el.style.cssText =
      "--left:" +
      (i % 2 ? 70 + i * 1.7 : 3 + i * 1.7) +
      "%;--top:" +
      (15 + ((i * 29) % 68)) +
      "%;--speed:" +
      (4 + (i % 5)) +
      "s;--delay:-" +
      i +
      "s;--angle:" +
      i * 27 +
      "deg;--size:" +
      (10 + i * i * 0.34) +
      "px";
    decor.append(el);
  }
const sections = ["read", "design", "try"].map((id) =>
    document.getElementById(id),
  ),
  links = [...document.querySelectorAll(".bar a")].slice(1);
function track() {
  const active = sections.findLastIndex(
    (section) => section.getBoundingClientRect().top <= innerHeight * 0.35,
  );
  links.forEach((a, i) => a.classList.toggle("current", i === active));
}
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const glide =
  !reduced && window.StoryScroll
    ? new StoryScroll.default({
        lerp: 0.095,
        allowNestedScroll: true,
        autoRaf: true,
      })
    : null;
if (glide) {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const section = document.getElementById(link.hash.slice(1));
      if (
        !section ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      glide.scrollTo(section, {
        duration: Math.min(
          1.65,
          0.7 + Math.abs(section.getBoundingClientRect().top) / 4600,
        ),
        easing: (t) => t * t * (3 - 2 * t),
      });
    });
  });
}

// Keep the document stationary until the enlarged image has faded out.
pop.setAttribute("data-lenis-prevent", "");
document.addEventListener("click", (event) => {
  const photo = event.target
    .closest(".inspect,[data-zoom]")
    ?.querySelector("img");
  if (!photo || pop.open) return;
  pop.querySelector("img")?.remove();
  const expanded = photo.cloneNode(true);
  expanded.loading = "eager";
  pop.classList.toggle("landscape", photo.naturalWidth > photo.naturalHeight);
  pop.append(expanded);
  glide?.stop();
  pop.showModal();
  pop.scrollTo(0, 0);
  const source = photo.getBoundingClientRect();
  const box = pop.getBoundingClientRect();
  pop.style.transformOrigin = `${source.left + source.width / 2 - box.left}px ${source.top + source.height / 2 - box.top}px`;
  pop.classList.add("opened");
});
function dismiss(event) {
  event.preventDefault();
  if (!pop.classList.contains("opened")) return;
  pop.classList.remove("opened");
  Promise.allSettled(pop.getAnimations().map((anim) => anim.finished)).then(
    () => {
      pop.close();
      glide?.start();
    },
  );
}
pop.onclick = dismiss;
pop.oncancel = dismiss;

// Stack panels in one grid cell so the longest caption sets the height.
for (const set of document.querySelectorAll("[data-switch]")) {
  const options = [...set.querySelectorAll(".choices button")];
  const panels = set.querySelectorAll(".panel");
  const slides = document.createElement("div");
  slides.className = "slides";
  panels[0].before(slides);
  panels.forEach((panel, index) => {
    panel.inert = panel.hidden;
    panel.hidden = false;
    slides.append(panel);
    options[index].onclick = () => {
      options.forEach((button, j) => {
        button.setAttribute("aria-pressed", j === index);
        panels[j].inert = j !== index;
      });
    };
  });
}
const credit = document.querySelector("#collect");
if (credit) {
  let earned = false;
  const score = document.querySelector("#score");
  const receipt = document.querySelector("#receipt");
  credit.onclick = () => {
    earned = !earned;
    score.textContent = earned ? "✓ 25" : "+25";
    receipt.textContent = earned
      ? "Баллы зачислены. Кэшбэк остался прежним — 1 240 ₽."
      : "Нажмите на бонус и сравните значения";
    if (earned) delete credit.dataset.end;
    else credit.dataset.end = "go";
    credit.textContent = earned ? "Повторить" : "Забрать баллы";
    credit.parentElement.classList.toggle("earned", earned);
    if (!reduced) {
      score.animate([{ scale: 1 }, { scale: 1.07 }, { scale: 1 }], {
        duration: 650,
        easing: "ease-in-out",
      });
      receipt.animate(
        [
          { opacity: 0.55, translate: "0 4px" },
          { opacity: 1, translate: "none" },
        ],
        { duration: 460, easing: "ease-out" },
      );
    }
  };
}

let x = 0,
  y = 0,
  tx = 0,
  ty = 0,
  travel = 0,
  goal = 0,
  last = 0,
  frame = 0,
  dirty = true;
function update(now) {
  frame = 0;
  if (dirty) {
    dirty = false;
    const distance = Math.max(
      1,
      document.documentElement.scrollHeight - innerHeight,
    );
    goal = Math.max(0, Math.min(1, scrollY / hero.clientHeight));
    track();
    line.style.transform =
      "scaleX(" + Math.min(1, Math.max(0, scrollY / distance)) + ")";
  }
  if (reduced) return;
  const dt = Math.min(48, now - last);
  last = now;
  function approach(v, target, ms) {
    return Math.abs(v - target) < 0.0002
      ? target
      : target + (v - target) * Math.exp(-dt / ms);
  }
  x = approach(x, tx, 135);
  y = approach(y, ty, 135);
  travel = approach(travel, goal, 76);
  hero.style.setProperty("--mx", x);
  hero.style.setProperty("--my", y);
  hero.style.setProperty("--travel", travel);
  if (x !== tx || y !== ty || travel !== goal) queue();
}
function queue() {
  if (!frame) frame = requestAnimationFrame(update);
}
function measure() {
  dirty = true;
  queue();
}
new ResizeObserver(measure).observe(document.body);
addEventListener("scroll", measure, { passive: true });
addEventListener("resize", measure);
measure();
if (!reduced) {
  hero.onpointermove = (e) => {
    if (e.pointerType === "touch") return;
    tx = e.clientX / innerWidth - 0.5;
    ty = e.clientY / innerHeight - 0.5;
    queue();
  };
  hero.onpointerleave = () => {
    tx = ty = 0;
    queue();
  };
  const reveal = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        reveal.unobserve(target);
        target.classList.remove("waiting");
      }
    },
    { rootMargin: "0px 0px 4% 0px" },
  );
  const items = document.querySelectorAll(
    "[data-enter],.fan,.pair,.papertrail li,.portrait,article figure,.slides,.canyon > img",
  );
  const below = [...items].filter(
    (el) => el.getBoundingClientRect().top > innerHeight,
  );
  for (const item of below) {
    item.classList.add("scene-entry", "waiting");
    reveal.observe(item);
  }
}

// Switch between the portfolio illustration and the product's art direction.
const art = hero.querySelector(".cartridge"),
  flip = hero.querySelector(".flip");
art.style.setProperty("--cover", 'url("' + art.querySelector("img").src + '")');
document.querySelector(".jacket").dataset.name = document.title.split(" —")[0];
flip.onclick = () => {
  const alt = hero.classList.toggle("alternate");
  flip.setAttribute("aria-pressed", alt);
  flip.textContent = alt ? "Пиксельная обложка" : "Сменить обложку";
};
for (let i = 0; i < 21; i++) {
  const star = document.createElement("i");
  star.style.cssText =
    "left:" +
    ((i * 61) % 97) +
    "%;top:" +
    ((i * 43) % 98) +
    "%;animation-delay:-" +
    i * 0.73 +
    "s";
  art.querySelector(".sparks").append(star);
}
const notes = [...document.querySelectorAll(".stepper button")],
  marks = [...document.querySelectorAll(".device button")];
for (const [i, note] of notes.entries()) {
  note.onclick = marks[i].onclick = () => {
    notes.forEach((b, j) => {
      b.setAttribute("aria-expanded", i === j);
      marks[j].setAttribute("aria-pressed", i === j);
    });
  };
}
