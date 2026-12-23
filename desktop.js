// Home-only live countdown. The game shares the exact same birthday source.
const digits = Object.fromEntries(["days", "hours", "minutes", "seconds"]
  .map(key => [key, document.getElementById(key)]));
function tickBirthday() {
  const countdown = birthdayRemaining();
  for (const key in digits) digits[key].textContent = String(countdown[key]).padStart(2, "0");
  if (!countdown.milliseconds) {
    document.getElementById("countdownLabel").textContent = "happy birthday, babyamuu! ♡";
    document.getElementById("countdownValues").hidden = true;
  }
}
tickBirthday();
setInterval(tickBirthday, 1000);

// The desktop owns the music preference. Five Labours temporarily supplies its own score.
const globalMusic = document.getElementById("globalMusic");
const musicToggles = [...document.querySelectorAll(".music-toggle")];
globalMusic.src = MUSIC_FILE;
globalMusic.volume = 0.35;
let optedOut = false;
try { optedOut = localStorage.getItem("amuuos:music") === "off"; } catch (_) {}
let attempted = false;
let adventureActive = false;
function sendAdventureMusic() {
  if (adventureActive) document.querySelector("#gameHost iframe")?.contentWindow?.postMessage({type:"amuuos:adventure-music",enabled:!optedOut},"*");
}
function refreshMusic() {
  const playing = adventureActive ? !optedOut : !globalMusic.paused && !globalMusic.ended;
  for (const button of musicToggles) {
    button.textContent = playing ? "♫ music on" : "♫ music off";
    button.setAttribute("aria-label", playing ? "Pause background music" : "Play background music");
    button.setAttribute("aria-pressed", String(playing));
  }
}
function rememberMusic() {
  try { localStorage.setItem("amuuos:music", optedOut ? "off" : "on"); } catch (_) {}
}
async function startMusic() {
  attempted = true;
  if (adventureActive) { sendAdventureMusic(); refreshMusic(); return; }
  try { await globalMusic.play(); } catch (_) {}
  if (adventureActive) globalMusic.pause();
  refreshMusic();
}
for (const button of musicToggles) {
  button.addEventListener("click", () => {
    attempted = true;
    if (adventureActive) { optedOut = !optedOut; rememberMusic(); sendAdventureMusic(); refreshMusic(); return; }
    if (globalMusic.paused) {
      optedOut = false;
      rememberMusic();
      startMusic();
    } else {
      optedOut = true;
      rememberMusic();
      globalMusic.pause();
    }
  });
}
for (const event of ["play", "pause", "ended", "error"]) globalMusic.addEventListener(event, refreshMusic);
// Browsers can reject autoplay; first deliberate click/keystroke starts it.
document.addEventListener("click", event => {
  if (!attempted && !optedOut && !event.target.closest(".music-toggle")) startMusic();
});
document.addEventListener("keydown", event => {
  if (!attempted && !optedOut && !["Tab","Escape"].includes(event.key)
      && !event.target.closest(".music-toggle")) startMusic();
});
refreshMusic();

window.addEventListener("amuuos:adventure", event => {
  adventureActive = Boolean(event.detail);
  if (adventureActive) {
    globalMusic.pause();
    sendAdventureMusic();
  } else if (!optedOut) startMusic();
  refreshMusic();
});
window.addEventListener("message", event => {
  const frame = document.querySelector("#gameHost iframe");
  if (adventureActive && frame && event.source === frame.contentWindow && event.data?.type === "amuuos:adventure-ready") sendAdventureMusic();
});
