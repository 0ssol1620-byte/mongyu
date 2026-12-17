// Paper scenery behind the collision layer. Use the song clock so the
// inhabitants freeze with the game. All dimensions below are art pixels.
(function(root){
'use strict';
const ink='#120e30',cream='#fff4b0',tau=Math.PI*2;
function block(c,color,x,y,w,h){
 c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);
}
function line(c,color,x,y,x2,y2,width=1){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();
}
function disc(c,color,x,y,r){
 for(let i=-r;i<r;i++){
  const d=Math.round(Math.sqrt(r*r-(i+.5)**2));block(c,color,x-d,y+i,d*2,1);
 }
}
function stars(c,w,h,t,color){
 for(let i=0;i<46;i++){
  const x=(17+i*139)%w,y=(i*i*7+i*53)%Math.floor(h*.73);
  block(c,i%3?color:cream,x,y,1,1);
  if((i+t*.6)%9<2){block(c,color,x-2,y,5,1);block(c,color,x,y-2,1,5)}
 }
}
function cloud(c,w,h,t,color){
 for(let i=0;i<8;i++){
  const x=(89*i+t*(i%2?1.2:2.7))%(w+100)-66,y=h*(.19+i%3*.21)+i*5;
  block(c,color,x,y,46,2);block(c,color,x+11,y-3,24,3);block(c,color,x+17,y-6,11,3);
  block(c,color,x+51,y,8,1);
 }
}
function cables(c,w,h,t,col){
 const offset=t*2%146;
 const y=h*.27;
 for(let i=-1;i*146<w+146;i++){
  const x=i*146+23-offset;
  block(c,col,x,y-13,3,48);block(c,col,x-4,y-7,11,2);
  for(let n=-1;n<=1;n++)block(c,col,x+4*n,y-10,2,4);
  for(const a of [0,6]){
   c.beginPath();c.moveTo(x+1,y+a-6);c.quadraticCurveTo(x+81,y+17+a,x+147,y+a-6);
   c.strokeStyle=col;c.lineWidth=.8;c.stroke();
  }
  for(let n=0;n<3;n++){
   const left=x+55+n*6;
   block(c,col,left,y+(n?2:1),4,3);block(c,col,left+2,y+(n?0:-1),2,2);
  }
 }
}
function roofs(c,w,h,t,depth,color,light){
 const step=depth?21:14,shift=t*(depth?3.1:1.1);
 for(let i=Math.floor(shift/step);i*step<w+shift+step;i++){
  const x=Math.floor(i*step-shift),v=(i*73+19)%41,y=Math.round(h*(depth?.92:.84)-v*.8);
  block(c,color,x,y,step+1,h);
  block(c,color,x+3,y-4,8,4);
  if(i%3===1){
   block(c,color,x+8,y-17,1,14);block(c,color,x+6,y-15,6,1);
   block(c,'#ff647e',x+8,y-17,1,1);
  }
  for(let row=0;row<(depth?6:4);row++)for(let col=0;col<3;col++){
   if((row*2+v+col*3)%7<3)block(c,light,x+2+col*(depth?6:4),y+4+row*5,depth?3:2,2);
  }
 }
}
function city(c,w,h,t,a){
 stars(c,w,h,t,'#d692df');cloud(c,w,h,t,'#ff909529');
 root.MongyuTitleCity.sun(c,w*(a%2?.68:.31),h*.75,Math.min(44,h*.17),t,w);
 roofs(c,w,h,t,0,'#633072','#ff9c81');roofs(c,w,h,t,1,ink,'#c6589c');
 cables(c,w,h,t,'#261235ad');
}
function fish(c,x,y,col){
 block(c,col,x,y,6,3);block(c,col,x-1,y+1,2,1);block(c,col,x+6,y,2,1);
 block(c,col,x+6,y+2,2,1);block(c,ink,x+1,y+1,1,1);
}
// An enormous postal whale. The envelope, hat and sleepy eye share one grid.
function whale(c,x,y,t){
 c.save();c.translate(Math.round(x),Math.round(y));
 const blue='#142453',trim='#4384aa';
 for(const [l,b,w,h] of [[1,-7,39,12],[4,-10,26,18],[9,-12,13,3],[34,-5,11,6],[41,-8,7,6],[45,-11,3,7],[48,-13,7,3],[39,-14,6,4]]){
  block(c,blue,l,b,w,h);
 }
 block(c,trim,2,3,22,3);block(c,trim,5,6,13,2);
 block(c,blue,19,2,8,7);block(c,blue,24,7,5,4);
 block(c,'#fda096',4,0,4,1);block(c,cream,8,-5,2,2);
 block(c,blue,4,-14,17,3);block(c,'#f78b79',9,-18,11,4);block(c,cream,14,-17,2,2);
 block(c,cream,24,-8,10,6);
 for(let n=0;n<4;n++){block(c,'#ef7873',24+n,-8+n,2,1);block(c,'#ef7873',32-n,-8+n,2,1)}
 block(c,'#70eaff',18,-19,1,5);block(c,'#70eaff',17,-21,4,2);
 for(let i=0;i<5;i++){
  const u=(t*.48+i*.2)%1;
  block(c,'#c7ffff',19+(i%2?1:-1)*u*11,-22-21*u*(1-u),2,2);
 }
 c.restore();
}
function ocean(c,w,h,t){
 for(let i=0;i<7;i++){
  const x=(i+.2)*w/6+6*Math.sin(i+t*.15);
  c.fillStyle='#93ffff10';c.beginPath();c.moveTo(x,0);c.lineTo(x+7,0);
  c.lineTo(x-31,h*.7);c.lineTo(x-69,h*.7);c.fill();
 }
 for(let j=0;j<3;j++)for(let i=0;i<w;i+=6){
  block(c,['#afffff61','#70efe84b','#94f6ff1f'][j],i,h*.095+Math.sin(i*.1+t*.46+j)*2+j*4,6,1);
 }
 for(let i=0;i<24;i++){
  const x=i*73%w+4*Math.sin(i+t*.25),y=h-(i*47+t*(2+i%4))%h;
  c.strokeStyle='#a7fff86b';c.lineWidth=.6;c.beginPath();c.arc(x,y,1+i%4,0,tau);c.stroke();
 }
 whale(c,w+24-(t*3.3+w*.43)%(w+95),h*.28+Math.sin(t*.33)*4,t);
 for(let i=0;i<9;i++)fish(c,w+10-((i*11+t*4)%(w+20)),h*.71+(i*37)%22+Math.sin(i+t)*2,i%3?'#40abcf':'#fdc8a1');
 for(let i=0;i<=w+9;i+=9){
  const top=h*.88+11*Math.sin(i*.13+t*.1);
  block(c,'#093465',i,top,10,h);
  for(let n=0;n<5;n++){
   block(c,'#124d7a',i+Math.sin(n+t*.3)*2,top-n*3,3,4);
   if(n%2)block(c,'#3592a1',i+2,top-n*3,3,1);
  }
  block(c,ink,i,h*.95+8*Math.cos(i*.1),10,h);
 }
}
function playground(c,w,h,t,a){
 stars(c,w,h,t,'#ac9fff');cloud(c,w,h,t,'#edaaff24');
 const x=w*(a%2?.28:.72),y=h*.27;
 disc(c,'#fac3eb',x,y,22);disc(c,'#fff0b9',x-1,y-2,20);
 disc(c,'#ffc69f',x-9,y-5,4);disc(c,'#ffc69f',x-4,y,2);disc(c,'#ffc69f',x+6,y+9,3);
 for(let i=0;i<w;i+=4){
  block(c,'#543a9d',i,h*.79+9*Math.sin(i*.07),4,h);
  block(c,ink,i,h*.92+12*Math.cos(i*.04),4,h);
 }
 const cx=w*.31,cy=h*.8,rad=35;
 for(const sign of [-1,1])line(c,ink,cx,cy,cx+sign*16,h,3);
 for(const r of [rad,rad-3]){
  c.strokeStyle='#ed94c4';c.lineWidth=.9;c.beginPath();c.arc(cx,cy,r,0,tau);c.stroke();
 }
 for(let i=0;i<10;i++){
  const angle=tau*i/10+t*.046,gx=cx+rad*Math.cos(angle),gy=cy+rad*Math.sin(angle);
  line(c,'#a775ba',cx,cy,gx,gy);
  block(c,ink,gx-4,gy,8,7);block(c,i%2?'#ffc772':'#97ece2',gx-3,gy+1,6,3);
  block(c,'#fd6895',gx-4,gy-1,8,1);
 }
 disc(c,ink,cx,cy,4);disc(c,cream,cx,cy,2);
 for(let i=0;i<4;i++){
  const px=w*(i+.35)/4,py=h*.2+Math.sin(i*13.7)*13;
  line(c,'#f5b4fa73',px,0,px,py,.6);block(c,cream,px-3,py,7,1);block(c,cream,px,py-3,1,7);block(c,cream,px-1,py-1,3,3);
 }
}
function train(c,w,h,t){
 stars(c,w,h,t,'#efa5d7');cloud(c,w,h,t,'#ffdb923e');
 const y=Math.floor(h*.72);
 disc(c,'#ffc292',w*.64,h*.25,23);disc(c,cream,w*.64,h*.25,20);
 const cx=w*.64,cy=h*.25;
 line(c,ink,cx,cy,cx,cy-15,2);line(c,ink,cx,cy,cx+10,cy-6,2);
 roofs(c,w,h,t,0,'#772d68','#e68179');
 block(c,ink,0,y+32,w,4);
 for(let i=0;i<w+60;i+=60)block(c,ink,i-(t*6%60),y+34,7,h);
 const move=t*14;
 for(let k=Math.floor(move/116);k*116-move<w+116;k++){
  const x=k*116-move;
  block(c,ink,x,y,114,30);block(c,'#b93857',x+1,y+2,112,23);
  block(c,cream,x,y+20,114,2);block(c,'#6de9da',x+3,y-2,106,2);
  for(let i=0;i<6;i++){
   const left=x+i*18+5;
   block(c,ink,left,y+4,15,14);block(c,'#ffb15e',left+1,y+5,13,11);
   block(c,cream,left+1,y+5,13,2);block(c,ink,left+5,y+10,5,5);block(c,ink,left+3,y+14,9,3);
   if(i===2){block(c,ink,left+4,y+8,1,4);block(c,ink,left+9,y+8,1,4)}
   if(i===4)block(c,ink,left+11,y+9,1,6);
  }
  for(const d of [10,22,92,104])disc(c,ink,x+d,y+29,4);
 }
}
const colors=[
 ['#160f38','#40215f','#ea497b','#ff995f'],['#119bab','#0e446f','#123661','#095674'],
 ['#160f41','#382569','#7841a7','#db7ba8'],['#290f42','#89356a','#fc7864','#693870']
];
function paint(c,width,height,run,zone,t,express,reduced){
 const u=Math.max(1,Math.min(width/180,height/270)),w=Math.ceil(width/u),h=Math.ceil(height/u);
 const tones=colors[express?3:zone],g=c.createLinearGradient(0,0,0,height);
 const chapter=run.familyIndex||0;
 g.addColorStop(0,tones[0]);g.addColorStop(.44,tones[1]);g.addColorStop(.71,tones[2]);g.addColorStop(1,tones[3]);
 c.save();c.fillStyle=g;c.fillRect(0,0,width,height);c.scale(u,u);
 const phase=(reduced?0:t)+chapter*7+(run.mapChanges||0)*3;
 if(express)train(c,w,h,phase);
 else if(zone===0)city(c,w,h,phase,chapter);
 else if(zone===1)ocean(c,w,h,phase);
 else playground(c,w,h,phase,chapter);
 // Subtle chapter-specific weather stays behind the active path.
 if(!express&&chapter>0){
  const falling=chapter===9||chapter===1;
  for(let i=0;i<22;i++){
   const px=(i*87+phase*(i%3+1))%w,py=(i*113+phase*(falling?22:5))%h;
   if(chapter===9)line(c,'#ffdbec69',px,py,px-2,py+8,.65);
   else if(chapter===1||chapter===6){
    c.strokeStyle='#c5eff56e';c.lineWidth=.6;c.beginPath();c.arc(px,h-py,2+i%6,0,tau);c.stroke();
   }else if(chapter===4||chapter===5){
    block(c,'#ffac59b0',px,py,3,2);block(c,'#fefca6c0',px+1,py-1,1,1);
   }else if(chapter===2||chapter===3){
    block(c,'#fcb3c478',px,py,3,3);block(c,'#fcb3c478',px+1,py-1,1,1);
   }else{
    block(c,'#fff2a87a',px,py,7,1);block(c,'#ffbe8e7a',px+2,py+1,3,2);
   }
  }
 }
 c.restore();
}
// The resident stands on a foreground station platform that opens only
// after a fold. A low landscape viewport leaves the lane unobstructed.
function visitor(c,run,opt){
 const {width:w,height:h}=opt.viewport,room=run.roomFlow;
 if(!room||h<w*.94||!root.MongyuNightCast)return;
 const reduced=opt.reduced||opt.dreamIntensity==='calm';
 const u=reduced?1:Math.min(1,Math.max(0,((run.songTime??run.time)-room.start)*2.8));
 const size=Math.min(w*.16,h*.085,67),y=h*.858+size*(1-u),x=w*(room.index%2?.22:.77);
 c.save();c.globalAlpha=u;
 const left=room.index%2?0:x-size*.92;
 const width=room.index%2?x+size*.92:w-left;
 block(c,ink,left,y,width,h);block(c,'#dea0db',left,y,width,2);
 for(let i=0;i<width-11;i+=11)block(c,'#663e78',left+i,y+4,8,3);
 const t=reduced?0:run.time;
 if(room.index%3===2){
  // Two empty spots on the pass, two passengers. The little shadow only
  // gets its companion when the paper plane made it onto this trip.
  const duo=run.expressRoom===room.index;
  c.save();c.translate(x+(duo?size*.34:0),y);c.scale(-1,1);
  root.MongyuMobile.sprite(c,{x:0,y:0,child:true,pose:'stand',bodyHeight:size*.78,grin:duo},{poseTime:t},reduced);
  c.restore();
  if(duo)root.MongyuMobile.dog(c,{x:x-size*.34,y,bodyHeight:size*.42,strideDistance:10},{poseTime:t},reduced);
 }else if(room.index%3===1){
  root.MongyuMobile.dog(c,{x,y,bodyHeight:size*.58,strideDistance:t*64},{poseTime:t},reduced);
 }else root.MongyuNightCast.visit(c,run.slot.number,x,y,size,t,reduced);
 c.restore();
}
const api={paint,visitor};
root.MongyuStreets=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
