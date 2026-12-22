(() => {
  const back = document.createElement("a");
  back.className = "portfolio-return";
  back.href = "../index.html#concepts";
  back.dataset.start = "left";
  back.textContent = "Все проекты";
  document.body.append(back);
  const motion = !matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (!motion) return;
  let raf = 0;
  function draw() {
    raf = 0;
    const top = scrollY > innerHeight * 0.45;
    back.classList.toggle("show", top);
    for (const el of document.querySelectorAll("[data-pace]")) {
      const { top, height } = el.getBoundingClientRect();
      if (top > innerHeight || top + height < 0) continue;
      el.style.setProperty(
        "--pace",
        Math.min(
          1,
          Math.max(0, (innerHeight - top) / (height + innerHeight)),
        ).toFixed(4),
      );
    }
  }
  function queue() {
    if (!raf) raf = requestAnimationFrame(draw);
  }
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  draw();
})();
