import { pixelMaker } from "./pixel-maker.mjs";

// The cropped sheet has a transparent margin left of the character.
export function meadow(w, h) {
  const narrow = w / h < 0.85;
  const size = Math.min(
    h * (narrow ? 0.126 : 0.137),
    w * (narrow ? 0.251 : 0.138),
  );
  // Leave the left-hand shortcuts clear. The hill rises towards its crest.
  const feet = h * (narrow ? 0.867 : 0.853);
  const x = w * (narrow ? 0.205 : 0.084) - size * 0.56;
  return { x, y: feet - size * 0.99, size, feet };
}
export function flatMeadow(w, h) {
  const { size, x, y } = meadow(w, h);
  const figure = document.querySelector("#dayLight div");
  Object.assign(figure.style, {
    width: size + "px",
    height: size + "px",
    top: y + "px",
    left: x + "px",
  });
}
export function rooftop() {
  const host = document.querySelector(".roof i");
  const src = "assets/pixel/maker-idle-stable-v6.png";
  host.innerHTML = pixelMaker("idle").replaceAll(
    "/" + src,
    window.summerFiles?.[src] || src,
  );
  host.classList.add("animated");
  const observer = new IntersectionObserver(([entry]) => {
    host.classList.toggle("working", entry.isIntersecting);
  });
  observer.observe(host);
}
