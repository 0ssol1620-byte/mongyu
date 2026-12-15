const {test}=require('node:test');
const assert=require('node:assert/strict');
const P=require('../src/pulse.js'),Wake=require('../src/wake.js');
function run(){
 const r={state:"play",hits:0,familyIndex:0,metadata:{category:0},slot:{number:3},mapChanges:0,time:0,initialLives:3,scoreFinalization:true,events:[],syncFields(){this.score=this.nativeFrame.u.score},
  nativeFrame:{r:{timerT:0,conditionType:10,conditionTarget:300,slot:2,frontier:3,pending:0},
   u:{l:0,s:222,lives:3,score:0},game:{controller:{controllerStateUK:0},actor:{actorState:0,height:36},
   pool:{currentIndex:0,objects:[{position:0,geometry:{activeLength:1,columns:{c:[0]}}}]}},pendingUiState:-1}};
 P.tick(r);return r;
}
function land(r,beat,state=3){
 r.time=beat/2.5;r.nativeFrame.game.actor.actorState=state;P.tick(r);
}
test('one hit per beat window, three catches draw in two notes, missing resets the streak',()=>{
 const r=run();
 land(r,4);land(r,4);land(r,4.1);assert.equal(r.score,6);
 land(r,8);assert.equal(r.pickups.kind,'magnet');
 land(r,12);assert.equal(r.pickups.magnet,2);
 land(r,16,0);land(r,20,0);assert.equal(r.pickups.magnet,0);
 assert.equal(r.events.length,5);assert.equal(r.score,51);
 land(r,25,0);assert.equal(r.pickups.chain,0);
 land(r,28);assert.equal(r.score,57);
});
test('only a well timed high jump can recover a single last-chance heart',()=>{
 const r=run(),f=r.nativeFrame;
 f.u.lives=2;r.hits++;land(r,1);land(r,1.1);
 assert.equal(r.pickups.kind,'note');
 f.u.lives=1;r.hits++;land(r,2);land(r,2.1);
 assert.equal(r.pickups.kind,'heart');
 f.game.actor.height=10;land(r,6);assert.equal(f.u.lives,1);
 f.game.actor.height=36;land(r,6.2);assert.equal(f.u.lives,2);
 f.u.lives=1;r.hits++;land(r,7);land(r,7.2);land(r,11);
 assert.equal(f.u.lives,1);assert.equal(r.pickups.kind,'note');
});
test('missing spends the chance, damage cancels magnets and no pickup revives the runner',()=>{
 const r=run(),f=r.nativeFrame;r.boss={hp:8};r.scoreFinalization=false;
 r.pickups.magnet=2;f.u.lives=1;r.hits=2;land(r,1);land(r,1.1);
 assert.equal(r.pickups.magnet,0);assert.equal(r.pickups.kind,'heart');
 land(r,5,0);land(r,5.5);land(r,9);
 assert.equal(f.u.lives,1);assert.equal(f.u.score,0);assert.equal(r.boss.hp,8);
 f.u.lives=0;land(r,10);assert.equal(r.pickups,null);
});
test('a fold never consumes the only heart before its pickup window',()=>{
 const r=run(),f=r.nativeFrame;
 f.u.s=-12;f.u.lives=1;r.hits=2;land(r,1);land(r,1.1);
 assert.equal(r.pickups.kind,'note');assert.ok(!r.heartOffered);
 f.u.l=1;land(r,1.3);assert.equal(r.pickups,null);
 r.mapChanges++;f.u.l=0;f.u.s=100;land(r,2);
 assert.equal(r.pickups.kind,'heart');
});
test('the three arrangements share the arcade clock and are sample deterministic',()=>{
 const hooks=new Set();
 for(let n=0;n<3;n++){
  const pcm=Wake.track(n),r={familyIndex:n,time:pcm.length/Wake.rate};
  assert.ok(Math.abs(P.beats(r)-96)<.001);
  assert.deepEqual(Wake.track(n),pcm);
  hooks.add(Buffer.from(pcm.buffer,0,4096).toString('base64'));
 }
 assert.equal(hooks.size,3);
});
test('catch the plane to board the express for one room, without changing health or the music clock',()=>{
 for(const catches of [false,true]){
  const r=run(),f=r.nativeFrame;
  f.u.l=1;land(r,1);r.mapChanges=1;f.u.l=0;f.u.s=100;
  land(r,2,0);land(r,6,0);land(r,6.4,0);land(r,6.6,0);
  assert.equal(r.pickups.kind,'plane');
  land(r,10,catches?10:0);land(r,10.4,0);
  assert.equal(P.aboard(r),false);assert.equal(f.u.lives,3);
  f.u.l=1;land(r,11);f.u.l=0;r.mapChanges++;land(r,12,0);
  assert.equal(P.aboard(r),catches);assert.equal(P.station(r),catches?'두 시의 막차':'달의 놀이터');
  assert.equal(P.beats(r),12);assert.equal(r.pickups.due,catches?15:16);
  r.mapChanges++;assert.equal(P.aboard(r),false);
 }
});
