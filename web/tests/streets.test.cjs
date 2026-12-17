const {test}=require('node:test'),assert=require('node:assert/strict');
const M=require('../src/mobile-presentation.js'),P=require('../src/pulse.js');
const viewport={width:360,height:640};
function follow(r,player,options={}){
 return M.camera(viewport,{nativeRuntime:true,player:{x:180,y:220,bodyHeight:44,renderAngle:0,...player}},
  {forwardView:true,presentationTime:r.time,...options},r);
}
test('forward view shows more of the lane, eases corners and absorbs airborne height',()=>{
 const r={time:0,state:'play'},c=follow(r);
 assert.ok(c.target.x>180+30);assert.equal(c.target.y,198);
 r.time+=.1;
 const jump=follow(r,{height:40,y:180});
 assert.ok(jump.target.y>158&&jump.target.y<198);
 r.time+=1/60;
 const corner=follow(r,{height:40,y:180,renderAngle:Math.PI/2});
 assert.ok(corner.target.x>180+22);
 r.state='pause';r.time+=4;
 assert.deepEqual(follow(r,{height:40,y:180,renderAngle:Math.PI/2}),corner);
});
test('reduced motion and calm mode keep the central view, no preference leaks between runs',()=>{
 const r={time:0,state:'play'};follow(r);
 for(const o of [{reduced:true},{dreamIntensity:'calm'},{forwardView:false}])assert.equal(follow(r,{},o).target.x,180);
 const strong=follow({time:0,state:'play'},{},{dreamIntensity:'intense'});
 assert.ok(strong.target.x>follow(r).target.x);
 for(const angle of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
  const c=follow({time:0,state:'play'},{renderAngle:angle});
  const dx=c.target.x-180,dy=c.target.y-220;
  assert.ok(dx*Math.cos(angle)+dy*Math.sin(angle)>30);
 }
});
test('a first run and special missions stay stable, retries use different tested layouts',()=>{
 for(const type of ['run-score','cumulative-score','boss','death-range']){
  const slot={rule:{type}};
  assert.equal(P.retrySeed(slot),7);
  const seeds=new Set([1,2,3,4,5].map(attempt=>P.retrySeed(slot,{attempt})));
  assert.equal(seeds.size,type.endsWith('score')?5:1);
 }
});
