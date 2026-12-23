// Scenery is painted at one art pixel per cell. The characters stay at double
// resolution. Cache the complex still layers and animate the air and water.
const Vista=(()=>{
 const layers=new Map();
 let c;
 function layer(key,paint,x=0,y=0,w=376,h=174){
  if(!layers.has(key)){
   let tile=document.createElement('canvas');tile.width=w;tile.height=h;
   c=tile.getContext('2d');paint();layers.set(key,tile);c=null;
  }
  g.save();g.imageSmoothingEnabled=false;g.drawImage(layers.get(key),R(x),R(y));g.restore()
 }
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(R(x),R(y),R(w),R(h))};
 function ellipse(x,y,w,h,color){
  for(let j=-h;j<=h;j++){
   let dx=R(Math.sqrt(1-j*j/(h*h))*w);box(x-dx,y+j,2*dx+1,1,color)
  }
 }
 function gradient(a,b,colors){
  let gr=c.createLinearGradient(0,a,0,b);
  colors.forEach((v,i)=>gr.addColorStop(i/(colors.length-1),v));return gr
 }
 function halo(x,y,r,color){
  let gr=c.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,color);gr.addColorStop(1,color.slice(0,7)+'00');
  box(x-r,y-r,r*2,r*2,gr)
 }
 // top of sky, horizon, sun, exposed rock, rock shade, snow, shaded snow,
 // two distant spurs, valley floor and haze
 const tones=[
  ['#6685c5','#ffb48e','#fff2b6','#b87188','#805c87','#ffe4b2','#eb9f94','#775681','#554f79','#334a60','#ffbf9c'],
  ['#488ad3','#a6dfec','#fffbdc','#7796bb','#5472a3','#fff6df','#c8e0f0','#698cab','#477995','#285e6a','#d5f4f0'],
  ['#4384be','#ffcbac','#fff3c7','#8a8db1','#5c6692','#ffeddb','#cfbbd3','#756f97','#545780','#304766','#ffcea6'],
  ['#46266a','#ee6586','#ffcf77','#ad5383','#73366d','#ffd497','#ed878b','#7c406f','#553162','#382654','#ffac7b'],
  ['#0e103c','#453c88','#ee90ad','#574c97','#373570','#c4bee7','#8c82cc','#403779','#2c2859','#1c2047','#9874bd']
 ];
 function skyLayer(k,lake){
  let p=tones[k],night=k===4;
  box(0,0,376,174,gradient(0,lake?89:113,p.slice(0,3)));
  if(night){
   // The faint pink ribbon echoes the night sky in Little Universe.
   for(let j=0;j<60;j++){
    const x=rand(j*4)*410-25,y=70-x*.24+sin(j*5)*8;
    halo(x,y,12+rand(j+76)*18,j%3?'#9f62df1d':'#ffa6ce28')
   }
   for(let j=0;j<740;j++){
    let x=rand(j+947)*376,y=j<420?70-.24*x+(rand(j*2+9)+rand(j*3+14)-1)*26:rand(j*5)*93;
    box(x,y,1,1,['#ffe7ff45','#ffc8f882','#9fbfff63','#fff4cbb8'][j%4])
   }
   const x=lake?276:288,y=lake?29:35;
   halo(x,y,34,'#e8bdff69');
   // Leave the open side of the crescent transparent.
   for(let i=-12;i<13;i++)for(let j=-12;j<13;j++)if(i*i+j*j<144&&(i-5)**2+(j+4)**2>110)
    box(x+i,y+j,1,1,'#fff9d8')
  }else{
   const x=lake?183:k===0?214:286,y=lake?59:k===0?38:29;
   halo(x,y,96,'#ffe696a8');halo(x,y,38,'#fff3ae94');
   ellipse(x,y,lake?18:14,lake?18:14,'#fff8c2');
   if(k===3)for(let j=0;j<36;j++)box(rand(j)*376,rand(j+5)*39,1,1,'#fffad88c');
   for(let i=0;i<19;i++){
    let a=rand(22*i)*400-29,b=6+rand(i)*55;
    for(let j=0;j<12;j++){
     let d=rand(j*i)*47;
     box(a+d,b+rand(j+1)*5,4+rand(j+91)*14,1+rand(j)*2,k===3?'#ffad912b':'#fff2cb35')
    }
   }
  }
 }
 // Hand-plotted alpine ridges. Irregular snowfields follow the two rock faces.
 function peak(cx,top,l,r,p,seed){
  for(let i=-l;i<=r;i++){
   const a=Math.abs(i),x=cx+i,f=a/(i<0?l:r),edge=R(top+f*55+sin(i*.31)*2.8+sin(i*.12)*3+rand(x)*2);
   const ledge=R(9+sin(i*.51+seed)*4+sin(i*.18)*5+rand(x+17)*4);
   const stripe=sin(i*.15+seed)*6+sin(i*.47)*4;
   for(let y=edge;y<top+83;y++){
    let h=y-top,d=y-edge,s=i-h*.1+sin(h*.34)*1.7;
    let face=s<0,shade=face?p[3]:p[4];
    if(face&&d>stripe+10&&sin((i+h*.57)*.45)+sin(i*.26)>1.1)shade=p[4];
    if(!face&&sin((i-h*.66)*.23+seed)+sin((i-h*.43)*.51)>1.14)shade=p[3];
    const ice=h<13+ledge*.65||h<33+stripe&&d<ledge&&stripe>1||h<36&&Math.abs(s+4)<3;
    if(ice)shade=face?p[5]:p[6];
    if(d===0&&h<18)shade=p[5];
    box(x,y,1,1,shade)
   }
  }
 }
 function conifer(x,y,h,a,b){
  box(x,y-h,1,h,a);
  for(let j=2;j<h*.95;j++){
   let width=R((.8+j*.215)*(.62+rand(x+j)*.48));
   box(x-width,y-h+j,2*width+1,1,a);
   box(x-width,y-h+j,Math.ceil(width*.9),1,b)
  }
 }
 function ridges(k,z,lake,w){
  const p=tones[k];
  if(z===0){
   if(lake){
    const heights=k===4?[54,35,67,61,51,32]:[43,32,59,69,56,40];
    [2,68,122,230,299,365].forEach((x,i)=>peak(x,heights[i],54,60,p,4*i));
   }else{
    const hs=[26,48,19,49,32,21,46,29,41,22,35,46];
    for(let i=0;i<12;i++)peak(i*59-13,hs[(i+k)%hs.length],59,72,p,i+23)
   }
   box(0,29,w,77,gradient(29,106,[p[10]+'00',p[10]+'80']));
  }else{
   for(let x=0;x<w;x++){
    let y=lake?78+z*5-11*Math.abs(cos(x*.016+z))**4:57+z*14;
    y+=sin(x*.041+z*2)*(lake?4:9)+sin(x*.075+z)*(lake?2:3)+rand(x+z)*3;
    const color=p[6+z];
    box(x,y,1,175-y,color);
    if(x%2===0)conifer(x,y+2,4+rand(x)*z*(lake?2:5),color,color)
   }
   if(z!==3)box(0,54,w,80,gradient(54,132,[p[10]+'00',p[10]+'5a']))
  }
 }
 function air(k,cam){
  if(k===4){
   for(let j=0;j<38;j++){
    let a=sin(t*(.8+rand(j)*2)+j*77);
    if(a>.68){g.globalAlpha=(a-.68)*2.9;star(rand(j*17)*376,rand(j*41)*49,'#fff7dd')}
   }g.globalAlpha=1;
  }else{
   for(let j=0;j<6;j++){
    let x=425-((t*(j%3+2)+j*144+cam*.04)%510),h=11+rand(j+10)*39;
    for(let n=0;n<6;n++)rect(x+n*6,h+sin(n*8)*1.5,13,2,'#fff7de29')
   }
   let fx=((t*13+cam*.13+135)%515)-90;
   for(let j=0;j<5;j++){
    let x=fx-10*j,h=35+sin(t*.72+j)*3+Math.abs(j-1)*3,wing=sin(t*6+j*2)*2;
    linePath([[x-3,h+wing],[x,h+1],[x+3,h+wing]],k===3?'#512554':'#364265ba',.8)
   }
  }
 }
 function mountain(cam){
  const k=scene;
  layer('sky'+k,()=>skyLayer(k,false));
  air(k,cam);
  const w=960;
  for(let z=0;z<4;z++){
   let off=R(cam*[.04,.088,.14,.212][z]);
   layer('ridge'+k+'-'+z,()=>ridges(k,z,false,w),-off,0,w)
  }
 }
 function village(night){
  for(let i=0;i<64;i++){
   let x=R(rand(i+55)*376),y=R(89-rand(i+16)*6);
   if(Math.abs(x-187)<63||x<13||x>359)continue;
   let w=4+R(rand(i)*4),h=3+R(rand(i+3)*4);
   box(x,y-h,w,h,night?'#422b59':'#733967');
   for(let j=0;j<4;j++)box(x-1+j,y-h-j,w+2-j*2,1,night?'#282346':'#4b2c59');
   for(let j=1;j<w;j+=3)box(x+j,y-h+1,1,2,i%3?'#ffc16b':'#fff8c5');
   halo(x+2,y-3,5,'#ff9b4e41');
  }
 }
 function lake(k){
  const night=k===4;
  layer('lake'+k,()=>{
   skyLayer(k,true);ridges(k,0,true,376);
   for(let z=1;z<=3;z++)ridges(k,z,true,376);
   village(night);
   box(0,89,376,85,gradient(89,135,night?['#735994','#353775','#1b2248']:['#ffb177','#c45b83','#723c75']));
   for(let j=0;j<830;j++){
    let x=rand(j+5)*376,y=89+rand(j*7)*47;
    box(x,y,1+rand(j*3)*8,1,j%3?'#231c462e':'#ffd6ad3b')
   }
   for(let i=0;i<68;i++){
    let x=rand(i)*376;
    if(Math.abs(x-188)>73)box(x,89+rand(i+1)*6,2,1,'#ffcc91b0')
   }
  });
  air(k,0);
  if(night&&mode==='camp'){constellation();distantMeteor()}
  if(night&&(mode!=='camp'||t+1.2<meteorAt)){
   let f=t%8;if(f<1.05)for(let i=0;i<20;i++)rect(190-f*134+i,2+f*48-i*.36,1,1,'#fffbd6a6')
  }
  for(let i=0;i<140;i++){
   let y=89+rand(i+149)*40,x=rand(i+9)*376+sin(t+i)*2;
   if(i<62)x=(night?276:183)+(rand(i+72)-.5)*(12+(y-88)*1.7)+sin(t+i)*4;
   g.globalAlpha=.35+.25*sin(t*2+i*8);
   rect(x,y,2+rand(i)*10,1,i<62?'#fff8cc':'#ffbca7')
  }
  g.globalAlpha=1;
  // A slow pair of golden lights on a boat and their reflection.
  let a=35+(t*3.7+73)%305,b=100+sin(t*3)*.7;
  rect(a,b,10,2,'#38254b');rect(a+2,b-2,5,2,'#633453');
  rect(a+4,b-4,1,3,'#ffce79');rect(a+7,b-1,2,1,'#ffecac');
  rect(a+4+sin(t*2),b+3,3,1,'#ffcf8399')
 }
 function haloLive(x,y,r,color){
  const grad=g.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00');
  rect(x-r,y-r,r*2,r*2,grad)
 }
 function leaves(x,y,r,dark,mid,bright,sun,seed=35){
  for(let j=0;j<15;j++){
   let dx=R(x+(rand(j+seed)-.5)*r*1.8),dy=R(y-(j/15)*r*.75+rand(j*4)*r*.3),w=R((.24+rand(j+seed*2)*.27)*r);
   ellipse(dx,dy,w,Math.ceil(w*.85),dark);
   ellipse(dx+1,dy-2,w-1,Math.ceil(w*.76),mid);
   ellipse(dx+1,dy-w*.43,Math.ceil(w*.75),Math.ceil(w*.46),bright);
   for(let n=0;n<8;n++)box(dx+(rand(n*17+j)-.5)*1.7*w,dy-w*.65+rand(n+j*3)*w*.67,2,1,n%3?sun:mid)
  }
 }
 function meadow(y,bottom=174,seed=0){
  box(0,y,376,bottom-y,gradient(y,bottom,['#497d59','#9fbc54','#7ea247','#467647']));
  for(let j=0;j<530;j++){
   let x=rand(j+38+seed)*376,h=rand(j+92)*(bottom-y)+y;
   box(x,h,1+rand(j)*9,1+(j%7===0),['#345d4936','#fff49454','#3174494d','#b6cf624d'][j%4]);
   if(j%3===0){box(x,h-2,1,2,'#567f42');box(x+1,h-1,1,1,'#dfdb6f')}
   if(j%8===0){box(x,h-2,3,2,j%16?'#ffb585':'#fffddd');box(x+1,h-3,1,2,'#ffcf50')}
  }
 }
 function shore(){
  layer('summit',()=>{
   for(let side of [0,1]){
    c.save();if(side){c.translate(376,0);c.scale(-1,1)}
    for(let i=0;i<74;i++){
     let y=81+i*.55+sin(i*.23)*2;
     box(i,y,1,170-y,'#1c2449');
     if(i%3===0)conifer(i,y+6,(1-i/86)*(11+rand(i+side)*39),'#141939','#30315a')
    }
    conifer(10,134,102,'#12142f','#22214d');conifer(31,130,68,'#131633','#262951');
    c.restore()
   }
   for(let i=0;i<376;i++){
    let y=119+sin(i*.07)*1.5+sin(i*.042)*2+rand(i)*2;
    box(i,y,1,64,'#271831');box(i,y,1,23+rand(i+23)*4,'#45304d');box(i,y,1,4,'#714563')
   }
   for(let j=0;j<350;j++){
    let x=rand(j+36)*376,y=123+rand(j*3+5)*51;
    box(x,y,2+rand(j+93)*5,1,['#ef957131','#2a1f3f6b','#0e15345c'][j%3])
   }
   for(let j=0;j<20;j++){
    let x=j%2?rand(j+10)*60:323+rand(j)*60,y=138+rand(j+1)*33;
    leaves(x,y,13,'#11122d','#1a2045','#333066','#504576',j*4)
   }
   // The tent's warm door, guy ropes, pegged corners and a little pennant.
   for(let i=0;i<28;i++){
    box(43-i*.79,95+i,30+i*1.48,1,'#643555');
    box(43-i*.79,95+i,29+i*.2,1,'#aa4f57');
    box(72-i*.8,95+i,i*1.52+1,1,'#ef9356');
    box(72-i*.46,95+i,i*.9,1,'#ffca60')
   }
   box(42,94,31,2,'#ffca86');box(72,84,1,38,'#903e4d');
   for(let i=0;i<6;i++)box(73,84+i,9-Math.abs(i-2)*2,1,'#fc7390');
   box(23,121,70,2,'#402641');
   halo(72,120,23,'#ffac3a5f');
   for(let i=0;i<28;i++){
    box(42-i,96+i,1,1,'#ffce88');box(73+i,96+i,1,1,'#ffce88')
   }
   for(let x of [16,100])box(x,121,2,5,'#896459');
   for(let x of [111,258]){box(x,122,7,13,'#321934');box(x+2,126,2,8,'#703e49')}
   box(103,117,170,10,'#371d31');box(103,117,170,8,'#a55546');
   box(103,117,170,2,'#f49664');box(109,121,157,2,'#733341');
   for(let i=0;i<20;i++)box(110+rand(i)*148,119+rand(i+5)*5,4,1,'#451e3266');
   ellipse(188,135,43,6,'#402036');
   for(let x of [292,318])box(x,100,2,24,'#48203c');
   box(292,102,28,19,'#612549');box(294,103,24,18,'#99445a');
   box(292,101,28,6,'#cd6c65');box(299,102,2,20,'#f29166');box(311,102,2,20,'#f29166');
   box(301,96,10,2,'#6a3c51');box(300,97,2,5,'#6a3c51');box(310,97,2,5,'#6a3c51');
   box(289,110,4,9,'#7e4058');box(319,110,4,9,'#7e4058');
   box(297,109,5,2,'#f6c882');box(310,109,5,2,'#f6c882')
  })
 }
 function campfire(){
  shore();
  const v=sin(t*5)*2+sin(t*11)*1.2;
  haloLive(186,125,81+v,'#ff772880');haloLive(188,115,35+v,'#ffc26073');
  for(let i=0;i<12;i++){
   let x=188+cos(i*2*pi/12)*20,h=133+sin(i*2*pi/12)*4;
   oval(x,h,5,3,'#391d34');oval(x,h-1,4,2,'#994b4c');rect(x-2,h-3,4,1,'#e49167')
  }
  for(let k of [-1,1]){
   linePath([[188-k*14,128],[188+k*12,136]],'#632b35',5);
   linePath([[188-k*13,127],[188+k*13,135]],'#e96b33',1)
  }
  for(let j=0;j<6;j++){
   let x=176+j*4.5,h=13+11*(1-Math.abs(j-2.5)/3)+sin(t*8+j*1.7)*5;
   for(let i=0;i<h;i++){
    let q=i/h,w=(1-q)*5;
    rect(x-w+sin(t*9-q*5+j)*q*3,132-i,2*w+1,1,q<.34?'#fff8a1':q<.66?'#ffb237':'#ff6c33')
   }
  }
  for(let i=0;i<14;i++){
   let f=(t*.56+rand(i))%1;
   rect(188+sin(i+t*4)*8+f*8,119-f*34,1,1+i%2,f>.68?'#ff87684d':'#ffcf79')
  }
  fireflies(0,376,86,52);
  lantern(284,128)
 }
 function lantern(x,y){
  rect(x-4,y-11,9,11,'#4c243b');rect(x-3,y-9,7,7,'#ff9750');rect(x-2,y-8,4,5,'#fff7a3');
  rect(x-5,y-12,11,2,'#b3564d');rect(x-2,y-14,5,3,'#6a3746');
  haloLive(x,y-5,18+sin(t*5),'#ffab3788')
 }
 function fireflies(x,w,y,h){
  for(let j=0;j<23;j++){
   let a=x+w*rand(j+106)+8*sin(t*.7+j*2),b=y+h*rand(j*7)+4*sin(t+j*2);
   if(a>114&&a<262)continue;
   g.globalAlpha=.56+.44*sin(t*2.1+j*8);haloLive(a,b,4,'#ffc76596');rect(a,b,1,1,'#ffecad')
  }g.globalAlpha=1
 }
 function sunset(){
  layer('pier',()=>{
   box(0,123,376,52,'#452041');
   for(let i=0;i<7;i++){
    let y=123+i*8;box(0,y,376,7,i%2?'#8f415e':'#77355c');
    for(let j=0;j<42;j++)box(rand(i*7+j)*376,y+rand(j+28)*5,rand(j+13)*15,1,'#ffab7326');
    box(0,y,376,1,'#d07575');for(let j=0;j<4;j++)box(i%2*64+j*107,y,1,7,'#392142')
   }
   for(let i=0;i<9;i++)box(i*47,100,4,24,'#49244b');
   box(0,104,376,3,'#672b52');box(0,104,376,1,'#f38864');
   box(0,113,376,2,'#673150')
  });
  for(let x=0;x<376;x++){
   let y=4+sin(pi*(x%188)/188)*12;
   rect(x,y,1,1,'#3d2250');
   if(x%16===6){
    let color=x%32===6?'#ffb180':'#ff93c4';
    rect(x,y,1,4,'#461b45');dot(x,y+5,2,color);rect(x,y+4,1,2,'#fff9bf');haloLive(x,y+5,8+sin(t*2+x),'#ffb66673')
   }
  }
  for(let i=0;i<3;i++){
   let x=87+i*131;poly(['#ffde912b','#ff9fc132','#8cbbff24'][i],[x,0],[x+sin(t*3+i)*65-36,140],[x+sin(t*3+i)*65+36,140])
  }
 }
 function clearSky(){
  if(scene===4){lake(4);campfire();return}
  if(scene===3){lake(3);sunset();return}
  mountain(310);
  layer('plateau'+scene,()=>{
   meadow(117);
   for(let side of [0,1]){
    c.save();if(side){c.translate(376,0);c.scale(-1,1)}
    for(let i=0;i<22;i++)conifer(rand(i)*76,121,15+rand(i+12)*64,'#20485a','#36625a');
    leaves(23,125,27,'#234940','#316552','#669457','#aed062');
    leaves(22,164,24,'#20474a','#236057','#488455','#a7c95c');
    c.restore()
   }
  });
  fireflies(0,376,70,67)
 }
 // A bend in the river. Use the same banks for the foam, rocks and reflections.
 function bank(y,side){
  return R(176+sin(y*.071)*22+(y-91)*.14+(side?33+(y-91)*.58:0))
 }
 function flowers(x,y,seed,count){
  for(let k=0;k<count;k++){
   let u=R(x+rand(seed+k)*32),v=R(y+rand(seed+k*2+7)*10);
   box(u,v-4,1,5,'#3d7745');box(u+1,v-2,2,1,'#91c252');
   box(u-1,v-6,3,2,['#ff9f91','#fff0c0','#ffd665','#db8ac2'][k%4]);box(u,v-5,1,2,'#ffcb50')
  }
 }
 function river(){
  mountain(80);
  layer('river',()=>{
   for(let i=0;i<95;i++){
    let x=R(rand(i+8)*376),height=10+rand(i*6)*36;
    if(Math.abs(x-200)>18)conifer(x,98,height,'#254559','#366267')
   }
   meadow(91);
   let water=gradient(90,173,['#ffe9a4','#70ccc0','#368e9d','#265d82']);
   for(let y=91;y<174;y++){
    let a=bank(y,0),b=bank(y,1);
    box(a-5,y,b-a+10,1,'#d5be73');box(a-2,y,b-a+5,1,'#937f57');
    box(a,y,b-a,1,water);
    for(let j=0;j<2;j++){
     let x=j?b:a,sgn=j?-1:1;
     box(x,y,sgn*(2+rand(y+j)*4),1,'#4da9aa');box(x+sgn*2,y,sgn*(1+rand(y)*2),1,'#dcf7d09c');
     if(y%4===1){
      let v=x-sgn*(4+rand(y)*2);box(v,y-4,1,4,'#40925d');box(v-1,y-3,1,2,'#b7d453')
     }
    }
   }
   for(let j=0;j<65;j++){
    let y=R(92+rand(81+j)*80),x=bank(y,j%2)+(j%2?1:-1)*(3+rand(j)*6),w=R(rand(43+j)*3);
    ellipse(x,y,w+1,2,'#67615a');ellipse(x,y-1,w+1,1,'#c8b69b')
   }
   for(let [x,y,w] of [[18,78,34],[109,86,22],[151,94,18],[257,86,29],[308,94,22],[362,106,15],[10,141,23],[133,127,12],[269,138,15],[311,124,19],[348,139,19]]){
    leaves(x,y,w,'#254e45','#356a48','#58954d','#a7cb57',x)
   }
   for(let [x,b] of [[38,130],[350,118]]){
    for(let y=36;y<=b;y++){
     let w=R(6+Math.max(0,y-b+9)*1.36);
     box(x-w,y,2*w,1,'#492d39');box(x-w*.62,y,w,1,'#815044');box(x+3,y,w*.43,1,'#b17648');
     if(y%8>1)box(x-2,y,2,1,'#63373b')
    }
    for(let j=0;j<4;j++)leaves(x-16+j*12,40+rand(x+j)*10,32,'#163b3e','#236149','#478443','#8eb84f',j+x)
   }
   for(let i=0;i<8;i++)leaves(i%2?351-rand(i)*49:rand(i)*70,11+rand(i+73)*15,34,'#19443e','#307145','#528e40','#bdd961',i*4+48);
   for(let i=0;i<15;i++){
    let x=R(i%2?rand(i)*84:376-rand(i)*79),h=R(rand(i+34)*38+27);
    box(x,0,1,h,'#164744');
    for(let j=0;j<h;j+=4)box(x-(j%8===0?2:0),j,3,3,'#255f45')
   }
   for(let [x,y] of [[0,140],[110,162],[235,159],[334,148],[322,108],[120,110],[10,119]])flowers(x,y,x+y,10);
   for(let [x,y] of [[6,170],[32,181],[330,179],[368,168]]){
    leaves(x,y,26,'#193a3d','#1e5244','#3b7850','#6d9e42',x)
   }
   // The other monkey sits in a fork of the tree.
   for(let i=0;i<37;i++){
    let b=65-i*.16+Math.max(0,i-27)*.66;
    box(315+i,b,1,5,'#542e35');box(315+i,b,1,2,'#b27542')
   }
  });
  for(let i=0;i<92;i++){
   let y=93+(i*53+t*(1+i%3))%81,a=bank(y,0)+4,w=bank(y,1)-a-10;
   let x=a+w*rand(i+11)+2*sin(t+i);
   rect(x,y,2+i%6,1,i%3?'#c4ffeb6b':'#fff8ceca')
  }
  for(let j=0;j<7;j++){
   let x=149+j*13,h=147+sin(j*6.8)*5;
   oval(x,h+2,9,2,'#36566e');oval(x,h,7,3,'#776974');oval(x,h-1,6,2,'#baa394');
   rect(x-4,h-2,6,1,'#ffe7bd');rect(x-5+sin(t*2+j),h+4,8,1,'#fbeccd')
  }
  for(let [x,y] of [[184,129],[193,126],[214,160],[206,164],[174,120]]){
   let v=y+sin(t*2+x)*.84;oval(x,v,5,2,'#286959');oval(x,v-1,5,1,'#7fb94c');
   if(x%2===0){rect(x-2,v-3,5,2,'#ff9ea2');rect(x-1,v-4,3,2,'#ffe4c4')}
  }
  oval(98,159,14,3,'#28483d66');oval(59,161,13,3,'#28483d66');
  for(let i=0;i<6;i++){
   let x=127+rand(i)*147+sin(t*1.2+i*2)*12,y=57+rand(i+2)*62+sin(t*2.4+i)*4;
   let w=R(1.6+sin(t*13+i));rect(x-w,y,w*2,2,i%2?'#ffde73':'#ff9dc1');rect(x,y,1,3,'#79474a')
  }
  fireflies(0,376,46,81)
 }
 function fallsAt(x){
  // A stepped cliff, capped in moss. A second, finer stream fans out beside it.
  layer('falls',()=>{
   for(let i=-82;i<83;i++){
    let n=Math.floor(i/11),h=R(39+Math.max(0,Math.abs(i)-38)*2.2+rand(n)*14);
    let a=82+i;
    box(a,h,1,181-h,['#394459','#535066','#625d6a','#494659'][Math.abs(n)%4]);
    box(a,h,1,3+rand(i)*5,'#84a761');box(a,h+9,1,rand(i)*19,'#427862');
    if(i%5===0)box(a,h+19,2,40+rand(i)*29,'#2e364b6e')
   }
   for(let i=0;i<9;i++){
    let x=35+i*12;conifer(x,53,12+rand(i)*20,'#203d47','#35625a')
   }
   for(let [x,y] of [[43,47],[109,43],[123,58],[53,81],[23,100],[131,103],[35,129]])leaves(x,y,13,'#264659','#2c6562','#4a8860','#94b760',x);
   for(let [x,y,w] of [[53,48,12],[66,53,28],[96,50,6]]){
    for(let i=0;i<w;i++){
     let h=y+R(sin(i)*2);
     box(x+i,h,1,160-h,['#4eb6bd','#87d6db','#b0eae5','#83cbd1'][Math.floor(rand(x+i)*4)]);
     box(x+i,h,1,3+rand(i)*6,'#e6fbf2')
    }
   }
   box(0,154,165,20,gradient(154,174,['#3b9da6','#346685']))
  },x-82,0,165,174);
  for(let j=0;j<36;j++){
   let a=x-28+rand(j)*45,b=59+(j*37+t*(55+rand(j)*42))%96;
   rect(a,b,1+j%2,4+j%13,'#f0fffeab')
  }
  for(let j=0;j<23;j++){
   let a=x-45+j*4,h=154+sin(t*4+j)*3;
   dot(a,h,5+j%4,j%3?'#b4e2e8':'#dffcf7');rect(a-4,h+8,8,1,'#9de7e8');
   rect(a,h-8-rand(j)*8,1,2,'#ffffff90')
  }
 }
 function titleLedge(){
  layer('lookout',()=>{
   for(let i=0;i<42;i++){
    let x=rand(i)*376;conifer(x,160,23+rand(i+7)*60,'#183746','#235052')
   }
   for(let x=0;x<376;x++){
    let y=R(130+Math.max(0,211-x)*.1+Math.max(0,x-350)*-.5);
    box(x,y,1,55,'#413348');box(x,y,1,12+rand(Math.floor(x/8))*15,'#75525a');
    box(x,y,1,9+rand(x)*5,'#4c7144');box(x,y,1,3+rand(x)*3,'#b7b65f')
   }
   for(let i=0;i<7;i++)leaves(i*60,174,27,'#16343f','#1d4952','#2b6057','#588252',i+23);
   for(let x of [8,34,73,170,194,337,361])flowers(x,x<170?138:128,x,12);
   for(let x of [9,199,366])leaves(x,136,17,'#1e4741','#316447','#498456','#a3be5b',x)
  });
  fireflies(0,376,85,64)
 }
 function theatre(){
  layer('hill',()=>{
   meadow(64);
   for(let i=0;i<40;i++){
    let x=R(rand(i)*376);conifer(x,68,8+rand(i+54)*17,'#4c7870','#699165')
   }
   for(let x of [0,18,332,354])leaves(x,71,19,'#305d4e','#488659','#77a451','#a9c966',x);
   for(let x of [0,323,345]){flowers(x,108,x+2,12);flowers(x,151,x,19)}
  })
 }
 function petals(){
  const count=mode==='applause'?53:14;
  for(let j=0;j<count;j++){
   let x=(rand(j+13)*376+t*11+sin(j*3+t*2)*7)%376;
   let y=(rand(j+31)*178+t*(13+rand(j+8)*19))%178;
   if(y<103&&x>118&&x<247)continue;
   rect(x,y,1+Math.abs(sin(t*3+j))*2,1+j%2,j%3?'#ffb6b5':'#fff8df')
  }
 }
 let wish=-Infinity;
 function makeWish(){wish=t}
 function constellation(){
  let a=t-wish;
  if(a<0||a>=9)return;
  let points=[[187,53],[154,32],[157,20],[169,16],[178,18],[187,27],[196,18],[205,16],[217,20],[220,32],[187,53]];
  let v=clamp(a*6,0,10);
  g.save();g.globalAlpha=ease((9-a)/1.7);
  for(let j=0;j<v;j++){
   let [x,y]=points[j],[u,h]=points[j+1],q=Math.min(1,v-j);
   linePath([[x,y],[x+(u-x)*q,y+(h-y)*q]],'#ffccddac',.85);
   haloLive(x,y,5,'#ff99daac');star(x,y,'#fff1cb');
   if(sin(t*5+j*1.4)>.8)rect(x,y-3,1,7,'#fff6f6')
  }
  g.restore()
 }
 function rockFace(cam,H){
  for(let x=Math.floor(cam/21)*21;x<cam+400;x+=21){
   if(x>598&&x<744)continue;
   let a=x-cam,h=H(x),chill=x>1350;
   let r=rand(x)*24+8;
   if(h>147)continue;
   poly('#362e472f',[a-7,h+23],[a+5,h+29],[a+3,h+34+r],[a-5,h+57+r],[a-9,h+36]);
   linePath([[a-6,h+22],[a+4,h+29],[a,h+30+r]],'#b58a7b4a',1);
   if(rand(x+1)>.65)for(let j=0;j<4;j++){
    let u=a+j*2,y=H(x+j*2),len=R(rand(x+j*3)*13)+5;
    rect(u,y+3,1,len,chill?'#b9d8eb':'#508149');
    rect(u+1,y+len,1,2,chill?'#edfafa':'#8faa55')
   }
  }
  let b=664-cam;
  if(b>-100&&b<490)for(let s of [-1,1]){
   let x=b+(s>0?61:-54),h=H(660);
   for(let j=0;j<4;j++){
    let u=x+s*(j%2?2:-3),v=h+14+j*17;
    poly('#634858',[u-10,v+7],[u-7,v-5],[u+4,v-7],[u+9,v+5],[u,v+12]);
    poly('#95695d',[u-10,v+7],[u-7,v-5],[u+4,v-7],[u+1,v+2]);
    rect(u-6,v-6,10,2,'#699351')
   }
  }
 }
 return {rockFace,makeWish,mountain,sky:clearSky,river,fallsAt,titleLedge,theatre,petals,fireflies,haloLive};
})();
