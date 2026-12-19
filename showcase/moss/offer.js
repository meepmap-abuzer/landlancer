const price = () => document.querySelector("#stay output").textContent;
book.onclick = () => {
  if (!stay.reportValidity()) return;
  calc();
  requestQuote(
    "MOSS　/　КАРЕЛИЯ",
    "Запросить даты",
    [
      start.value + " — " + end.value,
      "Гостей " + guests.value,
      spa.selectedOptions[0].text,
      price(),
    ].join("\n"),
  );
};
macro.onclick = () => {
  const v = macro.getAttribute("aria-pressed") !== "true";
  macro.setAttribute("aria-pressed", v);
  macro.firstElementChild.textContent = v
    ? "Вернуть масштаб −"
    : "Увеличить ＋";
};
guide(
  [
    ["Как хотите провести выходные?", "На воде", "В лесу", "В тепле у печи"],
    ["На сколько остаться?", "Одна ночь", "Две ночи", "Три ночи"],
  ],
  (a, n) => [
    ["Утро в лодке", "Кольцо по лесу", "Вечер в кедровой бане"][a],
    [
      "После завтрака спуститесь к причалу. Лодка в сезон уже входит в стоимость.",
      "Запланируйте 40 минут на тропу и остановку у ручья. Дождевики в доме.",
      "Добавим один двухчасовой сеанс в бане за 3 500 ₽.",
    ][a] +
      " Стоимость за весь дом — " +
      ((n + 1) * 12000 + (a === 2 ? 3500 : 0)).toLocaleString("ru") +
      " ₽.",
  ],
  "Выбрать даты →",
  (a, n) => {
    spa.value = a === 2 ? "3500" : "0";
    if (!start.value) start.value = start.min;
    end.value = iso(start.valueAsNumber + (n + 1) * day);
    calc();
    location.hash = "stay";
  },
);
document
  .querySelectorAll("header,.wood,figure,#river,.heat")
  .forEach((el, k) => {
    for (let i = 0; i < 17; i++) {
      let bug = document.createElement("i");
      bug.className = i < 3 && k < 4 ? "moth" : "dust";
      bug.style.cssText =
        "left:" +
        (i % 2 ? 6 + Math.random() * 20 : 77 + Math.random() * 17) +
        "%;top:" +
        (21 + Math.random() * 67) +
        "%;--dur:" +
        (5 + Math.random() * 11) +
        "s;--lag:-" +
        Math.random() * 17 +
        "s;scale:" +
        (Math.random() * 0.8 + 0.38);
      el.append(bug);
    }
  });
transfer.onclick = () =>
  requestQuote(
    "MOSS　/　ДОРОГА",
    "Встреча в городе",
    "Петрозаводск → MOSS · Гостей " +
      guests.value +
      "\nУкажите дату, время прибытия и количество багажа.",
  );
