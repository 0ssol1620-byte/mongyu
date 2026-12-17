/* The things Gil used as excuses, in the order he stops believing them. */
(function(root){
'use strict';
const cast=[
 [8,'다섯 분만','#ffbe42','“오 분만 더.”\n저 해, 내 목소리로 울잖아.','해가 영수증을 뱉었다. 미룬 시간만큼 길다.'],
 [20,'출근발','#ff8051','“오늘 일요일인데 어디 가!”\n“월요일 자리 맡으러!”','신발 안에서 모래가 쏟아졌다. 놀이터 모래다.'],
 [31,'산책 단속반','#8cffc3','“산책을 열일곱 번 미룬 주인, 체포!”\n“체포하면 같이 걷나요?” 솔이 나를 넘겼다.','“산책은 됐어. 오늘은 공연 보러 갈래.”'],
 [38,'딴청 벽','#f393e6','“저기요, 길 좀 물을게요.”\n벽이 귀를 떼서 주머니에 넣었다.','벽 뒤에서 아이가 부른다. “여기야!”'],
 [45,'줄줄이','#ffdd70','“전부 내 일이야. 놔!”\n잡아당길수록 할 일이 한 칸씩 늘었다.','맨 끝엔 ‘같이 놀기’가 매달려 있었다.'],
 [58,'귤대장','#ff9b33','“할머니, 저 귤이 절 째려봐요.”\n“네가 걔 동생 먹었잖니.”','담 할머니가 씨 하나를 내 손바닥에 올렸다.'],
 [66,'나중에씨','#6bf1fc','“오늘도 내가 대신 거절해 줄까? 넌 피곤하잖아.”','“피곤해. 그래도 보고 싶어.” 내 목소리로 답했다.'],
 [77,'개찰꾼','#f9a4cc','“차장님, 오늘도 그냥 지나치시죠?”\n여울이 빈 옆자리를 힐끗 봤다.','여울이 삼 년 만에 자기 표를 꺼냈다.'],
 [90,'되감개','#c6a1ff','“이번 일만 끝나면… 이번 일만 끝나면…”\n아, 그 뒤에 뭐랬더라.','“놀자.” 겨우 두 글자였다.'],
 [99,'문 두드리는 소리','#ff668e','딱, 따닥. 문 안에서 꼬리 박수가 들렸다.\n“솔아, 너 여기 있잖아.”','아이가 맨손으로 솔의 박수를 흉내 내고 있었다.']
].map(([slot,name,color,line,reply],id)=>Object.freeze({id,slot,name,color,line,reply}));
const bySlot=Object.fromEntries(cast.map(a=>[a.slot,a]));
const ink='#110c20',light='#fff1c5';
function face(c,k,x,y,s,t=0,still=false,hp=1){
 const u=still?0:Math.sin(t*4),pulse=still?0:Math.sin(t*7),hot=k.color;
 c.save();c.translate(x,y+s*.025*u);c.scale(s/64,s/64);c.lineJoin='round';c.lineCap='round';
 function path(p,fill=ink,stroke=light,width=2){
  c.beginPath();p.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.fillStyle=fill;c.fill();
  if(width){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 }
 function oval(x,y,w,h,fill=ink,stroke=light,width=2){
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
  if(width){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 }
 function bar(x,y,w,h,color=hot){c.fillStyle=color;c.fillRect(x,y,w,h)}
 const id=k.id;
 switch(id){
  case 0:
   c.save();c.rotate(u*.14);
   for(let j=0;j<10;j++){c.rotate(Math.PI/5);path([[-5,-17],[0,-29-pulse*2],[5,-17]],hot,ink)}
   c.restore();oval(0,0,20,20);break;
  case 1:
   path([[-15,-24],[12,-24],[12,2],[23,8],[26,16],[21,21],[-19,21],[-19,5],[-15,3]]);
   bar(-16,-21,29,5);bar(-18,14,41,4);for(let i=0;i<4;i++)bar(-16+i*10,19,6,4,ink);break;
  case 2:
   for(const a of [-1,1]){oval(16*a,-17,7,10+u);oval(16*a,-17,3,5,hot,ink,0)}
   oval(0,-1,19,18);oval(0,10,30,8,hot,ink);
   for(let i=-2;i<=2;i++)oval(i*10,10,2,2,ink,ink,0);break;
  case 3:
   for(let j=-2;j<=1;j++)for(let i=-1;i<=0;i++)path([[19*i,j*11],[19*i+19,j*11],[19*i+19,j*11+11],[19*i,j*11+11]],ink,hot,1.4);
   oval(-23,2+4*u,5,10,hot,ink);bar(-15,-10,30,19,ink);break;
  case 4:
   for(let i=0;i<4;i++)oval(2*u*i,-25+6*i,4,6,ink,hot,1.6);
   oval(0,4,19,19);path([[-4,20],[0,29],[6,18]],hot,ink);break;
  case 5:
   path([[0,-15],[-9,-28],[-19,-27],[-13,-17]],'#85e6b1',ink);
   oval(0,1,23,20,ink,hot,4);for(let j=0;j<3;j++)bar(11+j*3,9-j*3,2,2);break;
  case 6:
   path([[-28,19],[-19,8],[-16,-9],[-8,-19],[8,-23],[19,-15],[7,-12],[16,-5],[18,7],[29,19],[10,16],[0,20],[-10,16]],ink,hot,3);
   for(let j=0;j<3;j++)oval(17+j*4,-17+j*7+u*3,2,2,hot,ink,0);break;
  case 7:
   for(const d of [-1,1]){bar(d*23-3,-12+u*d*5,6,24,ink);oval(d*23,-10+u*d*5,4,5,hot,ink)}
   path([[-18,-18],[18,-18],[18,16],[7,16],[4,23],[-4,23],[-7,16],[-18,16]]);bar(-12,-15,24,3);bar(-11,10,22,2);break;
  case 8:
   oval(0,0,22,22,ink,hot,3);
   c.save();c.rotate(still?0:-t*2);for(let i=0;i<6;i++){c.rotate(Math.PI/3);bar(-2,-27,4,8)}c.restore();
   for(let i=0;i<2;i++)path([[-10+i*10,0],[-1+i*10,-7],[-1+i*10,7]],hot,hot,0);c.restore();return;
  case 9:
   c.scale(1+.045*pulse,1+.045*pulse);
   path([[0,-12],[9,-21],[20,-21],[27,-13],[27,-3],[21,7],[0,26],[-21,7],[-27,-3],[-27,-13],[-20,-21],[-9,-21]],ink,hot,3);
   bar(-1,10,2,11);break;
 }
 for(const d of [-1,1]){
  c.save();c.translate(d*8,id===4?2:-4);
  c.rotate(d*(hp<.45?.36:-.29));
  if(id===0||id===6)bar(-5,-1,10,2,light);
  else {oval(0,0,4.6,4,light,ink,0);bar(-1+u,-2,2.5,5,ink)}
  c.restore();
 }
 if(id===0)oval(0,7,4,4+u*2,hot,ink,0);
 else if(id!==2&&id!==7)bar(-5,id===4?10:5,10,2+Math.max(0,pulse*2));
 c.restore();
}
// Paint only the cells emitted by the encounter, including moving limbs.
function cell(c,k,x,y,frame){
 const accent=k.color;
 c.fillStyle=ink;c.fillRect(x,y,16,16);
 c.fillStyle=accent;
 const mark=k.id%5;
 if(mark===0){c.fillRect(x+2,y+2,12,3);c.fillRect(x+2,y+5,3,5)}
 if(mark===1){c.fillRect(x+1,y+11,14,4);c.fillRect(x+5,y+2,6,3)}
 if(mark===2){c.fillRect(x+4,y+4,8,8);c.fillStyle=ink;c.fillRect(x+6,y+6,4,4)}
 if(mark===3){c.fillRect(x+1,y+1,14,2);c.fillRect(x+1,y+3,2,12)}
 if(mark===4){for(let i=0;i<4;i++)c.fillRect(x+2+3*i,y+2+(frame%2?i:3-i)*3,3,3)}
 c.strokeStyle=k.id===9?'#79ffab':light;c.lineWidth=1;c.strokeRect(x+.5,y+.5,15,15);
}
function entrance(c,k,x,y,size,t,reduced){
 // One widening ink burst. Hold the final pose under reduced motion.
 const rise=reduced?1:Math.min(1,t*2.7),r=size*(.38+.17*rise);
 c.save();c.translate(x,y);c.fillStyle=k.color;
 if(k.id===9){
  c.globalAlpha=.48;c.lineWidth=3;c.strokeStyle=k.color;
  for(let i=0;i<3;i++){
   const phase=reduced?i/3:(t*.55+i/3)%1;
   c.globalAlpha=(1-phase)*.65;c.beginPath();c.arc(0,0,r*(.9+phase),0,Math.PI*2);c.stroke();
  }
 }else{
  for(let i=0;i<24;i++){
   c.rotate(Math.PI/12);
   const edge=r*(1.1+.34*((i*7+k.id)%11)/10);
   c.globalAlpha=i%3===0?.68:.27;
   c.beginPath();c.moveTo(r*.5,-r*.075);c.lineTo(edge,0);c.lineTo(r*.54,r*.02);c.fill();
  }
  c.globalAlpha=.18;c.beginPath();c.arc(0,0,r*.93,0,Math.PI*2);c.fill();
 }
 c.restore();face(c,k,x,y,size*(.8+.2*rise),t,reduced);
}
function badge(c,k,cam,t,reduced,hp){
 const portrait=cam.height>cam.width*1.35;
 const size=portrait?Math.min(66,cam.width*.17):36;
 const x=portrait?cam.width/2:Math.max(27,cam.offsetX*.5),y=portrait?Math.min(cam.offsetY*.66,114):cam.height*.5;
 if(!portrait&&cam.offsetX<44)return;
 face(c,k,x,y,size,t,reduced,hp);
}
const api={cast,bySlot,face,cell,badge,entrance};
root.MongyuKeepers=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
