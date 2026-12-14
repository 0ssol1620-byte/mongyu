const test=require('node:test'),assert=require('node:assert/strict');
globalThis.MONGYU_STAGE_EDITION=true;
globalThis.MONGYU_DREAM_EDITION=true;
const {gait}=require('../src/mobile-presentation.js');

test('Gil reaches up at the apex and spreads both arms on descent without stretching bones',()=>{
 for(const carrier of [false,true]){
  for(let frame=0;frame<=100;frame++){
   const jumpProgress=frame/100;
   const {arms,shoulder}=gait(0,{height:12,jumpProgress,carrier});
   for(const [root,elbow,wrist] of arms){
    const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    assert.ok(Math.abs(distance(root,elbow)-8.5)<1e-6);
    assert.ok(Math.abs(distance(elbow,wrist)-7.5)<1e-6);
    if(frame===50)assert.ok(wrist[1]<shoulder[1]-6);
    if(frame===95)assert.ok(wrist[1]>shoulder[1]);
   }
   if(frame===95)assert.ok(arms[1][2][0]-arms[0][2][0]>24);
  }
 }
});
