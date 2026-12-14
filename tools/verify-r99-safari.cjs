/* End-to-end WebKit check in an iPhone viewport. No simulation-state injection. */
const {webkit,devices}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
async function verifyDreamRoute(page){
 const route='#restorationGrid';
 await page.tap('#restorationOpen');
 await page.waitForFunction(()=>document.querySelector('.dream-route-art').width>300);
 const initial=page.viewportSize();
 const layouts=[];
 for(const viewport of [initial,{width:320,height:568},{width:667,height:375},initial]){
  await page.setViewportSize(viewport);
  const memo=await page.evaluate(async()=>{
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   const map=document.querySelector('#restorationGrid'),bounds=map.getBoundingClientRect();
   const buttons=[...map.querySelectorAll('button:not([hidden])')];
   const rects=buttons.map(button=>button.getBoundingClientRect());
   return {
    width:innerWidth,height:innerHeight,count:buttons.length,
    fits:rects.every(r=>r.width>=44&&r.height>=44&&r.left>=bounds.left&&r.right<=bounds.right&&r.top>=bounds.top&&r.bottom<=bounds.bottom),
    overlaps:rects.some((a,i)=>rects.slice(i+1).some(b=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom)),
    tappable:rects.every((r,i)=>buttons[i].contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
   };
  });
  assert.equal(memo.count,10);assert.ok(memo.fits&&memo.tappable&&!memo.overlaps,JSON.stringify(memo));
  layouts.push(memo);
 }
 await page.tap('#restoration-slot-3');
 assert.equal(await page.locator('#restorationStart').isDisabled(),true);
 assert.match(await page.locator('#restorationLock').textContent(),/앞선/);
 await page.tap('#restorationPageNext');
 assert.equal(await page.locator(route+' button:not([hidden])').count(),10);
 assert.equal(await page.locator('#restoration-slot-13').getAttribute('aria-pressed'),'true');
 await page.tap('#restorationRouteNext');
 assert.equal(await page.locator('#restoration-slot-1').getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator('#restorationStart').textContent(),'이야기 보기');
 await page.keyboard.press('ArrowRight');
 assert.equal(await page.locator('#restoration-slot-2').getAttribute('aria-pressed'),'true');
 await page.tap('#restorationRouteNext');
 await page.tap('#restorationClose');
 return layouts.slice(0,-1);
}

(async()=>{
 const browser=await webkit.launch();
 try{
  const page=await browser.newPage({...devices['iPhone 13']});
  const errors=[],speakers=[],tracks=[];
  page.on('pageerror',e=>errors.push(e.message));
  const url=process.argv[2]||'http://127.0.0.1:4173/';
  await page.goto(url);
  assert.equal(await page.evaluate(()=>QUAD_RIFT_APP.candidateVersion),process.env.MONGYU_TEST_RELEASE||'r99');
  const dreamRoute=await page.evaluate(()=>MONGYU_ROUTE_EDITION)?await verifyDreamRoute(page):undefined;
  await page.tap('#titleContinue');
  const prologue=await page.locator('#restorationSceneText').textContent();
  assert.match(prologue,/빛이 벽 너머/);
  assert.equal(await page.locator('#restorationScene').getAttribute('data-presentation'),'speech');
  speakers.push(prologue);
  await page.tap('#restorationSceneNext');
  await page.waitForFunction(()=>!document.getElementById('runnerSpeech').hidden,null,{timeout:2500});
  speakers.push(await page.locator('#runnerSpeech').textContent());
  const viewport=await page.evaluate(()=>{const r=document.getElementById('game').getBoundingClientRect();return {width:r.width,height:r.height,x:r.x,y:r.y,screenWidth:innerWidth,screenHeight:innerHeight}});
  assert.equal(viewport.width,viewport.screenWidth);assert.equal(viewport.x,0);assert.equal(viewport.y,0);
  const jumpObstacle=async i=>{
   await page.waitForFunction(index=>{
    const r=QUAD_RIFT_APP.activeRun();return r.state!=='play'||r.distance>=MongyuOpening.OBSTACLES[index].at-47;
   },i,{timeout:3500});
   const before=await page.evaluate(()=>{const r=QUAD_RIFT_APP.activeRun(),m=QUAD_RIFT_APP.musicView();return {state:r.state,index:r.index,jumps:r.jumps,track:m.trackId,playing:m.playing}});
   assert.equal(before.state,'play',JSON.stringify(before));assert.equal(before.index,i);
   if(!tracks.at(-1)||tracks.at(-1).id!==before.track)tracks.push({id:before.track,playing:before.playing});
   await page.touchscreen.tap(viewport.width*.5,viewport.height*.25);
  };
  let lateCollision,resultLayout;
  if(await page.evaluate(()=>MONGYU_STAGE_EDITION)){
   for(let i=0;i<5;i++)await jumpObstacle(i);
   await page.locator('#squareResult').waitFor();
   lateCollision=await page.evaluate(()=>{
    const r=QUAD_RIFT_APP.activeRun(),panel=document.querySelector('#squareResult .box');
    const style=getComputedStyle(panel),pulse=typeof MongyuPulse!=='undefined';
    const commands=[...panel.querySelectorAll('.result-actions button:not([hidden]):not([data-primary=true])')];
    return {index:r.crash.index,count:document.getElementById('openingResultCount').textContent,
     shards:document.querySelectorAll('#openingResultShards [data-lit=true]').length,
     card:style.backgroundImage!=='none'||style.borderRadius!=='0px',
     aligned:commands.length===3&&new Set(commands.map(b=>b.getBoundingClientRect().top)).size===(pulse?2:1)};
   });
   const pulse=await page.evaluate(()=>typeof MongyuPulse!=='undefined');
   assert.deepEqual(lateCollision,{index:5,count:'빛 5 / 6',shards:5,card:pulse,aligned:true});
   if(await page.evaluate(()=>MONGYU_STAGE_HUD)){
    resultLayout=await page.evaluate(()=>{
     const root=document.getElementById('squareResult'),label=root.querySelector('.result-identity').getBoundingClientRect();
     const rects=[...root.querySelectorAll('button:not([hidden])')].map(button=>{
      const r=button.getBoundingClientRect();
      return {id:button.id,y:r.y,w:r.width,h:r.height,
       hit:button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};
     });
     return {width:innerWidth,height:innerHeight,labelY:label.y,rects};
    });
    assert.ok(resultLayout.rects.every(r=>r.hit&&r.w>=44&&r.h>=44));
    const retry=resultLayout.rects.find(r=>r.id==='squareRetry');
    const secondary=resultLayout.rects.filter(r=>r.id!=='squareRetry');
    if(pulse){
     assert.ok(resultLayout.labelY>0&&resultLayout.labelY<retry.y);
     assert.ok(retry.w>resultLayout.width*.55);
     assert.ok(secondary.every(r=>r.y>=retry.y+retry.h&&r.y+r.h<=resultLayout.height));
    }else{
     assert.ok(resultLayout.labelY<resultLayout.height*.27);
     assert.ok(secondary.every(r=>r.y+r.h<resultLayout.height*.24));
     assert.ok(retry.w<resultLayout.width*.55);
    }
   }
   await page.tap('#squareRetry');
   await page.waitForFunction(()=>QUAD_RIFT_APP.activeRun().state==='play');
  }
  for(let i=0;i<6;i++)await jumpObstacle(i);
  await page.locator('#squareNext').waitFor({timeout:6000});
  assert.equal(await page.evaluate(()=>QUAD_RIFT_APP.activeRun().result.openingProof.passed),6);
  await page.tap('#squareNext');
  const stage=await page.evaluate(()=>QUAD_RIFT_APP.activeRun().slot.number);assert.equal(stage,3);
  if(await page.evaluate(()=>typeof MongyuPulse!=='undefined')){
   await page.waitForFunction(()=>QUAD_RIFT_APP.activeRun().pickups);
   await page.tap('#pause');
   assert.equal(await page.locator('#pauseSky').isVisible(),true);
   assert.equal(await page.evaluate(()=>QUAD_RIFT_APP.musicView().playing),false);
   await page.tap('#resumePlay');
   assert.equal(await page.evaluate(()=>QUAD_RIFT_APP.activeRun().state),'play');
  }
  await page.reload();
  assert.equal(await page.evaluate(()=>QUAD_RIFT_APP.restoration.view().status.collected),2);
  assert.deepEqual(errors,[]);
  const report={url,scope:'Playwright WebKit, iPhone 13 emulated viewport and touch. Not a physical handset.',viewport,dreamRoute,lateCollision,resultLayout,speakers,tracks,clearedObstacles:6,nextStage:stage,saveSurvivesReload:true,errors};
  if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
