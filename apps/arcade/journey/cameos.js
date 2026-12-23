// The same jersey sprite joins the monkeys on the riverbank and in the stands.
const Cameos=(()=>{
 let plea=-10,cheer=-10;
 function riverTarget(){
  plea=-10;
  target(111,76,32,51,'Tap Nalin in the tree',()=>{plea=t;flash=0})
 }
 function audienceTarget(){
  target(43,77,29,41,'Wave to Nalin in the audience',()=>{cheer=t})
 }
 function heart(x,h,size){
  g.save();g.translate(x,h);g.scale(size,size);
  for(const [j,w] of [3,4,4,3,2,1,0].entries())rect(-w,j-3,2*w+1,1,'#9d3155');
  for(const [j,w] of [2,3,3,2,1,0].entries())rect(-w,j-3,2*w+1,1,'#ff6785');
  rect(-1,-3,3,1,'#9d3155');rect(-2,-2,1,1,'#fffbd4');g.restore()
 }
 function redArm(a,b,c){
  g.save();g.lineCap='round';linePath([a,b,c],'#391c31',4);
  linePath([a,b],'#ef2430',2.7);linePath([b,c],'#ee965f',2.5);
  dot(...c,2,'#452334');dot(...c,1,'#ffc584');g.restore()
 }
 function jersey(height,portion=1){
  let w=height*nalin.naturalWidth/nalin.naturalHeight;
  g.drawImage(nalin,0,0,nalin.naturalWidth,nalin.naturalHeight*portion,-w*.46,-height*.034,w,height*portion)
 }
 function river(){
  // Bark and leafy twig mark the pivot of the dangling arm.
  linePath([[44,81],[74,70],[91,52],[114,49],[124,43]],'#4e3035',5);
  linePath([[44,80],[74,69],[91,51],[114,48],[124,42]],'#b07243',2);
  linePath([[109,49],[113,54],[122,56]],'#593134',2);
  for(let [x,h] of [[123,52],[118,48],[127,49],[130,54],[123,67],[128,66]]){
   oval(x,h-11,4,2,'#276144');oval(x-1,h-12,3,1,'#92c75b')
  }
  if(!nalin.naturalWidth)return;
  let a=t-plea,panic=a<3.4,swing=sin(t*2.1)*.12+(panic?.28*sin(a*6)*Math.exp(-a*.75):0);
  g.save();g.translate(102,50);g.rotate(-.18+swing);
  g.translate(8,4);
  // Hide the printed resting arm and attach one to the fixed branch.
  g.save();g.beginPath();g.moveTo(-13,0);g.lineTo(14,0);if(panic){g.lineTo(14,15);g.lineTo(5,17);g.lineTo(5,28);g.lineTo(14,28)}g.lineTo(14,51);g.lineTo(-11,51);
  g.lineTo(-11,29);g.lineTo(-5.1,27);g.lineTo(-5.1,17);g.lineTo(-13,15);g.closePath();g.clip();
  jersey(49,.57);g.restore();
  // Each leg swings around its own hip, following the motion on the branch.
  const w=49*nalin.naturalWidth/nalin.naturalHeight;
  for(let i of [-1,1]){
   g.save();g.translate(3*i,25);
   g.rotate(i*(-.24+sin(t*4.1+i)*.23)+sin(t*2.1)*.1);
   g.drawImage(nalin,(i===1?.46:0)*nalin.naturalWidth,.56*nalin.naturalHeight,.46*nalin.naturalWidth,.44*nalin.naturalHeight,
    i===1?-3:3-w*.46,.6,w*.46,21.56);g.restore()
  }
  redArm([-5,18],[-11,9],[-8,-4]);
  if(panic)redArm([6,18],[10,15],[13+sin(a*16)*2,9+cos(a*16)*3]);
  g.restore();
  if(panic&&flash<=0){
   g.save();g.globalAlpha=ease(a/.1)*ease((3.4-a)/.33);
   rect(77,25,137,19,'#312137');rect(78,26,135,17,'#ffeed3');
   poly('#ffeed3',[102,42],[105,48],[112,42]);
   g.font='9px VCR,monospace';g.fillStyle='#4c2339';g.textAlign='center';g.fillText('omg amuu save me pls',145,37);
   g.restore()
  }
 }
 function audience(){
  let cheering=mode==='applause'||t-cheer<2.1;
  const b=cheering?Math.abs(sin(t*10))*3:0;
  // Two little spectators in the left-hand row.
  oval(42,97,12,3,'#77463d77');oval(71,95,10,3,'#77463d55');
  monkey(70,83-b);
  if(!nalin.naturalWidth)return;
  g.save();g.translate(42,64-b);g.rotate(.1);
  for(let k of [-1,1]){
   rect(k*4-3,25,7,9,'#231c2a');rect(k*4-3,32,8,4,'#42162e');
   rect(k*4-2,32,6,2,'#dc2a37');rect(k*4-3,35,8,1,'#fff1de')
  }
  g.save();
  if(cheering){g.beginPath();g.rect(-12,0,24,16);g.rect(-5,15,10,14);g.clip()}
  jersey(47,.606);g.restore();
  if(cheering){
   for(let k of [-1,1])redArm([6*k,16],[10*k,14-b],[13*k,8-b+sin(t*15)*2*k]);
   heart(0,-7-b,.95)
  }
  g.restore();
  if(cheering){
   for(let k of [-1,1]){
    linePath([[70+4*k,86-b],[70+9*k,81-b*2]],'#773f31',3);
    dot(70+9*k,81-b*2,2,'#efa760')
   }
   heart(70,66-b,.78)
  }
 }
 return {riverTarget,audienceTarget,river,audience,heart}
})();
