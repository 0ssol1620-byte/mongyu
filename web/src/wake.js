// 새벽반. All distances, animation and music are driven by the same 150 BPM clock.
(function(root){
'use strict';
const beat=.4, bars=24, bestKey='mongyu.wake.best.v1';
const acts=[
 ['이불 밖은 지각','알람을 뛰어넘어!','#ff527d','#59176b','#ffbd54'],
 ['빵이 날아다녀','식빵 밑으로 슬라이딩!','#47edff','#143892','#80ffb5'],
 ['중력 파업 중','높이에 따라 자동 회피!','#faaaee','#5623aa','#ffea52'],
 ['출근 거부','별이 오면 받아쳐!','#ff9148','#9d174c','#fff26a']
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
  if(this.done||this.t-this.last<1.45)return;
  const note=this.notes[this.index];
  if(!note)return;
  const gap=note.at-this.t;
  this.last=this.t;this.kind=note.kind;
  if(gap>1.22){
   this.word='너무 빨라!';this.effect=this.t;this.combo=0;
   return 'early';
  }
  return this.resolve(Math.abs(gap-.58)<.24?'perfect':'good');
 }
 resolve(result){
  const miss=result==='miss';
  if(miss){this.hp--;this.combo=0}
  else{this.combo++;this.max=Math.max(this.max,this.combo);this.score+=(result==='perfect'?200:100)+10*this.combo}
  this.notes[this.index].result=result;
  this.word=miss?'앗!':result==='perfect'?'찰떡!':'통과!';
  this.effect=this.t;this.index++;
  this.done=!this.hp;
  return result;
 }
 advance(t){
  if(this.done)return;
  this.t=t;
  while(!this.done&&this.notes[this.index]?.at+.12<t)this.resolve('miss');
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
 const [,,pop,night,sun]=acts[a],s=reduced?0:t;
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
function paint(c,w,h,r,reduced){
 const a=r.act,[name,tip,pop,night,sun]=acts[a],t=r.t,local=t-a*bars,s=reduced?0:t;
 const unit=Math.min(w/360,h/540),tall=h/unit>660;
 sky(c,w,h,a,t,reduced);
 c.save();c.translate(w/2,h*.52);c.scale(unit,unit);
 const top=-h*.52/unit+71,base=h*.48/unit-48;
 label(c,'0'+(a+1)+'   /   '+name,0,top,20,sun);
 label(c,tip,0,top+29,15);
 const age=t-r.effect,hit=r.word==='앗!';
 if(tall){
  const y=(top+30-156)/2;
  pixel(c,a===3?0:a,0,y,Math.min(89,-top-200)+Math.sin(s*Math.PI)*3,pop,age<.5);
 }
 const turn=Math.min(1,local/1.65);
 c.save();
 if(!reduced&&age<.42&&hit)c.translate(4*Math.sin(age*52),2);
 c.rotate(-Math.PI/2*(a===0||reduced?a:a-1+turn*turn*(3-2*turn)));
 c.fillStyle=ink;c.fillRect(-155,-155,310,310);
 c.fillStyle=night;c.fillRect(-148,-148,296,296);
 c.save();c.beginPath();c.rect(-148,-148,296,296);c.clip();
 c.fillStyle=sun;c.beginPath();c.arc(62,16,66,0,Math.PI*2);c.fill();
 for(let y=8;y<85;y+=10){c.fillStyle=night;c.fillRect(-6,y,136,y/14)}
 for(let i=0;i<26;i++){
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
 c.fillStyle='#fff7d579';c.fillRect(-77,94,104,5);
 c.fillStyle=cream;c.fillRect(-41,94,37,5);
 const phase=Math.min(1,(t-r.last)/1.65),lift=Math.sin(phase*Math.PI),duck=r.kind===1;
 const jump=r.kind===0?lift*66:0;
 c.save();c.translate(-68,91-jump);
 if(duck)c.scale(1+lift*.45,1-lift*.69);
 root.MongyuMobile.sprite(c,{x:0,y:0,bodyHeight:53,renderAngle:0,strideDistance:s*59,nativeState:0,height:jump,jumpProgress:phase},{poseTime:s*beat,onDark:true},reduced);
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
  const x=returned?-55+age*190:-68+gap*78;
  const y=note.kind===1?43:note.kind===3?64:76;
  pixel(c,note.kind,x,y,31,pop);
 }
 c.restore();
 c.strokeStyle=pop;c.lineWidth=3;c.strokeRect(-150,-150,300,300);
 c.fillStyle=cream;for(const x of [-152,145])for(const y of [-152,145])c.fillRect(x,y,8,8);
 c.restore();
 const anchor=[[0,-74],[-80,0],[0,74],[80,0]][a];
 c.save();c.translate(...anchor);
 label(c,local<2.7?lines[a]:age<1.32?r.word:r.combo+' COMBO',0,-3,local<2.7?19:21,age<1.32&&hit?'#ff8393':cream);
 if(!reduced&&age<1&&!hit)for(let i=0;i<12;i++){
  const u=i*Math.PI/6;c.fillStyle=i%2?sun:pop;c.fillRect(Math.cos(u)*(49+age*45),Math.sin(u)*(24+age*45),5*(1-age),5*(1-age));
 }
 c.restore();
 label(c,'♥'.repeat(r.hp)+'♡'.repeat(4-r.hp),-92,base,21,'#ff7796');
 label(c,String(r.score).padStart(6,'0'),89,base,22,sun);
 c.fillStyle=ink;c.fillRect(-144,base+21,288,6);c.fillStyle=pop;c.fillRect(-144,base+21,288*t/(bars*4),6);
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
 const [,,pop,,sun]=acts[a],radius=Math.min(w,h)*.14;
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
function mount({settings,wakeAudio,stop:halt}){
 const el=id=>document.getElementById(id),dialog=el('wakeDialog'),canvas=el('wakeCanvas'),c=canvas.getContext('2d');
 const play=el('wakePlay'),pause=el('wakePause'),info=el('wakeInfo');
 let round,playing=false,last=0,frame=0,seed=0,music,context,best=0;
 try{best=Math.max(0,parseInt(localStorage.getItem(bestKey),10)||0)}catch{}
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,2);
  if(!w||!h)return;
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
  c.setTransform(d,0,0,d,0,0);paint(c,w,h,round,settings().reduced);
 }
 function menu(title,action){
  playing=false;cancelAnimationFrame(frame);stop();context=null;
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
  const previous=round.hp;
  round.advance(round.t+delta/(beat*1000));
  if(previous!==round.hp&&context&&settings().sfxVolume)sound(chirp('miss'),context.sfxBus);
  if(round.done){
   draw();
   if(round.score>best){best=round.score;try{localStorage.setItem(bestKey,String(best))}catch{}}
   menu((round.hp?'오늘은 일요일!':'알람 승리…')+'\n'+round.score+'점 · 최대 '+round.max+'콤보\n최고 '+best+'점','다시 도전');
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
  round=new Round();dialog.showModal();draw();
  menu('새벽반 · 38.4초\n닿기 직전에 한 번 톡!\n최고 '+best+'점','시작');
 };
 play.onclick=()=>{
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
}
const api={Round,track,chirp,pixel,backdrop,trail,mount};
root.MongyuWake=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
