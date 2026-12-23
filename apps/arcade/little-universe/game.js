"use strict";
const $ = id => document.getElementById(id);
const canvas = $("space");
const ctx = canvas.getContext("2d");
// Draw at 2x resolution so the existing character sprites still read clearly.
ctx.imageSmoothingEnabled = false;
ctx.scale(2, 2);
const W = canvas.width / 2, H = canvas.height / 2;
const charArt = {amu: $("amuSprite"), nalin: $("nalinSprite"), kaboom: $("kaboomSprite")};
const ready = img => img && (img.naturalWidth || img.width) > 0;
const lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const embedded = new URLSearchParams(location.search).get("embedded") === "1";
if (embedded) document.body.classList.add("embedded");
else {
  function fit() {
    document.documentElement.style.setProperty("--standalone-scale", Math.min(1, innerWidth / 850, innerHeight / 520));
  }
  window.addEventListener("resize", fit);
  fit();
}
const mobile = window.matchMedia("(pointer: coarse)").matches;
$("guide").textContent = mobile ? "drag + hold to fly and shoot" : "WASD / arrows to fly · SPACE or hold click to shoot";

const random = (min, max) => min + Math.random() * (max - min);
const clamp = (n, lo, hi) => Math.max(lo, Math.min(n, hi));
const ship = {x: W / 2, y: H - 23, vx: 0, vy: 0, bank: 0};
const keys = new Set();
let pointerDown = false, targetX = null, targetY = null;
let state = "intro", score = 0, spawnWait = 0, fireWait = 0, lastTime = null, elapsed = 0;
let asteroids = [], bullets = [], sparks = [], shockwaves = [];
let shake = 0, hitFlash = 0;
let lives = 3, invulnerable = 0, checkpoint = 0, spawnCount = 0;
let reactions = [], transitionTime = 0, pendingMemory = null;
const MAX_LIVES = 3;
const REACTIONS = ["amuu!!", "AYO!!", "ouchie!", "NOOO!", "hehe :P", "not again!"];
const milestoneHits = [...MEMORIES.map(memory => memory.hit), FINAL_HIT];
const memoryMarks = milestoneHits.map(hit => {
  const mark = document.createElement("span");
  mark.className = "memory-mark";
  mark.title = hit + " asteroids";
  $("memoryMarks").appendChild(mark);
  return mark;
});

