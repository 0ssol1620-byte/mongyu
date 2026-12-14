// One rhythm for the campaign, the short courses and the pause postcard.
(function(root){
'use strict';
const Night=root.MongyuNight||require('./night-routes.js');
function route(run){return run.boss?2:(run.familyIndex||0)%3}
function beats(run){return run.time*Night.routes[route(run)].bpm/60}
function sky(c,w,h,run,reduced){
 const n=route(run),act=((run.mapChanges||0)+Math.floor((run.familyIndex||0)/3))%4;
 const t=beats(run),s=reduced?0:t;
 root.MongyuWake.sky(c,w,h,act,t,reduced,{story:Night.routes[n],route:n});
 if(n===0){
  const r=Math.min(w*.235,h*.18),x=w*(act%2?.72:.28);
  root.MongyuTitleCity.sun(c,x,h*.78,r,s,w);
  for(const near of [false,true])root.MongyuTitleCity.skyline(c,w,h,x,r*1.28,s*.42,near);
 }
}
function pause(run,canvas,help){
 const c=canvas.getContext('2d');
 canvas.hidden=false;
 sky(c,320,86,run,true);
 root.MongyuMobile.sprite(c,{x:150,y:80,bodyHeight:61,strideDistance:0,grin:true},{poseTime:.1},false);
 root.MongyuMobile.dog(c,{x:105,y:80,bodyHeight:23,strideDistance:8},{poseTime:.1},false);
 icon(c,'note',203,32,2);
 help.hidden=!run.nativeRuntime&&!run.openingCourse;
 help.textContent=run.openingCourse?'높이 뛰어 음표를 잡으면 10점 추가!':'음표가 닿을 때 점프!  3연속이면 자석 발동';
}
const art={
 note:['.....yy','...yyyy','..yyy.y','..y...y','..y..yy','..y.yyy','.yy.yy.','yyy....','yy.....'],
 heart:['.pp..pp.','pwwppppp','pwpppppp','pppppppp','.pppppp.','..pppp..','...pp...'],
 magnet:['ww..ww','ww..ww','gg..gg','gg..gg','gg..gg','gggggg','.gggg.']
};
function icon(c,kind,x,y,u){
 const rows=art[kind],colors={y:'#ffda53',g:'#57ffdf',w:'#fff9dd',p:'#ff5385'};
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(u,u);
 c.translate(-rows[0].length/2,-rows.length/2);
 for(const edge of [true,false])for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
  const color=colors[rows[j][i]];if(!color)continue;
  c.fillStyle=edge?'#160b2d':color;
  if(edge)c.fillRect(i-1,j-1,3,3);else c.fillRect(i,j,1,1);
 }
 c.restore();
}
// The encounter clock advances in simulation ticks, independent of rendering.
// A miss costs only the chain. Neither boss HP nor non-score goals are changed.
function tick(run){
 const f=run.nativeFrame,b=beats(run);
 if(f.r.timerT>0||f.u.D>0||f.u.l===4||f.pendingUiState!==-1||f.u.lives<=0||run.deathAnimation){
  run.pickups=null;return;
 }
 let p=run.pickups;
 if(!p)p=run.pickups={due:Math.ceil(b)+4,chain:0,magnet:0,last:-10,kind:'note'};
 if(b>p.due+.65){
  p.chain=0;p.due+=4;p.kind='note';
 }
 if(p.kind==='note'&&f.u.lives<run.initialLives)p.kind='heart';
 const auto=p.magnet>0;
 if(b<p.due-(auto?.8:.55))return;
 const actor=f.game.actor;
 if(!auto&&![1,2,3,4,5,6,7,8,9,11,12].includes(actor.actorState))return;
 p.chain++;p.last=b;p.caught=p.kind;
 if(auto)p.magnet--;
 if(p.kind==='heart'&&f.u.lives<run.initialLives){
  f.u.lives++;p.word='기회 +1';
 }else{
  const bonus=Math.min(3,p.chain)*10;
  if(run.scoreFinalization)f.u.score+=bonus;
  p.word=run.scoreFinalization?'+'+bonus+'점':p.chain+'연속';
 }
 if(p.kind==='magnet'){p.magnet=2;p.word='자석!'}
 p.kind=p.chain%5===2?'magnet':f.u.lives<run.initialLives?'heart':'note';
 run.syncFields();p.due+=4;run.events.push('perfect');
}
function draw(c,run,player,reduced){
 const p=run.pickups;if(!p)return;
 const b=beats(run),gap=p.due-b,age=b-p.last;
 const {tx,ty,nx,ny}=root.MongyuMobile.actorBasis(player);
 const dot=(d,h)=>[player.x+tx*d+nx*h,player.y+ty*d+ny*h];
 c.save();
 if(age<1.65){
  const x=player.x,y=player.y-(ny<-.5?61:32)-(reduced?0:age*8);
  c.font='bold 15px Galmuri,sans-serif';c.lineWidth=4;c.lineJoin='round';c.textAlign='center';
  c.strokeStyle='#190a2d';c.fillStyle='#fff896';c.strokeText(p.word,x,y);c.fillText(p.word,x,y);
 }
 if(gap<3.55){
  const d=Math.max(0,gap-.55)*42;
  const [x,y]=dot(d,Math.max(32,58-player.height));
  if(!reduced){
   c.fillStyle='#fffabe';
   for(let i=0;i<3;i++){
    const a=b*2+i*Math.PI*2/3;
    c.fillRect(x+14*Math.cos(a)-1,y+14*Math.sin(a)-1,3,3);
   }
  }
  icon(c,p.kind,x,y,2);
 }
 if(p.magnet)icon(c,'magnet',...dot(-22,27),2);
 c.restore();
}
const api={sky,route,beats,pause,tick,draw,icon};
root.MongyuPulse=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
