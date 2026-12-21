const films = [
  ["andrey", "Андрей и Снежанна", "Элизиум", "Сцены", "0:47"],
  ["maria", "Ночная смена", "Посвящение · Аниме", "Пробы", "0:35"],
  ["children", "Дети ночи", "Посвящение", "Сцены", "0:50"],
  ["bella", "Слежка за синьорой", "Интерлюдия", "Интерлюдии", "1:10"],
  ["aivar", "У Айвара", "Проба анимации", "Пробы", "0:14"],
  ["prince", "Алиса и князь", "Элизиум", "Сцены", "0:57"],
  ["sheriff", "Приказ шерифа", "Интерлюдия", "Интерлюдии", "1:35"],
  ["letter", "Письмо Кузнецова", "Интерлюдия", "Интерлюдии", "1:24"],
  ["lady", "Просьба Салтыковой", "Интерлюдия", "Интерлюдии", "1:27"],
  ["baron", "Письмо барона", "Интерлюдия", "Интерлюдии", "1:01"],
  ["treasurer", "Запрос казначея", "Интерлюдия", "Интерлюдии", "1:04"],
  ["alternate", "Другой Реквием", "Вариант заставки", "Пробы", "0:30"]
];

const player = document.querySelector("dialog");
const video = player.querySelector("video");
function watch(id, title) {
  player.querySelector("h2").textContent = title;
  video.src = "media/" + id + ".mp4";
  player.showModal();
  video.play().catch(() => { /* Native controls remain available. */ });
}
player.querySelector("button").onclick = () => player.close();
player.onclick = event => {
  if (event.target === player) player.close();
};
player.onclose = () => {
  video.removeAttribute("src");
  video.load();
};
document.querySelector(".watch").onclick = () => watch("opening", "Реквием по забытой судьбе");

const grid = document.querySelector(".grid");
for (const [id, title, series, category, length] of films) {
  const card = document.querySelector("#card").content.firstElementChild.cloneNode(true);
  card.dataset.category = category;
  card.querySelector("img").src = "media/" + id + ".webp";
  card.querySelector(".caption").textContent = title;
  card.querySelector(".series").textContent = series;
  card.querySelector(".duration").textContent = length;
  card.onclick = () => watch(id, title);
  grid.append(card);
}
const filters = document.querySelectorAll(".filters button");
filters.forEach(filter => {
  filter.onclick = () => {
    filters.forEach(btn => btn.setAttribute("aria-pressed", btn === filter));
    for (const card of grid.children) {
      card.hidden = filter !== filters[0] && card.dataset.category !== filter.textContent;
    }
  };
});

let current = 0;
const art = document.querySelector(".art img");
const slides = document.querySelector(".slides");
slides.querySelectorAll("button").forEach((btn, index) => {
  btn.onclick = () => {
    current = (current + (index ? 1 : 3)) % 4;
    art.src = "media/art" + current + ".webp";
    slides.querySelector(".counter").textContent = "0" + (current + 1);
    slides.style.setProperty("--progress", (current + 1) * 25 + "%");
  };
});