// A hand-drawn, low-resolution night sky. Pink nebulae and stars move at
// different speeds, making the galaxy feel like a retro scrolling arcade game.
const nebula = document.createElement("canvas");
nebula.width = W;
nebula.height = H;
const bg = nebula.getContext("2d");
bg.fillStyle = "#06030c";
bg.fillRect(0, 0, W, H);
function glow(x, y, rx, ry, angle, color) {
  bg.save();
  bg.translate(x, y);
  bg.rotate(angle);
  bg.scale(1, ry / rx);
  const gradient = bg.createRadialGradient(0, 0, 0, 0, 0, rx);
  gradient.addColorStop(0, color);
  gradient.addColorStop(.45, "rgba(108,21,103,.22)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  bg.fillStyle = gradient;
  bg.fillRect(-rx, -rx, 2 * rx, 2 * rx);
  bg.restore();
}
glow(193, 79, 238, 38, -.36, "rgba(247,55,160,.36)");
glow(244, 56, 158, 19, -.36, "rgba(246,86,187,.28)");
glow(122, 104, 155, 15, -.36, "rgba(159,39,153,.24)");
glow(339, 5, 68, 30, -.36, "rgba(110,24,128,.24)");
for (let i = 0; i < 1600; i++) {
  const x = random(0, W);
  const y = 116 - (x - 85) * .37 + random(-29, 29) + random(-16, 16);
  if (y < 0 || y > H) continue;
  bg.globalAlpha = random(.025, .19);
  bg.fillStyle = i % 7 === 0 ? "#f7a6dd" : i % 3 === 0 ? "#a04399" : "#ef5eb7";
  const len = i % 11 === 0 ? 3 : 1;
  bg.fillRect(Math.floor(x), Math.floor(y), len, 1);
}
bg.globalAlpha = 1;

const stars = Array.from({length: 92}, () => ({
  x: random(0, W), y: random(0, H), speed: random(5, 32),
  brightness: random(.18, .9), phase: random(0, Math.PI * 2), size: Math.random() > .92 ? 2 : 1
}));
const streaks = Array.from({length: 14}, () => ({
  x: random(0, W), y: random(0, H), speed: random(24, 58), length: random(4, 20),
  brightness: random(.09, .33)
}));
function updateSky(dt) {
  for (const star of stars) {
    star.y += star.speed * dt;
    star.x -= star.speed * dt * .19;
    if (star.y > H + 4) { star.y = -4; star.x = random(0, W); }
    if (star.x < 0) star.x += W;
  }
  for (const streak of streaks) {
    streak.y += streak.speed * dt;
    streak.x -= streak.speed * dt * .32;
    if (streak.y > H + 22 || streak.x < -22) {
      streak.x = random(0, W + 25); streak.y = -22;
    }
  }
}
function drawSky() {
  ctx.drawImage(nebula, 0, 0);
  for (const star of stars) {
    ctx.globalAlpha = star.brightness * (.83 + .17 * Math.sin(elapsed * 2 + star.phase));
    ctx.fillStyle = star.size === 2 ? "#ffe4f5" : "#cfb2d5";
    ctx.fillRect(Math.floor(star.x), Math.floor(star.y), star.size, star.size);
    if (star.size === 2) {
      ctx.fillRect(Math.floor(star.x)-1, Math.floor(star.y)+.5, 4, 1);
      ctx.fillRect(Math.floor(star.x)+.5, Math.floor(star.y)-1, 1, 4);
    }
  }
  for (const streak of streaks) {
    ctx.globalAlpha = streak.brightness;
    ctx.strokeStyle = "#fa86d5";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(streak.x, streak.y);
    ctx.lineTo(streak.x + streak.length * .35, streak.y - streak.length);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function makeRock(final = false) {
  spawnCount++;
  // Introduce one early Nalin cameo, then mix in more familiar little faces.
  const nalin = !final && (spawnCount === 1 || Math.random() < .222);
  const flaming = !final && score >= 3 && asteroids.filter(a => a.flaming).length < 2
    && (spawnCount % 5 === 0 || Math.random() < .16 + score * .002);
  const r = final ? 14 : nalin ? random(12,15) : random(8.5,12.5);
  return {
    x: final ? W / 2 : random(19, W - 19),
    y: final ? 32 : -r - (flaming ? 18 : 3),
    r, vx: final ? 0 : random(flaming ? -13 : -9, flaming ? 13 : 9),
    vy: final ? 9 : flaming ? random(61,79) : random(25,42) + score*.14,
    angle: random(0, Math.PI * 2), spin: random(-1.1, 1.1),
    points: Array.from({length: 9}, (_, i) => ({a: i * Math.PI * 2 / 9, scale: random(.77, 1.06)})),
    final, nalin, flaming, whooshed:false
  };
}
function drawFlame(rock) {
  const {x,y,r,vx} = rock;
  ctx.save();ctx.translate(x,y);
  ctx.rotate(-Math.atan2(vx,rock.vy));
  const flicker = Math.sin(elapsed*25+rock.angle)*4;
  const flame = (color, width, length, alpha) => {
    ctx.globalAlpha=alpha;ctx.fillStyle=color;
    ctx.beginPath();
    ctx.moveTo(-width,0);ctx.lineTo(-width*.8,-r-6);
    ctx.lineTo(-width*.48,-r-length*.72);ctx.lineTo(-width*.2,-r-length*.48);
    ctx.lineTo(0,-r-length-flicker);ctx.lineTo(width*.28,-r-length*.6);
    ctx.lineTo(width*.5,-r-length*.8);ctx.lineTo(width,-r-4);ctx.lineTo(width,0);
    ctx.closePath();ctx.fill();
  };
  flame("#f44954",r*.93,28,.65);
  flame("#ff942f",r*.63,20,.95);
  flame("#fff0a2",r*.33,13,1);
  ctx.restore();
}
function drawRock(rock) {
  const {x, y, r, angle, points, final, flaming, nalin} = rock;
  if (flaming) drawFlame(rock);
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(angle);
  if (final) {
    ctx.shadowColor = "#fe6ad1"; ctx.shadowBlur = 10;
    ctx.strokeStyle = "#ff99df";
  } else ctx.strokeStyle = flaming ? "#ffbc65" : "#ca76b7";
  ctx.fillStyle = final ? "#a84391" : flaming ? "#7d362c" : "#502345";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  points.forEach((p,i) => {
    const xx = Math.round(Math.cos(p.a) * r * p.scale);
    const yy = Math.round(Math.sin(p.a) * r * p.scale);
    i === 0 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy);
  });
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = final ? "#ffb4e5" : flaming ? "#f47c47" : "#a55098";
  ctx.fillRect(-r*.44, -r*.38, r*.35, r*.27);
  ctx.fillRect(r*.2, r*.05, r*.35, r*.19);
  ctx.fillStyle = final ? "#773163" : flaming ? "#592b36" : "#2f183d";
  ctx.fillRect(-r*.5, r*.14, r*.39, r*.32);
  ctx.fillRect(r*.18, -r*.44, r*.24, r*.23);
  ctx.restore();
  // Nalin rides the rock upright even when the asteroid itself rotates.
  if (nalin && ready(charArt.nalin)) {
    const bob = Math.sin(elapsed*5 + angle);
    const size = r*1.82;
    ctx.drawImage(charArt.nalin,x-size/2,y-size*.58+bob,size,size*.92);
  }
  if (final) {
    const pulse = 2 + Math.sin(elapsed * 4)*2;
    ctx.globalAlpha = .45;
    ctx.strokeStyle = "#ff98d7"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x,y,r+5+pulse,0,Math.PI*2); ctx.stroke();
    ctx.globalAlpha = 1;
  }
}
function drawShip(x, y, bank = 0, pilot = true) {
  const bob = lessMotion ? 0 : Math.sin(elapsed*5.2)*1.25;
  ctx.save();ctx.translate(Math.round(x),Math.round(y+bob));ctx.rotate(bank);
  const moving = Math.min(1,Math.hypot(ship.vx,ship.vy)/140);
  const plume = 4 + Math.sin(elapsed*34)*2 + moving*5;
  // Twin sparkling engines; the nose, wings and cockpit stay readable.
  for (const engine of [-7,7]) {
    ctx.fillStyle="#ee6ac5";ctx.fillRect(engine-2,7,4,plume+4);
    ctx.fillStyle="#fef0b9";ctx.fillRect(engine-1,8,2,plume);
  }
  const shape = (color,points) => {
    ctx.fillStyle=color;ctx.beginPath();
    points.forEach(([sx,sy],i)=>i?ctx.lineTo(sx,sy):ctx.moveTo(sx,sy));
    ctx.closePath();ctx.fill();
  };
  shape("#85355e",[[-16,7],[-16,2],[-10,0],[-7,-11],[0,-16],[7,-11],[10,0],[16,2],[16,7],[11,11],[-11,11]]);
  shape("#ee91c5",[[-15,5],[-15,2],[-8,-1],[-6,-12],[0,-16],[6,-12],[8,-1],[15,2],[15,5],[10,9],[-10,9]]);
  shape("#ffe7f2",[[-8,2],[-5,-11],[0,-15],[5,-11],[8,2],[5,7],[-5,7]]);
  // Actual original Amuu artwork, head and shoulders cropped into glass canopy.
  ctx.save();ctx.beginPath();ctx.ellipse(0,-5,9.3,10,0,0,Math.PI*2);ctx.clip();
  ctx.fillStyle="#7c537f";ctx.fillRect(-10,-15,20,21);
  if (pilot && ready(charArt.amu)) {
    ctx.drawImage(charArt.amu,18,2,243,240,-9.5,-15.7,19,19);
  } else {
    ctx.fillStyle="#a9deec";ctx.fillRect(-5,-12,10,12);
  }
  ctx.restore();
  ctx.strokeStyle="#ffe3fa";ctx.lineWidth=.85;ctx.beginPath();ctx.ellipse(0,-5,9.3,10,0,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle="#fff";ctx.globalAlpha=.55;ctx.beginPath();ctx.moveTo(-6,-12);ctx.lineTo(-3,-14);ctx.stroke();ctx.globalAlpha=1;
  ctx.fillStyle="#9c447e";ctx.fillRect(-12,6,4,2);ctx.fillRect(8,6,4,2);
  ctx.fillStyle="#ffdaf0";ctx.fillRect(-14,3,2,2);ctx.fillRect(12,3,2,2);
  ctx.restore();
  if (invulnerable > 0 && state === "playing") {
    ctx.save();ctx.globalAlpha=.55+Math.sin(elapsed*7)*.2;
    ctx.strokeStyle="#aaf4ff";ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(x,y,19,16,0,0,Math.PI*2);ctx.stroke();ctx.restore();
  }
}
function nalinReaction(rock) {
  reactions.push({
    x: rock.x, y: rock.y, age:0, life:1.28,
    spin:random(-3,3), vx:random(-26,26), text:REACTIONS[Math.floor(Math.random()*REACTIONS.length)]
  });
}
function drawReaction(r) {
  const opacity = clamp((r.life-r.age)/.36,0,1), dx=r.x+r.vx*r.age, dy=r.y-r.age*25;
  ctx.save();ctx.globalAlpha=opacity;
  // The existing kaboom sticker flashes on the impact; Nalin tumbles away.
  if (r.age < .45 && ready(charArt.kaboom)) {
    const size = 20+r.age*26;
    ctx.drawImage(charArt.kaboom,r.x-size/2,r.y-size/2,size,size);
  }
  if (ready(charArt.nalin)) {
    ctx.save();ctx.translate(dx,dy);ctx.rotate(r.spin*r.age);ctx.drawImage(charArt.nalin,-10,-9,20,18.4);ctx.restore();
  }
  ctx.font="8px monospace";
  const label=r.text, width=ctx.measureText(label).width+9;
  const bx=clamp(dx-width*.5,2,W-width-2), by=clamp(dy-23,21,H-15);
  ctx.fillStyle="#28162c";ctx.fillRect(bx,by,width,12);
  ctx.strokeStyle="#f5b1d4";ctx.lineWidth=.7;ctx.strokeRect(bx,by,width,12);
  ctx.fillStyle="#ffe6f5";ctx.textAlign="center";ctx.fillText(label,bx+width/2,by+8.5);
  ctx.restore();
}
function burst(x,y, big = false) {
  const count = big ? 58 : 18;
  for (let n = 0; n < count; n++) {
    const a = random(0, Math.PI * 2), velocity = random(12, big?85:48);
    sparks.push({
      x,y,vx:Math.cos(a)*velocity,vy:Math.sin(a)*velocity,
      life:random(.28,big?1.7:.65), maxLife:0, color: ["#fff2fa","#ff7bc9","#d65bc8","#f7b1e6"][n%4],
      size:Math.random() > .78 ? 2 : 1
    });
    sparks[sparks.length-1].maxLife = sparks[sparks.length-1].life;
  }
  shockwaves.push({x,y,r:2,life:big?.8:.36,max:big?.8:.36});
  shake = big ? 0.28 : .12;
}
function clearInput() { pointerDown = false; targetX = null; targetY = null; keys.clear(); }
function updateScore() {
  $("score").textContent = String(score).padStart(2, "0");
  milestoneHits.forEach((hit, i) => memoryMarks[i].classList.toggle("done", score >= hit));
}
function announce(text) { $("announce").textContent = text; }
function updateLives() {
  const hearts = Array.from($("lives").children);
  hearts.forEach((heart,i)=>heart.classList.toggle("lost", i >= lives));
  $("lives").setAttribute("aria-label", lives + (lives === 1 ? " life remaining" : " lives remaining"));
}
function reset(from = 0) {
  // An explicit restart starts from zero. Retry can restore the last memory.
  SoundFX.unlock();
  if (typeof from !== "number") from = 0;
  score = from; checkpoint = from; state = "playing"; lives = MAX_LIVES;
  ship.x = W / 2; ship.y = H - 23; ship.vx=ship.vy=ship.bank=0;
  asteroids = []; bullets = []; sparks = []; shockwaves = []; reactions = [];
  spawnCount=0; spawnWait=.65; fireWait=0; shake=0; hitFlash=0;
  invulnerable=1.5; transitionTime=0; pendingMemory=null;
  clearInput();
  for (const id of ["intro","memory","paused","final","gameover"]) $(id).hidden = true;
  $("hud").hidden = false; $("guide").hidden = false;
  updateScore(); updateLives();
  announce(from ? "Resuming from your last memory with three lives." : "Game started. Destroy 30 asteroids. Three lives.");
  canvas.focus({preventScroll:true});
}
function shoot() {
  SoundFX.play("pew");
  bullets.push({x:ship.x-6, y:ship.y-10, prevY:ship.y-10}, {x:ship.x+6, y:ship.y-10, prevY:ship.y-10});
}
function loseLife(rock) {
  const index=asteroids.indexOf(rock);
  if(index < 0 || state !== "playing") return;
  asteroids.splice(index,1);
  // Grace period prevents one collision or closely overlapping rocks consuming multiple hearts.
  if (invulnerable > 0) {SoundFX.play("kaboom",.3);burst(rock.x,rock.y,false);return;}
  lives--;updateLives();
  SoundFX.play("kaboom",lives===0?1.25:1);
  burst(ship.x,ship.y,lives===0);
  hitFlash=.22; invulnerable=1.65;
  announce(lives ? lives + (lives===1?" life remaining":" lives remaining") : "Ship needs a repair.");
  if (lives===0) {
    state="crashed";clearInput();bullets=[];transitionTime=.65;
    $("guide").hidden=true;
  }
}
function gameOver() {
  state="gameover";
  $("gameoverCopy").textContent = checkpoint>0 ? "your memories are safe! retry from your last memory." : "your ship needs a little repair ♡";
  $("retryButton").textContent = checkpoint>0 ? "retry from last memory ♡" : "try again ♡";
  $("freshStartButton").hidden = checkpoint===0;
  $("gameover").hidden=false;
  $("retryButton").focus({preventScroll:true});
}
function unlockMemory(memory) {
  state = "memory";
  clearInput();
  bullets = [];
  $("memoryPhoto").src = memory.photo;
  $("memoryPhoto").alt = memory.title;
  $("memoryTitle").textContent = memory.title;
  $("memoryCaption").textContent = memory.caption;
  $("memoryNumber").textContent = String(MEMORIES.indexOf(memory)+1) + "/" + MEMORIES.length;
  $("memory").hidden = false;
  $("guide").hidden = true;
  announce("Memory unlocked: " + memory.title);
  $("continueButton").focus({preventScroll:true});
}
function continueJourney() {
  if (state !== "memory") return;
  $("memory").hidden = true; $("guide").hidden = false;
  state = "playing"; checkpoint = score; fireWait = 0; spawnWait = .65; clearInput();
  // Give the player breathing room when returning from the photograph.
  asteroids=[];bullets=[];invulnerable=Math.max(invulnerable,1.4);
  canvas.focus({preventScroll:true});
}
function pauseGame() {
  if (state !== "playing") return;
  state = "paused"; clearInput(); SoundFX.stop();
  $("paused").hidden = false; $("guide").hidden = true;
  $("resumeButton").focus({preventScroll:true});
}
function resumeGame() {
  if (state !== "paused") return;
  state = "playing"; clearInput();
  $("paused").hidden = true; $("guide").hidden = false;
  canvas.focus({preventScroll:true});
}
function finalReveal(rock) {
  state = "final"; clearInput();
  bullets = []; asteroids = [];
  $("hud").hidden = true; $("guide").hidden = true;
  const days = birthdayRemaining().daysToGo;
  $("finalText").textContent = days > 0 ? days + (days === 1 ? " day to go" : " days to go") : "happy birthday, amuu!";
  $("reveal").style.setProperty("--hit-x", (rock.x / W * 100) + "%");
  $("reveal").style.setProperty("--hit-y", (rock.y / H * 100) + "%");
  $("final").hidden = false;
  announce($("finalText").textContent);
}
function destroyRock(rock) {
  const index = asteroids.indexOf(rock);
  if (index === -1 || state !== "playing") return;
  asteroids.splice(index, 1);
  score++; updateScore();
  SoundFX.play("kaboom",score===FINAL_HIT?1.45:rock.nalin?1.0:.85);
  burst(rock.x, rock.y, score === FINAL_HIT);
  if (rock.nalin) nalinReaction(rock);
  if (score === FINAL_HIT) { finalReveal(rock); return; }
  const memory = MEMORIES.find(item => item.hit === score);
  if (memory) {
    // Let the explosion/cameo play before the photograph covers it.
    state="memoryPending";pendingMemory=memory;transitionTime=rock.nalin ? .85 : .25;
    clearInput();bullets=[];return;
  }
  if (score === FINAL_HIT - 1) {
    // A single, identifiable final asteroid. No other targets can steal the reveal.
    asteroids = [makeRock(true)]; bullets = [];
    announce("One last asteroid!");
  }
}
function updateGame(dt) {
  if(state==="memoryPending" || state==="crashed") {
    transitionTime-=dt;
    if(transitionTime<=0) {
      if(state==="memoryPending") {const memory=pendingMemory;pendingMemory=null;unlockMemory(memory);}
      else gameOver();
    }
    return;
  }
  if (state !== "playing") return;
  invulnerable = Math.max(0,invulnerable-dt);
  const directionX = (keys.has("ArrowRight") || keys.has("KeyD") ? 1 : 0) - (keys.has("ArrowLeft") || keys.has("KeyA") ? 1 : 0);
  const directionY = (keys.has("ArrowDown") || keys.has("KeyS") ? 1 : 0) - (keys.has("ArrowUp") || keys.has("KeyW") ? 1 : 0);
  let desiredX=0, desiredY=0;
  if(directionX||directionY) {
    const length=Math.hypot(directionX,directionY);
    desiredX=directionX/length*158;desiredY=directionY/length*158;
    targetX=targetY=null;
  } else {
    if(targetX!==null) desiredX=clamp((targetX-ship.x)*10,-230,230);
    if(targetY!==null) desiredY=clamp((targetY-ship.y)*10,-210,210);
  }
  const response=Math.min(1,dt*13);
  ship.vx+=(desiredX-ship.vx)*response;ship.vy+=(desiredY-ship.vy)*response;
  ship.x=clamp(ship.x+ship.vx*dt,18,W-18);
  ship.y=clamp(ship.y+ship.vy*dt,66,H-23);
  ship.bank+=(clamp(ship.vx/520,-.27,.27)-ship.bank)*Math.min(1,dt*9);
  fireWait-=dt;
  if ((pointerDown || keys.has("Space")) && fireWait <= 0) {
    shoot(); fireWait = .14;
  }
  if (score < FINAL_HIT - 1) {
    spawnWait -= dt;
    if (spawnWait <= 0 && asteroids.length < 8) {
      asteroids.push(makeRock());
      spawnWait = random(.83,1.2) - Math.min(.2,score*.005);
    }
  }
  for (const rock of asteroids) {
    rock.y += rock.vy * dt;
    if (!rock.final && !rock.whooshed && rock.y+rock.r>=0) {
      rock.whooshed=true;
      SoundFX.play("whoosh",rock.flaming?1:.48);
    }
    rock.x += rock.vx * dt;
    if (rock.x < rock.r || rock.x > W-rock.r) rock.vx = -rock.vx;
    rock.x = clamp(rock.x,rock.r,W-rock.r);
    if (rock.final && rock.y > 78) rock.vy = 0;
    rock.angle += rock.spin * dt;
  }
  asteroids = asteroids.filter(rock => rock.y - rock.r < H+5);
  // Resolve bullets first: a well-timed shot can save the ship from a collision.
  for (let i=bullets.length-1; i>=0; i--) {
    const bullet=bullets[i];
    bullet.prevY=bullet.y;bullet.y-=244*dt;
    const rock=asteroids.find(rock=>{
      const yy=clamp(rock.y,bullet.y,bullet.prevY);
      return Math.hypot(bullet.x-rock.x,yy-rock.y)<=rock.r+2.5;
    });
    if(rock) {
      bullets.splice(i,1);destroyRock(rock);
      if(state!=="playing" || score===FINAL_HIT-1) break;
    } else if(bullet.y<-6) bullets.splice(i,1);
  }
  if (state !== "playing") return;
  for (const rock of [...asteroids]) {
    const dx=(rock.x-ship.x)/(rock.r+12),dy=(rock.y-ship.y)/(rock.r+10);
    if (!rock.final && dx*dx+dy*dy < 1) loseLife(rock);
    if(state!=="playing") break;
  }
}
function updateEffects(dt) {
  for (const reaction of reactions) reaction.age += dt;
  reactions=reactions.filter(reaction=>reaction.age<reaction.life);
  for (const particle of sparks) {
    particle.x += particle.vx * dt; particle.y += particle.vy*dt; particle.life -= dt;
  }
  sparks = sparks.filter(particle => particle.life > 0);
  for (const wave of shockwaves) { wave.r += dt * 58; wave.life -= dt; }
  shockwaves = shockwaves.filter(wave => wave.life > 0);
  shake = Math.max(0,shake-dt); hitFlash = Math.max(0,hitFlash-dt);
}
function draw() {
  drawSky();
  ctx.save();
  if (shake > 0 && !lessMotion) ctx.translate(Math.round(random(-1,1)),Math.round(random(-1,1)));
  if (state === "intro") {
    drawShip(W*.15, H*.7, Math.sin(elapsed)*.12);
    const introRock = {x:W*.85,y:H*.3,r:13,angle:elapsed*.2,points: Array.from({length:9},(_,i)=>({a:i*Math.PI*2/9,scale:.90+Math.sin(i*4)*.12}))};
    drawRock(introRock);
  } else {
    for (const rock of asteroids) drawRock(rock);
    ctx.fillStyle = "#ff9cde";
    for (const bullet of bullets) {
      ctx.fillRect(Math.round(bullet.x),Math.round(bullet.y),1,5);
      ctx.fillStyle = "#fff3fa";ctx.fillRect(Math.round(bullet.x),Math.round(bullet.y),1,2);
      ctx.fillStyle = "#ff9cde";
    }
    if (!["final","crashed","gameover"].includes(state)) drawShip(ship.x,ship.y,ship.bank);
  }
  for (const particle of sparks) {
    ctx.globalAlpha = Math.max(0,particle.life/particle.maxLife);
    ctx.fillStyle = particle.color;
    ctx.fillRect(Math.round(particle.x),Math.round(particle.y),particle.size,particle.size);
  }
  for (const wave of shockwaves) {
    ctx.globalAlpha = wave.life/wave.max*.85;
    ctx.strokeStyle = "#ff9ddd"; ctx.lineWidth=1;
    ctx.beginPath(); ctx.arc(wave.x,wave.y,wave.r,0,Math.PI*2);ctx.stroke();
  }
  ctx.globalAlpha=1;
  for(const reaction of reactions) drawReaction(reaction);
  ctx.restore();
  if (hitFlash > 0) {
    ctx.globalAlpha = hitFlash * .8; ctx.fillStyle="#fc72be";ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;
  }
}
function frame(time) {
  const dt = lastTime === null ? 0 : Math.min((time-lastTime)/1000,.05);
  lastTime = time; elapsed += dt;
  updateSky(dt); updateGame(dt); updateEffects(dt); draw();
  requestAnimationFrame(frame);
}
function pointerPosition(event) {
  const rect = canvas.getBoundingClientRect();
  targetX = clamp((event.clientX-rect.left) / rect.width * W, 18, W-18);
  targetY = clamp((event.clientY-rect.top) / rect.height * H, 66, H-23);
}
canvas.addEventListener("pointerdown", event => {
  if (state !== "playing") return;
  event.preventDefault();
  canvas.focus({preventScroll:true});
  pointerDown = true; pointerPosition(event);
  try { canvas.setPointerCapture(event.pointerId); } catch (_) {}
  if (fireWait <= 0) {
    // The first shot should happen immediately on a deliberate press.
    shoot(); fireWait = .14;
  }
});
canvas.addEventListener("pointermove", event => {
  if (state === "playing" && (event.pointerType === "mouse" || pointerDown)) pointerPosition(event);
});
function releasePointer() { pointerDown = false; }
canvas.addEventListener("pointerup", releasePointer);
canvas.addEventListener("pointercancel", releasePointer);
canvas.addEventListener("lostpointercapture", releasePointer);
window.addEventListener("blur",clearInput);
window.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    if (embedded) { event.preventDefault(); parent.postMessage("amuuos:back","*"); }
    else if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
    return;
  }
  if (state !== "playing") return;
  if (["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","KeyW","KeyA","KeyS","KeyD","Space"].includes(event.code)) {
    event.preventDefault(); keys.add(event.code);
  }
  if (event.code === "KeyP") pauseGame();
});
window.addEventListener("keyup", event => keys.delete(event.code));
$("startButton").addEventListener("click",reset);
$("continueButton").addEventListener("click",continueJourney);
$("pauseButton").addEventListener("click",pauseGame);
$("resumeButton").addEventListener("click",resumeGame);
$("restartButton").addEventListener("click",reset);
$("replayButton").addEventListener("click",reset);
$("retryButton").addEventListener("click",()=>reset(checkpoint));
$("freshStartButton").addEventListener("click",()=>reset(0));
requestAnimationFrame(frame);
