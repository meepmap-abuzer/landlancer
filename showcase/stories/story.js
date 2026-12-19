if (location.protocol === "file:")
  document.querySelector("#home").href = "../../../Lancer.html#works";
const pop = document.querySelector("#zoom");
document.addEventListener("click", (event) => {
  const target = event.target.closest(".inspect,[data-zoom]");
  if (!target) return;
  const photo = target.querySelector("img");
  if (!photo) return;
  pop.querySelector("img")?.remove();
  const expanded = photo.cloneNode(true);
  expanded.loading = "eager";
  pop.classList.toggle("landscape", photo.naturalWidth > photo.naturalHeight);
  pop.append(expanded);
  pop.showModal();
  pop.scrollTo(0, 0);
});
pop.onclick = () => pop.close();
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
for (const set of document.querySelectorAll("[data-switch]")) {
  const options = [...set.querySelectorAll(".choices button")];
  const panels = set.querySelectorAll(".panel");
  options.forEach(
    (b, i) =>
      (b.onclick = () => {
        options.forEach((o, j) => {
          o.setAttribute("aria-pressed", i === j);
          panels[j].hidden = j !== i;
        });
      }),
  );
}
const credit = document.querySelector("#collect");
if (credit) {
  let earned = false;
  credit.onclick = () => {
    earned = !earned;
    document.querySelector("#score").textContent = earned ? "✓ 25" : "+25";
    document.querySelector("#receipt").textContent = earned
      ? "Баллы зачислены. Кэшбэк остался прежним — 1 240 ₽."
      : "Нажмите на бонус и сравните значения";
    credit.textContent = earned ? "Повторить" : "Забрать баллы ↗";
    if (!reduced)
      credit.parentElement.animate(
        [
          {
            transform: "perspective(800px) rotateX(-15deg)",
            filter: "brightness(1.7)",
          },
          { transform: "none", filter: "none" },
        ],
        { duration: 570 },
      );
  };
}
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
function read() {
  line.style.transform =
    "scaleX(" +
    scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) +
    ")";
  if (!reduced)
    hero.style.setProperty(
      "--travel",
      Math.min(1, scrollY / hero.clientHeight),
    );
}
addEventListener("scroll", read, { passive: true });
read();
if (!reduced) {
  hero.onpointermove = (e) => {
    hero.style.setProperty("--mx", e.clientX / innerWidth - 0.5);
    hero.style.setProperty("--my", e.clientY / innerHeight - 0.5);
  };
  const reveal = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        reveal.unobserve(target);
        target.animate(
          [
            { opacity: 0, translate: "0 32px" },
            { opacity: 1, translate: "0 0" },
          ],
          { duration: 820, easing: "cubic-bezier(.17,.8,.26,1)" },
        );
      }),
    { threshold: 0.08 },
  );
  document
    .querySelectorAll(
      "[data-enter],.fan,.pair,.papertrail li,.portrait,article figure",
    )
    .forEach((el) => reveal.observe(el));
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
addEventListener("scroll", track, { passive: true });
track();
