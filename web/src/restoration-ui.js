/* Authored wording/staging. R74 native cursor, lane and terminal structure is recovered;
 * original dialogue, marker appearance and frame-exact presentation are not reproduced. */
(function(root){'use strict';
const VIGNETTES={
 28:{name:'양말의 비행',effect:'levitate',pages:["양말 한 짝이 하늘로 떠올랐다.", "나도 따라 떠올랐다.", "코를 막으니 내려왔다."],reactions:['!','?','']},
 41:{name:'수신자 부담',effect:'ringtone',pages:["전화가 왔다. 발신자는 오른쪽 양말.", "“왼쪽 좀 찾아 주세요.”", "통화료가 발가락으로 청구됐다."],reactions:['!','?','']},
 56:{name:'한 입만',effect:'breath',pages:["“할머니, 귤 한 입만요.”", "“한 입만?”", "입에 통째로 들어왔다."],reactions:['','…','']},
 65:{name:'귤껍질 지도',effect:'look-back',pages:["담 할머니가 귤껍질로 지도를 그렸다.", "세탁소까지 딱 세 조각.", "솔이 한 정거장을 먹었다."],reactions:['?','…','']},
 81:{name:'한 정거장 쉬기',effect:'stillness',pages:["여울이 빈 좌석을 가리켰다.", "“거기 누가 앉아 있었어요?”", "가만 보니 내 엉덩이 모양이다."],reactions:['','?','!']}
};
const INTRO={
 20:{name:'다가오는 발',pages:['내 신발이다. 근데 발이 나보다 먼저 출근했다.'],reaction:'!'},
 38:{name:'벽의 얼굴',pages:['벽에서 얼굴이 튀어나왔다. 혹시 내 얼굴인가? 코부터 눌러 보자.'],reaction:'?'},
 8:{name:'작은 햇살',pages:['“길 좀 비켜 줘!” 햇살이 한 칸 옆으로 갔다. 같이 움직이는 바람에 아직도 눈부시다.'],reaction:'!'},
 22:{name:'뒤따르는 발소리',pages:['내 양말이 짖는다. 아니, 양말 뒤에 강아지가 있다.'],cast:'dog',reaction:'?'},
 47:{name:'무임승차',pages:['할머니가 손을 흔드셨다. 내 등에서.'],cast:'elder',reaction:''},
 69:{name:'새로운 만남',pages:['막차를 놓쳤는데 차장님이 뛰어오셨다.'],cast:'woman',reaction:'!'},
 87:{name:'마지막 차표',pages:['여울이 빈 차표를 내밀었다.'],cast:'walker',reaction:'…'},
 31:{name:'강아지를 지키는 길',pages:['“저 개를 넘겨라.” 솔이 내 뒤에 숨었다. 꼬리는 안 숨었다.'],reaction:'!'},
 45:{name:'매달린 사슬',pages:['주머니 속 번호표가 사슬에 걸렸다. 이번에도 잃어버릴 순 없어.'],reaction:'!'},
 58:{name:'돌아가는 가지',pages:['“할머니, 저 가지 좀 치워 주세요.” “지금 귤 까잖아.”'],reaction:'?'},
 66:{name:'밀려오는 물결',pages:['파도가 소리쳤다. “나중에 와!” 오늘따라 그 말이 참 듣기 싫다.'],reaction:'!'},
 77:{name:'교차하는 두 팔',pages:['“승차권 내세요.” “그거 아까 손잡이가 먹었는데요!”'],reaction:'!'},
 90:{name:'회오리의 반사',pages:['한 바퀴 돌 때마다 시계가 두 시로 돌아간다. 이번엔 여기서 내릴 거야.'],reaction:'?'},
 99:{name:'가슴이 뛰는 쪽',pages:['세탁소 앞에 작은 아이가 있다. 우리 사이에서 커다란 심장이 쿵쿵 뛴다.'],reaction:'…'}
};
if(root.MONGYU_STAGE_HUD&&root.MongyuKeepers){
 for(const k of root.MongyuKeepers.cast)INTRO[k.slot]={...INTRO[k.slot],name:k.name,pages:[k.line]};
}
const STORY_REACTIONS={1:['!','?'],5:['?','…'],13:['?','…'],16:['?','!'],24:['!','?'],34:['','?'],39:['!','…'],49:['','…'],52:['','?'],55:['?','…'],62:['','?'],73:['!','?'],80:['?','…'],84:['!','…'],92:['…','?'],96:['!','…'],100:['…','?','']};
// Authored actor staging. Marks never assert original dialogue attribution.
function sceneStage(slot,index,kind,mark=''){
 const actor=(id,x,reaction='',facing=1)=>({id,x,reaction,facing,sourceRole:({'walker':'protagonist','woman':'new-girlfriend','red-form':'former-beloved','dog-only':'dog','elder-alone':'grandmother','elder':'grandmother-carrying-protagonist'}[id]||id)});
 if(kind==='intro'){
  if(slot.number===22)return {beat:'meeting-dog',actors:[actor('walker',240,'!'),actor('dog-only',500,'?',-1)]};
  if(slot.number===47)return {beat:'meeting-elder',actors:[actor('walker',240,'!'),actor('elder-alone',500,'!',-1)]};
  if(slot.number===69)return {beat:'meeting-woman',actors:[actor('walker',240,'!'),actor('woman',500,'',-1)]};
  if(slot.number===87)return {beat:'parting',actors:[actor('walker',240,''),actor('woman',500,'?',-1)]};
  if(slot.number===99)return {beat:'rejected-approach',actors:[actor('walker',230,mark),actor('red-form',500,'')]};
 }
 if(slot.number===100)return {beat:['meeting','distance','departure'][index]||'departure',actors:index<2?[actor('walker',230,index===0?'!':''),actor('red-form',index===0?500:575,index===1?'!':'')]:[actor('walker',300,'')]};
 if([73,80,84].includes(slot.number))return {beat:({73:'new-relationship',80:'remembering-former-beloved',84:'deciding-to-part'})[slot.number],actors:[actor('walker',240,mark),actor('woman',500,'',-1)]};
 const id=slot.characterId||'walker';
 if(id==='dog')return {beat:'companions',actors:[actor('walker',285,mark),actor('dog-only',490,'')]};
 return {beat:'journey',actors:[actor(id,360,mark)]};
}
function sceneElder(c,x,y,height,ink='#18121d'){
 if(root.MongyuMobile){root.MongyuMobile.sprite(c,{x,y,bodyHeight:height,pose:'stand',tangent:{x:1,y:0}},{ink},true,'grandma');c.save();c.strokeStyle=ink;c.lineWidth=height/100;c.beginPath();c.moveTo(x+height*.2,y-height*.5);c.lineTo(x+height*.23,y);c.stroke();c.restore();return;}
 // Separate standing visitor: gameplay's elder renderer carries the runner.
 c.save();c.translate(x,y);c.scale(height/100,height/100);c.strokeStyle='#f6f3e9';c.fillStyle='#f6f3e9';c.lineWidth=4;c.lineCap='round';
 c.beginPath();c.arc(0,-83,7,0,Math.PI*2);c.fill();
 for(const points of [[[0,-74],[-7,-50],[-14,-34]], [[-7,-50],[6,-31],[9,-3]], [[-14,-34],[-23,-3]], [[-2,-66],[14,-51],[23,-52]], [[23,-55],[23,0]]]){c.beginPath();points.forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py));c.stroke()}
 c.restore();
}
function mount(host){
 const C=root.MongyuRestorationCatalog,G=root.MongyuRestorationStoryGraph,R=root.QuadRiftRestoration,M=root.MongyuRestorationMastery,$=id=>host.document.getElementById(id);
 if(!C||!R||!$('restorationCollection'))return null;
 const native=root.MongyuNativeRestoration;
 const stageHud=root.MONGYU_STAGE_HUD===true;
 const stageEdition=root.MONGYU_STAGE_EDITION===true;
 const routeEdition=root.MONGYU_ROUTE_EDITION===true;
 const dreamEdition=root.MONGYU_DREAM_EDITION===true;
 const openingEnabled=(dreamEdition||root.MONGYU_PLAYABLE_RELEASE==='R97')&&!!root.MongyuOpening;
 const storage=native?native.isolatedStorage(host.storage):host.storage,skinJournal=root.MongyuMapSkins?.create(storage);
 const loaded=C.loadSave(storage);let save=loaded.save,storageOK=loaded.ok,readOnly=loaded.readOnly,selected=C.getSlot(save.selected)||C.slots[0];
 let audioBoardEntry=0,aftermath=null,scene=null,sceneLast=null,activeSlot=null,activeConfig=null,activeRun=null,callContext=null,award='',free=false,settingValue=false,settingTouched=false,qualified=false,summaryCache=null,launchAfterOpening=false,newBest=0,openingNeedsJump=false;
 let mastery=M?.load(storage)||{ok:true,save:null},completionSequence=0;
 const journalButtons=[];
 let castControls=()=>[];
 const sessionId=Date.now().toString(36),completedRuns=new WeakSet(),aftermathRuns=new WeakSet(),progressCache=new Map(),buttons=[];
 const labels={story:'이야기',character:'동행',condition:'기억의 조건',boss:'대결',ending:'마지막 이야기'};
 function titleFor(slot){return G?.titleFor?.(slot)??slot.title}
 function summary(){return summaryCache||(summaryCache=C.status(save))}
 function scoreProgress(slot=selected){if(!progressCache.has(slot.id))progressCache.set(slot.id,C.scoreProgress?.(save,slot.id)||{current:0,target:slot.rule.type==='cumulative-score'?slot.rule.target:slot.rule.type==='combined'?slot.rule.totalScore:0,remaining:0});return progressCache.get(slot.id)}
 function persist(next){save=next;summaryCache=null;progressCache.clear();const r=C.writeSave(storage,save);storageOK=r===true||r?.ok===true;if(r?.readOnly)readOnly=true;return storageOK}
 function text(id,value){const node=$(id);if(node&&node.textContent!==String(value??''))node.textContent=String(value??'')}
 function ticketKind(slot){return {story:'S',boss:'B',character:'E',call:'?',interlude:'?'}[slot.rule.type]||''}
 function page(){return Math.floor((selected.number-1)/10)}
 function localRecord(key){return M?.get(mastery.save,key)||{bestScore:0,bestChain:0,attemptCount:0,clearCount:0}}
 function recordText(key){const v=localRecord(key);return v.attemptCount?['최고 '+v.bestScore+'점',v.bestChain?'연속 '+v.bestChain:'','완주 '+v.clearCount+'회'].filter(Boolean).join(' · '):''}
 function openingRecordText(){
  const record=localRecord('r97-opening');
  if(record.bestChain===0)return '';
  return record.bestChain===6?'최고 완주 · 여유 있게 '+(record.bestScore%100/10)+' / 6':'한 번에 모은 빛 '+record.bestChain+' / 6';
 }
 function focusSlot(){buttons[selected.number-1]?.focus({preventScroll:true})}
 function select(id,focus=false){const slot=C.getSlot(id);if(!slot)return false;if(slot.id!==selected.id){settingValue=false;settingTouched=false;award=''}selected=slot;render();if(focus)focusSlot();return true}
 function render(){
  if(root.MONGYU_SPECTRAL_EDITION)text('restorationTitle','꿈 지도');
  const s=summary(),currentPage=page();text('restorationProgress',s.collected+' / 100');text('restorationPage',(currentPage+1)+' / 10');
  const entries=C.collection(save);
  for(const entry of entries){
   const b=buttons[entry.number-1];if(!b)continue;
   const skin=skinJournal?.get(entry.number,entry.collected);if(skin!==null&&skin!==undefined&&b.dataset.skinPalette!==String(skin)){root.MongyuMapSkins.draw(b.skinPlate.getContext('2d'),skin);b.dataset.skinPalette=String(skin)}b.skinPlate.hidden=skin===null||skin===undefined;
   const chosen=entry.id===selected.id;b.hidden=Math.floor((entry.number-1)/10)!==currentPage;b.numberPlate.textContent=String(entry.number).padStart(3,'0');
   b.statePlate.textContent=entry.number===100&&entry.unlocked?(entry.collected?'감상 완료':'획득'):entry.collected?'찾음':entry.unlocked?'열림':'잠김';b.markPlate.textContent=entry.collected?'✓':entry.unlocked?(ticketKind(entry)||'→'):'×';
   if(routeEdition){b.dataset.frontier=String(entry.number===s.nextSlot);b.dataset.kind=entry.kind;}
   b.dataset.collected=String(entry.collected);b.dataset.locked=String(!entry.unlocked);b.tabIndex=chosen?0:-1;b.setAttribute('aria-pressed',String(chosen));b.setAttribute('aria-label',entry.number+'. '+titleFor(entry)+'. '+(entry.number===100&&entry.unlocked?(entry.collected?'감상한 마지막 이야기':'획득한 마지막 이야기'):entry.collected?'찾은 기억':entry.unlocked?'열린 기억':'잠긴 기억'));
  }
  $('restorationPagePrev').disabled=currentPage===0;$('restorationPageNext').disabled=currentPage===9;$('restorationRouteNext').disabled=!s.nextSlot;
  if(routeEdition)$('restorationRouteNext').hidden=!s.nextSlot||selected.number===s.nextSlot;
  const opening=selected.number===2&&openingEnabled;
  text('restorationSlotTitle',(routeEdition?'':String(selected.number).padStart(3,'0')+' · ')+(opening?'접힌 빛':titleFor(selected)));text('restorationKind',labels[selected.kind]||'기억');text('restorationInstruction',opening?'바닥, 벽, 천장에서 장애물을 넘어 빛 여섯 개를 모으세요.':selected.instruction);
  if(routeEdition){
   $('restorationKind').hidden=true;
   $('restorationInstruction').hidden=selected.number===1;
  }
  const masteryText=opening?openingRecordText():recordText(selected.id);
  text('restorationMastery',masteryText);$('restorationMastery').hidden=!masteryText;
  $('restorationSettingNotice').hidden=selected.rule.type!=='setting';
  text('restorationSettingNotice',selected.rule.setting==='sound'?'시작 소리를 고를 수 있어요. 시작 후 설정에서 소리를 한 번 바꾸면 됩니다. 켜기: 음악 40%, 효과음 45%. 끝나면 원래 설정으로 돌아갑니다.':selected.rule.setting==='vibration'?'시작 후 설정에서 시각 진동을 한 번 바꾸면 됩니다. 점프·착지·충돌의 시각 신호이며 화면은 흔들리지 않습니다.':'시작 속도를 고를 수 있어요. 시작 후 설정에서 속도를 한 번 바꾸면 됩니다.');
  const objective=scoreProgress();text('restorationObjective',objective.target?'이 기억 '+objective.current+' / '+objective.target+'점':'');$('restorationObjective').hidden=!objective.target;
  const lock=selected.number===100&&s.endingAcquired&&!s.endingViewed?'마지막 이야기를 얻었습니다. 끝까지 감상하면 자유 달리기가 열립니다.':C.lockReason(save,selected.id);
  text('restorationLock',lock||(routeEdition?'':'지금 들어갈 수 있어요.'));
  if(routeEdition)$('restorationLock').hidden=!lock;
  const open=C.unlocked(save,selected.id)||s.finished,obtained=save.collected.includes(selected.id),isSetting=selected.rule.type==='setting';
  $('restorationStart').disabled=!open;$('restorationSetting').hidden=!isSetting;$('restorationSettingOff').hidden=!isSetting;
  const fast=selected.rule.setting==='speed',initialValue=settingTouched?settingValue:fast?'slow':selected.rule.setting==='vibration';text('restorationSetting',fast?'빠르게':'켜기');text('restorationSettingOff',fast?'느리게':'끄기');
  $('restorationSetting').setAttribute('aria-pressed',String(fast?initialValue==='fast':initialValue===true));
  $('restorationSettingOff').setAttribute('aria-pressed',String(fast?initialValue==='slow':initialValue===false));
  text('restorationStart',selected.number===100&&s.endingAcquired?(s.endingViewed?'엔딩 다시 보기':'엔딩 보기'):routeEdition?(!open?'잠긴 기억':selected.traversal?(obtained?'다시 달리기':'달리기'):'이야기 보기'):obtained?'다시 들어가기':selected.traversal?'이 꿈 시작':'기억 만나기');
  $('restorationClock').hidden=!selected.rule.period;$('restorationFree').disabled=!s.finished;text('restorationFree',s.finished?'자유롭게 달리기':'자유 달리기 · 엔딩 감상 후');
  if(routeEdition){
   $('restorationFree').hidden=!s.finished;
   routeMap?.update({page:currentPage,entries:entries.slice(currentPage*10,currentPage*10+10),selected:selected.id,frontier:C.getSlot(s.nextSlot)?.id});
  }
  text('restorationNotice',readOnly?'기존 기록은 보존합니다. 지금 진행은 이번 실행에만 남습니다.':!storageOK?'저장할 수 없어 이번 실행에만 남습니다.':award||'');
  const palette=root.MongyuSquareArt?.palettes,tone=palette?.[(selected.chapter-1)%palette.length]?.hot; if(tone)host.document.body.style.setProperty?.('--world-color',tone);
 }
 function revealPending(){
  if(!save.pendingUnlock)return false;
  persist(C.reveal(save,save.pendingUnlock.id));
  selected=C.getSlot(save.selected)||selected;
  award='기억을 찾았습니다.';
  return true;
 }
 function nextMemory(event){
  revealPending();
  const next=summary().nextSlot;
  return next?start(event,next):open(event);
 }
 function open(event){host.audioGesture?.(event);
  revealPending();
  host.openDialog('restorationCollection',event);host.audioEntry?.({kind:'board',owner:++audioBoardEntry},event);render();focusSlot();return true
 }
 function chooseSetting(value,event){settingValue=value;settingTouched=true;host.prepareTrialSetting?.(selected.rule.setting,value,event);render()}
 function configFor(slot){return {period:$('restorationPeriod').value||'auto',characterId:slot.rule.characterId||save.characterId,setting:slot.rule.setting,settingValue:settingTouched?settingValue:slot.rule.setting==='speed'?'slow':slot.rule.setting==='vibration',settingTouched,freePlay:false}}
 function launch(event,config){
  scene=null;sceneLast=null;newBest=0;openingNeedsJump=false;free=!!config.freePlay;activeConfig={...config};qualified=false;
  const isCall=activeSlot.rule.type==='call'&&!free;
  // Local-call interruption remains the explicitly authored scene bridge.
  const opening=activeSlot.number===2&&!free&&openingEnabled;
  const Run=opening?root.MongyuOpening.OpeningRun:native&&!isCall&&native.slotMetadata(activeSlot.number,{freePlay:free}).supported?native.RestorationRun:R.RestorationRun;
  const seed=stageHud&&root.MongyuPulse?root.MongyuPulse.retrySeed(activeSlot,save.nativeProgress?.[activeSlot.id]):7;
  const run=new Run({seed,settings:{speed:'fast'},slot:activeSlot,viewport:host.viewport?.(),attempt:save.attempt+1,practice:free||isCall,...config,guided:stageHud&&opening&&!save.collected.includes(activeSlot.id),openingAssist:!opening&&activeSlot.number===2&&!free,requireOpeningJump:!opening&&activeSlot.number===2&&!free&&!save.collected.includes(activeSlot.id),frontier:save.collected.length+1,priorCredit:save.nativeProgress?.[activeSlot.id]?.credit??save.slotScores[activeSlot.id]??0,recordScore:save.nativeProgress?.[activeSlot.id]?.recordScore??0});
  activeRun=run;callContext=isCall?{run,triggered:false,answered:false,pending:false,awarded:false}:null;
  host.startRun(run,event);return true;
 }
 function start(event,id,options={}){host.audioGesture?.(event);
  if(save.pendingUnlock)return open(event);
  if(id&&selected.id!==C.getSlot(id)?.id)select(id);
  if(!options.retry&&id&&(selected.rule.period||selected.rule.setting)){open(event);return true}
  if(!C.unlocked(save,selected.id)&&!summary().finished)return false;
  award='';qualified=false;free=false;activeSlot=selected;persist({...save,selected:selected.id});
  const config=options.config||configFor(selected),intro=INTRO[selected.number];
  launchAfterOpening=options.playAfterStory===true&&selected.number===1;
  if(launchAfterOpening&&openingEnabled&&!save.collected.includes(selected.id)){
   scene={kind:'opening',pages:[dreamEdition?'꿈에서 내 얼굴이 사라졌다.\n거울 속 빛이 벽 너머로 달아났다.\n“두 시에 마지막 공연이야. 오늘은 올 거지?”':'벽 너머로 빛 하나가 굴러갔다. 길은 접혔지만, 달리기는 계속됐다.'],index:0,elapsed:0,beatAt:0};sceneLast=null;showScene(event);return true;
  }
  const sequence=G?.getSequence(selected);
  if(sequence){scene={kind:sequence.kind,graph:G.createState(selected),sequence,index:0,pages:sequence.steps,elapsed:0,beatAt:0};sceneLast=null;showScene(event);return true}
  if(selected.traversal||selected.rule.type==='call'){
   if(intro&&!options.retry){activeConfig={...config};scene={kind:'intro',pages:intro.pages,index:0,elapsed:0,beats:0,beatAt:0,intro,config};sceneLast=null;showScene(event);return true}
   return launch(event,config);
  }
  const vignette=VIGNETTES[selected.number],pages=vignette?.pages||selected.pages?.length&&selected.pages||[selected.instruction];
  scene={kind:selected.rule.type,index:0,pages,elapsed:0,rings:0,beats:0,beatAt:0,vignette};sceneLast=null;showScene(event);if(vignette?.effect==='ringtone')host.sceneCue?.('ringtone',event);return true;
 }
 function reaction(){if(scene?.graph)return '';return scene?.intro?.reaction??scene?.vignette?.reactions[scene.index]??STORY_REACTIONS[(scene.slot||selected).number]?.[scene.index]??''}
 // Native marker meanings, independently drawn shapes. Cadence is authored.
 function drawNativeMarker(c,marker,x,y,size,ink='#18121d'){
  c.save();c.translate(x,y);c.scale(size/24,size/24);c.lineWidth=2.6;c.lineCap='round';
  c.fillStyle=marker.kind==='heart'?'#ed4776':marker.kind==='blue-drop'?'#32528c':ink;c.strokeStyle=c.fillStyle;
  c.beginPath();
  if(marker.kind==='heart'){c.moveTo(0,9);c.bezierCurveTo(-22,-4,-7,-17,0,-7);c.bezierCurveTo(7,-17,22,-4,0,9);c.fill()}
  else if(marker.kind==='blue-drop'){c.moveTo(0,-13);c.bezierCurveTo(-3,-5,-9,0,-8,5);c.bezierCurveTo(-7,15,7,15,8,5);c.bezierCurveTo(9,0,3,-5,0,-13);c.fill()}
  else if(marker.kind==='question'){c.moveTo(-7,-7);c.bezierCurveTo(-7,-16,10,-16,8,-6);c.bezierCurveTo(7,-1,0,-2,0,4);c.stroke();c.fillRect(-1.6,8,3.2,3.2)}
  else if(marker.kind==='exclamation'){c.moveTo(0,-12);c.lineTo(0,4);c.stroke();c.fillRect(-1.6,8,3.2,3.2)}
  c.restore();
 }
 function drawNarrativePose(c,x,y,h,pose,t,reduced,ink){
  if(root.MongyuMobile)return root.MongyuMobile.narrative(c,x,y,h,pose,t,reduced,ink);
  const wave=reduced?1:(Math.sin(t*3)+1)/2,turn=pose==='turn-head'?(reduced?0.55:Math.sin(t*2.4)):0;
  c.save();c.translate(x,y);c.scale(h/100,h/100);c.strokeStyle='#f6f3e9';c.fillStyle='#f6f3e9';c.lineWidth=5;c.lineCap='round';
  c.fillRect(-7+turn*4,-100,14,16);c.fillRect(-8,-81,16,39);
  c.beginPath();c.moveTo(-4,-43);c.lineTo(-11,0);c.moveTo(4,-43);c.lineTo(12,0);
  const raised=pose==='raise-arms',spread=pose==='open-arms'?wave:0;
  for(const side of [-1,1]){c.moveTo(side*8,-76);c.lineTo(side*(raised?19:14+spread*9),raised?-88:-61-spread*9);c.lineTo(side*(raised?15:14+spread*18),raised?-105:-47-spread*20)}
  c.stroke();c.restore();
 }
 function drawSceneCast(){
  const canvas=$('restorationSceneCast'),A=root.MongyuSquareArt;if(!canvas||!A?.characters||!scene)return;
  const slot=scene.slot||selected,short=(host.viewport?.().height||800)<=480,height=short?200:320,baseline=height-30,bodyHeight=short?126:210,id=scene.intro?.cast||slot.characterId||'walker';
  if(canvas.height!==height)canvas.height=height;
  const c=canvas.getContext('2d');if(!c)return;
  const effect=scene.vignette?.effect||'',reduced=host.reduced?.(),phase=Math.min(1,(scene.elapsed-scene.beatAt)/.6);
  const lift=effect==='levitate'&&scene.index<2?(scene.index===0?(reduced?35:35*phase):70):0;
  canvas.dataset.character=id;canvas.dataset.reaction=reaction();canvas.dataset.effect=effect;canvas.setAttribute('aria-label',(C.characters.find(x=>x.id===id)?.name||'길')+' · '+(scene.vignette?.name||scene.intro?.name||'이야기'));
  const stage=scene.graph?G.stageForStep(slot,scene.index):sceneStage(slot,scene.index,scene.kind,dreamEdition&&scene.kind==='opening'?'':reaction()),fx={p:A.palettes[(slot.chapter-1)%A.palettes.length],t:0,gain:0,ink:root.MongyuStagecraft?.inkFor(root.MongyuMobile.worldPalette((slot.chapter||1)-1)[0],root.MongyuMobile.look().body)||'#18121d'};
  canvas.dataset.actors=stage.actors.map(a=>a.id).join(',');canvas.dataset.beat=stage.beat;
  canvas.dataset.roles=stage.actors.map(a=>a.sourceRole).join(',');
  canvas.dataset.speakerLane=String(stage.speakerLane??'');canvas.dataset.markerCode=String(stage.markerCode??'');canvas.dataset.renderCode=String(stage.nativeRenderCode??'');
  canvas.dataset.stepKind=scene.graph?G.getStep(slot,scene.index).kind:'';canvas.dataset.activeSpeakers=stage.actors.filter(a=>a.activeSpeaker).map(a=>a.id).join(',');
  canvas.dataset.markerKinds=stage.actors.filter(a=>a.marker).map(a=>a.marker.kind).join(',');canvas.dataset.observedPoses=stage.actors.filter(a=>a.pose).map(a=>a.pose).join(',');
  canvas.dataset.artProvenance=scene.graph?'authored-vectors-native-shape-meaning':'';
  canvas.dataset.reactions=stage.actors.filter(a=>a.reaction).map(a=>a.id+':'+a.reaction).join(',');
  const actorName=a=>({'dog-only':'솔','elder-alone':'담','red-form':'어린 길'}[a.id]||C.characters.find(v=>v.id===a.id)?.name||'길');
  canvas.setAttribute('aria-label',stage.actors.map(a=>actorName(a)+(a.activeSpeaker?' 말하는 중':a.reaction?' '+({'!':'놀람','?':'의문','…':'말없음'}[a.reaction]||a.reaction):'')).join(', ')+(stage.beat==='departure'?' — 홀로 남은 길':''));
  if(scene.graph){const labels=stage.actors.filter(a=>a.marker).map(a=>a.marker.label);if(labels.length)canvas.setAttribute('aria-label',canvas.getAttribute('aria-label')+' · '+labels.join(', '));}
  c.clearRect(0,0,720,height);c.save();
  if(dreamEdition&&scene.kind==='opening'){
   c.beginPath();c.moveTo(53,baseline+2);c.lineTo(565,baseline+2);c.lineTo(621,baseline-12);c.lineTo(675,baseline-74);
   c.lineWidth=11;c.strokeStyle='#171124';c.stroke();c.lineWidth=2;c.strokeStyle='#d899c2';c.stroke();
   c.save();c.translate(530,baseline-111);c.rotate(Math.PI/4);c.strokeStyle='#ffdeac';c.strokeRect(-12,-12,24,24);c.fillStyle='#f9ac88';c.fillRect(-6,-6,12,12);c.restore();
  }else if(root.MongyuMobile){c.strokeStyle='#dcc6a666';c.lineWidth=1.5;c.beginPath();c.ellipse(360,baseline+8,300,10,0,0,Math.PI*2);c.stroke()}else{c.fillStyle='#f6f3e9';for(let x=45;x<680;x+=18)c.fillRect(x,baseline+7,14,6);}
  if(stageHud&&[24,34,96,100].includes(slot.number)&&!(slot.number===100&&scene.index>=33)){
   // Sol's one-seat theatre returns when the two shadows overlap.
   const closed=slot.number===96||slot.number===100&&scene.index<22;
   const y=Math.max(5,baseline-bodyHeight*1.08),h=baseline-y;
   const w=closed?146:388;
   c.fillStyle='#f0bb92';c.fillRect(92,y,536,3);
   c.fillStyle='#edc5bb';c.fillRect(360-w/2,y+4,w,h);
   c.fillStyle='#ac647f';
   for(const edge of [-1,1]){
    const x=360+edge*(w/2-16);
    c.fillRect(x,y+4,6,h);c.fillRect(x-4,y-4,10,20);
   }
   c.fillStyle='#ffdf7c';c.fillRect(360-w/2,y+h-11,w,5);
  }
  if(stageHud&&root.MongyuNightCast&&slot.number!==100){
   const guests=root.MongyuNightCast.rooms[slot.number-1];
   const size=short?80:112;
   root.MongyuNightCast.visit(c,slot.number,guests.length===2?105:72,baseline,size,scene.elapsed,reduced);
   canvas.dataset.residents=guests.map(a=>a.name).join(', ');
   canvas.setAttribute('aria-label',canvas.getAttribute('aria-label')+' · '+canvas.dataset.residents);
  }
  if(stageHud&&slot.number===100&&scene.index>=27){
   // Close the gap between the two ages. The adult keeps the child's grin.
   const together=scene.index>27||reduced?1:Math.min(1,(scene.elapsed-scene.beatAt)/1.25);
   const walkX=180+180*together;
   root.MongyuMobile.sprite(c,{x:walkX,y:baseline,bodyHeight,pose:'stand',grin:together===1},{poseTime:scene.elapsed},!!reduced);
   if(together<1){
    c.save();c.translate(540-together*180,baseline);c.scale(-1,1);c.globalAlpha=1-together*.8;
    root.MongyuMobile.sprite(c,{x:0,y:0,bodyHeight:bodyHeight*.61,pose:'stand',child:true,grin:true},{poseTime:scene.elapsed},false);c.restore();
   }
   if(scene.index>=29&&scene.index<=32){
    root.MongyuMobile.sprite(c,{x:124,y:baseline,bodyHeight:bodyHeight*.75,pose:'stand'},{poseTime:scene.elapsed},!!reduced,'elder-alone');
    root.MongyuMobile.dog(c,{x:570,y:baseline,bodyHeight:bodyHeight*.44,pose:'stand',sock:false},{poseTime:scene.elapsed},!!reduced);
   }
   if(scene.index>=39)root.MongyuMobile.dog(c,{x:520,y:baseline,bodyHeight:bodyHeight*.42,pose:'stand'},{poseTime:scene.elapsed},!!reduced);
   canvas.setAttribute('aria-label',scene.index>=39?'활짝 웃는 길과 솔':scene.index>=29&&scene.index<=32?'수건 무대 앞에서 솔과 담 할머니가 박수를 친다.':'두 그림자가 포개지고 길이 활짝 웃는다.');
  }
  const ride=stageHud&&scene.graph&&slot.number===47&&scene.index>=2;
  const laugh=stageHud&&slot.number===100&&[4,25,26,27].includes(scene.index);
  if(stageHud&&scene.graph){
   // The same keepsakes change hands in the story and in the pocket.
   const item=({22:2,47:3,69:4})[slot.number];
   const amount=reduced?1:Math.min(1,(scene.elapsed-scene.beatAt)/.55);
   const nod=reduced?0:Math.round(4*Math.sin(scene.elapsed*3));
   if(item!==undefined&&scene.index===scene.pages.length-1){
    // The gift moves from the speaker's hand to Gil, never a duplicate in mid-air.
    const from=ride?350:455;
    root.MongyuKeepsakes.draw(c,item,from+((ride?438:291)-from)*amount,baseline-bodyHeight*.4+nod-32*Math.sin(amount*Math.PI),short?42:63);
   }
   if(slot.number===100&&scene.index===19){
    c.save();c.strokeStyle='#94e9ff';c.lineWidth=2;
    for(let i=0;i<3;i++){
     const phase=reduced?(i+1)/4:((scene.elapsed-scene.beatAt)*.7+i/3)%1;
     c.globalAlpha=1-phase;c.beginPath();c.ellipse(480,baseline,phase*95,phase*15,0,0,Math.PI*2);c.stroke();
    }c.restore();
   }
   if(slot.number===100&&scene.index>=22&&scene.index<=26){
    const close=Math.min(1,(scene.index-22+amount)/3);
    if(scene.index>=23)root.MongyuKeepsakes.draw(c,3,264+96*close,baseline-bodyHeight*.45,short?45:75);
    root.MongyuKeepsakes.draw(c,2,456-96*close,baseline-bodyHeight*.42+nod,short?45:75);
   }
  }
  const keeper=stageHud&&scene.kind==='intro'&&root.MongyuKeepers?.bySlot[slot.number];
  if(keeper){
   const size=slot.number===99?bodyHeight*.45:bodyHeight;
   root.MongyuKeepers.entrance(c,keeper,slot.number===99?365:555,baseline-bodyHeight*.57,size,scene.elapsed,reduced);
   canvas.setAttribute('aria-label',canvas.getAttribute('aria-label')+' · '+keeper.name);
  }
  for(const actor of stage.actors){
   if(ride&&actor.id==='elder-alone')continue;
   const x=ride?355:keeper&&slot.number!==99?(actor.id==='walker'?245:actor.x-103):actor.x,dog=actor.id==='dog-only',red=actor.id==='red-form',h=red?bodyHeight*(stageHud?.61:.18):dog?bodyHeight*.4:bodyHeight;
   c.save();if(actor.facing===-1||effect==='look-back'&&scene.index<2){c.translate(x*2,0);c.scale(-1,1)}
   if(stageHud&&red){
    root.MongyuMobile.sprite(c,{x,y:baseline,bodyHeight:bodyHeight*.61,pose:'stand',child:true,grin:true},{poseTime:scene.elapsed},!!reduced);
    if(scene.index<19){
     c.strokeStyle='#ffcba7';c.lineWidth=4;c.beginPath();c.moveTo(x+bodyHeight*.13,baseline-bodyHeight*.31);c.lineTo(x+bodyHeight*.13,baseline-bodyHeight*.85);c.stroke();
     c.fillStyle='#ff5174';c.beginPath();c.arc(x+bodyHeight*.13,baseline-bodyHeight*.71,bodyHeight*.38,Math.PI,Math.PI*2);c.fill();
    }
   }
   else if(ride&&actor.id==='walker'){
    const lift=reduced?0:Math.sin(Math.PI*Math.min(1,(scene.elapsed-scene.beatAt)*2))*14;
    root.MongyuMobile.sprite(c,{x,y:baseline-lift,bodyHeight:h,pose:'stand'},{poseTime:scene.elapsed},!!reduced,'elder');
   }
   else if(laugh&&actor.id==='walker')root.MongyuMobile.sprite(c,{x,y:baseline,bodyHeight:h,pose:'stand',grin:true,laugh:true},{poseTime:scene.elapsed},!!reduced);
   else if(stageHud&&actor.id==='elder-alone')sceneElder(c,x,baseline,bodyHeight,fx.ink);
   else if(stageHud&&actor.pose&&actor.id==='woman')root.MongyuMobile.sprite(c,{x,y:baseline,bodyHeight:h,pose:actor.pose},{poseTime:scene.elapsed},!!reduced,'woman');
   else if(actor.pose&&!(stageHud&&dog))drawNarrativePose(c,x,baseline,h,actor.pose,scene.elapsed,!!reduced,fx.ink);
   else if(actor.id==='elder-alone')sceneElder(c,x,baseline,bodyHeight,fx.ink);
   else if(red){c.fillStyle='#ed4776';for(const [dx,dy,w,h]of [[-20,-12,40,12],[-12,-20,24,8],[-4,-27,12,7]])c.fillRect(x+dx,baseline+dy,w,h)}
   else if(dreamEdition&&root.MongyuMobile){
    const bounce=dog&&!reduced&&actor.activeSpeaker?Math.max(0,Math.sin(scene.elapsed*12))*9:0;
    const q={x,y:baseline-lift-bounce,bodyHeight:h,height:lift,pose:'stand',sock:slot.number!==22||scene.index<5};
    if(dog)root.MongyuMobile.dog(c,q,{poseTime:scene.elapsed,ink:fx.ink},!!reduced);
    else root.MongyuMobile.sprite(c,q,{poseTime:scene.elapsed,ink:scene.kind==='opening'?'#fff2df':fx.ink},!!reduced,actor.id);
   }
   else A.characters(c,{characterId:dog?'dog':actor.id,player:dog?null:{x,y:baseline-lift,tangent:{x:1,y:0},height:lift,bodyHeight:h},companion:dog?{x,y:baseline,tangent:{x:1,y:0},bodyHeight:h}:null},fx,true);
   c.restore();
   if(actor.marker)drawNativeMarker(c,actor.marker,x+42,Math.max(28,baseline-h-15),short?22:30,fx.ink);
   if(actor.activeSpeaker&&scene.graph&&!dreamEdition){const by=Math.max(22,baseline-h-20);c.strokeStyle=fx.ink;c.lineWidth=2;c.beginPath();c.ellipse(x,by,30,15,0,0,Math.PI*2);c.stroke();c.beginPath();c.moveTo(x-6,by+14);c.lineTo(x-12,by+24);c.lineTo(x+4,by+15);c.stroke();c.fillStyle=fx.ink;for(const dx of [-10,0,10])c.fillRect(x+dx-2,by-2,4,4)}
   c.fillStyle=fx.ink;c.font='900 '+(short?26:38)+'px sans-serif';c.textAlign='center';c.fillText(actor.reaction,x+10,Math.max(28,baseline-h-(red?35:lift+12)));
  }
  if(effect==='ringtone'){c.font='700 24px sans-serif';c.textAlign='right';c.fillText(scene.index===2?'…':'따르릉',650,Math.max(40,baseline-bodyHeight/2));}
  c.restore();
 }
 function showScene(event){
  if(!scene)return;
  const slot=scene.slot||selected,isIntro=scene.kind==='intro',isInterlude=scene.kind==='interlude',isCall=scene.kind==='call';
  const storyTone=root.MongyuMobile?.worldPalette?.((slot.chapter||1)-1)?.[0];if(storyTone)$('restorationScene').style.setProperty?.('--story-world',storyTone);
  $('restorationScene').dataset.kind=scene.kind;$('restorationScene').dataset.effect=scene.vignette?.effect||'';
  $('restorationSceneLight').hidden=true;host.openDialog('restorationScene',event);
  text('restorationSceneLabel',(stageHud?'':String(slot.number).padStart(3,'0')+' · ')+(scene.intro?.name||scene.vignette?.name||titleFor(slot)));
  const openingVoice=dreamEdition&&scene.kind==='opening',step=scene.graph?G.getStep(slot,scene.index):null,other=slot.number===100?'어린 길':({22:'솔',47:'담',69:'여울',87:'여울'}[slot.number]||'');
  const narrating=slot.number===100&&((scene.index>=22&&scene.index<=24)||step?.kind==='silence');
  const speaker=stageHud&&(narrating||step?.alternateText!==undefined)?'':openingVoice?'길':step&&['reflection','thought'].includes(step.kind)?'길 · 독백':step?.speakerLane===0?'길':step?.speakerLane===1?other:step?.speakerLane===2?'길 · '+other:'';
  $('restorationScene').dataset.presentation=openingVoice||step&&['dialogue','thought','reflection','hesitation'].includes(step.kind)?'speech':'narration';$('restorationScene').dataset.speaker=String(step?.speakerLane??'self');$('restorationScene').querySelector?.('.scene-balloon')?.style?.setProperty?.('--speaker-x',step?.speakerLane===0?'25%':step?.speakerLane===1?'75%':'50%');
  text('restorationSceneSpeaker',isCall?'꿈속 전화':speaker);$('restorationSceneSpeaker').hidden=!isCall&&!speaker;
  text('restorationScenePage',stageHud||scene.kind==='opening'?'':(scene.index+1)+' / '+scene.pages.length);
  const bossRule=slot.rule.type==='boss'?R.BOSS_RULES[R.BOSS_SLOTS.indexOf(slot.number)]:null;
  text('restorationSceneText',step?(step.alternateText!==undefined?'길: '+step.text+'\n'+other+': '+step.alternateText:step.text||step.action):scene.pages[scene.index]);
  $('restorationSceneText').style.whiteSpace='pre-line';$('restorationSceneText').dataset.kind=step?.kind||'';text('restorationSceneRule',isIntro?(bossRule?.instruction||slot.instruction):'');$('restorationSceneRule').hidden=!isIntro;
  text('restorationSceneNext',isIntro?'준비됐어 · 시작':isCall?'꿈속 전화 받기':scene.index===scene.pages.length-1?(launchAfterOpening?'첫 달리기 시작':'기억에 남기기'):'계속');
  $('restorationSceneNext').hidden=false;$('restorationSceneNext').disabled=isCall&&scene.rings<2;
  $('restorationSceneAction').hidden=!!scene.graph||scene.index===0||isInterlude||isIntro||isCall;text('restorationSceneAction','앞 장면');
  text('restorationSceneSkip',isIntro?(root.MONGYU_SPECTRAL_EDITION?'꿈 지도':'세계 모음'):isCall?'받지 않고 달리기':'나중에 보기');drawSceneCast();
  host.audioEntry?.({kind:'scene',owner:scene,sceneKind:scene.kind,spoken:openingVoice||!!speaker,nativeState:scene.sequence?.nativeState,nativeRow:scene.sequence?.nativeRow},event);
  ($('restorationSceneNext').disabled?$('restorationSceneSkip'):$('restorationSceneNext')).focus({preventScroll:true});
 }
 function finishEvent(proof,gesture){
  const before=save.collected.length,shouldLaunch=launchAfterOpening;
  launchAfterOpening=false;
  persist(C.commitEvent(save,{slotId:selected.id,...proof}));
  award=save.pendingUnlock||save.collected.length>before?'기억을 찾았습니다.':'아직 조건이 완성되지 않았습니다.';
  scene=null;
  if(shouldLaunch&&(save.pendingUnlock||save.collected.length>before))return nextMemory(gesture);
  const next=summary().nextSlot;
  if(next)selected=C.getSlot(next);
  return open(gesture);
 }
 function nextScene(event){host.audioGesture?.(event);
  if(!scene)return false;
  if(scene.kind==='opening')return finishEvent({type:'opening-read',scene:'light-folds'},event);
  if(scene.graph){scene.graph=G.advance(scene.graph);const proof=G.completionProof(scene.graph);if(proof)return finishEvent(proof,event);scene.index=scene.graph.cursor;scene.beatAt=scene.elapsed;showScene(event);return true}
  if(scene.kind==='intro')return launch(event,scene.config);
  if(scene.kind==='call'){
   if(scene.rings<2||!callContext)return false;
   callContext.beforeTime=callContext.run.time;callContext.answered=true;callContext.pending=true;scene=null;host.resumeRun?.(event);return true;
  }
  if(scene.kind==='interlude'){
   scene.beats++;scene.beatAt=scene.elapsed;
   if(scene.beats===3)return finishEvent({type:'interlude',beats:3,completed:true});
   scene.index=scene.beats;showScene(event);if(scene.vignette?.effect==='ringtone'&&scene.index<2)host.sceneCue?.('ringtone',event);return true;
  }
  if(scene.index<scene.pages.length-1){scene.index++;showScene(event);return true}
  return finishEvent({type:'story-read',pageCount:scene.pages.length});
 }
 function skipScene(event){host.audioGesture?.(event);launchAfterOpening=false;if(scene?.graph)scene.graph=G.cancel(scene.graph);if(scene?.kind==='intro'){scene=null;return open()}if(scene?.kind==='call'){scene=null;callContext.answered=false;callContext.pending=false;return host.resumeRun?.(event)}scene=null;return open()}
 function continueJourney(event){const s=summary(),last=C.getSlot(save.selected),slot=last&&!save.collected.includes(last.id)&&C.unlocked(save,last.id)?last:C.getSlot(s.nextSlot)||last||C.slots[0];return start(event,slot.id,{playAfterStory:true})}
 function aftermathSpec(run){
  if(run?.encounter?.kind==='sun')return {kind:'sun',release:2,duration:5,text:'이런 녀석도 있었군.',releaseText:'흰 햇살이 사라집니다.'};
  if(run?.encounter)return {kind:'encounter',release:2.4,duration:4.4,text:{alien:'멍. 이제 가자.',chain:'사슬이 풀렸다.',radial:'돌던 빛이 잠잠해졌다.',wave:'물결이 잦아들었다.',robot:'박자가 끊겼네.' ,orbit:'회오리가 잦아든 자리에 허전함이 남았다.',heart:'벽을 두드린 건 내 심장 소리였다.'}[run.encounter.kind],releaseText:run.encounter.kind==='alien'?'흰 사각이 사라집니다.':run.encounter.kind==='heart'?'노란 경계가 사라집니다.':'마지막 사각이 흩어집니다.'};
  if(run?.slot?.number===38&&run.boss?.ruleId==='contact-return')return {kind:'face',release:2.5,duration:4.2,text:'돌려받으세요.',releaseText:'흰 얼굴이 사각 조각으로 흩어집니다.'};
  if(run?.slot?.number===20&&run.boss?.ruleId==='leg-sweep')return {kind:'leg',release:1.25,duration:4,text:'발걸음이 한결 가벼워졌다.',releaseText:'커다란 몸이 사각 조각으로 흩어집니다.'};
  if(run?.slot?.number===8&&run.boss?.ruleId==='charge-release')return {kind:'sun',release:2,duration:5,text:'이런 녀석도 있었네.',releaseText:'빛의 조각들이 흩어집니다.'};
  if(run?.slot?.number===99&&run.boss?.ruleId==='boundary-strike')return {kind:'heart',release:.65,duration:3.6,text:'벽을 두드린 건 내 심장 소리였다.',releaseText:'남은 경계가 흩어집니다.'};
  return null;
 }
 function aftermathFor(run){if(!aftermath||aftermath.run!==run)return null;const spec=aftermathSpec(run);return {...spec,phase:aftermath.elapsed<spec.release?'release':'line',elapsed:aftermath.elapsed,paused:aftermath.paused}}
 function aftermathRenderFor(run){const spec=aftermathSpec(run);return aftermathFor(run)||(aftermathRuns.has(run)&&spec?{...spec,phase:'settled',elapsed:spec.duration,text:''}:null)}
 function cancelAftermath(){aftermath=null;$('restorationAftermath').hidden=true}
 function finishAftermath(){if(!aftermath)return false;cancelAftermath();host.refresh();return true}
 function suspendAftermath(){if(aftermath){aftermath.paused=true;aftermath.last=null}}
 function complete(run){
  if(!activeSlot||run.mode!=='restoration'||!run.result||completedRuns.has(run))return;completedRuns.add(run);
  if(callContext?.run===run){award=callContext.awarded?'전화를 받고 달리기로 돌아왔습니다.':'전화를 받지 못했습니다. 다시 시도할 수 있어요.';return}
  const result={...run.result};
  if(run.openingCourse&&run.practice){qualified=false;return}
  if(run.options.requireOpeningJump&&result.state==='clear'&&(!run.inputCount||!result.jumps)){
   openingNeedsJump=true;
   award='장애물에 닿기 전에 화면을 눌러 첫 점프를 해 보세요.';
   qualified=false;
   return;
  }
  if(M){
   const key=result.freePlay?'freeplay':run.openingCourse?'r97-opening':activeSlot.id;
   const previousBest=localRecord(key).bestScore;
   mastery=M.record(storage,key,result,sessionId+':'+(++completionSequence));
   newBest=mastery.ok&&result.score>previousBest?result.score-previousBest:0;
  }
  if(run.options.freePlay||result.freePlay){qualified=false;award='자유 달리기 기록';return}
  if(activeSlot.rule.type==='setting'&&!run.nativeRuntime){
   const proof=run.settingProof();delete result.settingCredit;
   result.settingValue=proof.settingValue;result.settingChanged=proof.settingChanged;result.settingExperienced=proof.settingExperienced;
   if(proof.settingCredit)result.settingCredit={...proof.settingCredit};
  }
  const before=save.collected.length,priorAttempt=save.attempt,next=C.commit(save,activeSlot.id,result);
  qualified=result.attempt===priorAttempt+1&&next.attempt===result.attempt&&C.validateResult(activeSlot.id,result)&&C.meets(activeSlot,result,next);persist(next);
  if(qualified&&run.nativeRuntime&&skinJournal&&!skinJournal.record(activeSlot.number,run.nativeFrame?.map?.t,true))storageOK=false;
  if(qualified&&aftermathSpec(run)&&run.state==='clear'&&run.boss?.hp===0){aftermathRuns.add(run);aftermath={run,elapsed:0,last:null,paused:false};}
  const objective=scoreProgress(activeSlot);award=save.pendingUnlock||save.collected.length>before?'기억을 찾았습니다.':qualified?'찾은 기억을 다시 만났습니다.':activeSlot.rule.type==='setting'?'설정 변경 조건을 확인하고 다시 바꿔 보세요.':objective.target?'이 기억 '+objective.current+' / '+objective.target+'점 · 다음 시도에 이어집니다.':'조건을 채우지 못했습니다. 같은 길에 다시 도전할 수 있어요.';
 }
 function onRunStatus(v){
  const active=v?.mode==='restoration',after=aftermathFor(host.activeRun());$('restorationAftermath').hidden=!after;
  if(after)text('restorationAftermathStatus',after.phase==='release'?after.releaseText:after.text);
  host.document.body.dataset.restoration=String(active);$('squareCollection').hidden=!active;$('pauseRestoration').hidden=!active;
  const isResult=['clear','fail'].includes(v.state);
  if(stageEdition){
   $('squareResult').dataset.outcome=isResult?(stageHud&&qualified?'clear':v.state):'';
   $('openingResultProgress').hidden=!(isResult&&v.opening);
  }
  if($('squarePractice'))$('squarePractice').hidden=!(isResult&&v.opening&&!v.opening.practice&&v.state==='fail');
  const nextSlot=save.pendingUnlock&&activeSlot?.number<100?activeSlot.number+1:summary().nextSlot;
  $('squareNext').hidden=!active||v.freePlay||!isResult||!qualified||!nextSlot;
  $('restorationCall').hidden=!active||v.state!=='play'||activeSlot?.rule.type!=='call'||callContext?.triggered||(activeRun?.time||0)<.2;
  $('restorationResultScore').hidden=!active;$('restorationResultWorld').hidden=!active;
  if(!active){$('restorationResultMastery').hidden=true;$('restorationResultNext').hidden=true;$('squareRestart').hidden=false;return}
  const objective=scoreProgress(activeSlot),isFree=!!v.freePlay;
  if(objective.target&&!isFree&&!v.nativeRuntime){const current=Math.min(objective.target,objective.current+(['play','pause'].includes(v.state)?v.score:0));text('squareHud',(stageHud?'':activeSlot.number+' · ')+v.roomTitle+'\n이 기억 '+current+' / '+objective.target+'  '+('●'.repeat(Math.max(0,v.hearts))))}
  if(v.deathAnimation&&!v.deathAnimation.completed)text('hudCue','달리기를 마무리합니다.');else if(v.scoreFinalization&&v.qualified&&v.state==='play')text('hudCue','목표 달성 · 계속 달립니다.');
  if(isFree)text('squareHud','자유 달리기 · '+((v.wave||0)+1)+'번째 길\n'+v.score+'점  '+('●'.repeat(Math.max(0,v.hearts))));
  if(isResult&&v.opening){
   showOpeningResult(v,nextSlot);return;
  }
  if(isResult){
   text('squareHeading',openingNeedsJump?'첫 점프 연습':isFree?'이번 자유 달리기':qualified?'기억 획득':v.state==='clear'?'이번 달리기':'꿈이 접혔다');
   text('restorationResultWorld',isFree?'자유 달리기':(stageHud?'':activeSlot.number+' · ')+v.roomTitle);
   $('restorationResultScore').hidden=openingNeedsJump;
   text('restorationScoreValue',String(v.score));
   $('squareRetry').hidden=false;$('squareRestart').hidden=true;
   text('squareRetry','다시 달리기');
   text('squareNext','다음 기억으로');
   text('squareCollection','꿈 지도');
   const primary=!$('squareNext').hidden?'squareNext':qualified?'squareCollection':'squareRetry';
   $('squareResult').dataset.primaryAction=primary;
   for(const id of ['squareNext','squareCollection','squareRetry','squareRestart','squareHome'])$(id).dataset.primary=String(id===primary);
   const detail=['기억을 찾았습니다.','찾은 기억을 다시 만났습니다.','자유 달리기 기록'].includes(award)?'':award;
   const currentGoal=v.scoreFinalization&&v.scoreObjective?.target>0&&v.scoreObjective;
   const reason=qualified||openingNeedsJump?'':currentGoal&&openingEnabled?'이번 '+currentGoal.current+' / 목표 '+currentGoal.target+'점':v.state==='fail'&&v.hearts===0?'남은 기회를 모두 썼어요.':v.result?.reason;
   text('restorationRecordBadge',newBest?'새 최고 기록':'');
   $('restorationRecordBadge').hidden=!newBest;
   const goal=stageHud&&!qualified&&objective.target&&activeSlot.rule.type==='cumulative-score'?'누적 '+objective.current+' / '+objective.target+'점':'';
   const resident=root.MongyuNightCast?.rooms[activeSlot.number-1]?.[0];
   const reply=qualified&&stageHud&&!isFree&&(root.MongyuPulse?.outro(activeSlot.number)||root.MongyuKeepers?.bySlot[activeSlot.number]?.reply||(!detail&&resident&&resident.name+'  “'+resident.quote+'”'));
   const trip=host.activeRun(),rode=trip?.expressRoom!==undefined&&trip.mapChanges>=trip.expressRoom;
   const back=stageHud&&rode?'막차표를 펴니 아이가 보낸 초대장이었다.':'';
   const tip=stageHud&&!qualified&&currentGoal&&!goal?
    (trip?.hits>=3?'빨간 이빨 앞에서 톡! 음표는 놓쳐도 괜찮아요.':''):null;
   text('squareSummary',[goal||reason,back,reply||tip||(goal?'':detail),!storageOK||readOnly?'진행은 이번 실행에만 남습니다.':''].filter(Boolean).join('\n'));
   const recordKey=isFree?'freeplay':activeSlot.id;
   const best=localRecord(recordKey).bestScore;
   const masteryNote=stageHud?(best>v.score?'최고 '+best+'점':''):recordText(recordKey);
   text('restorationResultMastery',masteryNote+(!mastery.ok?'\n기록을 저장할 수 없어 이번 실행에만 남습니다.':''));
   $('restorationResultMastery').hidden=!$('restorationResultMastery').textContent;
   const next=C.getSlot(nextSlot);text('restorationResultNext',qualified&&next?'다음 · '+(stageHud?'':next.number+' ')+titleFor(next):'');$('restorationResultNext').hidden=!qualified||!next;
  }
 }
 function showOpeningResult(v,nextSlot){
  const {section,passed,total,clean,practice,crash}=v.opening,cleared=v.state==='clear';
  const record=openingRecordText();
  text('squareHeading',practice?'구간 연습 완료':cleared?'빛의 문을 열었다':stageEdition?'충돌 · '+section:section+'에서 멈췄다');
  text('restorationResultWorld',stageHud?'접힌 빛':'002 · 접힌 빛');
  $('restorationResultScore').hidden=true;$('squareRestart').hidden=true;$('squareRetry').hidden=false;
  text('squareRetry',practice?'처음부터 도전':'다시 달리기');
  text('squareNext','다음 기억으로');text('squareCollection','꿈 지도');
  const primary=$('squareNext').hidden?'squareRetry':'squareNext';
  $('squareResult').dataset.primaryAction=primary;
  for(const id of ['squareNext','squareCollection','squareRetry','squareRestart','squareHome','squarePractice'])$(id).dataset.primary=String(id===primary);
  text('restorationRecordBadge',!practice&&newBest?(stageEdition?'새 기록':'새 점수 기록'):'');
  $('restorationRecordBadge').hidden=practice||!newBest;
  if(stageEdition){
   const shards=$('openingResultShards');
   shards.replaceChildren(...Array.from({length:total},(_,i)=>{
    const shard=host.document.createElement('i');shard.dataset.lit=String(i<passed);return shard;
   }));
   text('openingResultCount','빛 '+passed+' / '+total);
   const hint=cleared&&stageHud?(practice?'': '알람 속엔 내 글씨로 쓴 쪽지가 있었다.\n「일요일 두 시에 꼭 놀아 주기.」\n')+'음표 '+clean+'개 · '+v.score+'점':cleared?'':stageHud?(crash?.early?'조금만 더 달려서 노란 발판에서 톡!':'노란 발판을 밟을 때 점프!'):crash?.early?'장애물에 조금 더 가까워진 뒤 탭':'장애물에 닿기 직전에 탭';
   text('squareSummary',[hint,!storageOK||readOnly?'기록은 이번 실행에만 남습니다.':''].filter(Boolean).join('\n'));
   text('restorationResultMastery',newBest||practice?'':record);
   $('restorationResultMastery').hidden=newBest||practice||!record||cleared;
   $('restorationResultNext').hidden=true;
   return;
  }
  const detail=practice?'이 구간의 장애물 2개를 넘었어요.':cleared?'문 너머에서 물소리가 들려요.':v.result.reason+'. '+(crash.early?'다음엔 장애물에 조금 더 가까워졌을 때 탭하세요.':'다음엔 장애물에 닿기 전에 탭하세요.');
  text('squareSummary',detail+'\n'+(practice?'연습은 꿈 지도 기록에 반영되지 않아요.':'빛 '+passed+' / '+total+' · 여유 있게 넘은 장애물 '+clean+'개')+(!storageOK||readOnly?'\n진행은 이번 실행에만 남습니다.':''));
  text('restorationResultMastery',record);
  $('restorationResultMastery').hidden=practice||!record;
  const next=qualified&&C.getSlot(nextSlot);
  text('restorationResultNext',next?'다음 · '+titleFor(next):'');$('restorationResultNext').hidden=!next;
 }
 function practiceOpening(event){
  if(!activeRun?.openingCourse||activeRun.state!=='fail')return false;
  return launch(event,{...activeConfig,practice:true,section:activeRun.crash.section});
 }
 function openJournal(event){
  host.openDialog('storyJournal',event);journalButtons.length=0;const list=$('storyJournalList');list.replaceChildren();
  for(const sequence of G.sequences){const slot=C.getSlot(sequence.slot),collected=save.collected.includes(slot.id),unlocked=collected||C.unlocked(save,slot.id);const b=host.document.createElement('button');b.id='story-page-'+slot.number;b.setAttribute('id',b.id);b.disabled=!unlocked;b.textContent=(stageHud?'':String(slot.number).padStart(3,'0')+' · ')+(unlocked?titleFor(slot):'아직 만나지 못한 이야기');b.onclick=e=>start(e,slot.id);list.appendChild(b);if(unlocked)journalButtons.push(b.id);}
  if(stageHud&&root.MongyuNightCast)castControls=root.MongyuNightCast.journal(host.document,n=>save.collected.includes(C.getSlot(n).id),selected.number,()=>!!host.reduced?.());
  $('storyJournalClose').focus({preventScroll:true});
 }
 function syncTitle(title){$('restorationOpen').hidden=!title;if($('storyOpen'))$('storyOpen').hidden=!title;$('modeRestoration').hidden=false;$('modeSquare').hidden=false;if(title){text('titleContinue',summary().collected?'꿈 이어가기':'꿈속으로');text('restorationOpen',routeEdition?'꿈 지도':'꿈 지도  ·  '+summary().collected+' / 100')}}
 function retry(event){if(activeRun?.deathAnimation&&!activeRun.deathAnimation.completed)return false;
  if(!activeSlot)return continueJourney(event);
  revealPending();
  selected=activeSlot;settingValue=activeRun?.options.settingValue??activeConfig?.settingValue;settingTouched=!!activeConfig?.settingTouched;
  const config={...activeConfig,practice:false,section:0,quickRetry:openingEnabled,period:activeRun?.options.period||activeConfig?.period,characterId:activeRun?.options.characterId||activeConfig?.characterId,settingValue,settingTouched};
  if(config.freePlay){qualified=false;award='';return launch(event,config)}return start(event,activeSlot.id,{retry:true,config});
 }
 function startFree(event){if(!summary().finished)return false;selected=C.slots.find(slot=>slot.physical&&slot.rule.type==='tutorial')||C.slots.find(slot=>slot.physical);activeSlot=selected;award='';return launch(event,{...configFor(selected),freePlay:true,seed:Date.now()>>>0})}
 for(const slot of C.slots){const b=host.document.createElement('button');b.id='restoration-slot-'+slot.number;b.setAttribute('id',b.id);b.numberPlate=host.document.createElement('span');b.numberPlate.className='world-number';const kind=host.document.createElement('span');kind.className='world-kind';kind.textContent=ticketKind(slot);b.statePlate=host.document.createElement('span');b.statePlate.className='world-state';b.markPlate=host.document.createElement('span');b.markPlate.className='world-mark';b.markPlate.setAttribute('aria-hidden','true');b.skinPlate=host.document.createElement('canvas');b.skinPlate.width=b.skinPlate.height=32;b.skinPlate.className='map-skin-preview';b.skinPlate.setAttribute('aria-hidden','true');b.skinPlate.hidden=true;b.append(b.skinPlate,b.numberPlate,kind,b.statePlate,b.markPlate);b.onclick=()=>select(slot.id);$('restorationGrid').appendChild(b);buttons.push(b)}
 const routeMap=routeEdition?root.MongyuDreamRouteArt?.mount($('restorationGrid'),buttons,host.document):null;
 if(routeMap){
  $('restorationTitle').after($('restorationProgress'));
  text('restorationClose','×');
  $('restorationClose').setAttribute('aria-label','꿈 지도 닫기');
  text('restorationRouteNext','다음 기억 위치');
 }
 $('restorationGrid').addEventListener('keydown',event=>{
  const n=Number(event.target?.id?.replace('restoration-slot-',''));if(!n)return;
  const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5,PageUp:-10,PageDown:10}[event.code];
  const target=event.code==='Home'?1:event.code==='End'?100:routeMap&&event.code.startsWith('Arrow')?routeMap.target(n,event.code):step?n+step:null;
  if(target!==null){event.preventDefault();if(target!==n)select(Math.max(1,Math.min(100,target)),true)}
 });
 $('restorationPagePrev').onclick=()=>select(Math.max(1,selected.number-10));$('restorationPageNext').onclick=()=>select(Math.min(100,selected.number+10));$('restorationRouteNext').onclick=()=>summary().nextSlot&&select(summary().nextSlot,true);
 $('restorationSetting').onclick=e=>chooseSetting(selected.rule.setting==='speed'?'fast':true,e);$('restorationSettingOff').onclick=e=>chooseSetting(selected.rule.setting==='speed'?'slow':false,e);
 if($('storyOpen'))$('storyOpen').onclick=openJournal;if($('storyJournalClose'))$('storyJournalClose').onclick=host.closeDialog;
 $('restorationOpen').onclick=open;$('restorationClose').onclick=host.closeDialog;$('restorationStart').onclick=e=>start(e);$('restorationSceneNext').onclick=nextScene;$('restorationSceneSkip').onclick=skipScene;
 $('restorationSceneAction').onclick=()=>{if(scene&&!scene.graph&&scene.index>0){scene.index--;showScene()}};
 if($('squarePractice'))$('squarePractice').onclick=practiceOpening;
 if(stageHud)text('squarePractice','구간 연습');
 if(root.MONGYU_SPECTRAL_EDITION)text('pauseRestoration','꿈 지도');
 $('modeRestoration').onclick=open;$('modeSquare').onclick=host.startLegacy;$('pauseRestoration').onclick=open;$('squareCollection').onclick=open;$('squareNext').onclick=nextMemory;$('restorationFree').onclick=startFree;
 function beginCall(event){if(!callContext||callContext.triggered||callContext.run.state!=='play'||callContext.run.time<.2||!callContext.run.localCall())return false;callContext.triggered=true;scene={kind:'call',slot:activeSlot,index:0,pages:['길 한가운데서 전화가 울립니다.'],elapsed:0,rings:0,beats:0,beatAt:0};sceneLast=null;showScene(event);return true}
 $('restorationCall').onclick=beginCall;
 $('restorationAftermathNext').onclick=finishAftermath;
 function tick(now){
  if(aftermath){
   if(host.activeRun()!==aftermath.run)cancelAftermath();
   else if(aftermath.paused||host.document.hidden||host.dialog())aftermath.last=null;
   else if(aftermath.last===null)aftermath.last=now;
   else{const before=aftermath.elapsed,spec=aftermathSpec(aftermath.run);aftermath.elapsed+=Math.min(1,Math.max(0,(now-aftermath.last)/1000));aftermath.last=now;if(aftermath.elapsed>=spec.duration)finishAftermath();else if(before<spec.release&&aftermath.elapsed>=spec.release)host.refresh()}
  }
  if(callContext?.pending&&host.activeRun()===callContext.run&&!host.dialog()&&!host.document.hidden&&callContext.run.state==='play'&&callContext.run.time-callContext.beforeTime>=.2){
   const before=save.collected.length;persist(C.commitEvent(save,{slotId:activeSlot.id,type:'local-call',phase:'answered',rings:2,simulated:true,period:(callContext.run.sampleClock(),callContext.run.period),callContext:{interrupted:true,resumed:true,beforeTime:callContext.beforeTime,afterTime:callContext.run.time}}));
   callContext.pending=false;callContext.awarded=save.pendingUnlock?.slotId===activeSlot.id||save.collected.length>before||save.collected.includes(activeSlot.id);qualified=callContext.awarded;award=qualified?'전화를 받고 달리기로 돌아왔습니다.':'';
  }
  if(callContext&&!callContext.triggered&&callContext.run.state==='play'&&callContext.run.time>=3&&!host.dialog())beginCall();
  if(!scene||host.dialog()!=='restorationScene'||host.document.hidden){sceneLast=null;return}
  if(sceneLast===null){sceneLast=now;return}scene.elapsed+=Math.min(.1,Math.max(0,(now-sceneLast)/1000));sceneLast=now;
  if(root.MongyuMobile&&!host.reduced?.()&&scene.elapsed-(scene.drawAt||0)>=.04){scene.drawAt=scene.elapsed;drawSceneCast()}
  if(scene.kind==='interlude'){if(!host.reduced?.()&&scene.vignette?.effect==='levitate'&&scene.elapsed-(scene.drawAt||0)>=.04){scene.drawAt=scene.elapsed;drawSceneCast()}}
  else if($('restorationSceneCast').height!==((host.viewport?.().height||800)<=480?200:320))drawSceneCast();
  if(scene.kind==='call'){const rings=Math.min(2,Math.floor(scene.elapsed/.9));if(rings!==scene.rings){scene.rings=rings;text('restorationSceneText',rings===2?'두 번의 벨. 받을까요?':'벨이 한 번 울렸습니다.');text('restorationScenePage',rings+' / 2');$('restorationSceneNext').disabled=rings<2}}
 }
 render();
 return {settingChanged:(run,receipt)=>{if(run!==activeRun||!receipt.accepted||receipt.name!==activeSlot?.rule.setting)return false;if(activeConfig){activeConfig.settingValue=receipt.value;activeConfig.settingTouched=true;}if(selected.id===activeSlot.id){settingValue=receipt.value;settingTouched=true;render()}return true},tick,open,start,retry,continueJourney,complete,onRunStatus,syncTitle,select,render,sceneNext:nextScene,aftermathFor,aftermathRenderFor,finishAftermath,cancelAftermath,suspendAftermath,
  earnedCount:()=>summary().collected+(save.pendingUnlock?1:0),
  view:()=>({aftermath:aftermathFor(host.activeRun()),save:C.normalizeSave(save),status:summary(),selected:selected.id,page:page(),qualified,activeSlot:activeSlot?.id,storageOK,readOnly,scene:scene?{index:scene.index,pages:scene.pages.length,kind:scene.kind,effect:scene.vignette?.effect,nativeState:scene.sequence?.nativeState,nativeRow:scene.sequence?.nativeRow,terminalCursor:scene.sequence?.terminalCursor,sourceStringIds:scene.graph?G.getStep(selected,scene.index)?.sourceStringIds:undefined,stepKind:scene.graph?G.getStep(selected,scene.index)?.kind:undefined}:null,free,settingTouched,settingValue,mastery:localRecord(free?'freeplay':selected.id),call:callContext?{triggered:callContext.triggered,pending:callContext.pending,awarded:callContext.awarded}:null}),
  dialogControls:{get storyJournal(){return ['storyJournalClose',...castControls(),...($('storyJournalList').hidden?[]:journalButtons)]},get restorationCollection(){return ['restorationClose','restorationPagePrev','restorationPageNext','restorationRouteNext',buttons[selected.number-1].id,...($('restorationClock').hidden?[]:['restorationPeriod']),'restorationSetting','restorationSettingOff','restorationStart','restorationFree']},restorationScene:['restorationSceneAction','restorationSceneNext','restorationSceneSkip']}};
}
root.MongyuRestorationUI={mount,VIGNETTES,INTRO,sceneStage};if(typeof module!=='undefined')module.exports=root.MongyuRestorationUI;
})(globalThis);
