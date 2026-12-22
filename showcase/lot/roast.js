const origins = [...document.querySelectorAll(".selector button")];
function tasteLab() {
  origins.forEach((b, j) => b.setAttribute("aria-pressed", j === index));
  document
    .querySelectorAll(".fruit img")
    .forEach((el, j) => el.classList.toggle("show", j === index));
  flavour.textContent = lots[index][4];
  document.querySelectorAll(".profile meter").forEach(
    (m, j) =>
      (m.value = [
        [4, 3, 4],
        [1, 5, 4],
        [5, 2, 3],
      ][index][j]),
  );
  farm.textContent = [
    "Ньери · Мытая обработка. Первый глоток ягодный и яркий. Когда кофе остывает, кислинка смягчается, а на языке остаётся медовая сладость.",
    "Кахамарка · В чашке много шоколада и немного жареного ореха. Молоко подчёркивает карамельную сладость.",
    "Хуе · Лёгкое тело и цитрусовая свежесть. Попробуй со льдом, чтобы ярче почувствовать грейпфрут.",
  ][index];
}
origins.forEach((b, j) => (b.onclick = () => show(j)));
tasteLab();
cooker.oninput = () => {
  const v = Number(cooker.value),
    i = v < 24 ? 0 : v < 55 ? 1 : v < 82 ? 2 : 3;
  const trace = document.querySelector(".heatline");
  const pos = trace.getPointAtLength((trace.getTotalLength() * v) / 100);
  const dot = trace.nextElementSibling;
  dot.setAttribute("cx", pos.x);
  dot.setAttribute("cy", pos.y);
  trace.style.strokeDasharray = v + " 100";
  grain.style.setProperty(
    "--bean",
    "hsl(" + (88 - 0.7 * v) + " 46% " + (62 - v * 0.52) + "%)",
  );
  grain.style.transform = "rotate(" + (v - 47) + "deg)";
  phase.textContent = ["Сушка", "Карамель", "Первый треск", "Горький шоколад"][
    i
  ];
  processText.textContent = [
    "Зелёное зерно прогревается. Влага испаряется, появляется запах сена.",
    "Зерно становится коричневым. Из барабана тянет хлебной коркой и карамелью.",
    "Пар распирает зерно изнутри. Слышны короткие щелчки, похожие на попкорн.",
    "Чем дольше греем, тем меньше остаётся фруктовой кислинки. Выступают масла, во вкусе появляется горчинка.",
  ][i];
};
cooker.oninput();
let duration, remaining, deadline, interval;
const methods = [...document.querySelectorAll(".method button")];
function paintClock() {
  watch.textContent =
    String(Math.floor(remaining / 60)).padStart(2, "0") +
    ":" +
    String(remaining % 60).padStart(2, "0");
  watch.parentElement.style.setProperty(
    "--left",
    (remaining / duration) * 100 + "%",
  );
}
function stopTimer() {
  clearInterval(interval);
  interval = null;
  go.textContent =
    remaining === 0
      ? "Готово · повторить"
      : remaining === duration
        ? "Запустить таймер"
        : "Продолжить";
}
restart.onclick = () => {
  remaining = duration;
  stopTimer();
  paintClock();
};
methods.forEach(
  (b, i) =>
    (b.onclick = () => {
      methods.forEach((el) => el.setAttribute("aria-pressed", el === b));
      duration = [150, 240, 27][i];
      restart.onclick();
      recipe.textContent = [
        "16 г кофе · 250 мл воды · 94 °C. Смочи зерно 50 мл воды. Через полминуты влей ещё 100 мл и повтори на отметке 1 минута.",
        "18 г кофе крупного помола залей 300 мл воды при 93 °C. Перемешай и опусти поршень через четыре минуты.",
        "18 г мелкого помола. Разровняй, утрамбуй и включи таймер вместе с проливом. Цель — 36 г напитка.",
      ][i];
    }),
);
methods[0].click();
go.onclick = () => {
  if (interval) return stopTimer();
  if (!remaining) restart.onclick();
  deadline = Date.now() + remaining * 1000;
  go.textContent = "Пауза";
  interval = setInterval(() => {
    remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    paintClock();
    if (!remaining) stopTimer();
  }, 200);
};
