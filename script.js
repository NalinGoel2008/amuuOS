const appGrid = document.querySelector("#appGrid");
const popup = document.querySelector("#popup");
const popupTitle = document.querySelector("#popupTitle");
const popupContent = document.querySelector("#popupContent");
const gameHost = document.querySelector("#gameHost");
const closeButton = document.querySelector("#closePopup");
const backButton = document.querySelector("#backButton");

let currentApp = null;
let currentItem = null;
let returnFocus = null;
const STORAGE_KEY = "amu-u-os:seen-revisions:v1";
let seen = {};
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  if (saved && typeof saved === "object" && !Array.isArray(saved)) seen = saved;
} catch (_) { /* Works without storage; dots reset when reloaded. */ }

const keyFor = (app, item) => item ? app.id + "/" + item.id : app.id;
function isNew(app, item) {
  const entry = item || app;
  return String(seen[keyFor(app, item)] ?? "") !== String(entry.revision);
}
function appIsNew(app) {
  return isNew(app) || app.items.some(item => isNew(app, item));
}
function markSeen(app, item) {
  const entry = item || app;
  seen[keyFor(app, item)] = String(entry.revision);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(seen)); } catch (_) {}
}
function iconButton(entry, hasNew, handler, type) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = type;
  button.setAttribute("aria-label", entry.title + (hasNew ? " (new)" : ""));
  const wrap = document.createElement("span");
  wrap.className = "icon-wrap";
  const img = document.createElement("img");
  img.src = entry.icon;
  img.alt = "";
  wrap.append(img);
  if (hasNew) {
    const dot = document.createElement("span");
    dot.className = "notification-dot";
    dot.setAttribute("aria-hidden", "true");
    wrap.append(dot);
  }
  const label = document.createElement("span");
  label.className = "app-label";
  label.textContent = entry.title;
  button.append(wrap, label);
  button.addEventListener("click", handler);
  return button;
}

function renderDesktop() {
  const buttons = APPS.map(app => {
    const b = iconButton(app, appIsNew(app), () => openApp(app), "app-launcher");
    b.dataset.appId = app.id;
    return b;
  });
  appGrid.replaceChildren(...buttons);
}
function cleanupGame() {
  const wasAdventure = currentItem?.id === "journey";
  gameHost.replaceChildren(); // unloads the frame and stops its music and timers
  gameHost.hidden = true;
  popup.classList.remove("playing");
  popup.classList.remove("reading");
  currentItem = null;
  if (wasAdventure) window.dispatchEvent(new CustomEvent("amuuos:adventure", {detail:false}));
}
function renderApp(app) {
  cleanupGame();
  popupTitle.textContent = app.title;
  backButton.textContent = "← desktop";
  popupContent.replaceChildren();
  if (!app.items.length) {
    const message = document.createElement("p");
    message.className = "empty-state";
    message.textContent = app.emptyText;
    popupContent.append(message);
    return;
  }
  const grid = document.createElement("div");
  grid.className = "item-grid";
  for (const item of app.items) {
    grid.append(iconButton(item, isNew(app, item), () => openItem(app, item), "item-button"));
  }
  popupContent.append(grid);
}
function openApp(app) {
  currentApp = app;
  returnFocus = app.id;
  markSeen(app);
  renderDesktop();
  renderApp(app);
  if (!popup.open) popup.showModal();
  closeButton.focus({preventScroll: true});
}
function openItem(app, item) {
  // A game is loaded into the very same scaled popup, not a popup inside another popup.
  markSeen(app, item);
  renderDesktop();
  currentItem = item;
  popupTitle.textContent = item.title;
  backButton.textContent = "← " + app.title.toLowerCase();
  if (item.type === "letter") {
    // Keep the original popup frame. Only the text area scrolls.
    popup.classList.add("reading");
    const letter = document.createElement("article");
    letter.className = "letter-paper";
    letter.tabIndex = 0;
    letter.setAttribute("aria-label", item.title);
    letter.textContent = item.content ?? "";
    popupContent.replaceChildren(letter);
    popupContent.scrollTop = 0;
    letter.focus({preventScroll: true});
    return;
  }
  popup.classList.add("playing");
  const frame = document.createElement("iframe");
  frame.title = item.title;
  frame.src = item.url;
  frame.allow = "autoplay";
  gameHost.replaceChildren(frame);
  gameHost.hidden = false;
  if (item.id === "journey") window.dispatchEvent(new CustomEvent("amuuos:adventure", {detail:true}));
  backButton.focus({preventScroll: true});
}
function goBack() {
  if (currentItem && currentApp) {
    renderApp(currentApp);
    const first = popupContent.querySelector("button");
    (first || closeButton).focus({preventScroll: true});
  } else popup.close();
}
closeButton.addEventListener("click", () => popup.close());
backButton.addEventListener("click", goBack);
popup.addEventListener("cancel", event => {
  event.preventDefault();
  goBack();
});
popup.addEventListener("close", () => {
  cleanupGame();
  currentApp = null;
  const focusTarget = appGrid.querySelector('[data-app-id="' + returnFocus + '"]');
  if (focusTarget) focusTarget.focus({preventScroll: true});
});
window.addEventListener("message", event => {
  const frame = gameHost.querySelector("iframe");
  if (frame && event.source === frame.contentWindow && event.data === "amuuos:back") goBack();
});
function fitPopup() {
  const viewport = window.visualViewport;
  const width = viewport ? viewport.width : innerWidth;
  const height = viewport ? viewport.height : innerHeight;
  const scale = Math.max(.01, Math.min(1, (width - 16) / 850, (height - 16) / 520));
  document.documentElement.style.setProperty("--popup-scale", scale);
}
window.addEventListener("resize", fitPopup);
window.visualViewport?.addEventListener("resize", fitPopup);
fitPopup();
renderDesktop();
