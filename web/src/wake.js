// 새벽반. All distances, animation and music are driven by the same 150 BPM clock.
(function(root){
'use strict';
const beat=.4, bars=24, bestKey='mongyu.wake.best.v1';
// Express the bounds in beats. Adjacent cues are two beats apart.
const lead=1.22,grace=.12,epsilon=1e-8;
function inWindow(gap){return gap<=lead+epsilon&&gap>=-grace-epsilon}
const acts=[
 ['알람이 오면 톡!','#ff527d','#59176b','#ffbd54'],
 ['식빵 밑으로 쏙!','#47edff','#143892','#80ffb5'],
 ['거꾸로도 한 번씩!','#faaaee','#5623aa','#ffea52'],
 ['별을 받아쳐!','#ff9148','#9d174c','#fff26a']
];
const lines=['5분만 더…','빵이 왜 날아?','천장도 월세 내?','오늘 일요일인데?!'];
const remix=[[5,8,12,14,17,21],[4,7,10,13,16,19,21],[4,7,9,12,14,16,19,21],[4,6,9,11,13,16,18,21]];
const patterns=[[5,9,13,16,19,21],[5,8,11,14,16,18,21],[4,6,9,11,14,17,19,21],[4,7,9,12,14,16,18,21]];
function course(seed){
 return (seed%2?remix:patterns).flatMap((times,a)=>times.map((at,i)=>({
  at:bars*a+at,kind:a===2?(i+seed+(i>>2))%2:a
 })));
}
class Round{
 constructor(seed=0){
  this.notes=course(seed);this.t=0;this.combo=0;this.max=0;this.score=0;this.hp=4;this.index=0;
  this.last=-10;this.effect=-10;this.kind=0;this.word='';this.done=false;
 }
 get act(){return Math.min(3,Math.floor(this.t/bars))}
 tap(){
  if(this.done||this.t-this.last<(this.early?1.12:2-lead-grace)-epsilon)return;
  const note=this.notes[this.index];
  if(!note)return;
  const gap=note.at-this.t;
  this.last=this.t;this.kind=note.kind;
  this.early=!inWindow(gap);
  if(this.early){
   this.word='너무 빨라!';this.effect=this.t;this.combo=0;
   return 'early';
  }
  return this.resolve(Math.abs(gap-.58)<.24?'perfect':'good');
 }
 resolve(result){
  const miss=result==='miss';
  if(miss){this.hp--;this.combo=0}
  else{this.combo++;this.max=Math.max(this.max,this.combo);this.score+=(result==='perfect'?200:100)+10*this.combo}
  Object.assign(this.notes[this.index],{result,when:this.t});
  this.word=miss?'앗!':result==='perfect'?'찰떡!':'통과!';
  this.effect=this.t;this.index++;
  this.done=!this.hp;
  return result;
 }
 advance(t){
  if(this.done)return;
  this.t=Math.min(bars*4,t);
  while(!this.done&&this.notes[this.index]?.at+grace+epsilon<t)this.resolve('miss');
  if(t>=bars*4)this.done=true;
 }
}
// Pixel portraits and props. K is the dark keyline, P the local accent.
const icons=[
 ['..KKK.....KKK..','.KYYYK.K.KYYYK.','KYYYYYKKKYYYYYK','KYYKKPPPPPKKYYK','.KKPPWWWWWPPKK.','..KPWWWWWWWPK..','.KPWWKKWWWKWPK.','.KPWWKKWWWKWPK.','.KPWRWWWWWRWPK.','.KPWWWKKKWWWPK.','..KPWWWWWWWPK..','..KKPPWWWWWPK..','...KKPPPPPKK...','..KK.KKKKK.KK..'],
 ['...KKKKKKKKK...','.KKYYYYYYYYYKK.','KYYWWWWWWWWWYYK','KYWPPWWWWWWWWYK','KYWPPWWWWWWWWYK','.KYWWWWWWWWWYK.','..KYWWKWWWKWYK.','..KYWWKWWWKWYK.','..KYWRWWKWRWYK.','..KYWWWKKKWWYK.','..KYWWWWWWWWYK.','..KYYYYYYYYYYK.','...KKKKKKKKKK..'],
 ['..KK.......KK..','..KPK.....KPK..','..KPPKKKKKPPK..','.KPPPPPPPPPPPK.','.KPWKKPPPKKWPK.','.KPPPPPKPPPPPK.','KKRRPPKPKPPRRKK','.KPPPKKKKKPPPK.','..KKPPPPPPPKK..','.KWWKKKKKKKWWK.','KYYYYYYYYYYYYYK','.KKKKKKKKKKKKK.','...PP..PP..PP..'],
 ['.......K.......','......KYK......','.....KYWYK.....','....KYYWYYK....','KKKKYYYYYYYKKKK','KYYYYYYYYYYYYYK','.KYYYKYYYKYYYK.','..KYYKYYYKYYK..','...KYYYYYYYK...','...KYYKKKYYK...','..KYYYYYYYYYK..','..KYYYKKKYYYK..','.KYYKK...KKYYK.','.KKK.......KKK.']
];
const ink='#150e30',cream='#fff7d5';
function pixel(c,id,x,y,size,accent,blink=false){
 const grid=icons[id],colors={K:ink,W:cream,P:accent,Y:'#ffb636',R:'#ff6375'};
 c.save();c.translate(x,y);c.scale(size/15,size/15);c.translate(-7.5,-grid.length/2);
 grid.forEach((row,j)=>{
  for(let i=0;i<row.length;i++){
   const k=row[i];if(k==='.')continue;
   c.fillStyle=blink&&j===6&&i>3&&i<11&&k==='K'?cream:colors[k];c.fillRect(i,j,1.045,1.045);
  }
 });
 c.restore();
}
function sky(c,w,h,a,t,reduced){
 const [,pop,night,sun]=acts[a],s=reduced?0:t;
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,ink);g.addColorStop(.56,night);g.addColorStop(.85,pop);g.addColorStop(1,night);
 c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let i=0;i<55;i++){
  const x=w*((i*67)%113)/113,y=h*((i*i*31+i*17)%97)/100,d=i%4+1;
  c.fillStyle=i%2?pop:cream;c.fillRect(x-d,y,d*2,1);c.fillRect(x,y-d,1,d*2);
 }
 for(let layer=0;layer<2;layer++){
  const step=w/12;
  for(let i=0;i<13;i++){
   const x=(i*step-s*(layer+1)*3+13*step*50)%(13*step)-step;
   const y=h*(.84+layer*.075-((i*17+layer*3)%13)*.009);
   c.fillStyle=layer?ink:night;c.fillRect(x,y,step+1,h-y);
   c.fillRect(x+step*.4,y-8,2,9);
   c.fillStyle=layer?pop:sun;
   for(let j=0;j<6;j++)if((j+i)%3)c.fillRect(x+step*(.18+j%2*.42),y+6+(j>>1)*9,step*.23,3);
  }
 }
 c.fillStyle='#160f321c';for(let i=0;i<h;i+=4)c.fillRect(0,i,w,1);
}
function label(c,str,x,y,size,color=cream){
 c.font='900 '+size+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
 c.lineJoin='round';c.strokeStyle=ink;c.lineWidth=size*.27;c.strokeText(str,x,y);c.fillStyle=color;c.fillText(str,x,y);
}
function paint(c,w,h,r,reduced,playing){
 const a=r.act,[tip,pop,night,sun]=acts[a],t=r.t,local=t-a*bars,s=reduced?0:t;
 const wide=w>h*1.52,unit=Math.min(w/334,h/(wide?380:510)),tall=h/unit>625;
 sky(c,w,h,a,t,reduced);
 c.save();c.translate(w/2,h*.5);c.scale(unit,unit);
 const age=t-r.effect,hit=r.word==='앗!',intro=local<3;
 const header=wide?-w/unit*.38:0;
 const top=wide?0:-h*.5/unit+76;
 if(tall||wide){
  const y=wide?-51:(top-150)/2;
  const size=wide?64:Math.min(92,-top-175);
  c.save();c.translate(header,y);
  if(!reduced)c.rotate(Math.sin(s*Math.PI)*.055);
  pixel(c,a===3?0:a,0,0,size+(reduced?0:Math.sin(s*Math.PI)*3),pop,age<.5);
  c.restore();
 }
 const headline=playing?(intro||!r.combo?tip:r.combo+' 콤보'):'';
 label(c,headline,header,wide?16:top,wide?15:20,sun);
 const turn=Math.min(1,local/1.65);
 c.save();
 if(!reduced&&age<.42&&hit)c.translate(4*Math.sin(age*52),2);
 c.rotate(-Math.PI/2*(a===0||reduced?a:a-1+turn*turn*(3-2*turn)));
 c.fillStyle=ink;c.fillRect(-155,-155,310,310);
 const horizon=c.createLinearGradient(0,-148,0,94);
 horizon.addColorStop(0,ink);horizon.addColorStop(.53,night);horizon.addColorStop(1,pop);
 c.fillStyle=horizon;c.fillRect(-148,-148,296,296);
 c.save();c.beginPath();c.rect(-148,-148,296,296);c.clip();
 c.fillStyle=sun;c.beginPath();c.arc(62,16,66,0,Math.PI*2);c.fill();
 for(let y=8;y<85;y+=10){c.fillStyle=night;c.fillRect(-6,y,136,y/14)}
 // A different skyline on each wall, with a fixed vanishing line under the feet.
 c.fillStyle=night;
 for(let i=0;i<17;i++){
  const x=(i*20+340-(s*7)%340)%340-170;
  const y=65-((i*17+a*11)%43);
  c.fillRect(x,y,21,96-y);
  if(a===0)c.fillRect(x+9,y-12,1,12);
  if(a===1){c.beginPath();c.arc(x+10,y,10,Math.PI,Math.PI*2);c.fill()}
  if(a===2)for(let j=0;j<4;j++)c.fillRect(x+j*2,y-j*5,20-j*4,6);
  if(a===3){c.fillRect(x+5,y-22,10,22);c.fillRect(x+8,y-36,4,14)}
 }
 for(let i=0;i<18;i++){
  const x=155-((i*31+s*(i%3+1)*24)%355),y=(i*43)%285-145;
  c.fillStyle=i%3?'#ffffff4d':pop;c.fillRect(x,y,i%3?21:49,1.4);
 }
 c.fillStyle=ink;c.fillRect(-150,92,300,58);c.fillStyle=pop;c.fillRect(-150,92,300,6);
 c.fillStyle=cream;c.fillRect(-150,91,300,2);
 for(let i=0;i<12;i++){
  const x=150-(i*28+s*28)%336;
  c.fillStyle=pop;c.fillRect(x,107,15,4);c.fillRect(x-4,111,15,4);c.fillRect(x-8,115,15,4);
 }
 // The illuminated segment is the press window. Narrow white marks show perfect timing.
 const gapToNext=(r.notes[r.index]?.at??Infinity)-t;
 const ready=inWindow(gapToNext);
 c.fillStyle=ready?sun:'#fff7d579';c.fillRect(-77,94,104,5);
 if(ready){
  c.fillStyle=cream;
  for(const x of [-76,24]){c.fillRect(x,84,3,11);c.fillRect(x,81,3,2)}
 }
 c.fillStyle=cream;c.fillRect(-41,94,37,5);
 if(playing){
  const phase=Math.min(1,(t-r.last)/1.65),lift=Math.sin(phase*Math.PI),duck=r.kind===1;
  const jump=r.kind===0?lift*66:0;
  c.save();c.translate(-68,91-jump);
  if(duck)c.scale(1+lift*.45,1-lift*.69);
  root.MongyuMobile.sprite(c,{x:0,y:0,bodyHeight:53,renderAngle:0,strideDistance:t*59,nativeState:0,height:jump,jumpProgress:phase},{poseTime:s*beat,onDark:true},reduced);
  c.restore();
  if(r.kind===3&&phase<1){c.strokeStyle=sun;c.lineWidth=5;c.beginPath();c.arc(-66,64,34,-1.3,1.3);c.stroke()}
  for(const note of r.notes){
   const gap=note.at-t;if(gap>2.95||gap<-.85)continue;
   if(note.result&&note.result!=='miss'&&gap<.27&&note.kind!==3){
    c.save();c.globalAlpha=Math.max(0,1+gap*1.2);
    pixel(c,3,-68+gap*78,71+gap*29,18,pop);
    c.restore();continue;
   }
   const returned=note.kind===3&&note.result&&note.result!=='miss';
   const x=returned?-55+(t-note.when)*190:-68+gap*78;
   const y=note.kind===1?43:note.kind===3?64:76;
   if(note===r.notes[r.index]&&ready){
    c.strokeStyle=cream;c.lineWidth=1.8;
    c.beginPath();c.arc(x,y,19+(reduced?0:Math.max(0,gap)*6),0,Math.PI*2);c.stroke();
   }
   pixel(c,note.kind,x,y,31,pop);
  }
 }
 c.restore();
 c.strokeStyle=pop;c.lineWidth=3;c.strokeRect(-150,-150,300,300);
 c.fillStyle=cream;for(const x of [-152,145])for(const y of [-152,145])c.fillRect(x,y,8,8);
 c.restore();
 const anchor=[[0,-74],[-80,0],[0,74],[80,0]][a];
 c.save();c.translate(...anchor);
 if(playing&&(intro||age<1.32))label(c,intro?lines[a]:r.word,0,-3,intro?19:22,hit?'#ff8393':cream);
 if(playing&&!reduced&&age<1&&!hit)for(let i=0;i<12;i++){
  const u=i*Math.PI/6;c.fillStyle=i%2?sun:pop;c.fillRect(Math.cos(u)*(49+age*45),Math.sin(u)*(24+age*45),5*(1-age),5*(1-age));
 }
 c.restore();
 const base=wide?0:Math.min(h*.5/unit-54,220),side=wide?-header:0;
 label(c,'♥'.repeat(r.hp)+'♡'.repeat(4-r.hp),wide?side:-95,base-(wide?22:0),wide?16:21,'#ff7796');
 label(c,r.score.toLocaleString('ko-KR')+'점',wide?side:94,base+(wide?10:0),wide?17:21,sun);
 const length=wide?90:288,y=base+(wide?36:21);
 c.fillStyle=ink;c.fillRect(side-length/2,y,length,6);
 c.fillStyle=pop;c.fillRect(side-length/2,y,length*t/(bars*4),6);
 c.restore();
}
// Render the score once at 22.05 kHz so RAF jitter cannot move individual notes.
const rate=22050;
function tone(data,start,duration,hz,end,gain,type){
 let phase=0,noise=9743;
 const n=Math.round(duration*rate),offset=Math.round(start*rate);
 for(let i=0;i<n&&offset+i<data.length;i++){
  const u=i/n;phase+=hz*Math.pow(end/hz,u)/rate;const p=phase%1;
  noise=(noise*16807)%2147483647;
  const wave=type==='hat'?noise/1073741824-1:type==='pulse'?(p<.31?1:-.45):type==='bass'?1-4*Math.abs(p-.5):Math.sin(phase*Math.PI*2);
  data[offset+i]+=gain*wave*Math.min(1,i/45)*(1-u)**1.65;
 }
}
function track(){
 const out=new Float32Array(rate*beat*bars*4);
 const melody=[[0,7,12,9,7,4,2,7],[12,16,14,12,7,9,4,7],[0,3,7,10,12,15,10,7],[12,7,3,0,10,7,5,3]];
 for(let i=0;i<bars*4;i++){
  const a=Math.floor(i/bars),t=i*beat,base=110*2**([0,-5,-2,-7,0,-5][Math.floor(i/4)%6]/12);
  tone(out,t,.17,155,38,.21,'kick');
  if(i%2)tone(out,t,.13,1,1,.095,'hat');
  for(let j=0;j<2;j++){
   const at=t+j*.2;
   tone(out,at+.1,.054,1,1,.044,'hat');
   const bass=base*(j?1.5:1);tone(out,at,.19,bass,bass,.13,'bass');
   if(j&&a===0&&i%2===0)continue;
   const f=base*4*2**(melody[a][(i*2+j)%8]/12);
   tone(out,at,.16,f,f,.062,'pulse');
   if(a>=2)tone(out,at+.1,.086,f*1.5,f*1.5,.038,'pulse');
  }
 }
 return out;
}
function chirp(kind){
 const data=new Float32Array(Math.floor(rate*.32));
 const low=kind==='miss'||kind==='early';
 tone(data,0,.19,low?300:390,low?70:960,.14,'bass');
 if(kind==='perfect')tone(data,.08,.2,1175,1175,.092,'pulse');
 return data;
}
function trail(c,actor,basis,strength){
 const colors=['#ff518a','#ffb35e','#fff396','#71ffef','#bd98ff'];
 c.save();c.translate(actor.x,actor.y);c.rotate(basis.angle);c.scale(1,basis.sign);
 c.globalAlpha*=.84;
 for(let i=0;i<colors.length;i++){
  const length=strength*(.5+i%3*.19);
  c.fillStyle=colors[i];c.fillRect(-9-length,-32+i*4,length,2);
 }
 c.restore();
}
// The campaign shares the same cast. Keep them behind the route and its cues.
function backdrop(c,w,h,a,t,reduced){
 const [,pop,,sun]=acts[a],radius=Math.min(w,h)*.14;
 const x=w*(a===1?.22:.76),y=h*(a===2?.76:.2);
 c.save();c.globalAlpha=.42;
 c.fillStyle=pop;c.beginPath();c.arc(x,y,radius,0,Math.PI*2);c.fill();
 c.strokeStyle=sun;c.lineWidth=1.5;
 c.beginPath();c.ellipse(x,y,radius*1.5,radius*.26,-.33,0,Math.PI*2);c.stroke();
 c.globalAlpha=.77;
 pixel(c,a,x,y+(reduced?0:Math.sin(t*5)*4),radius*1.25,pop,!reduced&&Math.sin(t*5)>.88);
 for(let i=0;i<30;i++){
  const dx=((i*137+(reduced?0:t*16))%w),dy=h*((i*i*19+9)%101)/101;
  c.fillStyle=i%3?pop:sun;c.fillRect(dx-2,dy,5,1);c.fillRect(dx,dy-2,1,5);
 }
 c.restore();
}
function mount({settings,wakeAudio,storage,stop:halt}){
 const el=id=>document.getElementById(id),dialog=el('wakeDialog'),canvas=el('wakeCanvas'),c=canvas.getContext('2d');
 const play=el('wakePlay'),pause=el('wakePause'),info=el('wakeInfo');
 let round,playing=false,last=0,frame=0,seed=0,music,context,best=0,volatile=false;
 function readBest(){
  const raw=storage.getItem(bestKey);
  return /^\d+$/.test(raw)&&Number.isSafeInteger(+raw)?+raw:0;
 }
 try{best=readBest()}catch{volatile=true}
 const record=()=>best?(volatile?'이번 실행 최고 ':'최고 ')+best.toLocaleString('ko-KR')+'점':'';
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,2);
  if(!w||!h)return;
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
  c.setTransform(d,0,0,d,0,0);paint(c,w,h,round,settings().reduced,playing);
 }
 function menu(title,action){
  playing=false;cancelAnimationFrame(frame);stop();context=null;draw();
  info.textContent=title;play.textContent=action;pause.hidden=true;el('wakeSheet').hidden=false;play.focus();
 }
 function sound(data,bus){
  const ctx=context.audio,source=ctx.createBufferSource();
  source.buffer=ctx.createBuffer(1,data.length,rate);source.buffer.getChannelData(0).set(data);
  source.connect(bus);source.start();
  const voices=context.voices;voices.add(source);
  source.onended=()=>{voices.delete(source);source.disconnect()};
  return source;
 }
 function update(now){
  const delta=Math.max(0,now-last);last=now;
  if(delta>400){freeze();return}
  const previous=round.hp;
  round.advance(round.t+delta/(beat*1000));
  if(previous!==round.hp&&context&&settings().sfxVolume)sound(chirp('miss'),context.sfxBus);
  if(round.done){
   best=Math.max(best,round.score);
   try{
    const persisted=readBest();
    best=Math.max(persisted,best);
    if(best>persisted)storage.setItem(bestKey,String(best));
    volatile=readBest()!==best;
   }catch{volatile=true}
   menu((round.hp?'오늘은 일요일!':'알람 승리…')+'\n'+round.score+'점 · 최대 '+round.max+'콤보\n'+record(),'다시 도전');
  }
 }
 function tick(now){
  if(now>=last)update(now);
  if(playing){draw();frame=requestAnimationFrame(tick)}
 }
 function tap(){
  if(!playing)return;
  update(performance.now());if(!playing)return;
  const result=round.tap();
  if(result&&context&&settings().sfxVolume)sound(chirp(result),context.sfxBus);
 }
 function freeze(){if(playing)menu('잠깐 눈 붙이는 중','계속 달리기')}
 el('wakeOpen').onclick=()=>{
  round=new Round();dialog.showModal();
  menu('새벽반\n흰 원이 뜨면 한 번 톡!'+(best?'\n'+record():''),'달리기');
 };
 play.onclick=()=>{
  if(playing||document.hidden)return;
  if(round.done||!round.t)round=new Round(seed++%2);
  if(!settings().mute){
   try{
    context={...wakeAudio(),voices:new Set()};
    if(settings().musicVolume){
     if(!music){const scorePCM=track();music=context.audio.createBuffer(1,scorePCM.length,rate);music.getChannelData(0).set(scorePCM)}
     const source=context.audio.createBufferSource();source.buffer=music;source.connect(context.musicBus);source.start(0,round.t*beat);
     context.source=source;
    }
   }catch{context=null}
  }
  el('wakeSheet').hidden=true;pause.hidden=false;playing=true;canvas.focus();last=performance.now();frame=requestAnimationFrame(tick);
 };
 function silence(){
  if(!context)return;
  if(context.source)context.voices.add(context.source);
  for(const v of context.voices){v.stop();v.disconnect()}
 }
 function stop(){silence();halt()}
 pause.onclick=freeze;
 el('wakeExit').onclick=()=>dialog.close();
 dialog.onclose=()=>{playing=false;cancelAnimationFrame(frame);stop();context=null;el('wakeOpen').focus()};
 dialog.oncancel=e=>{if(playing){e.preventDefault();freeze()}};
 dialog.onkeydown=e=>{e.stopPropagation();if(e.target===canvas&&['Space','Enter','ArrowUp'].includes(e.code)){e.preventDefault();if(!e.repeat)tap()}};
 canvas.onpointerdown=e=>{if(e.isPrimary&&e.button===0){e.preventDefault();tap()}};
 window.addEventListener('blur',freeze);window.addEventListener('pagehide',freeze);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)freeze()});
 window.addEventListener('resize',()=>{if(dialog.open)draw()});
 return {active:()=>dialog.open,freeze,back(){
  if(playing)freeze();else dialog.close();
  return true;
 }};
}
const api={Round,track,chirp,pixel,backdrop,trail,mount};
root.MongyuWake=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
