const suggest = (method, preference) =>
  preference === 1 ? 1 : preference === 2 ? 2 : 0;
guide(
  [
    [
      "В чём варишь кофе?",
      "Эспрессо-машина",
      "Воронка",
      "Френч-пресс",
      "Турка",
    ],
    [
      "Какой вкус ближе?",
      "Фрукты и мёд",
      "Шоколад без яркой кислинки",
      "Освежающий цитрус",
    ],
  ],
  (m, f) => {
    const j = suggest(m, f);
    return [
      lots[j][0] + " · " + lots[j][3] + " ₽",
      lots[j][4] +
        ". " +
        [
          "Хорошо держит вкус в молочных напитках.",
          "В фильтре легче заметить фруктовые ноты.",
          "Дадим крупный помол, чтобы в чашке было меньше осадка.",
          "Для турки подготовим тонкий помол.",
        ][m] +
        " Банка 250 г — около " +
        [13, 15, 13, 31][m] +
        " порций по " +
        [18, 16, 18, 8][m] +
        " г.",
    ];
  },
  "Перейти к заказу ↓",
  (m, f) => {
    grind.selectedIndex = [3, 2, 4, 1][m];
    show(suggest(m, f));
    location.hash = "pick";
  },
);
const oldUpdate = update;
update = () => {
  oldUpdate();
  const g = [16, 8, 16, 18, 18][grind.selectedIndex],
    cost = lots[index][3];
  portion.textContent =
    "При дозировке " +
    g +
    " г хватит на " +
    Math.floor((qty.value * 250) / g) +
    " чашек. Одна чашка ≈ " +
    Math.round((cost * g) / 250) +
    " ₽. Доставка отдельно.";
};
qty.onchange = grind.onchange = update;
update();
const summary = buy.onclick;
buy.onclick = () => {
  summary();
  requestQuote(
    "LOT ✳　/　КОФЕ",
    "Уточнить доставку",
    order.value + "\nУкажите город и удобный способ получения в комментарии.",
  );
};
const tin = document.querySelector(".tin");
if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
  document.querySelector("header").onpointermove = (e) => {
    tin.style.rotate = (e.clientX / innerWidth - 0.5) * 12 + "deg";
  };
