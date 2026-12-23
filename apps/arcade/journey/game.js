const $=id=>document.getElementById(id),ui=$('ui'),g=document.querySelector('canvas').getContext('2d'),A=AdventureAudio;
// Use two samples per terrain pixel. Smooth only while scaling source art.
// The finished canvas keeps its fine pixel grid on Retina screens.
g.scale(g.canvas.width/376,g.canvas.height/174);
g.imageSmoothingEnabled=true;
g.imageSmoothingQuality='high';
const load=n=>{let i=new Image;i.src=spriteSource('assets/'+n+'.png');return i},avi=load('avi');
let me=load('meow');
// Draw the detailed idle frame through the existing transparent silhouette.
// Using source-atop keeps the speckled GIF background off the mountain.
const idle=new Image();
idle.src=spriteSource('../whack-a-nalin/assets/amu_idle.gif');
Promise.all([idle.decode(),me.decode()]).then(()=>{
 const sprite=document.createElement('canvas');
 sprite.width=272;sprite.height=532;
 const ctx=sprite.getContext('2d');
 ctx.drawImage(me,0,0,272,532);
 ctx.globalCompositeOperation='source-atop';
 ctx.drawImage(idle,0,2,247,487,0,0,272,532);
 me=sprite;
}).catch(()=>{}); // The smaller transparent sprite also works offline.

const fit=()=>document.documentElement.style.setProperty('--scale',window===parent?Math.min(innerWidth/850,innerHeight/520):1);
onresize=fit;fit();
const names=['Blue bottle duty','Curtain call','Gravity, again','Last dance before dark','1:07 AM'];
const palettes=[['#486293','#ffbcaa','#fff0ba','#a686a3','#645988','#354c63','#608b72'],['#598ace','#f8d6b0','#fff6c4','#9fa0c8','#796c9e','#47426c','#759e83'],['#6690ba','#ffcfb2','#fff4c2','#a993b4','#707aa7','#3e537e','#909c96'],['#522b71','#ff9376','#ffdb96','#ac557c','#713f78','#412957','#be7680'],['#100f38','#65549b','#fff7d8','#534680','#363369','#231e48','#49436c']];
const sin=Math.sin,cos=Math.cos,R=Math.round,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
function poly(c,...pts){g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(R(x),R(y)):g.moveTo(R(x),R(y)));g.closePath();g.fill()}
function dot(x,y,r,c){for(let j=-r;j<=r;j++){let a=R(Math.sqrt(r*r-j*j));rect(x-a,y+j,2*a+1,1,c)}}
function label(s,x,y,c='#fff1be',size=9){g.font=size+'px VCR,monospace';g.textAlign='center';g.fillStyle='#26172e';g.fillText(s,x+1,y+1);g.fillStyle=c;g.fillText(s,x,y)}
function star(x,y,c){rect(x-2,y,5,1,c);rect(x,y-2,1,5,c)}
let scene=0,mode='',t=0,age=0,paused=false,restore,dist=0,y=0,v=0,jumps=0,falls=0,n=0,combo=0,best=0,score=0,notes=[],feedback='',flash=0,burst=[],outfit=0,prop=0,callBack='',sip=-Infinity,done=0,shield=0;
const saveKey='amuuos:avii-107-v1';
try{done=clamp(+localStorage.getItem(saveKey)||0,0,5)}catch{}
function save(i){done=Math.max(i,done);try{localStorage.setItem(saveKey,done)}catch{}}
const btn=(s,f,cls='')=>{let b=document.createElement('button');b.textContent=s;b.className=cls;b.onclick=e=>{e.stopPropagation();if(!paused)f()};return b};
function area(cls,html=''){let a=document.createElement('div');a.className=cls;a.innerHTML=html;ui.append(a);return a}
function set(m){mode=m;ui.className='scene-'+m;age=0;ui.replaceChildren();flash=0;burst=[];ui.onclick=null}
function buttons(a,list){for(let [s,f] of list)a.append(btn(s,f))}
function dialog(who,text,...choices){set('talk');let a=area('box','<b>'+who+'</b><p>'+text+'</p>');buttons(a,choices)}
function say(who,text,f){dialog(who,text,['next  ›',f])}
function panel(title,text,...choices){set('panel');let a=area('panel','<h2>'+title+'</h2><p>'+text+'</p>');buttons(a,choices)}
function sparks(x=188,h=80){for(let i=0;i<35;i++)burst.push([x,h,Math.random()*150-75,-Math.random()*115,1+Math.random(),['#ffd381','#ff9fce','#9cffff'][i%3]])}
function notice(s){feedback=s;flash=1}
function title(){scene=0;set('title');A.stop();let a=area('title','<h1>1:07 AM</h1><p>a journey with avii</p>');a.append(btn('start hiking ▶',()=>travel(0)));if(done)a.append(btn('memories',album,'dark'));area('flag','MEOW × AVII')}
function album(){
 const atCamp=mode==='camp';
 const entries=names.slice(0,Math.min(5,done+1)).map((s,i)=>[s,()=>travel(i)]);
 if(done===5)entries.push(['Avii’s letter',()=>{
  scene=4;A.setTheme('summit');A.start();letter(0)
 }]);
 panel('The trail so far','Pick a memory to play again.',...entries,[atCamp?'back to camp':'back',atCamp?camp:title])
}
function travel(i){scene=i;outfit=prop=0;save(i);set('walk');A.setTheme(i===4?'summit':'trail');A.start();area('flag',['06:30 · trailhead','11:20 · the old amphitheatre','15:43 · the ridge','18:04 · sunset terrace','01:07 · the summit'][i]);area('bar').append(btn('skip stroll ›',arrive,'dark'))}
function arrive(){[
()=>say('avii','MEOW. is that the same blue bottle from fourth grade??',()=>say('amuu','lower your voice. my child is sleeping.',cap)),
theatreIntro,
()=>say('avii','meow. why are you walking like a tiny penguin?',()=>panel('One step at a time','Hold → or D to climb. Release to stand still. On steep ground, take short steps or hold the opposite arrow to lean back. Keep the marker inside the balance bar.', ['let’s trek',run])),
()=>say('amuu','wait. do you hear that?',()=>say('avii','we have a sunset and a dance floor. you know the rules.',danceReady)),
()=>say('avii','meow',()=>say('avii','i have tea.',chat))
][scene]()}
function finish(s){save(scene+1);A.play('pickup');panel(names[scene],s,[scene===3?'climb to the summit ›':'keep hiking ›',()=>travel(scene+1)]);sparks()}
function hot(x,h,s,f){let b=btn(s,f,'hot');b.style.left=x*2+'px';b.style.top=h*2+'px';ui.append(b);return b}
const arrows=['←','↓','↑','→'];
function danceReady(){panel('Just one song','Hit each arrow as it meets the gold line. Use the arrow keys or tap the four pads. Start slow. Epic mode kicks in at the halfway mark.', ['dance! ♫',dance])}
function dance(){set('dance');A.rewind();A.setTheme('dance');A.start();notes=[];combo=best=score=0;let pattern=[0,3,1,2,3,0,2,1,0,2,3,1,3,2,1,0];for(let i=0;i<56;i++){if(i<28&&i%2)continue;notes.push({at:1.98+i*.5,l:pattern[i%16]});if(i>35&&i%4===2)notes.push({at:2.23+i*.5,l:pattern[(i+1)%16]})}
let a=area('pad');arrows.forEach((s,i)=>a.append(btn(s,()=>hit(i))))}
function hit(i){let note=notes.find(q=>!q.hit&&q.l===i&&Math.abs(q.at-age)<.23);if(!note){combo=0;return notice('miss')};let e=Math.abs(note.at-age);note.hit=true;score+=e<.09?100:e<.16?80:55;best=Math.max(best,++combo);notice(e<.09?'perfect!':e<.16?'great!':'good!');flash=.32;if(combo%6===0)sparks(278,75)}
function rhythm(){let a=A.clock();if(a!==null&&a>0&&a>=age-.5)age=a;for(let q of notes)if(!q.hit&&q.at<age-.23){q.hit=true;combo=0;notice('miss');flash=.25}
if(age>=31){A.setTheme('trail');save(4);let f=score/notes.length;panel('Grade '+(f>=90?'S':f>=75?'A':f>=50?'B':'C'),score+' points · best combo ×'+best+'<br>One last dance before the stars come out.', ['encore',dance],['head to camp',()=>travel(4)]);sparks()}}
// Summit conversation. A and B share the reveal, C stays on the birthday call.
function chat(){
 dialog('amuu','',['BRO SPILL',()=>tea(0)],['is it who i think it is?',()=>tea(1)],['avishi it is 1 am',()=>tea(2)])
}
function tea(i){
 callBack=['i knew you’d pick up.','you knew before i even said a name.','and yet here you are, still listening.'][i];
 const react=()=>say('amuu','WHAT WAO',()=>
  say('avii','han legit and kisi ne unke pure GC ka screenshot leak krdiya💀',teaChoices));
 if(i===0)return say('avii','sun, yeh drama batana zaruri hai',()=>
  say('avii','aaj canteen mein kisi ne pura movie scene create krdiya over literally ek samosa',react));
 if(i===1)return say('avii','even better. the entire group chat knows now.',react);
 say('avii','1:07, actually. birthday o’clock. make a wish.',teaChoices)
}
function teaChoices(){
 dialog('amuu','',
  ['wait, start from the beginning',()=>say('avii','how far back? fourth grade?',remember)],
  ['pass me the chai first',()=>{sip=t;say('avii','careful. we both know your history with beverages.',remember)}])
}
function remember(){
 dialog('avii',callBack+' remember when we were romeo and juliet?',
  ['obviously, romeo',()=>birthday('still my favourite co-star.')],
  ['we should do it again',()=>birthday('fine. but the bottle gets its own dressing room.')])
}
function birthday(s){say('avii',s,()=>letter(0))}

