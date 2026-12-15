const test=require('node:test'),assert=require('node:assert/strict');
const load=f=>require('../src/'+f+'.js');
for(const k of ['state-clone','native-stability','native-kernels'])load(k);
const N=load('native-restoration-run'),C=load('restoration-catalog'),P=load('pulse'),T=load('presentation-runtime'),O=load('opening-run');

function opening(){
 const r=new O.OpeningRun({slot:C.getSlot(2),guided:true,attempt:1});
 r.start();assert.equal(r.action(),false);
 const waits=[];
 for(let n=0;n<2500&&r.state==='play';n++){
  r.tick(P.advance(r,1/120));
  if(r.waiting){
   waits.push(r.index);
   const d=r.distance;
   for(let i=0;i<360;i++)r.tick(P.advance(r,1/120));
   assert.equal(r.distance,d);
   r.pause();const clock=P.beats(r);P.advance(r,.5);assert.equal(P.beats(r),clock);r.resume();
   r.action();
  }else if(r.index%2&&r.flight===null&&O.OBSTACLES[r.index].at-r.distance<=42)r.action();
 }
 assert.deepEqual(waits,[0,2,4]);assert.equal(r.state,'clear');assert.equal(r.jumps,6);
 return r;
}
function simulate(interval,number=3,priorCredit=0){
 const r=new N.RestorationRun({slot:C.getSlot(number),priorCredit,attempt:2,period:'noon',frontier:number,seed:1,settings:{speed:'fast'}});
 r.start();let next=2;const lengths=new Set(),speeds=[];
 for(let i=0;i<120*45&&r.state==='play';i++){
  if(interval&&r.time>=next){r.action();next+=interval}
  if(T.advance(r,P.advance(r,1/120))&&r.state==='play'){
   P.tick(r);
   const pool=r.nativeFrame.game.pool;
   lengths.add(pool.objects[pool.currentIndex].geometry.activeLength);
   if(r.roomFlow)speeds.push(r.roomFlow.speed);
  }
 }
 return {r,lengths,speeds};
}
test('unattended play fails on the third hit and turning a corner earns no free memory',()=>{
 const {r}=simulate(0);
 assert.equal(r.state,'fail');assert.equal(r.hits,3);assert.equal(r.hearts,0);
 assert.ok(r.score<300);
});
test('guided jumps lead to a changing course with a living finish and a valid save',()=>{
 const first=C.applyEvent(C.createSave(),{slotId:C.getSlot(1).id,type:'opening-read',scene:'light-folds'});
 const taught=opening();
 const save=C.commit(first,taught.slot.id,taught.result);
 const {r,lengths,speeds}=simulate(.24);
 assert.ok(lengths.size>=3);assert.ok(Math.max(...speeds)>1.1&&Math.min(...speeds)<1);
 assert.equal(r.state,'clear');assert.ok(r.hearts>0);assert.ok(r.score>=300);
 assert.equal(C.validateResult(r.slot.id,r.result),true);
 const pending=C.commit(C.reveal(save,save.pendingUnlock.id),r.slot.id,r.result);
 assert.equal(C.status(C.reveal(pending,pending.pendingUnlock.id)).collected,3);
});

test('cumulative rooms keep exactly the score earned, even one point short across folds',()=>{
 const {r}=simulate(0,4,490);
 assert.equal(r.state,'fail');assert.ok(r.mapChanges>0);
 const saved=r.progressSnapshot().credit;
 assert.equal(saved,490+r.score);assert.equal(saved,599);
 const retry=simulate(.24,4,saved).r;
 assert.equal(retry.state,'clear');assert.equal(retry.progressSnapshot().credit,0);
 assert.ok(retry.hearts>0&&C.validateResult(retry.slot.id,retry.result));
});
test('only fast mode accelerates, with a cap and a breather after a fold',()=>{
 const r={state:'play',time:0,settings:{speed:'fast'},nativeRuntime:true,familyIndex:9,mapChanges:12,
  nativeFrame:{r:{timerT:0},u:{l:0},game:{controller:{controllerStateUK:0}}},
  roomFlow:{start:0},songTime:20};
 const full=P.advance(r,1);
 assert.ok(Math.abs(full-1.32)<.0001);
 r.roomFlow.start=r.songTime;assert.ok(P.advance(r,1)<full);
 r.settings.speed='slow';assert.equal(P.advance(r,1),1);
});
