import "../glass-lens.mjs";

const $ = (sel) => document.querySelector(sel);
const all = (sel) => [...document.querySelectorAll(sel)];
const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;

function enter(selector) {
  if (!motion) return;
  all(selector).forEach((el, i) => {
    for (const animation of el.getAnimations())
      if (animation.id === "selection") animation.cancel();
    const animation = el.animate(
      [
        { opacity: 0.25, translate: "0 9px" },
        { opacity: 1, translate: "0 0" },
      ],
      {
        duration: 420,
        delay: i * 55,
        easing: "cubic-bezier(.15,.55,.25,1)",
        fill: "backwards",
      },
    );
    animation.id = "selection";
  });
}
function choices(selector, update) {
  const items = all(selector);
  items.forEach((button, index) =>
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-pressed") === "true") return;
      items.forEach((b) => b.setAttribute("aria-pressed", b === button));
      update(index);
    }),
  );
}

// Content is local copy, never taken from visitor messages.
const textFields = all(
  ".log p span,.pin p span,#insight,.blueprint li,.mock .url i,.wire b,.wire div,.wire strong",
);
const copy = [
  textFields.map((el) => el.innerHTML),
  [
    "Можно получить заказ <mark>до пятницы?</mark>",
    "Обычно всё готово за несколько дней.",
    "У меня в субботу мероприятие. <mark>Когда точно</mark> будет готово?",
    "Организует мероприятие к определённой дате.",
    "Срыв срока. Времени искать замену уже не будет.",
    "Календарь работ и подтверждение даты до оплаты.",
    "Если люди чаще всего спрашивают о сроках, показываю, когда можно начать и что влияет на дату готовности. В форме сразу спрашиваю нужную дату.",
    "Разбиваю работу на этапы и указываю сроки.",
    "Отмечаю, что потребуется от клиента.",
    "Даю возможность проверить дату до заказа.",
    "сроки",
    "Когда будет готов заказ",
    "Сроки по этапам",
    "Что нужно для старта",
    "Проверить дату　→",
  ],
  [
    "У нас небольшая команда. <mark>Какой вариант выбрать?</mark>",
    "Есть базовый и расширенный. Могу отправить описание.",
    "Я уже читал. <mark>В чём разница на практике?</mark>",
    "Выбирает решение для своей команды впервые.",
    "Боится переплатить за лишние возможности или упустить нужные.",
    "Сравнение на примерах, близких к его задаче.",
    "Когда покупатели не видят разницы между вариантами, связываю каждый с конкретной задачей. По примерам проще понять, за какие возможности стоит платить.",
    "Подписываю, кому подходит каждый вариант.",
    "Показываю отличия на одном примере.",
    "Предлагаю обсудить выбор с учётом задачи.",
    "сравнение",
    "Какой вариант выбрать",
    "Для небольшой команды",
    "Для нескольких отделов",
    "Помочь с выбором　→",
  ],
];
choices(".doubts button", (index) => {
  textFields.forEach((el, i) => (el.innerHTML = copy[index][i]));
  all(".wire g").forEach((g, i) =>
    g.setAttribute("visibility", i === index ? "visible" : "hidden"),
  );
  enter(".thread,.pin,.blueprint");
});

const subjects = ["лендинг", "сайт для бизнеса", "SEO-продвижение"];
let service = 0;
choices(".options button", (index) => {
  service = index;
  all(".solution>div").forEach((el, i) => (el.hidden = i !== index));
  $(".solution .action").textContent = "Обсудить " + subjects[index] + " ↗";
  enter(".solution>div:not([hidden])");
});
let draft = "";
$(".solution .action").addEventListener("click", () => {
  const box = $("textarea");
  if (!box.value || box.value === draft) {
    draft = "Булат, привет! Хочу обсудить " + subjects[service] + ". ";
    box.value = draft;
    box.dispatchEvent(new Event("input"));
  }
});

const ribbons = $(".waves g");
for (let j = 0; j < 20; j++) {
  const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
  line.setAttribute(
    "d",
    "M-50 " +
      (468 + j * 11) +
      "Q430 " +
      (910 - j * 16) +
      " 887 " +
      (640 + j * 4) +
      "T1720 " +
      (500 + j * 8),
  );
  line.setAttribute("opacity", 1 - j / 26);
  ribbons.append(line);
}
