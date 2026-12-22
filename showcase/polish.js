(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;
  const curve = "cubic-bezier(.16,.84,.28,1)";
  const reveal = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        reveal.unobserve(target);
        target.animate(
          [
            { opacity: 0, translate: "0 21px" },
            { opacity: 1, translate: "0 0" },
          ],
          { duration: 690, easing: curve },
        );
      }),
    { threshold: 0.08 },
  );
  document
    .querySelectorAll(
      "article h2, article>p, .stamp, .sky, .wood>div, .journal, .chapter, section>div:first-child, .pack img, details",
    )
    .forEach((e) => {
      if (!e.closest(".product-demo")) reveal.observe(e);
    });
  document.addEventListener(
    "click",
    (e) => {
      const a = e.target.closest("button,a,summary");
      if (!a || a.closest(".product-demo")) return;
      a.animate(
        [
          { scale: "1" },
          { scale: ".93", offset: 0.19 },
          { scale: "1.035", offset: 0.58 },
          { scale: "1" },
        ],
        { duration: 390, easing: "ease-out" },
      );
    },
    true,
  );
  document.querySelectorAll("details").forEach((d) =>
    d.addEventListener("toggle", () => {
      if (d.open)
        d.querySelector("p")?.animate(
          [
            { opacity: 0, translate: "0 -9px" },
            { opacity: 1, translate: "0 0" },
          ],
          { duration: 430, easing: curve },
        );
    }),
  );
  const observer = new MutationObserver((records) => {
    for (const r of records)
      r.target.animate(
        [
          { opacity: 0.25, translate: "0 7px" },
          { opacity: 1, translate: "0 0" },
        ],
        { duration: 380, easing: curve },
      );
  });
  document
    .querySelectorAll(
      "#farm,#walk,#timecopy,#recipe,#watt,#notes,#order,#phase,#logbook,.price",
    )
    .forEach((el) => observer.observe(el, { childList: true }));
})();
