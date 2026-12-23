// Local keepsake, rendered from the current artwork without any HUD or menu.
const Postcard=(()=>{
 const stamps=[
 ["...bbbb...","..bbbbbb..","...aaaa...","..awaaaa..",".awaaaaaa.",".awaaabbb.",".abbbbbbb.",".abdbbbdb.",".abbbddbb.",".abbbbbbb.","..bbbbbb.."],
 [".....p.....","...ppprp...","..prppprr..","..rprpprp..","...rrprr...","....rrr....",".....g...g.",".....g..gg.","..gg.g.gg..","...gggg....",".....g....."],
 ["....ddd....","...ddddd...","..ddddddd..","..dwdwdwd..","..dwwowwd..",".ddwwwwwdd.","dddwwwwwddd","d.dwwwwwd.d","..ddwwwdd..","...ddddd...","..ooo.ooo.."],
 ["........pp.",".....ppppp.","..ppppp..p.","..pp...ppp.","..p......p.","..p......p.","..p....ppp.","..p...pppp.","ppp....pp..","ppp........","pp........."],
 ["..p...p....","...p...p...","..p...p....","...........","aaaaaaaaa..","abbbbbbbbaa","baaaaaaabab","baaaaaaabbb",".baaaaab...","..bbbbb....",".ddddddd..."]
 ];
 function make(){
  const card=document.createElement('canvas');card.width=1600;card.height=920;
  const q=card.getContext('2d');
  const block=(x,y,w,h,color)=>{q.fillStyle=color;q.fillRect(x,y,w,h)};
  const ink='#39284e',berry='#ac4563',paper='#fff1d7';
  block(0,0,1600,920,'#eac99d');block(6,6,1588,908,paper);
  block(42,42,1516,708,ink);q.imageSmoothingEnabled=false;
  q.drawImage(g.canvas,48,48,1504,696);
  const colors={b:'#32659b',a:'#6bc5da',d:ink,w:'#fffdf1',p:'#e26686',r:'#9d365e',g:'#358270',o:'#f8a334'};
  for(let i=0;i<5;i++){
   const cx=592+i*104;
   if(i<4)for(let j=0;j<4;j++)block(cx+32+12*j,830,5,4,'#bc847e');
   stamps[i].forEach((row,j)=>[...row].forEach((letter,k)=>{
    if(colors[letter])block(cx-22+k*4,810+j*4,4,4,colors[letter])
   }))
  }
  q.font='60px VCR,monospace';q.fillStyle=ink;q.fillText('MEOW & AVII',54,836);
  q.font='29px VCR,monospace';q.fillStyle=berry;q.fillText('ROMEO AND JULIET',57,877);
  q.textAlign='right';q.font='46px VCR,monospace';q.fillStyle=ink;q.fillText('1:07 AM',1546,832);
  q.font='29px VCR,monospace';q.fillStyle=berry;q.fillText('07 JAN 2027',1545,874);
  return card
 }
 function save(){
  const photo=make();
  try{
   const link=document.createElement('a');
   link.download='Meow-and-Avii-107.png';
   link.href=photo.toDataURL('image/png');
   document.body.append(link);link.click();link.remove()
  }catch{
   notice('Open the hosted game to save photos.')
  }
 }
 return {make,save}
})();
