const test=require('node:test'),assert=require('node:assert/strict');
const G=require('../src/restoration-story-graph.js');
const pocket=require('../src/keepsakes.js');
const wake=require('../src/wake.js');
test('the pocket uses campaign milestones, including viewed ending rather than unlocked ending',()=>{
 for(const [n,count] of [[0,1],[1,1],[2,2],[21,2],[22,3],[47,4],[69,5],[99,5],[100,6]]){
  assert.equal(pocket.unlocked(n).length,count);
 }
 assert.match(pocket.unlocked(100).at(-1).note,/나랑 한 약속/);
});
test('each story can finish from its saved cursors with a readable line or stage direction',()=>{
 for(const s of G.sequences){
  let state=G.createState(s.slot);
  for(const [i,step] of s.steps.entries()){
   assert.equal(state.cursor,i);assert.ok(step.text||step.action);
   state=G.advance(state);
  }
  assert.equal(G.completionProof(state).slot,s.slot);
 }
 assert.match(G.getStep(1,0).text,/나를 잃어버렸다/);
 assert.match(G.getStep(100,28).text,/그림자/);
});
test('prop grids fit their palette and use integral device pixels on all four walls',()=>{
 const grids=[...wake.icons,...globalThis.MongyuNight.sprites];
 for(const grid of grids)for(const row of grid)assert.match(row,/^[.KPYWR]{15}$/);
 for(const {art} of pocket.entries)if(art)for(const row of art)assert.match(row,/^[.KGYRW]{15}$/);
 for(const angle of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
  const scale=1.27,a=scale*Math.cos(angle),b=scale*Math.sin(angle);
  const c={save(){},restore(){},getTransform:()=>({a,b,c:-b,d:a,e:12.52,f:21.9}),
   setTransform(...coords){for(const x of coords)assert.ok(Math.abs(x-Math.round(x))<1e-9)},
   fillRect(x,y,w,h){assert.equal(w,1);assert.equal(h,1)}};
  for(let i=0;i<grids.length;i++)wake.pixel(c,i,5.37,11.7,32,'#fff');
 }
});
test('the pocket remembers the last completed revelation, even on a previous save',()=>{
 for(let n=0;n<84;n++)assert.doesNotMatch(pocket.recap(n),/어린 나/);
 assert.match(pocket.recap(84),/어린 나/);
 assert.match(pocket.recap(99),/기다릴 차례/);
 assert.match(pocket.recap(100),/다음 일요일/s);
 assert.doesNotMatch(pocket.unlocked(69).at(-1).note,/썼다/);
});
test('the last performance resolves the front row, applause and two occupied hands',()=>{
 const scene=n=>G.getSequence(n).steps.map(step=>step.text).join(' ');
 assert.doesNotMatch(scene(22),/이름까지 까먹/);
 assert.match(scene(22),/맨 앞줄/);
 assert.match(scene(24),/딱, 따닥/);
 assert.match(scene(62),/박수를 못 쳐/);
 assert.match(scene(100),/박수.*한 짝.*솔과 할머니.*딱, 따닥.*다음 일요일/s);
});
