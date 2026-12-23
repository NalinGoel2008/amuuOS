// Small reusable audio pools: rapid shots do not interrupt earlier sounds,
// and all effects are independent from AmuuOS's background music.
const SoundFX = (() => {
  const settings = {
    pew:    {file:"assets/sfx/pew.wav",    volume:.18, count:4},
    whoosh: {file:"assets/sfx/whoosh.wav", volume:.30, count:3},
    kaboom: {file:"assets/sfx/kaboom.wav", volume:.27, count:5}
  };
  const pools = {};
  let enabled = true, unlocked = false;
  try { enabled=localStorage.getItem("amuuos:sfx") !== "off"; } catch (_) {}
  if (typeof Audio !== "undefined") {
    for (const [name,options] of Object.entries(settings)) {
      pools[name] = Array.from({length:options.count},()=>{
        const audio = new Audio(options.file);
        audio.preload = "auto";
        return audio;
      });
    }
  }
  function stop() {
    for (const pool of Object.values(pools)) for (const audio of pool) {
      audio.amuuPriming = false;
      audio.pause();
      try {audio.currentTime=0;} catch (_) {}
      audio.muted = false;
    }
  }
  // The launch button is a trusted user gesture. Prime effects silently for
  // browsers that need each audio element unlocked, including mobile Safari.
  function unlock() {
    if(unlocked || !enabled) return;
    unlocked=true;
    for (const pool of Object.values(pools)) for (const audio of pool) {
      audio.amuuPriming=true;
      audio.muted=true;
      const finish = ()=>{
        if(audio.amuuPriming) {
          audio.pause();
          try {audio.currentTime=0;} catch (_) {}
          audio.muted=false;audio.amuuPriming=false;
        }
      };
      try {Promise.resolve(audio.play()).then(finish,finish);} catch (_) {finish();}
    }
  }
  function play(name,gain=1) {
    if (!enabled || !pools[name]?.length) return;
    const pool = pools[name];
    // A different element is used for each overlapping sound.
    const audio = pool.find(a=>a.paused || a.ended || a.amuuPriming) || pool.reduce((a,b)=>a.currentTime>b.currentTime?a:b);
    audio.amuuPriming=false;
    audio.muted=false;
    try {
      audio.currentTime=0;
      audio.volume=Math.max(0,Math.min(1,settings[name].volume*gain));
      const promise=audio.play();
      if(promise?.catch) promise.catch(()=>{});
    } catch (_) {}
  }
  const button=document.getElementById("sfxButton");
  function refresh() {
    if (!button) return;
    button.textContent = enabled ? "SFX ON" : "SFX OFF";
    button.setAttribute("aria-label",enabled?"Mute sound effects":"Unmute sound effects");
    button.setAttribute("aria-pressed",String(enabled));
  }
  button?.addEventListener("click",()=>{
    enabled=!enabled;
    if(enabled){unlocked=false;unlock();} else stop();
    try {localStorage.setItem("amuuos:sfx",enabled?"on":"off");} catch (_) {}
    refresh();
  });
  refresh();
  return {play,unlock,stop};
})();
