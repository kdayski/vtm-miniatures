const $ = selector => document.querySelector(selector);
const dialog = $("dialog");
const video = $("video");
const audio = $("audio");
const picture = $(".illustration");
const article = $("article");
const chapter = $(".sequence select");
const [back, forward] = document.querySelectorAll(".sequence button");
const grid = $(".grid");
const more = $(".more");
const search = $("input[type=search]");
const filters = [...document.querySelectorAll(".filters button")];
const group = $(".results select");
const records = catalog.map(([id, title, type, collection, detail, seconds]) =>
  ({id, title, type, collection, detail, seconds}));
const byId = new Map(records.map(item => [item.id, item]));
let visible = [], playlist = [], currentIndex = 0, autoplay = false;
const isSound = item => ["Музыка", "Голоса"].includes(item.type);
const isArt = item => item.type === "Иллюстрации";
const isText = item => item.type === "Тексты";
const path = item => {
  if (isArt(item)) return "images/" + item.id + ".webp";
  if (isSound(item)) return (item.type === "Музыка" ? "music/" : "voice/") + item.id + ".m4a";
  const version = ["opening", "vdaec6c09f563"].includes(item.id) ? "?v=eight-02" : "";
  return "media/" + item.id + ".mp4" + version;
};
function resetMedia() {
  for (const el of [video, audio]) {
    el.hidden = true;
    if (el.hasAttribute("src")) {
      el.pause();
      el.removeAttribute("src");
      el.load();
    }
  }
  picture.hidden = article.hidden = $(".source").hidden = $("[role=alert]").hidden = true;
  picture.removeAttribute("src");
  article.textContent = "";
}
function playAt(i) {
  if (i < 0 || i >= playlist.length) return;
  resetMedia();
  const item = playlist[i];
  currentIndex = chapter.selectedIndex = i;
  back.disabled = i === 0;
  forward.disabled = i === playlist.length - 1;
  $("#video-title").textContent = item.title;
  if (isArt(item)) {
    picture.alt = item.title;
    picture.src = path(item);
    picture.hidden = false;
  } else if (isText(item)) {
    article.hidden = false;
    article.textContent = texts[item.id];
    article.scrollTop = 0;
    $(".source").hidden = item.id !== "read-initiation";
  } else {
    const el = isSound(item) ? audio : video;
    el.hidden = false;
    el.src = path(item);
    el.play().catch(() => { /* Playback is also available via native controls. */ });
  }
}
function openItem(item, list = visible) {
  const scenes = item.type === "Эпизоды" ? records.filter(r => r.type === "Сцены" && r.collection === item.title) : [];
  autoplay = scenes.length > 0;
  playlist = autoplay ? scenes
    : item.type === "Эпизоды" ? [item]
    : list.filter(r => r.type === item.type && (isText(item) || r.collection === item.collection));
  $(".sequence").hidden = playlist.length < 2;
  chapter.replaceChildren(...playlist.map((r, i) => new Option((i+1) + ". " + r.title, i)));
  playAt(autoplay ? 0 : playlist.indexOf(item));
  dialog.showModal();
}
video.onended = () => { if (autoplay) playAt(currentIndex + 1); };
back.onclick = () => playAt(currentIndex - 1);
forward.onclick = () => playAt(currentIndex + 1);
chapter.onchange = () => playAt(chapter.selectedIndex);
for (const el of [audio, video, picture]) {
  el.onerror = () => { if (!el.hidden) $("[role=alert]").hidden = false; };
}
dialog.onkeydown = event => {
  if (event.target.matches("select,video,audio") || $(".sequence").hidden) return;
  if (event.key === "ArrowLeft") back.click();
  if (event.key === "ArrowRight") forward.click();
};
$(".close").onclick = () => dialog.close();
dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
dialog.onclose = resetMedia;
$(".source").href = "requiem.pdf";
$(".source").target = "_blank";
$(".source").rel = "noopener";
$(".watch").onclick = () => openItem(byId.get("opening"), [byId.get("opening")]);

function card(item) {
  const button = $("#card").content.firstElementChild.cloneNode(true);
  const poster = button.querySelector(".poster");
  const duration = button.querySelector(".duration");
  const image = button.querySelector("img");
  const label = button.querySelector(".series");
  if (isText(item) || isSound(item)) {
    poster.classList.add("symbol");
    poster.textContent = isText(item) ? "§" : "♫";
    button.classList.add("compact");
  } else {
    image.src = isArt(item) ? path(item) : "media/" + item.id + ".webp";
    if (isArt(item)) {
      poster.classList.add("drawing");
      duration.remove();
      poster.querySelector(".start").remove();
    } else {
      duration.textContent = Math.floor(item.seconds/60) + ":" + String(item.seconds%60).padStart(2, "0");
    }
  }
  button.querySelector(".caption").textContent = item.title;
  const subtitle = item.collection === item.title ? "" : item.collection;
  label.textContent = [subtitle, item.detail].filter(Boolean).join(" · ");
  button.onclick = () => openItem(item);
  return button;
}
function appendPage() {
  const start = grid.childElementCount;
  grid.append(...visible.slice(start, start + 18).map(card));
  more.hidden = grid.childElementCount >= visible.length;
  $(".results span").textContent = visible.length ? "Показано " + grid.childElementCount + " из " + visible.length : "Ничего не найдено";
}
function render() {
  const type = filters.find(btn => btn.getAttribute("aria-pressed") === "true").textContent;
  const terms = search.value.toLowerCase().trim().split(/\s+/);
  visible = records.filter(r => {
    if (type !== "Все" && r.type !== type) return false;
    if (group.value && r.collection !== group.value) return false;
    const line = [r.title,r.collection,r.type,r.detail].join(" ").toLowerCase();
    return terms.every(t => line.includes(t));
  });
  grid.replaceChildren();
  appendPage();
}
function selectFilter(button) {
  filters.forEach(btn => btn.setAttribute("aria-pressed", btn === button));
  const type = button.textContent;
  const options = [...new Set(records.filter(r => r.type === type).map(r => r.collection))];
  group.hidden = options.length < 2;
  group.replaceChildren(new Option("Все подборки", ""), ...options.map(name => new Option(name,name)));
  search.value = "";
  render();
}
filters.forEach(btn => btn.onclick = () => selectFilter(btn));
group.onchange = render;
search.oninput = () => {
  const query = search.value;
  if (filters[0].getAttribute("aria-pressed") !== "true") {
    selectFilter(filters[0]);
    search.value = query;
  }
  render();
};
more.onclick = appendPage;
selectFilter(filters[0]);

let current = 0;
const art = $(".art img");
const slides = $(".slides");
slides.querySelectorAll("button").forEach((btn, index) => {
  btn.onclick = () => {
    current = (current + (index ? 1 : 3)) % 4;
    art.src = "media/art" + current + ".webp";
    slides.querySelector(".counter").textContent = "0" + (current + 1);
    slides.style.setProperty("--progress", (current + 1) * 25 + "%");
  };
});
