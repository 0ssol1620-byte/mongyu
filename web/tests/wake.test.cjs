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
const Night=require('../src/night-routes.js');
test('all six patterns allow full streaks, holds and identical awards per episode',()=>{
 for(const [index,count,holds,score] of [[0,29,0,10150],[1,31,11,12810],[2,33,12,14010]]){
  assert.notDeepEqual(Night.course(index,0),Night.course(index,1));
  for(const seed of [0,1]){
   const r=new Round(seed,index);
   for(const [i,n] of r.notes.entries()){
    r.advance(n.at-.58);
    assert.equal(r.tap(),'perfect');
    if(i===3)assert.ok(r.fever);
    if(n.tail){
     r.advance(r.t+1);assert.equal(n.bonus,true);assert.equal(r.hold,null);
     r.release();
    }
   }
   r.advance(96);
   assert.equal(r.max,count);assert.equal(r.charged,holds);assert.equal(r.score,score);
   assert.equal(Night.stamps(r),7);
  }
 }
});
test('taps without holding can still clear, false starts forfeit the clean badge',()=>{
 const r=new Round(0,2);
 r.tap();
 for(const n of r.notes){
  r.advance(n.at-.58);r.tap();r.release();
 }
 r.advance(96);
 assert.equal(r.charged,0);assert.equal(r.hp,4);assert.equal(Night.stamps(r),3);
});
test('both endings remain accessible once all nine stars have been collected',()=>{
 assert.equal(Night.epilogue([]),'');
 assert.equal(Night.epilogue([1,2,7]),'');
 const ending=Night.epilogue([3,7,1]);
 assert.ok(ending);assert.equal(Night.epilogue([7,7,7],false),ending);
 assert.notEqual(Night.epilogue([7,7,7]),ending);
});
test('episode scores follow the map clock with headroom for the fever cue',()=>{
 const peak=data=>data.reduce((m,v)=>Math.max(m,Math.abs(v)),0);
 for(const [index,story] of Night.routes.entries()){
  const song=track(index);
  assert.equal(song.length,Math.round(22050*96*60/story.bpm));
  assert.ok(peak(song)+peak(chirp('fever'))<.85);
 }
});
