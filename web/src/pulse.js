// One rhythm for the campaign, the short courses and the pause postcard.
(function(root){
'use strict';
const Night=root.MongyuNight||require('./night-routes.js');
// Vary retries of ordinary score courses only. The first encounter keeps
// the authored introduction; special objectives and bosses keep their seed.
function retrySeed(slot,prior){
 if(!prior||!['run-score','cumulative-score'].includes(slot.rule.type))return 7;
 return [1,12,53,117,933][prior.attempt%5];
}
function route(run){return run.boss?2:(run.familyIndex||0)%3}
function beats(run){return (run.songTime??run.time)*Night.routes[route(run)].bpm/60}
// Short exchanges during quiet moments, between the journal's longer scenes.
const threads=[
 [3,'길','이 쪽지… 내 글씬데.','두 시에 누구랑 놀기로 했지?','쪽지를 뒤집자 작은 손도장이 찍혀 있었다.'],
 [4,'길','손바닥이 내 반도 안 돼.','손금은 왜 똑같지?','손도장이 가리킨 곳은 분실물 센터였다.'],
 [6,'길','나를 찾으러 내가 오라니.','분실물 찾기 참 어렵네.','창구에서 알람 소리가 났다.'],
 [9,'길','저 해, 어디서 많이 봤다.','내가 매일 끄던 녀석이잖아.','주머니 속에서 영수증이 바스락거렸다.'],
 [14,'길','일요일 하루가 수선비라고?','카드 할부도 돼요?','영수증 뒷면에 뭔가 비쳤다.'],
 [17,'길','세탁소 앞. 두 시.','밑줄 하나마다 한 번씩 늦었나.','양말이 제 발로 골목을 돌아갔다.'],
 [23,'솔','산책 갈 때 그 표정이다!','너 말고 나. 나 말이야!','솔이 양말을 내 손에 툭 놓았다.'],
 [25,'솔','오늘 공연도 매진이야.','객석 하나. 관객 하나.','커튼을 내리니 꼬리로 박수를 쳐 줬다.'],
 [35,'길','신발 한 짝이 안 보이네.','솔아. 눈 좀 마주치자.','솔이 빈 신발 끈을 물고 뛰었다.'],
 [40,'길','내 이름이 발에 꼭 맞아.','근데 내 발이 왜 이렇게 컸지?','멀리서 귤 껍질 냄새가 났다.'],
 [48,'담','등 좀 펴라.','내리실래요?  “아니.”','할머니가 내 머리를 쓸어 주셨다.'],
 [50,'담','귤 까는 소리 들리니?','이게 우리 집 초인종이었지.','막차가 귤 한 쪽만큼 문을 열었다.'],
 [53,'담','기사 양반, 짐은 무료지?','손잡이 잡는 짐 처음 보나.','빈 좌석에서 전화가 울렸다.'],
 [56,'길','나중에가 또 전화했어.','이번엔 끊지 말아야지.','수화기에서 새는 바람 소리. 어디서 들었더라.'],
 [63,'길','앞니 빠진 목소리.','그때 난 웃을 때 입을 가렸어.','유리창에 손바닥만 한 김이 서렸다.'],
 [70,'여울','하차 벨은 손으로 눌러요.','발로는… 어? 되네요?','정류장을 하나 지나쳤다. 둘 다 웃느라.'],
 [74,'여울','종점까지 몇 정거장이냐고요?','재밌을 때 내리면 돼요.','길이 먼저 한 번 더 하자고 졸랐다.'],
 [81,'길','여기 손가락으로 그린 얼굴.','앞니 하나만 지워 볼까?','차창에 남은 낙서가 먼저 웃었다.'],
 [85,'길','저 앤 내가 오는 날마다','혼자서 두 명 몫을 놀았구나.','대답 대신 내 차표를 꼭 쥐었다.'],
 [88,'여울','도착지는 직접 써요.','삐뚤어져도 알아봐요.','빈칸에 다섯 글자를 눌러 썼다.'],
 [93,'길','빨간 우산이 움직여.','이번엔 내가 먼저 기다릴게.','우산 끝이 한 뼘 가까워졌다.'],
 [97,'길','바빠? 하고 묻기 전에','오늘은 내가 먼저 말해 줘야지.','오늘은 하루 종일 네 거야.']
];
function thread(n){for(let i=threads.length-1;i>=0;i--)if(threads[i][0]<=n)return threads[i]}
function outro(n){return root.MongyuKeepers?.bySlot[n]?null:threads.find(row=>row[0]===n)?.[4]}
// The timetable is also a record of the promise. Each stop remembers
// a different detail about the child waiting for Gil.
const stops=[
 ['태엽 골목','수몰 우체국','달의 놀이터','네가 올 때까지 시계를 멈춰 뒀어.','내가 접은 비행기, 아직 날아?'],
 ['요일 세탁소','비눗방울 만','빨랫줄 극장','일요일은 널어 놔도 안 마르더라.','주머니에 일요일 하나 더 있어.'],
 ['솔이네 옥상','개헤엄 교실','양말 극장','승객 한 분, 꼬리는 통로 안으로!','양말 한 짝이면 인형 두 명이 돼.'],
 ['짝짝이 신발길','물먹은 신발장','토끼 신발집','신발은 컸는데 발자국은 그대로야.','발등에 네가 그린 별이 남았어.'],
 ['귤빛 계단','수중 목욕탕','초승달 부엌','등에 업힌 사람은 반값이래.','귤 까는 냄새가 나면 다 온 거야.'],
 ['공중전화 골목','잠긴 수화기','통화권 이탈','나중에 씨는 오늘도 결석이래.','여보세요? 네 목소리가 둘이야.'],
 ['김 서린 정류장','유리 바닷길','낙서 천문대','창문에 그린 얼굴이 먼저 탔어.','앞니도 하나 빼 줘야 나지.'],
 ['막차 종점','해저 개찰구','별빛 환승역','여기서 내리면 다시 일요일이야.','표 두 장 주세요. 둘 다 어린이요.'],
 ['앞니 빠진 골목','물거울 호수','둘이 타는 그네','빈자리 아니야. 네 자리야.','그네 좀 밀어 줘. 네가 제일 잘해.'],
 ['우산 가게','거꾸로 오는 비','두 시의 문','비 오면 같이 쓰자고 큰 걸 샀어.','오늘은 내가 너 데리러 왔어.']
];
function stop(run){return stops[Math.min(9,Math.floor((run.slot.number-1)/10))]}
function aboard(run){return run.expressRoom!==undefined&&run.expressRoom===run.mapChanges}
function station(run){return aboard(run)?'두 시의 막차':stop(run)[zone(run)]}
function cueStyle(run,text){
 if(!text)return '';
 if(run.boss||!run.nativeFrame)return 'hint';
 if(run.deathAnimation||beats(run)-run.hurtBeat<1.8)return 'hurt';
 if(switching(run.nativeFrame)||run.nativeFrame.u.s<=-8)return 'fold';
 if(run.pickups?.kind==='plane'||run.pickups?.kind==='heart')return 'chance';
 return text.includes('“')?'line':'hint';
}
function cue(run,v){
 const f=run.nativeFrame,b=beats(run),p=run.pickups,room=run.roomFlow;
 if(!run.supported||run.state!=='play'||run.freePlay||v.native?.awaitingBossConfirmation)return '';
 if(run.deathAnimation)return '불이 꺼진다…';
 if(b-run.hurtBeat<1.8)return run.hearts===1?'마지막 기회!':'앗! 남은 기회 '+run.hearts;
 if(run.boss)return f.r.timerT>0?run.slot.instruction:'';
 if(f.r.timerT>0)return run.slot.number===3?'빨간 이빨을 피해 300점!':run.slot.instruction;
 if(switching(f))return run.expressRoom===room?.index+1?'두 시의 막차가 들어옵니다!':'길이 바뀐다!';
 if(f.u.s<=-8)return '곧 길이 접혀요!';
 if(!room)return '';
 const age=(run.songTime??run.time)-room.start;
 if(p?.kind==='plane')return '종이비행기를 잡으면 막차에 타요!';
 if(p?.kind==='heart')return '딱 한 번! 하트 앞에서 점프';
 if(p?.caught==='plane'&&b-p.last<3.3)return '차표 획득! 다음 길은 두 시의 막차';
 if(aboard(run)&&age<1.5)return '두 시의 막차 · 세 박마다 음표!';
 if(aboard(run)&&age<4.3)return '아이  “'+stop(run)[3]+'”';
 if(run.slot.number===3&&!room.index&&age<3.3)return p?.chain?'잘했어요! 세 번 연속이면 자석':'음표 바로 앞에서 톡! 놓쳐도 괜찮아요';
 if(room.index===1&&age<1.6&&run.slot.number===3)return '공중에서 한 번 더 누르면 발차기!';
 if(room.index&&age<1.45)return station(run)+' · '+(f.game.pool.objects[f.game.pool.currentIndex].geometry.activeLength>32?'긴 직선':'짧은 모퉁이');
 const line=thread(run.slot.number);
 // Leave space for the air mail challenge before the second reply.
 const mailRoom=room.index===1&&run.scoreFinalization;
 if(line&&age>=(mailRoom?4.4:room.index?1.6:3.35)&&age<(mailRoom?6.8:room.index?4.3:5.95)){
  const i=run.slot.number-line[0]+room.index;
  if(i<2)return line[1]+'  “'+line[2+i]+'”';
  if(room.index===1){
   const who=root.MongyuNightCast?.rooms[run.slot.number-1]?.[0];
   if(who)return who.name+'  “'+who.quote+'”';
  }
 }
 if(room.index===2&&age>=1.6&&age<4.3)return '아이  “'+stop(run)[4]+'”';
 if(p?.kind==='magnet')return '자석을 잡으면 음표 둘이 따라와요';
 if(p?.magnet)return '자석 작동 중 · 남은 음표 '+p.magnet;
 return '';
}
function zone(run){return (route(run)+(run.mapChanges||0))%3}
function sky(c,w,h,run,reduced){
 const n=zone(run),act=((run.mapChanges||0)+Math.floor((run.familyIndex||0)/3))%4;
 const t=beats(run),s=reduced?0:t;
 if(run.nativeRuntime&&!run.boss&&root.MongyuStreets&&h>=200){
  root.MongyuStreets.paint(c,w,h,run,n,s,aboard(run),reduced);
  return;
 }
 root.MongyuWake.sky(c,w,h,act,t,reduced,{story:Night.routes[n],route:n});
 if(n!==0){
  c.save();c.translate(w*.5,h*.55);
  const unit=Math.min(w,h)/300;c.scale(unit,unit);
  c.globalAlpha=.57;Night.scenery(c,n,act,s,...[0,2,1].map(i=>Night.routes[n].palette[act][i]));c.restore();
 }
 if(n===0){
  const r=Math.min(w*.235,h*.18),x=w*(act%2?.72:.28);
  root.MongyuTitleCity.sun(c,x,h*.78,r,s,w);
  for(const near of [false,true])root.MongyuTitleCity.skyline(c,w,h,x,r*1.28,s*.42,near);
 }
}
function wind(c,run,w,h,reduced){
 if(reduced||run.boss||run.state!=='play'||!run.roomFlow)return;
 const f=run.nativeFrame,fold=switching(f),warning=f.u.s<0;
 const fast=run.roomFlow.speed>1.07;
 if(!fold&&!warning&&!fast)return;
 const t=beats(run);
 c.save();
 for(let i=0;i<20;i++){
  const y=(i*79)%h;
  const x=w-((i*223+t*(fold?260:97))%(w+100));
  c.fillStyle=fold?'#ffeeaa70':warning?'#ffb39250':'#fffcde26';
  c.fillRect(x,y,fold?90:22+i%5*6,i%4?1:2);
 }
 c.restore();
}
function pause(run,canvas,help){
 const c=canvas.getContext('2d');
 canvas.hidden=false;
 sky(c,320,86,run,true);
 root.MongyuMobile.sprite(c,{x:150,y:80,bodyHeight:61,strideDistance:0,grin:true},{poseTime:.1},false);
 root.MongyuMobile.dog(c,{x:105,y:80,bodyHeight:23,strideDistance:8},{poseTime:.1},false);
 icon(c,'note',203,32,2);
 help.hidden=!run.nativeRuntime&&!run.openingCourse;
 help.textContent=run.openingCourse?'높이 뛰어 음표를 잡으면 10점 추가!':'음표 바로 앞에서 점프 · 3연속이면 자석\n마지막 기회에 하트 한 번';
 if(run.scoreFinalization&&!run.boss&&!run.freePlay){
  const info=aboard(run)?'막차 안에서는 세 박마다 음표가 와요.':run.expressRoom>run.mapChanges?'차표를 챙겼어요. 다음 길은 막차예요!':'비행기를 잡으면 다음 길은 막차예요.';
  help.textContent=station(run)+' · 빨간 이빨을 피해 점프!\n'+info+'\n기회가 하나 남으면 하트가 한 번 나와요.';
 }
}
const art={
 plane:['...........www','........wwwwg.','.....wwwwwgg..','..wwwwwwggg...','wwwwwwgggg....','...wggwww.....','...gg.ww......','...g..w.......'],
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
// The audio clock is independent of the engine's 75/95/115 ms simulation step.
// Each new room starts a little slower, then builds up again. No catch-up
// while paused or while the player is waiting for a tutorial prompt.
function advance(run,dt){
 if(run.state!=='play')return dt;
 run.songTime=(run.songTime??run.time)+dt;
 if(run.guided&&run.flight===null)return dt*.77;
 if(!run.nativeRuntime||run.boss||run.settings.speed!=='fast')return dt;
 const room=run.roomFlow;
 if(!room||run.nativeFrame.r.timerT>0||switching(run.nativeFrame))return dt;
 const accel=Math.min(1,(run.songTime-room.start)/5);
 const base=.94+Math.min(.12,(run.familyIndex||0)*.016);
 const peak=.14+Math.min(.12,run.mapChanges*.05);
 room.speed=base+accel*peak;
 return dt*room.speed;
}
function switching(f){return f.u.l!==0||f.game.controller.controllerStateUK===200}
function roomTick(run){
 const f=run.nativeFrame;
 if(run.boss||run.metadata.category!==0||f.r.tutorial||f.r.timerT>0||switching(f))return;
 if(run.roomFlow?.index===run.mapChanges)return;
 // The engine begins its own transition 30 ticks after zero. Preserve the
 // kernel's preparation, active contact geometry, scoring and safe hand-off.
 const cadence=[90,108,84,120],number=run.mapChanges;
 const ticks=cadence[number%cadence.length]-Math.min(16,run.familyIndex*2);
 f.u.s=Math.min(f.u.s,ticks-30);
 run.roomFlow={index:number,start:run.songTime??run.time,speed:1};
}
function clearance(game){
 const pool=game.pool,side=pool.objects[pool.currentIndex];
 const col=Math.max(0,Math.min(side.geometry.activeLength-1,Math.trunc(side.position/16)));
 return game.actor.height-side.geometry.columns.c[col];
}
function interval(run){return aboard(run)?3:4}
function newDrop(run,b){
 return {due:Math.ceil(b)+interval(run),chain:0,magnet:0,last:-10,kind:'note',hits:run.hits};
}
function tick(run){
 const f=run.nativeFrame,b=beats(run);
 if(run.state!=='play')return;
 if(f.u.lives<=0||run.deathAnimation||f.pendingUiState!==-1){
  run.pickups=null;return;
 }
 // Preserve the hit notice even when the actor enters a recovery animation.
 if(run.pickups&&run.pickups.hits!==run.hits)run.hurtBeat=b;
 // A corner's local x can overwrite the generic mission counter. Score
 // stages carry only persisted score from previous attempts across turns.
 if(run.scoreFinalization&&!run.boss)f.r.credit=f.r.conditionType===0?run.initialCredit:0;
 roomTick(run);
 if(f.r.timerT>0||switching(f)||f.u.D>0){
  run.pickups=null;return;
 }
 if(finishAtGoal(run))return;
 const actor=f.game.actor;
 let p=run.pickups;
 if(!p)p=run.pickups=newDrop(run,b);
 if(p.hits!==run.hits){
  run.pickups=newDrop(run,b);return;
 }
 // One recovery opportunity, after the second hit. A miss spends it too.
 // Never turn a flying note into a heart or collect health via a magnet.
 // Allow a full approach plus the late edge of the catch window before
 // a fold. At maximum speed the shortest engine step takes 75 / 1.32 ms.
 const secondsLeft=(f.u.s+30)*(run.stepMs||75)/1320;
 const canReach=!run.roomFlow||secondsLeft>(p.due-b+.32)*60/Night.routes[route(run)].bpm;
 if(run.hits>=2&&f.u.lives===1&&!run.heartOffered&&p.due-b>3.55&&canReach){
  run.heartOffered=true;p.kind='heart';p.magnet=0;
 }else if(run.roomFlow?.index===1&&run.scoreFinalization&&!run.boss&&!run.freePlay&&
    !run.planeOffered&&(run.songTime??run.time)-run.roomFlow.start>1&&p.chain<2&&p.kind==='note'&&p.due-b>3.26&&canReach&&f.u.lives>1){
  run.planeOffered=true;p.kind='plane';
 }
 if(b>p.due+.32){
  p.chain=0;p.magnet=0;p.due+=interval(run);p.kind='note';return;
 }
 const auto=p.magnet>0&&p.kind==='note';
 if(b<p.due-(auto?.8:.32))return;
 if([13,16,11].includes(actor.actorState))return;
 // Match the height and timing of the sprite. Ground kicks and the first
 // takeoff frame don't count, even when the button is pressed repeatedly.
 if(!auto&&(![1,2,3,4,5,6,7,8,9,10,12].includes(actor.actorState)||clearance(f.game)<23))return;
 p.chain++;p.last=b;p.caught=p.kind;
 if(auto)p.magnet--;
 if(p.kind==='heart'){
  f.u.lives=Math.min(run.initialLives,f.u.lives+1);p.word='기회 +1';
 }else{
  const bonus=3+Math.min(3,p.chain)*3;
  if(run.scoreFinalization&&!run.boss)f.u.score+=bonus;
  p.word=run.scoreFinalization&&!run.boss?'+'+bonus+'점':p.chain+'연속';
 }
 if(p.kind==='plane'){
  run.expressRoom=run.mapChanges+1;p.word='막차표!';
 }
 if(p.kind==='magnet'){p.magnet=2;p.word='자석!'}
 p.kind=p.chain%5===2?'magnet':'note';
 run.syncFields();p.due+=interval(run);run.events.push('perfect');
 finishAtGoal(run);
}
// A living finish at the score line uses the same pending-memory transaction
// as other successful stages. This is a campaign exit, never a fake collision.
function finishAtGoal(run){
 const f=run.nativeFrame,r=f.r;
 if(!run.scoreFinalization||run.boss||run.practice||run.freePlay||run.result||
    run.metadata.category!==0||r.slot+1!==r.frontier||r.frontier!==run.slot.number||
    r.pending!==run.initialPending||r.conditionTarget<=0)return false;
 const earned=f.u.score+(r.conditionType===0?r.credit:0);
 if(earned<r.conditionTarget)return false;
 r.goalFlag=1;r.recordScore=Math.max(r.recordScore,f.u.score);
 r.pending++;r.credit=0;r.resultVariant=1;f.pendingUiState=155;
 const snapshot={frontier:r.frontier,pending:r.pending,credit:r.credit,record:{index:r.conditionIndex,score:r.recordScore}};
 const exit={effects:[
  {kind:'persist-progress',schema:'nom3-semantic-progress-v1',snapshot,source:'campaign-score'},
  {kind:'ui-state-request',next:155,previous:f.uiState,source:'campaign-score'}
 ],trace:[{phase:'persist-progress',source:'campaign-score'},{phase:'request-ui',state:155,source:'campaign-score',earned,target:r.conditionTarget}]};
 run.syncFields();run.consumeEffects(exit);run.finishNative(155,exit);
 return true;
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
  // Bank the approach into the room near a corner. Avoid drawing the
  // pickup beyond the next wall. The arc vanishes at the contact beat.
  const pool=run.nativeFrame.game.pool,side=pool.objects[pool.currentIndex];
  const remaining=pool.direction===0?16*(side.geometry.activeLength-1)-side.position:side.position;
  const d=gap*42,forward=Math.min(d,Math.max(0,remaining-21));
  const [x,y]=dot(forward,58-player.height+(d-forward)*.56);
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
const api={retrySeed,station,aboard,cueStyle,wind,cue,outro,zone,advance,sky,route,beats,pause,tick,draw,icon};
root.MongyuPulse=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
