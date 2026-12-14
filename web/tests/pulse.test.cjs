const {test}=require('node:test');
const assert=require('node:assert/strict');
const P=require('../src/pulse.js'),Wake=require('../src/wake.js');
function run(){
 const r={time:0,initialLives:3,scoreFinalization:true,events:[],syncFields(){this.score=this.nativeFrame.u.score},
  nativeFrame:{r:{timerT:0},u:{lives:3,score:0},game:{actor:{actorState:0}},pendingUiState:-1}};
 P.tick(r);return r;
}
function land(r,beat,state=3){
 r.time=beat/2.5;r.nativeFrame.game.actor.actorState=state;P.tick(r);
}
test('one hit per beat window, three catches draw in two notes, missing resets the streak',()=>{
 const r=run();
 land(r,4);land(r,4);land(r,4.1);assert.equal(r.score,10);
 land(r,8);assert.equal(r.pickups.kind,'magnet');
 land(r,12);assert.equal(r.pickups.magnet,2);
 land(r,16,0);land(r,20,0);assert.equal(r.pickups.magnet,0);
 assert.equal(r.events.length,5);assert.equal(r.score,120);
 land(r,25,0);assert.equal(r.pickups.chain,0);
 land(r,28);assert.equal(r.score,130);
});
test('recover a lost heart without exceeding the cap, reviving a failed attempt or changing a boss goal',()=>{
 const r=run();r.boss={hp:8};r.scoreFinalization=false;
 r.nativeFrame.u.lives=2;r.time=4*60/174;P.tick(r);
 assert.equal(r.pickups.kind,'heart');r.nativeFrame.game.actor.actorState=3;P.tick(r);
 assert.equal(r.nativeFrame.u.lives,3);assert.equal(r.score,0);assert.equal(r.boss.hp,8);
 r.nativeFrame.u.lives=0;r.time=8*60/174;P.tick(r);
 assert.equal(r.nativeFrame.u.lives,0);assert.equal(r.pickups,null);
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
