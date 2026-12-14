const test=require('node:test'),assert=require('node:assert/strict');
const {Round,track,chirp}=require('../src/wake.js');
test('both 96-beat arrangements allow every cue and have the same score ceiling',()=>{
 const runs=[new Round(),new Round(1)];
 assert.notDeepEqual(runs[0].notes,runs[1].notes);
 for(const run of runs){
  assert.equal(run.notes.length,29);
  for(const n of run.notes){
   run.advance(n.at-.58);
   assert.equal(run.tap(),'perfect');
   assert.equal(run.tap(),undefined);
  }
  assert.equal(run.done,false);
  run.advance(96);
  assert.equal(run.done,true);
  assert.equal(run.hp,4);
  assert.equal(run.max,29);
  assert.equal(run.score,10150);
 }
});
test('early taps cannot farm points, a miss resets the chain and four misses end the run',()=>{
 const run=new Round();
 assert.equal(run.tap(),'early');
 assert.equal(run.score,0);
 run.advance(4);assert.equal(run.tap(),'good');
 run.advance(9.2);assert.equal(run.hp,3);assert.equal(run.combo,0);
 run.advance(97);assert.equal(run.hp,0);assert.equal(run.index,5);
 assert.equal(run.tap(),undefined);assert.equal(run.score,110);
});
test('original score spans the run and leaves mixing headroom for two effects',()=>{
 const pcm=track();assert.equal(pcm.length,22050*38.4);
 for(const data of [pcm,chirp('perfect'),chirp('miss')]){
  const peak=data.reduce((a,x)=>Math.max(a,Math.abs(x)),0);
  assert.ok(peak>.05&&peak<.48);
  assert.ok(Math.abs(data.at(-1))<.001);
 }
});
test('every visible timing window accepts a tap, including alternating early and late hits',()=>{
 for(const seed of [0,1]){
  const r=new Round(seed);
  for(const [i,note] of r.notes.entries()){
   r.advance(note.at-(i%2?1.22:-.12));
   assert.ok(['perfect','good'].includes(r.tap()));
   assert.equal(note.when,r.t);
  }
  r.advance(100);assert.equal(r.t,96);assert.equal(r.hp,4);
 }
});
