if (location.protocol === "file:")
  document.querySelector("#home").href = "../../../Lancer.html#works";
const pop = document.querySelector("#zoom");
for (const button of document.querySelectorAll("figure button"))
  button.onclick = () => {
    pop.querySelector("img")?.remove();
    pop.append(button.firstElementChild.cloneNode(true));
    pop.showModal();
  };
pop.onclick = () => pop.close();
const cover = document.querySelector(".cover img"),
  line = document.querySelector("#progress");
function read() {
  line.style.transform =
    "scaleX(" +
    scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) +
    ")";
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    cover.style.transform =
      "scale(" + (1 + 0.09 * Math.min(1, scrollY / innerHeight)) + ")";
}
addEventListener("scroll", read, { passive: true });
read();
