// The desktop owns its music preference. The adventure only plays its own
// soundtrack when the desktop grants it. No two music tracks play together.
const AdventureAudio = (() => {
  const embedded=new URLSearchParams(location.search).get("embedded")==="1";
  let enabled=true, sfx=true, started=false, suspended=false, theme="trail", playing=null, available=true;
  try {enabled=localStorage.getItem("amuuos:music")!=="off";sfx=localStorage.getItem("amuuos:sfx")!=="off";}catch(_){}
  const tracks={dance:new Audio("assets/audio/dance.mp3"),trail:new Audio("assets/audio/trail.mp3"),summit:new Audio("assets/audio/summit.mp3")};
  for(const track of Object.values(tracks)){track.loop=true;track.volume=.68;track.preload="none";}
  const effects={
    jump:new Audio("../little-universe/assets/sfx/whoosh.wav"),
    hit:new Audio("../little-universe/assets/sfx/kaboom.wav"),
    pickup:new Audio("../little-universe/assets/sfx/pew.wav")
  };
  effects.jump.volume=.10;effects.hit.volume=.17;effects.pickup.volume=.10;
  function sync(){
    if(!available||!enabled||!started||suspended){playing?.pause();return;}
    const target=tracks[theme];if(playing!==target){playing?.pause();playing=target;}
    if(target.paused)target.play().catch(()=>{});
  }
  function setTheme(next){theme=next;sync();}
  function start(){started=true;suspended=false;sync();}
  function pause(){suspended=true;playing?.pause();}
  function resume(){suspended=false;if(started)sync();}
  function stop(){for(const a of Object.values(tracks)){a.pause();try{a.currentTime=0;}catch(_){}}playing=null;started=false;suspended=false;}
  function play(kind){if(!sfx||!effects[kind])return;try{const a=effects[kind];a.currentTime=0;a.play().catch(()=>{});}catch(_){}}
  function refresh(){const b=document.getElementById("soundButton");b.textContent=sfx?"SFX ON":"SFX OFF";b.setAttribute("aria-pressed",String(sfx));}
  document.getElementById("soundButton").addEventListener("click",()=>{sfx=!sfx;try{localStorage.setItem("amuuos:sfx",sfx?"on":"off");}catch(_){}refresh();});
  addEventListener("message",e=>{if(e.source!==parent||e.data?.type!=="amuuos:adventure-music")return;enabled=!!e.data.enabled;sync();});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)playing?.pause();else sync();});
  addEventListener("pagehide",stop);
  if(embedded)parent.postMessage({type:"amuuos:adventure-ready"},"*");
  refresh();
  return {clock:()=>enabled&&playing&&!playing.paused?playing.currentTime:null,rewind:()=>{tracks.dance.currentTime=0},start,setTheme,pause,resume,stop,play,sync};
})();
