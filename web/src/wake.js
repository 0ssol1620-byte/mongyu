// 새벽반. All distances, animation and music are driven by the same per-episode clock.
(function(root){
'use strict';
const Night=root.MongyuNight||require('./night-routes.js');
const bars=24,keys=['mongyu.wake.best.v1','mongyu.wake.bath.v1','mongyu.wake.moon.v1'];
const acts=Night.routes[0].palette.map((colors,i)=>[Night.routes[0].tips[i],...colors]);
// Express the bounds in beats. Adjacent cues are two beats apart.
const lead=1.22,grace=.12,epsilon=1e-8;
function inWindow(gap){return gap<=lead+epsilon&&gap>=-grace-epsilon}
class Round{
 constructor(seed=0,route=0){
  this.route=route;this.story=Night.routes[route];this.beat=60/this.story.bpm;
  this.falseStart=false;this.perfect=0;this.streak=0;this.feverUntil=0;this.hold=null;this.charged=0;
  this.notes=Night.course(route,seed);this.t=0;this.combo=0;this.max=0;this.score=0;this.hp=4;this.index=0;
  this.last=-10;this.effect=-10;this.kind=0;this.word='';this.done=false;
 }
 get fever(){return this.t<this.feverUntil}
 release(){this.hold=null}
 get act(){return Math.min(3,Math.floor(this.t/bars))}
 tap(){
  if(this.done||this.t-this.last<(this.early?1.12:2-lead-grace)-epsilon)return;
  const note=this.notes[this.index];
  if(!note)return;
  const gap=note.at-this.t;
  this.last=this.t;this.kind=note.kind;
  this.early=!inWindow(gap);
  if(this.early){
   this.falseStart=true;this.streak=0;this.word='너무 빨라!';this.effect=this.t;this.combo=0;
   return 'early';
  }
  return this.resolve(Math.abs(gap-.58)<.24?'perfect':'good');
 }
 resolve(result){
  const miss=result==='miss';
  const note=this.notes[this.index];
  if(result==='perfect'){
   this.perfect++;
   if(++this.streak===4){this.feverUntil=this.t+8;this.streak=0}
  }else this.streak=0;
  if(!miss&&note.tail)this.hold={at:this.t+1,note};
  if(miss){this.hp--;this.combo=0;this.feverUntil=0}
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
  if(this.hold&&this.t>=this.hold.at){
   this.hold.note.bonus=true;this.hold=null;
   this.score+=150;this.charged++;this.word='꾹! +150';this.effect=this.t;
  }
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
 const grid=icons[id]||Night.sprites[id-4],colors={K:ink,W:cream,P:accent,Y:'#ffb636',R:'#ff6375'};
 drawGrid(c,grid,colors,x,y,size,blink);
}
function drawGrid(c,grid,colors,x,y,size,blink=false){
 // Rasterize once per cell on an integral device grid, including quarter turns.
 c.save();
 const m=c.getTransform(),scale=Math.hypot(m.a,m.b);
 const step=Math.max(1,Math.round(size*scale/15));
 const ax=m.a*x+m.c*y+m.e,ay=m.b*x+m.d*y+m.f;
 const left=ax-(m.a*grid[0].length+m.c*grid.length)*step/(2*scale);
 const top=ay-(m.b*grid[0].length+m.d*grid.length)*step/(2*scale);
 c.setTransform(m.a*step/scale,m.b*step/scale,m.c*step/scale,m.d*step/scale,Math.round(left),Math.round(top));
 grid.forEach((row,j)=>{
  for(let i=0;i<row.length;i++){
   const k=row[i];if(k==='.')continue;
   c.fillStyle=blink&&j===6&&i>3&&i<11&&k==='K'?cream:colors[k];c.fillRect(i,j,1,1);
  }
 });
 c.restore();
}
function sky(c,w,h,a,t,reduced,r){
 const [pop,night,sun]=r.story.palette[a],s=reduced?0:t;
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,ink);g.addColorStop(.56,night);g.addColorStop(.85,pop);g.addColorStop(1,night);
 c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let i=0;i<55;i++){
  const x=w*((i*67)%113)/113,y=h*((i*i*31+i*17)%97)/100,d=i%4+1;
  c.fillStyle=i%2?pop:cream;c.fillRect(x-d,y,d*2,1);c.fillRect(x,y-d,1,d*2);
 }
 if(r.route===1){
  for(let i=0;i<32;i++){
   c.strokeStyle='#abfff870';c.lineWidth=1.5;c.beginPath();
   c.arc(w*((i*53)%101)/100,h-((i*81+s*6)%h),4+i%12,0,Math.PI*2);c.stroke();
  }
  for(let j=0;j<3;j++){
   c.fillStyle=[pop,night,ink][j];c.beginPath();c.moveTo(0,h);
   for(let x=0;x<w+10;x+=8)c.lineTo(x,h*(.84+j*.055)+Math.sin(x*.022+s*.35+j)*13);
   c.lineTo(w,h);c.fill();
  }
 }else if(r.route===2){
  for(let i=0;i<3;i++){
   c.fillStyle=[pop,night,ink][i];c.beginPath();c.moveTo(0,h);
   for(let j=0;j<=22;j++)c.lineTo(j*w/22,h*(.85+i*.065)-h*.085*Math.abs(Math.sin(j*2+i*7)));
   c.lineTo(w,h);c.fill();
  }
  for(let j=0;j<8;j++){c.strokeStyle='#ffffff65';c.beginPath();c.ellipse(w*.5,h*.48,w*(.32+j*.057),h*(.18+j*.048),-.64,0,Math.PI*2);c.stroke()}
 }else for(let layer=0;layer<2;layer++){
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
 c.font='700 '+size+'px Galmuri,system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
 c.lineJoin='round';c.strokeStyle=ink;c.lineWidth=size*.27;c.strokeText(str,x,y);c.fillStyle=color;c.fillText(str,x,y);
}
function paint(c,w,h,r,reduced,playing){
 const a=r.act,tip=r.story.tips[a],[pop,night,sun]=r.story.palette[a],t=r.t,local=t-a*bars,s=reduced?0:t;
 const wide=w>h*1.52,unit=Math.min(w/334,h/(wide?380:510)),tall=h/unit>625;
 sky(c,w,h,a,t,reduced,r);
 if(r.fever&&playing&&!reduced){
  c.save();c.translate(w/2,h/2);c.rotate(s*.06);
  c.fillStyle=sun;c.globalAlpha=.24;
  for(let i=0;i<32;i++){
   c.rotate(Math.PI/16);c.beginPath();c.moveTo(0,0);
   c.lineTo(h+w,0);c.lineTo(h+w,(h+w)*.057);c.fill();
  }
  c.restore();
 }
 c.save();c.translate(w/2,h*.5);c.scale(unit,unit);
 const age=t-r.effect,hit=r.word==='앗!',intro=local<3;
 const header=wide?-w/unit*.38:0;
 const top=wide?0:-h*.5/unit+76;
 if(tall||wide){
  const y=wide?-51:(top-150)/2;
  const size=wide?64:Math.min(92,-top-175);
  c.save();c.translate(header,y);
  if(!reduced)c.translate(0,Math.round(Math.sin(s*Math.PI)*3));
  pixel(c,r.story.art[a],0,0,size,pop,age<.5);
  c.restore();
 }
 const headline=playing?(intro||!r.combo?tip:(r.fever?'피버! ':'')+r.combo+' 콤보'):'';
 label(c,headline,header,wide?16:top,wide?15:20,sun);
 const turn=Math.min(1,local/1.65);
 c.save();
 if(!reduced&&age<.42&&hit)c.translate(4*Math.sin(age*52),2);
 c.rotate((r.route===2?1:-1)*Math.PI/2*(a===0||reduced?a:a-1+turn*turn*(3-2*turn)));
 c.fillStyle=ink;c.fillRect(-155,-155,310,310);
 const horizon=c.createLinearGradient(0,-148,0,94);
 horizon.addColorStop(0,ink);horizon.addColorStop(.53,night);horizon.addColorStop(1,pop);
 c.fillStyle=horizon;c.fillRect(-148,-148,296,296);
 c.save();c.beginPath();c.rect(-148,-148,296,296);c.clip();
 if(r.route!==0)Night.scenery(c,r.route,a,s,pop,sun,night);
 else{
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
  if(a===1||a===3){
   const join=reduced?1:Math.min(1,local/2);
   const lastNote=r.notes[r.index-1];
   const delay=lastNote?Math.min(1,Math.max(0,(t-lastNote.when-.45)/1.35)):0;
   const hop=lastNote?.result!=='miss'?Math.sin(Math.PI*delay)*23:0;
   root.MongyuMobile.dog(c,{x:-165+join*47,y:91-hop,bodyHeight:22,renderAngle:0,strideDistance:t*49,height:hop},{poseTime:s*r.beat},reduced);
  }
  c.save();c.translate(-68,91-jump);
  if(duck)c.scale(1+lift*.25,1-lift*.56);

  if(r.fever&&!reduced)trail(c,{x:0,y:0},{angle:0,sign:1},53);
  root.MongyuMobile.sprite(c,{x:0,y:0,bodyHeight:53,renderAngle:0,strideDistance:t*59,nativeState:0,height:jump,jumpProgress:phase,grin:a===3},{poseTime:s*r.beat,onDark:true},reduced,a===2||a===3?'elder':'walker');
  c.restore();
  if(r.kind===3&&phase<1){c.strokeStyle=sun;c.lineWidth=5;c.beginPath();c.arc(-66,64,34,-1.3,1.3);c.stroke()}
  if(r.hold){
   c.strokeStyle='#ffef68';c.lineWidth=4;c.beginPath();
   c.arc(-68,62-jump,34,-Math.PI/2,Math.PI*(1.5-2*(r.hold.at-t)));c.stroke();
  }
  for(const note of r.notes){
   const gap=note.at-t;if(gap>2.95||gap<-.85)continue;
   if(note.result&&note.result!=='miss'&&gap<.27&&note.kind!==3){
    c.save();c.globalAlpha=Math.max(0,1+gap*1.2);
    pixel(c,3,-68+gap*78,71+gap*29,18,pop);
    c.restore();continue;
   }
   const returned=note.kind===3&&note.result&&note.result!=='miss';
   const x=returned?-55+(t-note.when)*190:-68+gap*78;
   const y=note.kind===1?39:note.kind===3?64:76;
   if(note===r.notes[r.index]&&ready){
    c.strokeStyle=cream;c.lineWidth=1.8;
    c.beginPath();c.arc(x,y,19+(reduced?0:Math.max(0,gap)*6),0,Math.PI*2);c.stroke();
   }
   if(note.tail&&!note.result){
    c.fillStyle=ink;c.fillRect(x+12,y-5,68,10);
    c.fillStyle='#ffee78';c.fillRect(x+12,y-3,68,6);
    pixel(c,3,x+80,y,14,pop);
   }
   pixel(c,r.story.objects[note.kind===3?2:note.kind],x,y,31,pop);
  }
 }
 c.restore();
 if(playing&&r.fever){
  c.lineWidth=4;
  for(let i=0;i<4;i++){
   c.rotate(Math.PI/2);c.strokeStyle=[sun,pop,cream,'#ff73bf'][i];
   c.beginPath();c.moveTo(-154,-154);c.lineTo(154,-154);c.stroke();
  }
 }
 c.strokeStyle=pop;c.lineWidth=3;c.strokeRect(-150,-150,300,300);
 c.fillStyle=cream;for(const x of [-152,145])for(const y of [-152,145])c.fillRect(x,y,8,8);
 c.restore();
 const anchor=[[0,-74],[-80,0],[0,74],[80,0]][r.route===2?(4-a)%4:a];
 c.save();c.translate(...anchor);
 if(playing&&(intro||age<1.32||r.hold))label(c,intro?r.story.lines[a]:r.hold?'꾹!':r.word,0,-3,intro?(a%2?13:18):22,hit?'#ff8393':cream);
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
// 24 bars, 16 steps per bar. Cache individual notes, then mix the
// arrangement once. Delays are baked in, so pausing cannot leave voices behind.
const songs=['다섯 분만 더','물속 우체국','달까지 야근'];
function track(route=0){
 const beat=60/Night.routes[route].bpm,step=beat/4;
 const out=new Float32Array(Math.round(rate*beat*bars*4)),bank=new Map();
 const base=[57,60,55][route],minor=[0,2,3,5,7,8,10];
 const degree=n=>base+minor[(n%7+7)%7]+12*Math.floor(n/7);
 const changes=[[5,6,0,2,5,3,0,4],[3,4,2,5,3,6,0,0],[0,0,5,6,0,2,3,4]][route];
 const hook=[
  [[0,4],[3,7],[5,7],[6,9],[9,8],[12,7],[14,4]],
  [[0,6],[2,4],[5,3],[8,4],[11,6],[14,7]],
  [[0,4],[3,7],[5,7],[6,9],[9,11],[12,9],[14,8]],
  [[0,7],[3,4],[6,2],[9,1],[12,0],[15,2]]
 ];
 function note(at,type,midi,len,vol){
  const k=type+':'+midi+':'+len;
  let v=bank.get(k);
  if(!v){
   const f=440*2**((midi-69)/12),tau=2*Math.PI;
   v=new Float32Array(Math.round(len*step*rate));
   let noise=4871,last=0;
   for(let i=0;i<v.length;i++){
    const t=i/rate,u=i/v.length,p=f*t,a=p*tau;
    let z;
    if(type==='kick')z=Math.sin(tau*(51*t+2.7*(1-Math.exp(-t*53))))*Math.exp(-15*t);
    else if(type==='snare'||type==='hat'){
     noise=noise*16807%2147483647;
     const raw=noise/1073741824-1,high=raw-last;last=raw;
     z=type==='hat'?high*.65*Math.exp(-6*u):(.63*raw+.56*Math.sin(183*t*tau))*Math.exp(-5*u);
    }else if(type==='bass'){
     z=(Math.sin(a)+.38*Math.sin(2*a)+.19*Math.sin(3*a))*Math.exp(-1.4*u);
    }else if(type==='keys'){
     z=(Math.sin(a+.5*Math.sin(2*a)*Math.exp(-4*u))+.35*Math.sin(a*1.007))*Math.exp(-3*u);
    }else{
     const pluck=Math.sin(a+(route===1?2.4:.85)*Math.sin(2*a)*Math.exp(-7*u));
     const chip=1-4*Math.abs(p%1-.5);
     z=(pluck+.45*chip+.24*Math.sin(a*2.003))*Math.exp(-2.3*u);
    }
    v[i]=z*Math.min(1,i/33,(v.length-1-i)/120);
   }
   bank.set(k,v);
  }
  const offset=Math.round((at+(at%2===1?.075:0))*step*rate);
  for(let i=0;i<v.length&&i+offset<out.length;i++)out[offset+i]+=v[i]*vol;
 }
 for(let bar=0;bar<24;bar++){
  const start=bar*16,r=changes[bar%8],part=Math.floor(bar/8);
  const fill=bar%8===7,breakdown=bar===8||bar===9;
  for(const i of (breakdown?[0,10]:route===2?[0,6,10,13]:[0,4,8,12]))
   note(start+i,'kick',0,2.4,.26);
  for(const i of fill?[4,10,12,14,15]:[4,12])note(start+i,'snare',0,1.6,i%4?.09:.155);
  for(let i=0;i<16;i+=route===2||part===2?1:2)note(start+i,'hat',0,i%4===2?1.25:.55,i%4===2?.09:.046);
  for(const i of [0,3,6,8,10,14]){
   const low=degree(r)-24+(i===6||i===14?12:0);
   note(start+i,'bass',low,2.1,i%4?.142:.115);
  }
  for(const i of [2,6,10,14])for(const d of [0,2,4])
   note(start+i,'keys',degree(r+d),2.65,.044);
  for(const [i,d] of hook[(bar+route)%4]){
   const pitch=degree(d+(part===1?-3:0)+(bar%8===6?2:0));
   note(start+i,'lead',pitch,2.65,.125);
   note(start+i+3,'lead',pitch,2.1,.032);
   if(part===2)note(start+i,'keys',pitch+12,2.75,.057);
  }
  if(part!==0)for(const i of [1,5,9,13])note(start+i,'keys',degree(r+7+[0,2,4,2][i>>2]),2,.046);
 }
 for(let i=0;i<out.length;i++)out[i]=.466*Math.tanh(out[i]*2.33)*Math.min(1,(out.length-i-1)/300);
 return out;
}
function chirp(kind){
 const data=new Float32Array(Math.floor(rate*.32));
 const low=kind==='miss'||kind==='early';
 tone(data,0,.19,low?300:390,low?70:960,.14,'bass');
 if(kind==='fever'){
  for(const [i,f] of [660,880,1100,1320].entries())tone(data,i*.045,.17,f,f,.085,'pulse');
 }else if(kind==='perfect')tone(data,.08,.2,1175,1175,.092,'pulse');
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
 const seeds=[0,0,0],records=[0,0,0],masks=[0,0,0],music=[];
 let round,playing=false,last=0,frame=0,route=0,context,volatile=false;
 function readNumber(key){
  const raw=storage.getItem(key);
  return /^\d+$/.test(raw)&&Number.isSafeInteger(+raw)?+raw:0;
 }
 function refresh(){
  for(let i=0;i<keys.length;i++){
   records[i]=Math.max(records[i],readNumber(keys[i]));
   masks[i]|=readNumber(keys[i]+'.stamps')&7;
  }
 }
 function save(){
  records[route]=Math.max(records[route],round.score);
  masks[route]|=Night.stamps(round);
  try{
   refresh();
   for(const [key,value] of [[keys[route],records[route]],[keys[route]+'.stamps',masks[route]]]){
    if(value!==readNumber(key))storage.setItem(key,String(value));
    if(readNumber(key)!==value)volatile=true;
   }
  }catch{volatile=true}
 }
 function select(index){
  route=(index+keys.length)%keys.length;
  round=new Round(seeds[route]%2,route);
  menu(round.story.hook,'달리기');
 }
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,2);
  if(!w||!h)return;
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
  c.setTransform(d,0,0,d,0,0);paint(c,w,h,round,settings().reduced,playing);
 }
 function menu(title,action,paused=false){
  playing=false;cancelAnimationFrame(frame);stop();context=null;draw();
  const ep=round.story;
  const sheet=el('wakeSheet');
  sheet.style.setProperty('--light',ep.palette[0][2]);
  sheet.style.setProperty('--neon',ep.palette[0][0]);
  el('wakeName').textContent=ep.name;
  el('wakeBeat').textContent=ep.bpm+' BPM';
  el('wakePrev').disabled=el('wakeNext').disabled=paused;
  el('wakeStamps').hidden=paused;
  Night.badges.forEach((name,i)=>{
   const badge=el('stamp'+i),earned=!!(masks[route]&(1<<i));
   badge.textContent=(earned?'★ ':'☆ ')+name;
   badge.dataset.earned=String(earned);
  });
  el('wakeHint').textContent=round.done?round.score.toLocaleString('ko-KR')+'점 · 최대 '+round.max+'콤보'+(round.charged?' · 꾹 '+round.charged+'회':'')
   :route?'흰 원은 톡! 노란 꼬리는 한 박자 꾹!':'흰 원이 뜨면 한 번 톡!';
  el('wakeBest').textContent=(volatile?'이번 실행 최고 ':'최고 ')+records[route].toLocaleString('ko-KR')+'점';
  const complete=!!Night.epilogue(masks),all=masks.every(m=>m===7);
  el('wakeGoal').hidden=paused||all;
  el('wakeGoal').textContent=complete?'별 아홉 개면 비밀 결말!':'세 편을 완주하면 뒷이야기가 열려요';
  el('wakeAfter').hidden=paused||!complete;
  el('wakeSecret').hidden=paused||!all;
  info.textContent=title;play.textContent=action;pause.hidden=true;sheet.hidden=false;play.focus({preventScroll:true});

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
  const previous=round.hp,charge=round.charged;
  round.advance(round.t+delta/(round.beat*1000));
  if(charge!==round.charged&&context&&settings().sfxVolume)sound(chirp('perfect'),context.sfxBus);
  if(previous!==round.hp&&context&&settings().sfxVolume)sound(chirp('miss'),context.sfxBus);
  if(round.done){
   save();
   menu(round.hp?round.story.end:round.story.fail[round.act],'다시 도전');
  }
 }
 function tick(now){
  if(now>=last)update(now);
  if(playing){draw();frame=requestAnimationFrame(tick)}
 }
 function tap(){
  if(!playing)return;
  update(performance.now());if(!playing)return;
  const fever=round.fever;
  const result=round.tap();
  if(result&&context&&settings().sfxVolume)sound(chirp(!fever&&round.fever?'fever':result),context.sfxBus);
 }
 function freeze(){
  if(!playing)return;
  round.release();menu('잠깐 눈 붙이는 중','계속 달리기',true);
 }
 el('wakePrev').onclick=()=>select(route-1);
 el('wakeNext').onclick=()=>select(route+1);
 el('wakeAfter').onclick=()=>{info.textContent=Night.epilogue(masks,false)};
 el('wakeSecret').onclick=()=>{info.textContent=Night.epilogue(masks)};
 el('wakeOpen').onclick=()=>{
  try{refresh()}catch{volatile=true}
  dialog.showModal();select(route);
 };
 play.onclick=()=>{
  if(playing||document.hidden)return;
  if(round.done||!round.t)round=new Round(seeds[route]++%2,route);
  if(!settings().mute){
   try{
    context={...wakeAudio(),voices:new Set()};
    if(settings().musicVolume){
     if(!music[route]){
      const scorePCM=track(route);
      music[route]=context.audio.createBuffer(1,scorePCM.length,rate);
      music[route].getChannelData(0).set(scorePCM);
     }
     const source=context.audio.createBufferSource();source.buffer=music[route];source.connect(context.musicBus);source.start(0,round.t*round.beat);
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
 function release(){
  if(playing&&round.hold)update(performance.now());
  round?.release();
 }
 dialog.onkeyup=e=>{if(['Space','Enter','ArrowUp'].includes(e.code))release()};
 canvas.onpointerdown=e=>{
  if(playing&&e.isPrimary&&e.button===0){
   e.preventDefault();canvas.setPointerCapture?.(e.pointerId);tap();
  }
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.isPrimary)release()};
 window.addEventListener('blur',freeze);window.addEventListener('pagehide',freeze);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)freeze()});
 window.addEventListener('resize',()=>{if(dialog.open)draw()});
 return {active:()=>dialog.open,freeze,back(){
  if(playing)freeze();else dialog.close();
  return true;
 }};
}
const api={sky,songs,rate,Round,track,chirp,pixel,grid:drawGrid,icons,backdrop,trail,mount};
root.MongyuWake=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
