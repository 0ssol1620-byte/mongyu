// The same stage bounds position the HTML controls and the skyline, even in split screen.
(function(root){
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function layout(w,h){
 const wide=w>=Math.max(460,h*1.12);
 const button=clamp(Math.round(h*.068),44,58);
 const gap=clamp(Math.round(h*.014),8,14);
 const controls=button*2+44+gap*2;
 const margin=clamp(Math.round(h*.043),8,60);
 const menuY=Math.min(h-controls-margin,wide?Math.round(h*.54+(h*.46-controls)*.35):h*.725);
 const top=wide?Math.min(h*.24,menuY*.433):Math.min(h*.18,(menuY-20)*.26);
 const logo=Math.floor(Math.min(w*(wide?.166:.31),top*(wide?1.04:1.05),145));
 const y=wide?h*.72:menuY-clamp(h*.074,26,96);
 const x=w*(wide?.718:.5);
 const r=Math.min(w*(wide?.179:.279),wide?h*.288:(y-top-logo*.55-46)*.515);
 return {wide,x,y,r:Math.max(38,r),button,gap,top,logo,menuY,menuX:wide?w*.244:w*.5,
   menuWidth:Math.floor(Math.min(w*(wide?.389:.732),335))};
}
function fit(element,w,h){
 const {button,gap,top,logo,menuY,menuX,menuWidth}=layout(w,h);
 for(const [name,value] of Object.entries({button,gap,top,logo,menuY,menuX,menuWidth}))
  element.style.setProperty('--city-'+name,value+'px');
}
function sparkle(c,x,y,size,color){
 c.fillStyle=color;
 c.fillRect(x-size,y-1,size*2,2);c.fillRect(x-1,y-size,2,size*2);
 if(size>4)c.fillRect(x-2,y-2,4,4);
}
function skyline(c,w,y,x,r,t,near){
 const step=Math.max(13,Math.round(r*(near?.24:.16)));
 const offset=step+t*(near?10:4);
 const roof=near?'#1c103e':'#713271';
 for(let i=Math.floor(offset/step)-1;i<Math.ceil((w+offset)/step);i++){
  const left=Math.floor(i*step-offset),index=i+121;
  const height=(near?.08:.18)+((index*17)%13)*.023;
  const edge=clamp(Math.abs(left+step*.5-x)/r-.49,0,1);
  const top=Math.round(y-r*(height+edge*(near?.36:.59)));
  c.fillStyle=roof;c.fillRect(left,top,step+1,y-top);
  if(index%3!==1)c.fillRect(left+step*.25,top-5,step*.57,6);
  if(index%4===0){
   const antenna=near?13:24;
   c.fillRect(left+step*.5,top-antenna,2,antenna);
   c.fillStyle='#fff1ab';c.fillRect(left+step*.5,top-antenna,2,2);
  }
  c.fillStyle=near?'#42205d':'#b34480';
  c.fillRect(left,top,step*.12,y-top);
  for(let k=0;k<15;k++){
   const wy=top+5+Math.floor(k/3)*step*.28;
   if(wy>y-4)break;
   if((index*5+k*k+index*k)%7<3)continue;
   c.fillStyle=near?['#ffb065','#ff6191','#8653ba','#56dae4'][(index+k)%4]:'#e96599';
   c.fillRect(Math.round(left+step*(.23+k%3*.24)),Math.floor(wy),Math.ceil(step*.13),Math.ceil(step*.09));
  }
 }
}
function draw(c,opts){
 const {width:w,height:h}=opts.viewport;
 const {wide,x,y,r,top,menuX,logo}=layout(w,h);
 const t=opts.reduced?0:opts.time||0;
 const beat=t*2.5,phase=beat%1;
 c.save();
 const sky=c.createLinearGradient(0,0,0,y);
 sky.addColorStop(0,'#0e092c');sky.addColorStop(.3,'#28104f');
 sky.addColorStop(.59,'#61218e');sky.addColorStop(.81,'#ea4984');sky.addColorStop(1,'#ffac6e');
 c.fillStyle=sky;c.fillRect(0,0,w,h);
 const cy=y-r*.85;
 const haze=c.createRadialGradient(x,cy,r*.56,x,cy,r*1.98);
 haze.addColorStop(0,'#ffb565aa');haze.addColorStop(.57,'#ff5a883b');haze.addColorStop(1,'#fc458400');
 c.fillStyle=haze;c.fillRect(0,0,w,y);
 for(let i=0;i<Math.min(250,40+w*y/3100);i++){
  const sx=Math.floor(w*((i*83)%257)/257),sy=Math.floor(y*.83*((i*i*3+i*13)%211)/211);
  if(Math.abs(sx-menuX)<logo*1.05&&Math.abs(sy-top)<logo*.94)continue;
  c.globalAlpha=.62+.32*Math.sin(t*2.5+i);
  const color=['#ffe79c','#efb3fb','#b6fff8'][i%3];
  if(i%8===1)sparkle(c,sx,sy,i%5+2,color);
  else{c.fillStyle=color;c.fillRect(sx,sy,i%3?2:3,2)}
 }
 for(const sign of [-1,1]){
  const sx=menuX+sign*logo*1.12,sy=top+sign*logo*.29;
  c.globalAlpha=.83+.16*Math.cos(t*3.4*sign+1);
  sparkle(c,sx,sy,Math.round(logo*.068),sign<0?'#80fff1':'#ffdc7a');
  sparkle(c,sx-sign*logo*.09,sy+sign*logo*.12,3,'#ff98bd');
 }
 c.globalAlpha=1;
 sun(c,x,cy,r,t,w);
 skyline(c,w,y,x,r,t,false);
 skyline(c,w,y,x,r,t,true);
 const ground=c.createLinearGradient(0,y,0,h);
 ground.addColorStop(0,'#291249');ground.addColorStop(.35,'#190e35');ground.addColorStop(1,'#0e0925');
 c.fillStyle=ground;c.fillRect(0,y,w,h-y);
 c.fillStyle='#140c2a';c.fillRect(0,y,w,18);
 c.fillStyle='#ff658a';c.fillRect(0,y,w,5);
 c.fillStyle='#fff3b6';c.fillRect(0,y,w,2);
 c.fillStyle='#884281';
 for(let i=-1;i<w/26+1;i++){
  const dx=Math.round(i*26-t*90%26);
  c.fillRect(dx,y+9,14,3);c.fillRect(dx-3,y+12,14,3);
 }
 if(wide){
  const veil=c.createLinearGradient(0,0,w*.54,0);
  veil.addColorStop(0,'#100822e0');veil.addColorStop(.65,'#170932ac');veil.addColorStop(1,'#19082c00');
  c.fillStyle=veil;c.fillRect(0,0,w,h);
 }
 const runner={x:x-r*.19,y:y-1,bodyHeight:r*1.27,strideDistance:beat*42+8,renderAngle:0};
 const found=root.MongyuKeepsakes.progress();
 runner.grin=found>=100;
 if(found>=2)root.MongyuMobile.dog(c,{x:x-r*1.14,y:y-1,bodyHeight:r*.46,strideDistance:runner.strideDistance*.72},{poseTime:t},opts.reduced);
 root.MongyuMobile.sprite(c,runner,{poseTime:t,onDark:true},!!opts.reduced,found>=47?'elder':'walker');
 const clockX=x+r*1.07,clockY=y-r*(.31+.35*Math.sin(phase*Math.PI));
 c.save();c.translate(clockX,clockY);
 root.MongyuWake.pixel(c,0,0,0,r*.53,'#ff5583',phase>.91);c.restore();
 for(let i=0;i<3;i++){
  const d=(phase+i/3)%1;
  c.fillStyle=i%2?'#ffba78':'#fff2cb';c.globalAlpha=1-d;
  c.fillRect(x-r*(.61+d*.6),y-r*(.06+d*.11),r*.13,r*.035);
 }
 c.restore();
}
function sun(c,x,cy,r,t,w){
 // A pixel-stepped disc and transparent slits let the skyline show through.
 const disc=c.createLinearGradient(0,cy-r,0,cy+r);
 disc.addColorStop(0,'#fff9b4');disc.addColorStop(.47,'#ffbe60');disc.addColorStop(.8,'#ff7066');disc.addColorStop(1,'#ff467e');
 c.fillStyle=disc;
 for(let i=-42;i<42;i++){
  if(i>0&&(i%6===0||i>15&&i%6===1||i>26&&i%6===2))continue;
  const dx=Math.round(Math.sqrt(42*42-(i+.5)**2))*r/42;
  c.fillRect(x-dx,Math.floor(cy+i*r/42),dx*2,Math.ceil(r/42)+.5);
 }
 for(let i=0;i<14;i++){
  const px=Math.floor(((i*193+2*w-t*7)%(w+180)+(w+180))%(w+180))-100;
  const py=Math.floor(cy+r*((i*27)%17-9)*.08);
  c.fillStyle=i%2?'#ffd5a948':'#ff68a854';c.fillRect(px,py,30+i%4*22,2);
  if(i%3===0)c.fillRect(px+8,py-3,24,3);
 }
}
const api={layout,fit,draw,sun,skyline};
root.MongyuTitleCity=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
