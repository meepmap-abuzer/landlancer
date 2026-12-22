(() => {
  const sheet = document.createElement("dialog");
  sheet.id = "request";
  sheet.innerHTML = `<button type="button" class="dismiss" aria-label="Закрыть">×</button><div class="eyebrow"></div><h3></h3><div class="selection"></div>
<form><label>Ваше имя<input name="person" required autocomplete="given-name" maxlength="60" pattern=".*\\S.*" placeholder="Например, Анна"></label><label>Почта для ответа<input name="mail" type="email" required autocomplete="email" placeholder="name@example.com"></label><label>Что уточнить? <textarea name="note" rows="2" maxlength="450" placeholder="Необязательно"></textarea></label><button data-end="right">Подготовить заявку</button></form>
<div class="confirmation" hidden><pre></pre><button class="save" data-end="down">Скачать заявку</button><button class="edit">Изменить</button></div><div class="warning">Демонстрационная форма. Данные остаются на устройстве. Заявка не отправляется, оплата и бронь не оформляются.</div>`;
  document.body.appendChild(sheet);
  const find = (s) => sheet.querySelector(s),
    form = find("form"),
    receipt = find(".confirmation");
  function state(ready) {
    form.hidden = ready;
    receipt.hidden = !ready;
    find("h3").textContent = ready ? "Черновик готов" : sheet.dataset.heading;
  }
  find(".dismiss").onclick = () => sheet.close();
  find(".edit").onclick = () => state(false);
  sheet.onclick = (e) => {
    if (e.target === sheet) {
      let r = sheet.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        sheet.close();
    }
  };
  window.requestQuote = (brand, title, summary) => {
    sheet.dataset.heading = title;
    find(".eyebrow").textContent = brand;
    find(".selection").textContent = summary;
    state(false);
    sheet.showModal();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    find("pre").textContent = Array.from(new FormData(form).values()).join(
      "\n",
    );
    state(true);
  };
  find(".save").onclick = () => {
    const link = document.createElement("a");
    link.download = "Заявка.txt";
    link.href =
      "data:text/plain;charset=utf-8," +
      encodeURIComponent(
        [
          find(".eyebrow").textContent,
          sheet.dataset.heading,
          find(".selection").textContent,
          find("pre").textContent,
          "Черновик · не отправлено",
        ].join("\n"),
      );
    link.click();
  };
  window.guide = (steps, recommend, cta, apply) => {
    const box = document.querySelector(".guide"),
      screen = box.querySelector(".questions");
    let answers = [];
    function render() {
      let i = answers.length,
        step = steps[i],
        result = step ? null : recommend(...answers);
      screen.innerHTML =
        '<div class="count">' +
        (step ? "0" + (i + 1) + "　/　0" + steps.length : "ВАШ ВЫБОР") +
        "</div><h3>" +
        (step ? step[0] : result[0]) +
        "</h3>";
      if (result) {
        const p = document.createElement("p");
        p.textContent = result[1];
        screen.append(p);
      }
      const buttons = document.createElement("div");
      (step ? step.slice(1) : [cta]).forEach((value, k) => {
        const el = document.createElement("button");
        el.textContent = value;
        if (!step) el.dataset.end = "down";
        el.onclick = () => {
          if (!step) return apply(...answers);
          answers.push(k);
          render();
        };
        buttons.append(el);
      });
      screen.append(buttons);
      if (i) {
        const back = document.createElement("button");
        back.className = "back";
        back.dataset.start = "left";
        back.textContent = "Назад";
        back.onclick = () => {
          answers.pop();
          render();
        };
        screen.append(back);
      }
      if (i) screen.querySelector("button").focus({ preventScroll: true });
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        screen.animate(
          [
            { opacity: 0, translate: "18px 0" },
            { opacity: 1, translate: "0 0" },
          ],
          { duration: 380, easing: "ease-out" },
        );
    }
    render();
  };
})();