// Avii's final file, with the original paragraph breaks.
const pages=[
 ["Happy Birthday, Meow. ❤️",
  "From our Romeo and Juliet era to all the dancing, falling, laughing and gossiping — I wouldn't trade any of it.",
  "You're genuinely one of the most fun, sweetest, cutest people I've ever met. And somewhere along the way, you became my home."],
 ["I hope life gives you a million reasons to laugh, dance, be ridiculously happy and feel loved.",
  "Thank you for being my Juliet. I love you. Happy Birthday. ❤️"]
];
function letter(page){
 set('letter');
 const note=area('letter');
 note.setAttribute('aria-live','polite');
 note.innerHTML='<h2>HOME — A STORY ABOUT MEOW &amp; ROMEO.</h2>'+
  pages[page].map(line=>'<p>'+line+'</p>').join('')+
  (page?'<strong>HAPPY BIRTHDAY, JULIET. ❤️</strong>':'');
 const nav=document.createElement('div');nav.className='paper-nav';
 nav.innerHTML='<span>avii &nbsp;·&nbsp; '+(page+1)+' / 2</span>';
 if(page)nav.append(btn('‹ back',()=>letter(0),'dark'));
 nav.append(btn(page?'back to camp ♡':'next  ›',page?camp:()=>letter(1)));
 note.append(nav)
}
const meteorFace=load('nalin');
let meteorAt=Infinity,flight=0,altitude=0,descent=0;
function scheduleMeteor(first=false){
 meteorAt=t+(first?4+Math.random()*6:19+Math.random()*21);
 flight=5.2+Math.random()*1.4;
 altitude=11+Math.random()*5;
 descent=20+Math.random()*7;
}
function chaiCups(){
 const f=clamp((t-sip)/1.35,0,1),lift=sin(pi*f)**2;
 for(let side of [-1,1]){
  // Handles face the girls. The little mugs rise toward their faces.
  const x=188+side*(35+13*lift),h=108-17*lift;
  g.save();g.translate(R(x),R(h));g.scale(-side,1);g.rotate(-.15*lift);
  rect(-8,-2,4,5,'#522846');rect(-7,-1,3,3,'#f3a874');rect(-6,0,2,1,'#5a2941');
  rect(-5,-4,11,8,'#482741');rect(-4,4,9,1,'#542744');
  rect(-4,-3,9,6,side<0?'#ff9c8c':'#75c9d5');rect(-3,3,7,1,side<0?'#c86166':'#4183a6');
  rect(-5,-4,11,2,'#ffe1ab');rect(-4,-4,9,1,'#995339');
  rect(0,-1,2,2,'#fff0c0');rect(-1,-1,1,1,'#fff0c0');rect(2,-1,1,1,'#fff0c0');
  for(let i=0;i<9;i++)rect(-2+sin(t*4-i*.7+side)*1.5,-6-i,1.5,1,i<5?'#fff1deab':'#ffeacc55');
  g.restore()
 }
}
function sipChai(){sip=t}
// Use game time rather than wall timers, so pause and replay stay in sync.
// The clue is an HTML overlay and never becomes part of a saved postcard.
let moon, hintAt=Infinity;
function moonCue(){
 if(t<hintAt)return;
 if(t>=hintAt+3){
  moon.className='hit moon';
  hintAt=t+17+Math.random()*9;
 }else if(t>=meteorAt-.25&&t<meteorAt+flight){
  moon.className='hit moon';hintAt=meteorAt+flight+2;
 }else if(moon.className!=='hit moon hint'){
  if(meteorAt-t<3.25){hintAt=meteorAt+flight+2;return}
  moon.className='hit moon hint'
 }
}
function moonTap(){
 moon.className='hit moon';hintAt=t+32+Math.random()*9;
 Vista.makeWish()
}
function camp(){
 save(5);set('camp');scheduleMeteor(true);
 area('flag','1:07 AM  ·  birthday o’clock');
 buttons(area('bar'),[['sip chai',sipChai],['talk again',chat],['memories',album],['save postcard',Postcard.save]]);
 ui.onclick=e=>{
  if(e.target!==ui||paused)return;
  sparks(e.offsetX/2,e.offsetY/2)
 };
 hintAt=t+.7;
 moon=btn('',moonTap,'hit moon');
 moon.setAttribute('aria-label','Make a wish on the moon');
 ui.firstChild.after(moon)
}
// A silent shooting star, drawn behind the ridgeline on the camp clock.
function distantMeteor(){
 const f=(t-meteorAt)/flight;
 if(f<0)return;
 if(f>=1){scheduleMeteor();return}
 if(!meteorFace.width)return;
 const x=390-430*f,y=altitude+descent*f;
 g.save();g.translate(x,y);
 for(let i=30;i>0;i--){
  g.globalAlpha=.76*(1-i/31);
  rect(i,-i*descent/430-1,2,2,i<12?'#ffe5ac':'#ffadc4');
  if(i%7===0)rect(i,-i*descent/430+sin(i+t*5)*3,1,1,'#ffedc2')
 }
 g.globalAlpha=.85;dot(0,0,8,'#ffcc8040');dot(0,0,6,'#ffdc98');
 g.drawImage(meteorFace,-6,-5.5,12,11);
 g.restore()
}
function distantGreeting(){
 const f=(t-meteorAt)/flight;
 if(f<.26||f>.79||!meteorFace.width)return;
 g.save();g.translate(390-430*f,altitude+descent*f);
 const glow=ease((f-.26)/.07)*ease((.79-f)/.08);
 if(glow>0){
  g.globalAlpha=.9*glow;
  label('hiii amuu',34,9,'#fff1ce',7)
 }
 g.restore()
}
function pause(){move=back=false;if(paused){paused=false;ui.replaceChildren(...restore);$('pause').textContent='Ⅱ';A.resume();return}paused=true;A.pause();restore=[...ui.childNodes];ui.replaceChildren();$('pause').textContent='▶';let a=area('panel','<h2>Taking a breather</h2>');for(let [s,f] of [['resume',()=>{}],['restart scene',()=>travel(scene)],['title',title]]){let b=document.createElement('button');b.textContent=s;b.onclick=e=>{e.stopPropagation();pause();f()};a.append(b)}}
$('pause').onclick=pause;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused&&['dance','run','pour','bumps','bow'].includes(mode))pause()})
onkeydown=e=>{if(e.repeat)return;if(e.key==='Escape'){e.preventDefault();pause();return}if(paused||e.altKey||e.ctrlKey||e.metaKey)return;
 if(mode==='camp'&&e.key.toLowerCase()==='p'){Postcard.save();return}
 if(mode==='talk'&&ui.lastChild.querySelectorAll('button').length===1&&
    (e.code==='Space'||e.key==='Enter')&&e.target.tagName!=='BUTTON'){
  e.preventDefault();ui.lastChild.querySelector('button').click();return
 }
 let k=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'].indexOf(e.key);if(mode==='dance'&&k>=0){e.preventDefault();hit(k)}else if(e.code==='Space'&&mode==='bumps'){e.preventDefault();steady()}}
function sky(){Vista.sky()}
function person(img,x,base,h,step=0,lean=0,sit=false){
if(!img.width)return;let w=h*img.width/img.height;
g.save();g.translate(R(x),R(base));g.rotate(lean+(img===avi?-.067:.028));let bob=R(sin(t*3+x*.01)*.8-Math.abs(sin(step))*2);
if(sit){g.drawImage(img,0,0,img.width,img.height*.68,-w/2,-h*.68+bob,w,h*.68);for(let k of [-1,1]){let foot=sin(t*2+x+k)*1.3,dx=k*6;
 rect(dx-5,-4,11,15+foot,'#231c2c');rect(dx-4,0,2,8+foot,'#3a2c3d');
 rect(dx-5,8+foot,11,5,'#171625');rect(dx-4+k,10+foot,10,4,'#ede0d8');
 rect(dx-4+k,10+foot,7,1,'#b9a9bb');rect(dx-4+k,13+foot,10,1,'#7b6577')}}
else g.drawImage(img,-w/2,-h+bob,w,h-bob);
g.restore()}
function bottle(x,h,s,wobble=0){g.save();g.translate(x,h);g.rotate(wobble);g.scale(s,s);rect(-12,-37,24,37,'#202d60');rect(-10,-36,20,34,'#78d6ef');rect(-7,-40,14,5,'#79b6ef');if(mode!=='cap')rect(-9,-43,18,5,'#2065b2');let a=mode==='pour'?fill():.76;rect(-10,-2-32*a,20,32*a,'#327bcc');rect(-8,-33,2,27,'#dcfaff94');for(let k of [-5,4])rect(k,-21,2,3,'#291732');rect(-2,-16,4,1,'#39223e');if(mode==='pour'){
rect(-10,-29,20,8,'#81fa8a77');rect(-13,-29,26,1,'#b7ff96');rect(-13,-22,26,1,'#b7ff96');rect(-13,-26,26,1,'#ffffff');
}g.restore()}
function draw(){
if(mode==='walk'){travelView();return}
if(mode==='run'){trekView();return}
if(mode==='cap'){forest();return}
if(scene===1){stageView();effects();return}
if(mode==='title'){
 mountain(110);Vista.titleLedge();hike(me,261,132,82,0,false);hike(avi,325,132,82,0,false);return
}
sky();let walk=mode==='walk',run=mode==='run',dance=mode==='dance',night=scene===4&&!walk;
let h=walk||run?49:mode==='title'?85:night?72:68;
let x=walk?64+age*56:run?82:mode==='title'?265:dance?253:night?135:scene===0?88:143;
let z=walk?x-38:run?45:mode==='title'?322:dance?323:night?241:scene===0?285:233;
if(night)bottle(96,134,.47);
let beat=dance?sin(age*Math.PI*2):0,step=run||walk?t*10:0,base=night?118:136;
if(dance)disco();else {person(me,x,base-(run?y:0)-beat*4,h,step,beat*.14+(mode==='applause'?.17:0),night);
person(avi,z,base+beat*4,h,step+Math.PI,-beat*.14-(mode==='applause'?.17:0),night);}
if(night)chaiCups();
if(mode==='camp'){moonCue();distantGreeting()}
if(mode==='camp'&&t-sip>=0&&t-sip<1.1)label('cheers!',188,81,'#ffe1aa',8)
if(scene===0&&!walk&&mode!=='title'){rect(130,128,116,9,'#ad674c');bottle(188,128,1.95,mode==='bumps'&&age>1?sin(age*19)*.21:0)}
if(mode==='scrub')mud();
if(mode==='pour'){rect(212,77,11,1,'white');rect(222,71,43,13,'#182d37');label('STOP',243,81,'#dbffae',9)}
if(dance){rect(14,0,143,174,'#231731dc');rect(14,129,143,3,'#ffe098');for(let i=0;i<4;i++)rect(15+i*35,0,1,130,'#fff6dc30');for(let q of notes){let b=130+(age-q.at)*(age<14?63:63+25*clamp((age-14)/2,0,1));if(!q.hit&&b>-7&&b<150){rect(21+q.l*35,b-10,24,20,['#f69abc','#68bacc','#ac82c4','#d69762'][q.l]);label(arrows[q.l],33+q.l*35,b+5,'white',16)}}rect(201,25,143,20,'#281331de');label('x'+combo+'   '+score,273,39,'#ffe29d',13);if(age>=15.9)label('EPIC MODE',266,157,'#ffeb88',13)}
if(flash>0)label(feedback,dance?278:188,dance?57:40,'#fff1b3',dance?13:10);
for(let a of burst)rect(a[0],a[1],2,3,a[5]);
}
let last=0;
function frame(ms){let dt=Math.min(.05,(ms-last)/1000);last=ms;if(!paused){age+=dt;t+=dt;flash-=dt;if(mode==='walk'&&age>8.6)arrive();if(mode==='applause'&&age>2.25)finish('Romeo and Juliet, together on stage again. A standing ovation from every tree on the mountain.');if(mode==='run')running(dt);if(mode==='dance')rhythm();if(mode==='bumps'&&age>2.6){age=0;notice('oops! catch the next one')};for(let a of burst){a[0]+=a[2]*dt;a[1]+=a[3]*dt;a[3]+=175*dt;a[4]-=dt}burst=burst.filter(a=>a[4]>0);draw()}requestAnimationFrame(frame)}


const nalin=new Image(),pi=Math.PI;
nalin.src=spriteSource('../whack-a-nalin/assets/nalin_happy.gif');
function linePath(pts,c,width=1){g.strokeStyle=c;g.lineWidth=width;g.lineJoin='round';g.beginPath();pts.forEach(([x,h],i)=>i?g.lineTo(R(x),R(h)):g.moveTo(R(x),R(h)));g.stroke()}
function oval(x,h,w,r,c){g.fillStyle=c;g.beginPath();g.ellipse(x,h,w,r,0,0,2*pi);g.fill()}
function effects(){for(let a of burst)rect(a[0],a[1],2,3,a[5]);if(flash>0)label(feedback,188,37,'#ffefb9',10)}
function rand(i){let a=sin(i*784.13)*14781;return a-Math.floor(a)}
function pine(x,h,size,dark=false){
 let color=dark?'#213e48':'#2b6159',light=dark?'#33605e':'#50815c';
 rect(x-1,h-size,3,size,'#543d45');
 for(let i=0;i<3;i++){let w=size*(.28-.043*i),b=h-size*(.1+.205*i);poly(color,[x-w,b],[x,b-size*.54],[x+w,b]);poly(light,[x-w,b],[x,b-size*.54],[x-1,b-4]);if(scene===4||scene===2&&dist>1280)poly('#d5edef',[x-w*.58,b-size*.23],[x,b-size*.54],[x+w*.56,b-size*.23],[x,b-size*.3])}
}
function bush(x,h,r,green='#50864e'){
 for(let k=0;k<6;k++){let w=x+r*(k-2.5)*.47,b=h-r*(.3+sin(k*.63)*.48),m=R(r*.62);dot(w,b,m,'#24564a');dot(w,b-2,m-1,green);rect(w-2,b-m,4,2,'#9cbf65')}
}
function mountain(cam=0){Vista.mountain(cam)}
function hike(img,x,h,size,phase,moving=true,tilt=0){
 if(!img.width)return;
 let walk=moving?sin(phase):0,w=size*img.width/img.height;
 g.save();g.translate(R(x),R(h));g.rotate((img===avi?-.085:.035)+tilt+walk*.045);
 let bob=R(Math.abs(walk)*2),cut=.68;
 // Retire the lowered hands when the dance sleeves take over.
 if(mode==='dance'){
  g.save();g.beginPath();
  const span=img===avi?.23:.21;
  const outline=[[-.52,0],[.52,0],[.52,.385],[span,.46],[span,.645],[.32,.67],[.32,.7],[-.32,.7],[-.32,.67],[-span,.645],[-span,.46],[-.52,.385]];
  for(let [a,b] of outline)g.lineTo(a*w,(b-1)*size-bob);
  g.closePath();g.clip()
 }
 g.drawImage(img,0,0,img.width,img.height*cut,-w/2,-size-bob,w,size*cut);
 if(mode==='dance')g.restore()
 for(let k=0;k<2;k++){let s=k?1:-1;g.save();g.translate(0,-size*.32-bob);g.rotate(walk*s*.34);g.drawImage(img,k*img.width/2,img.height*cut,img.width/2,img.height*.32,(k-1)*w*.5,-1,w*.5,size*.32+1+bob-Math.max(0,s*walk*3));g.restore()}
 g.restore()
}
const trail=[[0,143],[80,133],[133,107],[208,98],[255,106],[319,73],[405,54],[468,59],[490,48],[545,22],[610,12],[725,12],[770,2],[828,-34],[894,-38],[939,-67],[975,-60],[1044,-98],[1092,-109],[1145,-94],[1201,-124],[1245,-125],[1297,-154],[1366,-168],[1418,-201],[1490,-196],[1550,-227],[1610,-239],[1660,-260],[1715,-267],[1760,-301],[1815,-304],[1910,-332],[2120,-366]];
function ground(d){let i=trail.findIndex(a=>a[0]>d);if(i<1)return i<0?-366:143;let [x,h]=trail[i-1],[z,b]=trail[i];return Math.round((h+(b-h)*(d-x)/(z-x))/2)*2}
// Irregular walkable outcrops: the same profile drives the art, feet and grade.
const ledges=[[75,16,6],[235,24,9],[376,14,6],[451,22,10],[560,13,5],
 [757,18,8],[852,22,9],[966,15,8],[1078,21,10],[1138,14,5],[1228,19,9],
 [1353,21,10],[1455,16,7],[1508,18,7],[1609,17,9],[1709,18,9]];
function rise(x,w,h){return h*clamp(Math.min((x+w)/(.78*w),(w-x)/(.68*w)),0,1)}
function elevation(d){
 let y=ground(d);
 for(let [a,w,h] of ledges)if(Math.abs(d-a)<w)return y-rise(d-a,w,h);
 return y
}
function pathView(d,anchor=120){
 let cam=d-anchor,shift=111-ground(d)+sin(d*.014)*7,H=x=>elevation(x)+shift;
 mountain(cam+250);
 for(let j=Math.floor(cam/34);j*34<cam+420;j++){let x=j*34;if(j%4&&!(x>585&&x<740))pine(x-cam,H(x)+3,21+rand(j)*43,j%3===0)}
 // The summit path passes the remains of an old shrine and a line of cairns.
 for(let a of [328,1168,1570,1790]){
  let x=a-cam,h=H(a);if(x<-48||x>420)continue;
  for(let i=0;i<5;i++){oval(x+sin(i)*2,h-2-i*4,10-i*1.55,3,i%2?'#9d8686':'#625873');rect(x-5+i,h-5-i*4,8-i,1,'#ddd3be')}
 }
 if(d>970){for(let i=0;i<3;i++){let x=1262+i*27;pillar(x-cam,H(x),.61,i!==1)}}
 if(d>1290){
 for(let i=0;i<71;i++){let x=(rand(i)*480+sin(t+i)*9-((d*.23)%480)+480)%480;rect(x,(rand(i+70)*180+t*(9+i%10))%180,1+i%2,1,'#ffffff99')}
 let a=1640-cam,b=H(1640)-35;linePath([[a,b+35],[a,b],[a+90,b-25],[a+90,H(1730)]],'#563d58',2);
 for(let i=0;i<9;i++){let x=a+6+i*10,h=b-2-i*2.8;poly(['#ff967f','#ffdc7d','#7ce0e8','#ed94c4'][i%4],[x,h],[x+8,h-2],[x+4+sin(t*3+i)*2,h+10])}
 }
 let water=664-cam;
 if(water>-88&&water<464)Vista.fallsAt(water);
 for(let x=-2;x<378;x+=2){let v=x+cam,h=H(v);
  if(v>=610&&v<725){rect(x,h,2,7,'#83513f');rect(x,h,2,2,'#ffcc83');if(Math.floor(v)%12<2)rect(x,h,2,7,'#50394c');continue}
  let ice=v>1350;rect(x,h,2,190,'#4c3b55');rect(x,h,2,16+rand(Math.floor(v/8))*8,'#876061');rect(x,h,2,7,ice?'#96a7c2':'#679053');rect(x,h,2,2,ice?'#f6faff':'#d0de86');
  if(Math.floor(v)%8<2){rect(x,h+11,5,3,'#ad7b66');rect(x,h+30+rand(Math.floor(v))*15,7,3,'#66506a')}
 }
 for(let [a,w,height] of ledges){
  let x=a-cam;if(x<-w||x>376+w)continue;
  let ice=a>1350;
  let p=u=>[x+w*u,H(a+w*u)],L=p(-1),T=p(-.22),U=p(.32),B=p(1),F=[x+2,H(a)+height+5];
  poly('#503f54',L,T,U,B,[B[0]-4,B[1]+6],F,[L[0]+4,L[1]+4]);
  poly(ice?'#98a8c8':'#b79a82',L,T,U,F);poly(ice?'#687798':'#85666a',U,B,F);
  poly(ice?'#7588ac':'#987976',L,[x-4,H(a)+4],F);linePath([L,T,U,B],ice?'#f2fbff':'#e3c9a0',2)
 }
 Vista.rockFace(cam,H);
 for(let a of [610,724])rect(a-cam,H(a)-13,3,40,'#573b45');
 linePath([[610-cam,H(610)-13],[668-cam,H(668)-6],[725-cam,H(725)-13]],'#e7be80',2);
 for(let k=Math.floor(cam/27);k*27<cam+385;k++){let a=k*27,x=a-cam,h=H(a);if(a>606&&a<730)continue;if(k%3===0){poly('#6d6070',[x-7,h],[x-2,h-7],[x+4,h-5],[x+7,h]);rect(x-3,h-6,6,2,'#c2a999')}else if(a<1350){rect(x,h-6,1,6,'#53865a');dot(x,h-6,2,k%2?'#ffd77e':'#ee91b1')}}
 for(let a of [112,530,880,1320,1800]){let x=a-cam,h=H(a);rect(x,h-31,3,32,'#71434c');poly('#e6af64',[x-6,h-30],[x+12,h-30],[x+18,h-25],[x+12,h-20],[x-6,h-20]);rect(x,h-26,10,2,'#67404b')}
 return H
}
function travelView(){
 let u=age/8.6,base=[50,374,820,1390,1610][scene],d=base+u*235;
 if(u<.32||u>=.79){
 let k=u<.32?clamp((.32-u)/.13,0,1):clamp((u-.79)/.12,0,1);
 let H=pathView(d);hike(avi,87,H(d-33),30+13*k,t*9);hike(me,120,H(d),30+13*k,t*9+1);rect(0,0,376,174,'rgba(255,235,206,'+(1-k)+')');return}
 let f=(u-.32)/.47;mountain(110+scene*50);
 g.save();let zoom=1+.52*Math.pow(Math.abs(2*f-1),3);g.translate(188,95);g.scale(zoom,zoom);g.translate(-188,-95);
 poly('#3d5260',[0,174],[48,117],[110,99],[168,65],[218,61],[248,22],[266,36],[286,73],[324,98],[376,174]);
 poly('#576d65',[0,174],[73,113],[122,101],[178,67],[221,68],[248,22],[226,83],[268,117],[303,174]);
 poly('#e7e5ef',[221,57],[248,22],[266,36],[282,66],[257,49],[251,58],[241,43]);
 for(let j=0;j<29;j++)pine(56+rand(j)*240,119+rand(j+21)*52,12+rand(j)*21,true);
 let points=[[29,156],[153,141],[94,126],[216,113],[146,96],[237,83],[192,71],[251,62],[229,51],[248,32]];
 linePath(points,'#392a43',6);linePath(points,'#c4a472',3);
 let start=scene*2,end=Math.min(9,start+2),idx=start+f*(end-start),i=Math.floor(idx),a=points[i],b=points[i+1],q=idx-i;
 let x=a[0]+(b[0]-a[0])*q,h=a[1]+(b[1]-a[1])*q;
 linePath([...points.slice(0,i+1),[x,h]],'#ffe8a6',3);
 for(let k of [0,2,4,6,8,9]){let [cx,cy]=points[k];dot(cx,cy,4,'#4a304b');dot(cx,cy,2,k<=idx?'#ffd889':'#f8b4d5')}
 hike(avi,x-8,h,20,t*10);hike(me,x+4,h,20,t*10+1);g.restore();rect(0,0,376,174,'rgba(255,235,206,'+clamp(1-Math.min(f,1-f)*9,0,1)+')')
}
function monkey(x,h){
 let b=h+sin(t*3+x)*1.4;linePath([[x+4,b+7],[x+14,b+5],[x+16,b-2],[x+13,b-3]],'#63352e',2);
 dot(x,b+5,6,'#814432');for(let i of [-7,7])dot(x+i,b-3,3,'#ad6950');dot(x,b-4,7,'#743b31');dot(x,b-3,5,'#f1ba7a');for(let i of [-2,2])rect(x+i,b-5,1,2,'#311d28');rect(x-1,b-1,3,1,'#85413c')
}
let stains=[];
function target(x,h,w,b,s,fn){let a=hot(x,h,'',fn);a.className='hit';a.style.width=w*2+'px';a.style.height=b*2+'px';a.setAttribute('aria-label',s)}
function cap(){set('cap');area('flag','Find the blue cap by the river. Tap the monkeys for hints!');target(281,122,28,23,'Pick up the blue cap',()=>{A.play('pickup');scrub()});target(78,67,27,24,'Ask the monkey',()=>notice('try the other bank!'));target(318,53,27,22,'Ask the monkey in the tree',()=>notice('look below me!'));Cameos.riverTarget()}
function forest(){
 Vista.river();monkey(317,53);
 hike(me,98,159,48,0,false);hike(avi,59,161,48,0,false);
 // Tucked in the river grass. The clickable patch stays generous.
 g.save();g.translate(281,122);g.rotate(-.2);g.scale(.73,.73);g.translate(-275,-113);
 oval(275,118,12,3,'#284c45');rect(265,109,20,8,'#173e82');oval(275,116,10,3,'#173e82');for(let x=267;x<285;x+=3)rect(x,110,1,6,'#449aed');oval(275,109,10,3,'#6edaff');oval(275,109,7,2,'#358de1');rect(269,107,7,1,'#cdfbff');g.restore();
 for(let i=0;i<14;i++){
  let x=268+2*i,tip=126-Math.abs(i-6)*1.7+rand(i)*3;
  poly(i%2?'#35734c':'#569749',[x-2,133],[x-4+sin(t+i)*2,tip],[x+2,133])
 }
 Cameos.river();monkey(78,65);if(age>10&&age%3<.5)star(286,116,'#fff9c6');effects()
}
function scrub(){set('scrub');area('flag','Rub or tap each muddy patch.');stains=[[176,77],[199,97],[177,115]];for(let p of stains){let clean=()=>{if(!stains.includes(p))return;stains=stains.filter(a=>a!==p);b.remove();A.play('pickup');if(!stains.length)pour()};target(...p,17,16,'Wipe mud',clean);let b=ui.lastChild;b.onpointerenter=e=>{if(e.buttons&&!paused)clean()}}}
function mud(){for(let [x,h] of stains){for(let i=0;i<19;i++){let a=x+sin(i*4)*7,b=h+cos(i*7)*4;oval(a,b,1+i%4,1+i%3,i%2?'#6b392b9e':'#975936ba')}for(let j=0;j<6;j++)dot(x+sin(j*9)*10,h+cos(j)*8,1,'#713c2d')}}
const fill=()=>.5-.5*cos(age*1.85);
function pour(){set('pour');area('flag','Stop at the white line inside the green band.');area('bar').append(btn('stop pouring',()=>{if(fill()>=.62&&fill()<=.85)bumps();else notice('almost! try again')}))}
function bumps(){set('bumps');n=0;area('flag','Clumsy Catch · Tap when it wobbles · 0 / 3');target(188,87,64,85,'Steady the bottle',steady)}
function steady(){if(age<1)return notice('wait for the wobble…');if(++n===3)return finish('Clumsy Catch complete! Three near disasters. One perfectly safe fourth-grade legend.');age=0;ui.firstChild.textContent='Clumsy Catch · Tap when it wobbles · '+n+' / 3';notice('saved!');A.play('pickup')}
function theatreIntro(){
 say('amuu','omg. a WHOLE amphitheatre up here??',()=>say('avii','meow, look at the balcony. remember when we did romeo and juliet?',()=>say('amuu','of course i remember. how often do you get to call your best friend romeo?',()=>say('avii','well, juliet? we have a stage. we have an audience of three monkeys.',dress))))
}
function dress(){set('costume');Cameos.audienceTarget();area('flag','What should Juliet wear?');buttons(area('bar'),[['a flower crown',()=>choose(1)],['a royal tiara',()=>choose(2)]])}
function choose(i){outfit=i;set('props');Cameos.audienceTarget();area('flag','And what did Romeo bring?');buttons(area('bar'),[['a single rose',()=>perform(1)],['the blue bottle',()=>perform(2)]])}
function perform(i){prop=i;say('avii · romeo',i===1?'a rose for my juliet!':'i bring thee… eight hundred millilitres of water.',()=>dialog('amuu · juliet','Your cue.',['O Romeo, Romeo!',()=>line('yes yes, attendance marked.')],['wherefore art thou?',()=>line('right here. stage left. look down.')],['is that my bottle?',()=>line(prop===2?'our child has a speaking role.':'that is quite clearly a flower.')]))}
function line(s){say('avii · romeo',s,()=>say('amuu',outfit===1?'one of the monkeys is eating my flower crown.':'i think the monkeys want my tiara.',()=>say('avii','quick, take a bow before they ask for an encore.',()=>{set('bow');Cameos.audienceTarget();area('flag','Bow together when the spotlights meet.');area('bar').append(btn('bow together',()=>{if(Math.abs(sin(age*1.65))<.44){set('applause');sparks();A.play('pickup')}else notice('a little closer!')}))})))}
function pillar(x,h,s,broken){
 g.save();g.translate(x,h);g.scale(s,s);oval(6,0,15,4,'#432d4844');
 for(let i=0;i<2;i++){rect(-12+i*2,-5-i*4,24-i*4,6,'#b08073');rect(-12+i*2,-6-i*4,24-i*4,2,'#f9d9ac')}
 let top=broken?-27:-60;
 rect(-7,top,14,-top-9,'#e1b587');rect(3,top,4,-top-9,'#ab766c');rect(-5,top,2,-top-10,'#ffddaf');
 if(broken){poly('#f5d7a3',[-7,top],[-7,top-8],[-2,top-4],[2,top-10],[7,top]);linePath([[-3,top],[1,top+4],[-2,top+9]],'#986c61')}
 else{rect(-11,-64,22,7,'#b77d74');rect(-13,-66,26,4,'#ffe0ad');rect(-9,-57,18,3,'#ffe5b3')}
 g.restore()
}
function actor(img,x,h,angle){
 if(!img.width)return;g.save();g.translate(x,h);g.rotate(angle);let w=52*img.width/img.height;
 g.drawImage(img,-w/2,-52,w,52);
 if(img===me&&outfit===2){
  poly('#ffcc54',[-11,-50],[-6,-47],[-4,-53],[0,-48],[4,-55],[7,-48],[11,-51],[9,-44],[-9,-44]);
  linePath([[-10,-48],[-5,-45],[0,-51],[5,-45],[10,-48]],'#fffcbe',1);dot(0,-47,2,'#ba4484');star(4,-54,'#fff6b3')
 }else if(img===me&&outfit===1){for(let j=-2;j<=2;j++){let a=j*5,b=-48+j*j;dot(a,b,3,j%2?'#f88cad':'#fff6de');dot(a,b,1,'#ffbf42')}}
 if(img===avi&&prop===1){rect(-14,-24,2,13,'#597c35');dot(-13,-25,4,'#b7385f');dot(-14,-26,2,'#ff6f8f')}
 if(img===avi&&prop===2)bottle(-14,-10,.45);
 g.restore()
}
function stageView(){
 mountain(360);
 Vista.theatre();
 g.save();g.translate(181,99);g.scale(1,.63);g.rotate(-.23);
 for(let j=7;j>=0;j--){
  let r=76+j*12;for(let i=0;i<25;i++){
   let a=-.25+i*.148,b=a+.142;if((i===6||i===16)&&j>1)continue;
   let pt=(r,a,h)=>[r*cos(a),r*sin(a)+h-j*6];
   let L=pt(r,a,0),B=pt(r,b,0),C=pt(r+12,b,0),D=pt(r+12,a,0);
   poly('#966863',D,C,pt(r+12,b,8),pt(r+12,a,8));poly(['#e3b995','#cf9a80','#e9c39c'][(i+j)%3],L,B,C,D);
   linePath([D,C],'#ffe3b6')
  }
 }
 g.restore();
 oval(179,89,90,39,'#99695f');oval(179,85,90,39,'#ebbe92');oval(179,85,82,34,'#b88671');oval(179,85,79,32,'#f4d09e');
 for(let i=0;i<8;i++)linePath([[105+i*17,70],[130+i*17,104]],'#b880642b');
 for(let [x,h,s,b] of [[63,86,.87,0],[111,60,.64,1],[211,48,.64,1],[262,64,.78,0],[305,90,.82,1],[321,132,1,0],[44,141,1,1]])pillar(x,h,s,b);
 for(let i=0;i<13;i++){let x=279+rand(i)*32,h=99+rand(i*2)*30;rect(x,h,7,4,'#906760');rect(x,h-2,7,3,'#ffd4a3')}
 Cameos.audience();monkey(275,130);
 if(mode==='bow'){for(let k of [-1,1]){let b=180+k*78*sin(age*1.65);poly('#fff7c278',[180+k*80,0],[b-28,93],[b+28,93]);oval(b,93,28,8,'#fffaa383')}}
 let bow=mode==='applause'?sin(pi*clamp(age/1.84,0,1))*.67:0;
 let space=bow*24;
 oval(149-space,91,16,4,'#764b5344');oval(208+space,83,16,4,'#764b5344');actor(me,149-space,91,.06+bow);actor(avi,208+space,83,-.11-bow);Vista.petals();
}
let move=false,back=false,tilt=0,fall=0,steps=0,guest=-1,held=0;
function run(){
 set('run');dist=falls=tilt=fall=steps=held=0;guest=-1;move=back=false;
 let a=area('bar');for(let k of [0,1]){let b=btn(k?'walk →':'← lean back',()=>{});a.append(b);
 let setKey=v=>{if(k)move=v;else back=v};
 b.onpointerdown=e=>{if(paused)return;e.preventDefault();b.setPointerCapture(e.pointerId);setKey(true)};
 b.onpointerup=b.onlostpointercapture=b.onpointercancel=()=>setKey(false)}
}
function trekKey(e,on){if(paused||mode!=='run')return;let k=e.key.toLowerCase();if(['d','arrowright','a','arrowleft'].includes(k)){e.preventDefault();if(k==='d'||k==='arrowright')move=on;else back=on}}
addEventListener('keydown',e=>trekKey(e,true));addEventListener('keyup',e=>trekKey(e,false));addEventListener('blur',()=>{move=back=false});
function running(dt){
 if(guest<0&&dist>140)guest=age;
 if(fall){fall+=dt;if(fall>2.16){fall=tilt=held=0}return}
 if(back&&!move){tilt*=Math.exp(-dt*5)}
 if(move){let slope=(elevation(dist+22)-elevation(dist+44))/22;dist+=dt*(back?22:37);steps+=dt*(back?5:8);held+=dt;
 tilt+=dt*(1.12*(.084+Math.abs(slope)*.35)*(held<.4?.25:1)-(back?.49:0));
 }else{held=0;tilt*=Math.exp(-dt*3.2)}
 // Give the two lines of dialogue room to land without covering a rescue.
 if(guest>=0 && age-guest<10.6)tilt=clamp(tilt,-.56,.56);
 if(Math.abs(tilt)>1&&dist<1800){fall=.01;falls++;A.play('jump')}
 if(dist>1800)finish(falls?'Avii caught you '+falls+(falls===1?' time.':' times.')+' You made it up together.':'A perfectly balanced penguin. Avii is impressed.')
}
function ease(x){
 const r=clamp(x,0,1);return r*r*(3-2*r)
}
function joint(x,y,r,u,v){return [x+u*cos(r)-v*sin(r),y+u*sin(r)+v*cos(r)]}
function sleeve(shoulder,elbow,hand,red,width){
 const points=[shoulder,elbow,hand];g.save();g.lineCap='round';
 linePath(points,'#291829',width+1.6);
 linePath(points,red?'#ce1231':'#30232c',width);
 let [x,y]=hand;
 dot(x,y,Math.round(width*.62)+1,'#321c2a');dot(x,y,Math.round(width*.62),'#ffb580');
 rect(x-1,y-1,2,1,'#ffe0ad');g.restore()
}
function rescue(h,z){
 // The feet skid first. Avii braces, catches Amuu at the shoulder and
 // straightens with her. The hand follows the rotating body throughout.
 const skid=ease(fall/.42),sink=ease((fall-.12)/.54),lift=ease((fall-1.01)/.91);
 const reach=ease((fall-.17)/.43)*(1-ease((fall-1.63)/.46)),drop=sink-lift;
 const pitch=tilt*.31*(1-skid)-1.07*drop+.09*sin(pi*lift);
 const x=120+9*(skid-lift),y=h-2*drop-2*sin(pi*skid);
 let ax=89-3*drop+6*lift*(1-ease((fall-1.92)/.24)),ay=z+2*reach;
 let lean=-.12*drop+.12*reach-.04*sin(pi*lift);
 hike(avi,ax,ay,44,steps+1,false,lean);
 let hand;
 if(reach>0){
  const shoulder=joint(ax,ay,lean-.085,5,-24);
  let palm=joint(x,y,pitch+.035,4,-24);
  let rest=joint(ax,ay,lean-.085,6,-16);
  palm=palm.map((p,i)=>rest[i]+(p-rest[i])*reach);
  let elbow=[(shoulder[0]+palm[0])/2+1,(shoulder[1]+palm[1])/2+4];
  sleeve(shoulder,elbow,palm,true,3);hand=palm;
 }
 hike(me,x,y,44,steps,false,pitch);
 if(hand&&reach>.84){dot(...hand,2,'#532335');dot(...hand,1,'#ffc698')}
 if(fall<.58)for(let i=0;i<6;i++){
  let f=fall/.58;rect(120-i*f*5,h-2-(5+i)*sin(pi*f),2,2,'#ffdfa2')
 }
 if(fall>.55&&fall<1.86){
  let Y=Math.max(43,Math.min(h,z)-54);
  rect(51,Y-9,59,14,'#321e39ec');label('gotchu!',80,Y+1,'#ffdbbf',9)
 }
}
function cameo(a){
 if(a<0||a>10.6||!nalin.naturalWidth)return;
 const enter=ease(a/1.7)-ease((a-9.1)/1.5);
 const sway=sin(a*1.8)*.043+.085*sin(a*3.5)*Math.exp(-a*.6);
 g.save();g.translate(337,-109+enter*91+2*sin(a*2.4));g.rotate(pi+sway);
 // The original red Honda jersey is visible down to the waistband.
 g.drawImage(nalin,-25,-107,54,129);g.restore();
 let first=a>1.35&&a<5.92,reply=a>=6.2&&a<9.65;
 if(!first&&!reply)return;
 let x=first?211:122,y=first?48:42,r=first?89:65;
 let color=first?'#2c193bea':'#471d37f5';
 rect(x-r,y-10,r*2,20,color);
 if(first)poly(color,[x+r,y-4],[x+r+8,y+2],[x+r,y+4]);
 else poly(color,[87,52],[97,52],[90,58]);
 label(first?'so cute, u walk like a penguin':'avii: go away, nalin',x,y+3,first?'#ffebc9':'#ffd8d7',9)
}
function trekView(){
 let d=dist+24,H=pathView(d),h=H(d),z=H(d-31),a=guest<0?-1:age-guest;
 if(fall)rescue(h,z);
 else {
  let wob=sin(steps)*.17*(move?1:0);
  hike(avi,89,z,44,steps+1,move);
  hike(me,120,h,44,steps,move,wob+tilt*.31)
 }
 rect(9,8,113,23,'#24162de6');label('BALANCE',65,18,'#ffe2c4',8);rect(16,22,99,4,'#ef7590');rect(24,22,83,4,'#8bd5b0');rect(64+tilt*46,20,3,8,'white');
 rect(134,13,129,4,'#433154');rect(134,13,129*dist/1800,4,'#ffd280');label(R(dist/18)+'%',197,29);
 cameo(a);
 if(flash>0)label(feedback,191,53);else if(!fall&&Math.abs(tilt)>.64)label('release to steady!',191,143);
 if(!fall&&dist<45)label('hold to walk · release to balance',188,140)
}
function disco(){
 const beat=age*2,step=Math.floor(beat/4)%4,epic=age>=15.9;
 // They trade mirrored moves and meet in the middle every eight epic beats.
 const slap=epic?Math.pow(Math.max(0,cos((beat-1)*pi/4)),12):0;
 for(let i=0;i<12;i++)rect(163+i*17,136,15,4+Math.abs(sin(beat*pi+i))*5,['#fd96ce','#84e5fa','#fed980'][i%3]);
 for(let k of [0,1]){
  const phase=beat*pi+k*pi,s=sin(phase),dir=k?-1:1;
  const x=249+68*k+s*[7,3,9,5][step]*(1-slap)+dir*11*slap;
  const base=135-Math.abs(s)*[4,11,2,7][step]-6*slap,img=k?avi:me;
  // Limit inward lean so their faces never collide on a side step.
  const swish=s*[.18,.08,.22,.26][step];
  const lean=dir*Math.min(dir*swish,(Math.abs(283-x)-18)/57-.045)+dir*.06*slap;
  const angle=lean+(k?-.085:.035)+s*.045;
  oval(x,136,17,3,'#2a163bbb');
  hike(img,x,base,63,phase,true,lean);
  for(let j of [-1,1]){
   let shoulder=joint(x,base,angle,j*5.6,-36-Math.abs(s)*2);
   let [u,v]=shoulder,wave=s*j;
   let elbow=[u+j*8,v+6],palm=[u+j*13,v-4];
   if(step===0){elbow=[u+j*7,v+6];palm=[u+j*13,v+5+wave*6]}
   if(step===1){elbow=[u+j*8,v+2-wave*6];palm=[u+j*(12+cos(phase)*3),v-7-wave*11]}
   if(step===2){elbow=[u+j*8,v+5];palm=[u+j*13,v+3+cos(phase)*5]}
   if(step===3){elbow=[u+j*9,v-3+wave*5];palm=[u+j*(7+cos(phase)*4),v-13+wave*6]}
   if(j===dir&&slap){
    palm=[palm[0]*(1-slap)+283*slap,palm[1]*(1-slap)+82*slap];
    elbow=[(palm[0]+u)/2+j*2,(palm[1]+v)/2+3]
   }
   sleeve(shoulder,elbow,palm,k,4)
  }
 }
 if(slap>.79){star(283,74,'#fff59d');star(288,77,'#ffb5d3');star(278,77,'#fffce5')}
}
title();requestAnimationFrame(frame)