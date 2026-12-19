const chipList = [...document.querySelectorAll("#chips button")],
  swatches = [...document.querySelectorAll("#swatches button")];
chipList.forEach(
  (b, i) =>
    (b.onclick = () => {
      chipList.forEach((el) => el.setAttribute("aria-pressed", el === b));
      partInfo.textContent = [
        "Между ухом и динамиком натянута тонкая сетка. Она защищает мембрану от пыли. Для ухода достаточно сухой мягкой салфетки.",
        "Медная катушка превращает электрический сигнал в движение. На тихих фрагментах это движение едва заметно.",
        "Мембрана диаметром 40 мм двигает воздух. Плотная посадка помогает сохранить бас, особенно на низкой громкости.",
      ][i];
      document
        .querySelector(".driver")
        .animate(
          [
            { backgroundPosition: "center top," + [30, 50, 70][i] + "% 10px" },
            { backgroundPosition: "center top,center top" },
          ],
          { duration: 620 },
        );
      partInfo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 470 });
    }),
);
chipList[0].click();
const changeTone = select;
select = (i) => {
  changeTone(i);
  swatches.forEach((b, j) => b.setAttribute("aria-pressed", j === i));
  document.querySelector(".pack img").animate(
    [
      { opacity: 0, translate: "-24px 0", rotate: "-14deg" },
      { opacity: 1, translate: "0 0", rotate: "0deg" },
    ],
    { duration: 500, easing: "ease-out" },
  );
};
swatches.forEach((b, i) => (b.onclick = () => select(i)));
select(0);
let purpose = "";
guide(
  [
    ["Где слушаете чаще?", "Метро и улица", "Рабочий стол", "Самолёт"],
    ["Сколько часов в день?", "Два", "Четыре", "Восемь"],
  ],
  (a, n) => {
    const h = [2, 4, 8][n];
    return [
      ["В дороге", "За работой", "В полёте"][a],
      [
        "Для гула в вагоне включите шумоподавление.",
        "В тихой комнате отключите шумоподавление, чтобы реже заряжать наушники.",
        "Для бортовой системы возьмите кабель 3,5 мм из комплекта.",
      ][a] +
        " При " +
        h +
        " ч в день ориентир — до " +
        Math.floor((a === 1 ? 48 : 32) / h) +
        " дней на одном заряде.",
    ];
  },
  "Выбрать цвет ↓",
  (a, n) => {
    use.value = [2, 4, 8][n];
    batteryMode = a !== 1;
    calculate();
    purpose = ["В дороге", "Дома", "В поездках"][a];
    document.querySelector(".pack").scrollIntoView({ behavior: "smooth" });
  },
);
function quote(title) {
  requestQuote(
    "FORMA H1",
    title,
    [
      buttons[choice].ariaLabel + " · 1 шт. · 19 900 ₽",
      purpose,
      "Уточните город и пожелания по доставке или примерке.",
    ]
      .filter(Boolean)
      .join("\n"),
  );
}
buy.onclick = cart.onclick = () => quote("Заявка на H1");
fitting.onclick = () => quote("Примерка H1");
