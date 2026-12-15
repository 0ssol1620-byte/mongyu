/* MONGYU R80. Presentation only: no simulation writes, random draws, or paid grants. */
(function(root){'use strict';
const TAU=Math.PI*2,KEY='mongyu.r80.style.v1';
const looks=Object.freeze([
 ['moon','길',0,'#18121d','#18121d','plain'],['ink','달빛',0,'#fff8de','#fff8de','plain'],
 ['dew','이슬',1,'#bcf4df','#75cbbd','leaf'],['peach','복숭아',3,'#ffd2bd','#ed8c83','scarf'],
 ['lilac','라일락',6,'#d9c6fa','#a191e1','comet'],['tide','물결',10,'#a5dae8','#63acd1','leaf'],
 ['ember','잔불',15,'#f7be88','#ee755a','comet'],['moss','이끼',25,'#c5db97','#91ad6c','leaf'],
 ['dusk','저녁별',40,'#dfb9cf','#edcd88','star'],['frost','서리',60,'#d6e8f5','#92d4e6','comet'],
 ['eclipse','일식',80,'#ad9dba','#f5bc65','star'],['dawn','새벽',100,'#fff1c7','#ffd47d','star']
].map(([id,name,at,body,accent,detail])=>Object.freeze({id,name,at,body,accent,detail})));
const stageEdition=root.MONGYU_STAGE_EDITION===true;
const dreamEdition=root.MONGYU_DREAM_EDITION===true;
let selected='moon',saved=true,progress=()=>0,lastWall=null,motion=0;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function count(n){return Number.isSafeInteger(n)?clamp(n,0,100):0}
function available(id,n){const item=looks.find(x=>x.id===id);return !!item&&count(n)>=item.at}
function decode(raw){try{const v=JSON.parse(raw);return v?.schema===1&&looks.some(x=>x.id===v.selected)?v.selected:'moon'}catch(_){return 'moon'}}
function look(){return looks.find(x=>x.id===selected&&available(x.id,progress()))||looks[0]}
function clock(wall,state){const delta=lastWall===null?0:clamp(wall-lastWall,0,.05);lastWall=wall;if(state==='play'||state==='transition'||state==='title')motion+=delta;return motion}
function line(c,pts,color,width){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke()}
function oval(c,x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU);c.fillStyle=color;c.fill()}
// Two rigid links per limb: the knee follows the foot, never an unrelated wave.
function joint(a,b,upper=11.5,lower=11.5,bend=1){
 const dx=b[0]-a[0],dy=b[1]-a[1],raw=Math.hypot(dx,dy),d=clamp(raw,.001,upper+lower-.001),ux=dx/(raw||1),uy=dy/(raw||1);
 const reach=(upper*upper-lower*lower+d*d)/(2*d),rise=Math.sqrt(Math.max(0,upper*upper-reach*reach));
 return [a[0]+ux*reach-uy*rise*bend,a[1]+uy*reach+ux*rise*bend];
}
function legPose(hip,foot){
 const dx=foot[0]-hip[0],dy=foot[1]-hip[1],d=Math.hypot(dx,dy),k=Math.min(1,21.7/(d||1)),ankle=[hip[0]+dx*k,hip[1]+dy*k];
 return [hip,joint(hip,ankle,11,11,-1),ankle];
}
// Quarter-unit edge tolerance keeps native rounded anchors valid while reserving
// room for the filled skin, instead of testing only a thin centreline.
function segmentHits(a,b,r){
 let low=0,high=1;
 for(const [p,d,min,max]of [[a.x,b.x-a.x,r.x+.25,r.x+15.75],[a.y,b.y-a.y,r.y+.25,r.y+15.75]]){
  if(Math.abs(d)<1e-10){if(p<=min||p>=max)return false;continue}
  const v=(min-p)/d,w=(max-p)/d;low=Math.max(low,Math.min(v,w));high=Math.min(high,Math.max(v,w));if(high-low<1e-8)return false;
 }return high>=0&&low<=1;
}
function plantedLeg(hip,foot,q){
 const blockers=q.groundContact?.blockers;if(!blockers?.length)return legPose(hip,foot);
 const basis=actorBasis(q),size=(q.bodyHeight||60)/43.5,reach=44*size,rects=blockers.filter(r=>r.x<q.x+reach&&r.x+16>q.x-reach&&r.y<q.y+reach&&r.y+16>q.y-reach);
 const world=([x,y])=>({x:q.x+(x*basis.tx-y*basis.nx)*size,y:q.y+(x*basis.ty-y*basis.ny)*size});
 const inside=(p,r)=>p.x>r.x+.5&&p.x<r.x+15.5&&p.y>r.y+.5&&p.y<r.y+15.5;
 const lift=(x,y,extra=0)=>{
  const ankle=[x,y-extra];
  for(let i=0;i<8;i++){
   const p=world(ankle),r=rects.find(r=>inside(p,r));if(!r)break;
   const dx=basis.nx>1e-8?(r.x+18.3-p.x)/basis.nx:basis.nx< -1e-8?(r.x-2.3-p.x)/basis.nx:Infinity;
   const dy=basis.ny>1e-8?(r.y+18.3-p.y)/basis.ny:basis.ny< -1e-8?(r.y-2.3-p.y)/basis.ny:Infinity;
   const distance=Math.min(dx,dy);if(!Number.isFinite(distance)||distance>64)break;ankle[1]-=distance/size;
  }return ankle;
 };
 const clear=leg=>{const points=leg.map(world);return !rects.some(r=>segmentHits(points[0],points[1],r)||segmentHits(points[1],points[2],r))};
 let best=legPose(hip,lift(...foot));if(clear(best)||rects.some(r=>inside(world(hip),r)))return best;let score=Infinity;
 // Lift onto a step or shorten the stride, retaining both rigid bone lengths.
 for(const x of [foot[0],foot[0]*.75,foot[0]*.5,foot[0]*.25,0,-4,-8,-14,-18,-21,4,8,14,18,21])for(const extra of [0,4,8,12,20,24]){
  const ankle=lift(x,foot[1],extra),cost=(ankle[0]-foot[0])**2+(ankle[1]-foot[1])**2*.7;if(cost>=score)continue;const candidate=legPose(hip,ankle);if(clear(candidate)){best=candidate;score=cost}
 }return best;
}

const sole=[[-.8,-.35],[1.6,-.3],[2.05,.4],[1.9,.95],[-.9,.95],[-1,.1]];
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function footPoints(ankle,angle=0){const co=Math.cos(angle),si=Math.sin(angle);return sole.map(([x,y])=>[ankle[0]+x*co-y*si,ankle[1]+x*si+y*co])}
function soleHeight(angle){return Math.max(...footPoints([0,0],angle).map(p=>p[1]))+.12}
function runFoot(u){
 const contact=.45,front=9.45,back=-9.45;
 if(u<contact){const angle=u<.08?-.28*(1-ease(u/.08)):u>.3?.7*ease((u-.3)/.15):0;return {point:[front-42*u,-soleHeight(angle)],angle,contact:true}}
 const v=(u-contact)/(1-contact),w=1-v,x=w*w*w*back+3*w*w*v*(back-7.7)+3*w*v*v*(front+7.7)+v*v*v*front;
 const y0=-soleHeight(.7),y1=-soleHeight(-.28),lift=15*v*v*w*w*w*w/(16/729),y=y0+(y1-y0)*ease(v)-lift;
 const angle=v<.45?.7+(-.55-.7)*ease(v/.45):-.55+(.27)*ease((v-.45)/.55);
 return {point:[x,y],angle,contact:false};
}
function blendArm(a,b,u){
 const mix=(x,y)=>x+Math.atan2(Math.sin(y-x),Math.cos(y-x))*u,s=a[0],upper=mix(Math.atan2(a[1][1]-s[1],a[1][0]-s[0]),Math.atan2(b[1][1]-s[1],b[1][0]-s[0])),lower=mix(Math.atan2(a[2][1]-a[1][1],a[2][0]-a[1][0]),Math.atan2(b[2][1]-b[1][1],b[2][0]-b[1][0])),elbow=[s[0]+8.5*Math.cos(upper),s[1]+8.5*Math.sin(upper)];return [s,elbow,[elbow[0]+7.5*Math.cos(lower),elbow[1]+7.5*Math.sin(lower)]];
}
function airborneFoot(progress,index){
 const poses=[[[ -10,-3],[11,-5]],[[-5,-15],[7,-17]],[[-10,-9],[11,-12]],[[-5,-6],[8,-5]],[[-5,-1],[6,-1]]],times=[0,.22,.5,.76,1];
 let segment=0;while(segment<3&&progress>times[segment+1])segment++;
 const u=ease((progress-times[segment])/(times[segment+1]-times[segment]));
 return poses[segment][index].map((v,k)=>v+(poses[segment+1][index][k]-v)*u);
}
function gait(time=0,q={},reduced=false){
 const idle=!!q.pose||reduced&&!Number.isFinite(q.strideDistance),wall=q.nativeState===12,height=Math.max(0,q.height||0),air=!!q.climbing||height>.05||wall,airMix=wall||q.climbing?1:ease(height/6),phase=idle?0:Number.isFinite(q.strideDistance)?q.strideDistance/42:time*2.4,local=((phase%1)+1)%1,step=local%.5;
 const x=9.45-42*Math.min(step,.45),flight=step>.45?.7*Math.sin(Math.PI*(step-.45)/.05):0,runPelvis=1.12+Math.sqrt(21.2**2-x*x)+flight,turn=(!air&&q.turning)?Math.sin(Math.PI*(q.turnProgress||0)):0;
 const relaxed=idle&&dreamEdition,breath=relaxed&&!reduced?Math.sin(time*2.55):0,look=relaxed&&!reduced?Math.sin(time*1.7):0;
 const gil=stageEdition&&!q.companion&&!q.child;
 const planted=gil&&q.pose==='stand';
 const standingHeight=planted?21.35:stageEdition?22.65:22.25;
 const pelvis=(idle?(relaxed?standingHeight+breath*.16:22.3):(runPelvis+(21.5-runPelvis)*airMix)*(1-turn)+21.5*turn)-(q.carrier?1:0),bob=idle?breath*.56:(21.1-runPelvis)*.6*(1-airMix)-.15*airMix,hip=[idle?look*.31:-.65,-pelvis],shoulder=[q.carrier?5:relaxed?1+look*.43:3,(q.carrier?-30.5:-31.5)+bob];
 const samples=[0,.5].map(offset=>runFoot(((phase+offset)%1+1)%1));
 const feet=samples.map((sample,i)=>{
  if(planted)return [i?6.6:-6.6,-1];
  if(idle)return [i?(stageEdition?3.6:3):-3,-1];
  if(wall){const u=clamp((q.poseFrame??q.nativeFrame??0)/6,0,1);return i?[7+5*Math.sin(u*Math.PI),-8-6*Math.sin(u*Math.PI)]:[-9+5*u,-3-7*Math.sin(u*Math.PI)]}
  if(q.climbing)return i?[9,-16]:[-7,-3];
  if(air){const u=clamp(q.jumpProgress??.5,0,1),kick=clamp((q.kick||0)*2,0,1)*Math.sin(Math.PI*clamp(u/.7,0,1)),target=airborneFoot(u,i);if(i){target[0]+=14*kick;target[1]-=8*kick}return sample.point.map((v,k)=>v+(target[k]-v)*airMix)}
  const target=i?[5,-8]:[-4,-5];return sample.point.map((v,k)=>v+(target[k]-v)*turn);
 });
 const legs=feet.map(foot=>!air&&!q.pose&&q.nativeState===0?plantedLeg(hip,foot,q):legPose(hip,foot));
 const footAngles=samples.map((sample,i)=>idle||wall||q.climbing||q.turning||(!air&&Math.hypot(legs[i][2][0]-feet[i][0],legs[i][2][1]-feet[i][1])>1)?0:sample.angle*(1-airMix));
 const u=clamp(q.jumpProgress??.5,0,1),reach=Math.sin(Math.PI*u),fall=ease((u-.55)/.45),hands=relaxed&&q.pose==='stand'?[[-3+look*.65,-18],[8-look*.58,-19]]:q.pose?[[-10,q.pose==='raise-arms'?-46:-25],[14,q.pose==='raise-arms'?-46:-25]]:idle?[[-4,-21],[7,-22]]:q.nativeState===11?[[-17,-34],[18,-34]]:wall?[[-9,-38],[12,-43]]:q.climbing?[[-7,-45],[13,-43]]:[[-10+3*reach,-29-8*reach+6*fall],[12+3*reach,-33-7*reach+10*fall]];
 // A triumphant reach, then a scramble for balance on the way down.
 if(stageEdition&&air&&!idle&&!wall&&!q.climbing&&q.nativeState!==11){
  hands[0]=[-12+3*reach-3*fall,-25-17*reach+7*fall];
  hands[1]=[21+2*fall,-31-14*reach+10*fall];
 }
 if(planted){
  hands[0]=[-9+look*.45,-17];hands[1]=[10-look*.45,-17.5];
 }
 const running=[0,1].map(i=>{const swing=Math.cos(phase*TAU+i*Math.PI),angle=-(gil?1.15:.88)*swing,flex=gil ? .92-.48*swing:1.15-.65*swing,elbow=[shoulder[0]+8.5*Math.sin(angle),shoulder[1]+8.5*Math.cos(angle)],wrist=[elbow[0]+7.5*Math.sin(angle+flex),elbow[1]+7.5*Math.cos(angle+flex)];return [shoulder,elbow,wrist]});
 const posed=hands.map((hand,i)=>{
  const span=planted?5:0;
  const root=[shoulder[0]+(i?span:-span),shoulder[1]];
  const dx=hand[0]-root[0],dy=hand[1]-root[1],k=Math.min(1,15.99/(Math.hypot(dx,dy)||1));
  const wrist=[root[0]+dx*k,root[1]+dy*k];
  return [root,joint(root,wrist,8.5,7.5,(dx<0?-1:1)*(span?-1:1)),wrist];
 });
 const arms=idle||wall||q.climbing||q.nativeState===11?posed:air?running.map((a,i)=>blendArm(a,posed[i],airMix)):running;
 return {hip,shoulder,legs,arms,air,bob,footAngles,look};
}
// Forward motion and the surface normal are independent. Reversing mirrors
// the runner along its surface; rotating by PI alone would bury its body.
function actorBasis(q){
 const angle=q.renderAngle??Math.atan2(q.tangent?.y||0,q.tangent?.x??1),sign=q.direction===1?-1:1;
 return {angle,sign,tx:Math.cos(angle),ty:Math.sin(angle),nx:Math.sin(angle)*sign,ny:-Math.cos(angle)*sign};
}
// Tapered, filled anatomy follows the contact rig. No circles at the joints.
function contourPath(c,points){
 const last=points[points.length-1],first=points[0];c.moveTo((last[0]+first[0])/2,(last[1]+first[1])/2);
 for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}
 c.closePath();
}
function contour(c,points,ink){c.beginPath();contourPath(c,points);c.fillStyle=ink;c.fill()}
function angular(c,points,ink){c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=ink;c.fill()}
function paintLeg(c,bones,widths,ink,angle=0){
 c.beginPath();contourPath(c,limbContour(bones,widths));contourPath(c,footPoints(bones[2],angle));c.fillStyle=ink;c.fill();
}
function limbContour(bones,widths,foot=false){
 const [a,b,d]=bones,normal=(p,q)=>{const x=q[0]-p[0],y=q[1]-p[1],length=Math.hypot(x,y)||1;return [-y/length,x/length]},u=normal(a,b),v=normal(b,d),length=Math.hypot(u[0]+v[0],u[1]+v[1])||1,w=[(u[0]+v[0])/length,(u[1]+v[1])/length];
 const centres=[a,[(a[0]+b[0])/2,(a[1]+b[1])/2],b,[(b[0]+d[0])/2,(b[1]+d[1])/2],d],normals=[u,u,w,v,v];
 const left=centres.map((p,i)=>[p[0]+normals[i][0]*widths[i],p[1]+normals[i][1]*widths[i]]),right=centres.map((p,i)=>[p[0]-normals[i][0]*widths[i],p[1]-normals[i][1]*widths[i]]).reverse();
 return foot?[...left,[d[0]+2.3,d[1]-.3],[d[0]+2.8,d[1]+.8],[d[0]-.6,d[1]+1],...right]:[...left,...right];
}
function lanternWalker(c,q,pose,style,ink,t,reduced){
 const {hip,shoulder,legs,arms,bob,footAngles,look}=pose;
 const trim=style.detail==='plain'?'#f9ac88':style.accent;
 const shade=ink==='#18121d'?'#443449':'#a896b6';
 const visor=ink==='#18121d'?'#fcdec0':'#31233e';
 const hoodX=shoulder[0]+look*.72,hoodY=-36+bob;
 const trail=reduced?0:q.pose?Math.sin(t*3.1)*.8:Math.sin((q.strideDistance??t*68)*.14)*1.7;
 const flow=q.pose?4:10+Math.min(4,(q.height||0)*.09);
 paintLeg(c,legs[0],[1.55,1.5,1.0,1.05,.55],shade,footAngles[0]);
 paintLeg(c,legs[1],[1.85,1.68,1.09,1.10,.58],ink,footAngles[1]);
 contour(c,limbContour(arms[0],[1.45,1.29,.78,.76,.46]),shade);
 contour(c,[[shoulder[0]+1,-34+bob],[shoulder[0]-4,-32+bob],[-flow-4,-32+bob+trail],[-flow-9,-27+bob+trail],[-flow,-29+bob+trail],[shoulder[0]+2,-30+bob]],trim);
 contour(c,[[shoulder[0]-5,shoulder[1]-2],[shoulder[0]+3,shoulder[1]-2],[shoulder[0]+5,shoulder[1]+2],[hip[0]+4.5,hip[1]+2],[hip[0]+.5,hip[1]+3.5],[hip[0]-5.5,hip[1]+1.6],[hip[0]-4,shoulder[1]+4]],ink);
 line(c,[[shoulder[0]-2,shoulder[1]+1],[hip[0]+3.3,hip[1]-1.9]],trim,1.15);
 contour(c,limbContour(arms[1],[1.65,1.26,.87,.76,.55]),ink);
 const wrist=arms[1][2];
 oval(c,wrist[0],wrist[1],.79,.81,trim);
 c.save();c.translate(hoodX,hoodY);c.rotate(reduced?0:look*.085);c.scale(.94,.94);
 // Folded hood, recessed visor and a single pin of light.
 c.beginPath();c.moveTo(-8.3,-5.3);c.quadraticCurveTo(-3.9,-11.5,2.8,-8.7);
 c.quadraticCurveTo(8.2,-7.4,8.5,-3);c.lineTo(7.1,1.5);
 c.quadraticCurveTo(2.1,4.8,-2.3,3.1);c.lineTo(-5.7,4.1);
 c.quadraticCurveTo(-7.9,1.4,-6.6,-2.2);c.closePath();c.fillStyle=ink;c.fill();
 contour(c,[[.6,-5.35],[5.2,-5.25],[7.4,-3.5],[5.8,-.7],[1.2,-.15],[-.35,-1.5]],visor);
 const blink=!reduced&&q.pose&&(t%4.3)>4.18;
 oval(c,4.7,-2.9,.79,blink?.27:.84,trim);
 c.restore();
}
// Stroke the entire figure before filling any part so the rim never divides a joint.
function silhouette(c,q,pose,style,t,reduced,character){
 const {hip,shoulder,legs,arms,footAngles,look}=pose;
 const gil=['walker','elder','dog'].includes(character)&&!q.child;
 const [x,y]=shoulder,[hx,hy]=hip,head=x+look*.65+(gil?(q.pose ? .7 : 2.1):0);
 const rim=style.id==='moon'?'#ffe6ab':style.body;
 const shapes=[];
 function shape(points,sharp=false){
  const p=new Path2D();
  if(sharp){p.moveTo(...points[0]);for(let i=1;i<points.length;i++)p.lineTo(...points[i]);p.closePath()}
  else contourPath(p,points);
  shapes.push(p);
 }
 for(let i=0;i<2;i++){
  shape(limbContour(legs[i],gil?[2.2,1.85,1.25,1.18,.94]:[1.9,1.6,1.25,1.13,.87]));
  shape(footPoints(legs[i][2],footAngles[i]));
  shape(limbContour(arms[i],gil?[2.35,1.85,1.25,1.48,1.3]:[1.85,1.45,1.15,1.36,1.55]));
  const [wx,wy]=arms[i][2];
  disc(wx,wy,gil?2.15:1.8);
  disc(wx+.97,wy-1.12,1.02);
 }
 function disc(cx,cy,r){const p=new Path2D();p.arc(cx,cy,r,0,TAU);shapes.push(p)}
 // Gil and the child share one unruly curl. The nose points along the track.
 const flick=reduced?0:pose.air?1.4:Math.sin((q.strideDistance??t*9)*.25)*.56;
 if(gil){
  shape([[x-4.8,y-2],[x+4.5,y-2],[x+5.8,y+2],[hx+3,hy-2],[hx+4,hy+2],[hx-3.6,hy+2],[x-5.8,y+2]]);
  shape([[-4,-1],[-6,-6],[-5,-11],[0,-13],[5,-11],[5.65,-7],[7.05+(q.laugh&&!reduced?.8*Math.sin(18*t):0),-6.25],[5.6,-5.2],[5,-2],[1,-1.5],[0,2]].map(([u,v])=>[head+u,y+v]));
 }else{
  shape([[x-4,y-2],[x+4.7,y-2],[x+5,y+4],[hx+3.3,hy+2],[hx-3.5,hy+2],[x-5,y+4]]);
  disc(head+1,y-6,6.7);
 }
 if(gil||q.child){
  shape([[-5,-7],[-8,-9+flick],[-5,-9],[-8,-12.5+flick],[-2,-11.5],[-4,-15+flick],[1,-13.5],[4,-10],[2,-8]].map(([u,v])=>[head+u,y+v]),true);
 }
 if(character==='woman'){
  shape([[x-2,y-11],[x-8,y-11],[x-9,y-3],[x-13,y+flick],[x-7,y+1],[x-4,y-4]]);
  shape([[x-6,y-9],[x-8,y-14],[x+6,y-15],[x+7,y-11],[x+11,y-9]],true);
  shape([[x-4,y+5],[x+4,y+5],[hx+6,hy+4],[hx-6,hy+4]],true);
 }
 if(character==='grandma'){
  for(let i=0;i<5;i++)disc(head-5+i*2.4,y-9-Math.sin(i*Math.PI/4)*3,2.75);
  shape([[x-5,y-1],[x+4,y-1],[hx+6,hy+6],[hx-8,hy+6],[x-7,y+2]]);
 }
 c.lineJoin='round';c.lineWidth=1.5;c.strokeStyle=rim;
 for(const p of shapes)c.stroke(p);
 c.fillStyle='#050509';
 for(const p of shapes)c.fill(p);
 // The missing tooth only shows when Gil forgets to look serious.
 const blink=!reduced&&t%3.7>3.58;
 const leap=pose.air&&!q.climbing&&q.nativeState!==12;
 const gasp=leap&&q.jumpProgress>.76;
 const grin=q.grin||(leap&&!gasp)||character==='elder';
 const paper='#fff5ce';
 if(character==='woman'){
  c.fillStyle='#73f5dc';c.fillRect(head-5,y-11,11,1.1);c.fillStyle=paper;c.fillRect(head+2,y-13.5,2,2);
 }
 if(character==='grandma'){oval(c,x-4,y+7,3.3,3,'#ff9950');oval(c,x-3,y+4,1.4,.7,'#85eab5')}
 if(gil){
  const ex=head+2.8,ey=y-7.8;
  if(grin&&!blink&&!gasp){
   c.lineWidth=.9;c.strokeStyle=paper;c.beginPath();c.moveTo(ex-1.55,ey+.5);c.quadraticCurveTo(ex,ey-2.2,ex+1.05,ey+.15);c.stroke();
  }else{
   oval(c,ex,ey,gasp?1.95:1.55,blink?.19:gasp?2.1:1.45,paper);
   if(!blink)oval(c,ex+.67,ey,.62,.93,'#090613');
  }
  if(gasp)oval(c,head+3.2,y-4.1,.94,1.18,paper);
  else if(grin){
   angular(c,[[head-1,y-5.8],[head+4.45,y-5],[head+3.6,y-3.3],[head+1.8,y-3.33]],paper);
   c.fillStyle='#050509';c.fillRect(head+2.65,y-5.32,.96,.98);
  }else{
   c.strokeStyle=paper;c.lineWidth=.64;c.beginPath();c.moveTo(head+1.35,y-4.85);c.quadraticCurveTo(head+2.25,y-3.7,head+4.6,y-4.45);c.stroke();
  }
 }else for(const dx of [2,5.25]){
  if(character==='grandma'){
   c.lineWidth=.48;c.strokeStyle=rim;c.beginPath();c.arc(head+dx,y-5.7,1.55,0,TAU);c.stroke();
  }
  const h=gasp?1.55:grin?.74:dx===2?.6:1.02;
  oval(c,head+dx,y-6.4,gasp?.94:.76,blink?.18:h,paper);
 }
 if(character==='elder')passenger(c,x,y,hx,hy,q,reduced);
 if(!gil&&gasp)oval(c,head+3,y-3.25,1,1.16,paper);
 else if(!gil&&grin){
  c.fillStyle=paper;c.beginPath();c.moveTo(head-.65,y-4.65);
  c.lineTo(head+5.8,y-4.65);c.quadraticCurveTo(head+3,y+.2,head-.65,y-4.65);c.fill();
  c.fillStyle='#050509';c.fillRect(head+2.85,y-4.78,1.15,1.36);
 }

}
// Passenger follows both shoulders and hips. Her swinging shoes never affect the runner's feet.
function passenger(c,x,y,hx,hy,q,reduced){
 const bob=reduced?0:Math.sin((q.strideDistance||0)*.15)*.75;
 const dx=x-11,dy=y-5+bob;
 c.save();
 const ink='#090612',edge='#ffe9a8';
 c.lineJoin='round';c.lineCap='round';
 function stroke(points,width){
  c.beginPath();points.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));
  c.lineWidth=width+1.35;c.strokeStyle=edge;c.stroke();c.lineWidth=width;c.strokeStyle=ink;c.stroke();
 }
 stroke([[hx-5,hy],[hx+1,hy-1],[hx+3,hy+4+bob],[hx+5,hy+4+bob]],2.45);
 stroke([[dx,dy+3],[hx-6,hy-2]],6.5);
 stroke([[dx+1,dy+6],[x-1,y+1],[x+2,y+2]],2);
 for(const [a,b,r] of [[dx-4,dy-4.8,2.8],[dx,dy,5.25]]){
  c.beginPath();c.arc(a,b,r,0,TAU);c.lineWidth=1.25;c.strokeStyle=edge;c.stroke();c.fillStyle=ink;c.fill();
 }
 for(let j=0;j<4;j++){const a=dx-4+2*j,b=dy-3.8-Math.sin(j)*1.6;oval(c,a,b,2.5,2.5,edge);oval(c,a,b+.35,2.3,2.45,ink)}
 oval(c,dx-3,dy+8,2.55,2.35,'#ff9950');oval(c,dx-2,dy+5.65,1.4,.65,'#85eab5');
 c.strokeStyle=edge;c.lineWidth=.62;
 for(const d of [.5,3.5]){c.beginPath();c.arc(dx+d,dy+.2,1.39,0,TAU);c.stroke()}
 c.restore();
}
function sprite(c,q,fx={},reduced=false,character='walker',style=look()){
 const t=reduced?0:fx.poseTime??fx.t??0,pose=gait(t,character==='elder'?{...q,carrier:true}:character==='walker'||character==='dog'?q:{...q,companion:true},reduced),{hip,shoulder,legs,arms}=pose;
 const ink=fx.ink||(fx.onDark&&style.body==='#18121d'?'#fff8de':style.body),basis=actorBasis(q),size=(q.bodyHeight||60)/43.5;
 c.save();c.translate(q.x,q.y);c.rotate(basis.angle);c.scale(size,size*basis.sign);if(q.deathProgress)c.globalAlpha*=Math.max(.05,1-q.deathProgress);
 if(stageEdition&&root.MongyuNightCast?.runner){
  root.MongyuNightCast.runner(c,q,pose,character,t,reduced);c.restore();return true;
 }
 if(stageEdition&&typeof Path2D==='function'){silhouette(c,q,pose,style,t,reduced,character);c.restore();return true}
 if(dreamEdition&&character==='walker'){lanternWalker(c,q,pose,style,ink,t,reduced);c.restore();return true}
 // Both legs are real filled contours; contact QA inspects their raster pixels.
 paintLeg(c,legs[0],[1.25,1.35,.95,1.05,.55],ink,pose.footAngles[0]);
 paintLeg(c,legs[1],[1.4,1.5,1.05,1.1,.58],ink,pose.footAngles[1]);
 contour(c,limbContour(arms[0],[1.05,.95,.68,.6,.36]),ink);
 const bob=pose.bob,lean=character==='elder'?2:0;
 if(character==='walker'&&!q.pose){
  const drift=Number.isFinite(q.strideDistance)?Math.sin(q.strideDistance/7):Math.sin(t*4);
  const tail=reduced?0:drift*1.4;
  const ribbon=style.detail==='scarf'?style.accent:ink==='#fff8de'?'#ffc08f':'#742861';
  contour(c,[[4,-35+bob],[-2,-33+bob],[-8,-33+bob+tail],[-14,-29+bob+tail],[-8,-29+bob+tail],[-2,-31+bob],[5,-32+bob]],ribbon);
 }
 c.beginPath();c.moveTo(hip[0]-2.3,hip[1]+1);c.bezierCurveTo(-2.1,hip[1]-3,-1.2,shoulder[1]+3,shoulder[0]-1.4,shoulder[1]-1.3);
 c.quadraticCurveTo(3+lean,-32+bob,3.2+lean,-36+bob);c.lineTo(5.1+lean,-35.8+bob);
 c.quadraticCurveTo(4.5+lean,-32.7+bob,shoulder[0]+2.8,shoulder[1]-.5);c.bezierCurveTo(7.4,shoulder[1]+3,3.8,hip[1]-3,hip[0]+2.9,hip[1]+1);c.closePath();c.fillStyle=ink;c.fill();
 contour(c,limbContour(arms[1],[1.25,1.1,.8,.72,.48]),ink);
 // Independently drawn angular profile: no ball head or separate joint discs.
 // The commercial atlas is research only, never a shipped texture or traced outline.
 const headLean=character==='elder'?1.5:0;
 angular(c,[[2.1+headLean,-36.2+bob],[2.5+headLean,-39.8+bob],[5.2+headLean,-42.5+bob],[7.1+headLean,-42.5+bob],[6.8+headLean,-39.4+bob],[5.5+headLean,-38.1+bob],[5.4+headLean,-35.8+bob]],ink);
 if(character==='woman')contour(c,[[2,-41+bob],[-.5,-39+bob],[-.8,-35+bob],[-5,-33+bob],[-2.8,-36+bob],[.8,-41.5+bob]],ink);
 if(character==='elder'){
  // A second person rides on the carrier's back; a hump alone lost this event.
  angular(c,[[-8,-39+bob],[-7,-43+bob],[-4,-45+bob],[-2.5,-44+bob],[-3,-41+bob],[-5,-39+bob]],ink);
  contour(c,[[-5,-39+bob],[-2,-34+bob],[-1,-27+bob],[-5,-26+bob],[-7,-32+bob]],ink);
  line(c,[[-3,-35+bob],[1,-32+bob],[5,-33+bob]],ink,1.5);
  line(c,[[-4,-27+bob],[2,-24+bob],[3,-20+bob]],ink,1.6);
  line(c,[[-5,-27+bob],[-7,-23+bob],[-3,-20+bob]],ink,1.4);
 }
 if(character==='walker'&&!q.pose)line(c,[[3.2,-34+bob],[5,-34.5+bob]],ink==='#fff8de'?'#693b72':'#f0a97f',1.7);
 if(style.detail==='leaf')contour(c,[[2,-43],[5,-45],[7,-43.5],[4,-42]],style.accent);
 if(style.detail==='star')oval(c,1,-43,1,1,style.accent);
 if(style.detail==='comet')contour(c,[[1,-40],[-4,-42],[-9,-40.5],[-4,-43.5]],style.accent);
 c.restore();return true;
}

function dog(c,q,fx={},reduced=false){
 if(!q)return;const stand=dreamEdition&&!!q.pose,phase=stand?0:Number.isFinite(q.strideDistance)?q.strideDistance/(70/3):reduced?0:(fx.poseTime??fx.t??0)*100/(70/3),air=(q.height||0)>1;
 const ink=stageEdition?'#050509':fx.ink||look().body;c.save();c.translate(q.x,q.y);const basis=actorBasis(q);c.rotate(basis.angle);c.scale((q.bodyHeight||23)/23,(q.bodyHeight||23)/23*basis.sign);
 if(root.MONGYU_STAGE_HUD&&root.MongyuNightCast?.dog){
  root.MongyuNightCast.dog(c,q,phase,reduced);
  c.restore();return;
 }
 if(stageEdition){
  const glow=c.createRadialGradient(0,-12,5,0,-12,29);
  glow.addColorStop(0,'#fff7cf');glow.addColorStop(1,'#fff7cf00');oval(c,0,-12,29,29,glow);
 }
 for(let i=0;i<4;i++){const front=i>=2,x=front?7:-9,u=((phase+(i%2)*.5+(front?.12:0))%1+1)%1,foot=stand?[x+(i%2?3:-3),0]:air?[x+(i%2?4:-4),-4]:u<.6?[x+7-14*u/.6,0]:[x-7+14*(u-.6)/.4,-6*Math.sin(Math.PI*(u-.6)/.4)];contour(c,limbContour([[x,-10],[x+(front?-2:2),-5],foot],[1.4,1.25,.9,.75,.5]),ink)}
 contour(c,[[-13,-14],[-8,-17],[5,-16],[10,-21],[15,-22],[17,-18],[21,-16],[20,-14],[14,-13],[10,-9],[-8,-9],[-13,-11]],ink);
 contour(c,[[9,-20],[8,-25],[14,-22],[13,-18]],ink);contour(c,[[-11,-12],[-16,-15],[-20,-21],[-17,-20],[-14,-16],[-10,-15]],ink);c.restore();
}
const themes=[['#121a2b','#43607a','#d6a582'],['#10252d','#306869','#8ddbc8'],['#231e38','#6d548a','#c2b0e5'],['#211e2e','#704e70','#ecadc2'],['#152924','#446844','#bed798'],['#302124','#87554b','#f2ba88'],['#152633','#38698b','#8bcee5'],['#211e36','#665c9a','#c2b4f2'],['#2d2224','#884d50','#f7a89d'],['#242237','#6a657b','#eed8a1']];
function atmosphere(c,x,y,w,h,t,stage=0,gain=1){const p=themes[stage%10];
 const g=c.createLinearGradient(x,y,x+w*.3,y+h);g.addColorStop(0,p[0]);g.addColorStop(.55,p[1]);g.addColorStop(1,p[0]);c.fillStyle=g;c.fillRect(x,y,w,h);
 c.save();c.globalAlpha=.08;c.strokeStyle=p[2];c.lineWidth=Math.max(1,w*.0015);
 for(let i=0;i<7;i++){c.beginPath();const yy=y+h*(.18+i*.105),d=Math.sin(t*.13+i)*h*.04*gain;c.moveTo(x-w*.1,yy);c.bezierCurveTo(x+w*.25,yy-h*.13+d,x+w*.55,yy+h*.12+d,x+w*1.1,yy-h*.06);c.stroke()}
 c.globalAlpha=.55;for(let i=0;i<39;i++){const px=x+((i*.61803398875)%1)*w,py=y+((i*.38196601125+.1)%1)*h,drift=Math.sin(t*.3+i)*3*gain;oval(c,px,py+drift,i%7===0?1.3:.65,i%7===0?1.3:.65,p[2])}c.restore();
}
// Bright flat planes and 16-unit terrain tiles, rather than screen-fixed neon boxes.
const worldPalettes=[
 ['#eced8a','#9a1645','#d9af35','#fff8c9'],['#379ee2','#075392','#f5e652','#9be2f1'],
 ['#cab7ed','#6632a0','#df676d','#f9f0b2'],['#ef9abd','#7a205e','#d9e76c','#ffe3b6'],
 ['#a6d985','#276e54','#e3b84a','#eef0b0'],['#f3b567','#a63c4e','#7270bc','#ffe8a0'],
 ['#82c8ea','#32528c','#e65e9c','#def4aa'],['#b4a0df','#623a9c','#e7b27c','#eee3b4'],
 ['#ee907c','#9b2869','#d7e66b','#ffdda2'],['#e3b5ce','#4f388f','#b56c94','#f3e2a5']
];
function worldPalette(stage=0){return worldPalettes[((stage%10)+10)%10]}
function exterior(c,cam,b,fx){
 const p=worldPalette(fx.stage),w=cam.right-cam.left,h=cam.bottom-cam.top;c.save();c.fillStyle=p[0];c.fillRect(cam.left,cam.top,w,h);
 // Large, quiet planes remain tied to world coordinates, so travelling is visible.
 c.globalAlpha=fx.gain<.4?.12:.24;c.fillStyle=p[1];const step=256;
 for(let x=Math.floor(cam.left/step)*step;x<cam.right;x+=step){const y=Math.floor(cam.top/step)*step;c.fillRect(x,y,step*.28,h+step)}
 c.restore();return true;
}
function chamber(c,b,fx){return true}
function nativeSupport(c,geo,fx){
 if(!Array.isArray(geo.nativeSurfaces))return false;const p=worldPalette(fx.stage),view=fx.viewBounds;c.save();
 for(const face of geo.nativeSurfaces){const [tx,ty]=face.tangent,nx=-ty,ny=tx;c.save();c.transform(tx,ty,nx,ny,0,0);
  for(let col=0;col<face.points.length;col++){const q=face.points[col];if(!q)continue;
   const dx=(tx+nx)*16,dy=(ty+ny)*16;
   if(view&&(Math.max(q.x,q.x+dx)<view.left-2||Math.min(q.x,q.x+dx)>view.right+2||Math.max(q.y,q.y+dy)<view.top-2||Math.min(q.y,q.y+dy)>view.bottom+2))continue;
   const x=q.x*tx+q.y*ty,y=q.x*nx+q.y*ny;
   c.fillStyle=(col+face.side)%4<2?p[1]:p[2];c.fillRect(x,y,16,16);
   c.fillStyle=p[0];c.fillRect(x,y,1,16);c.fillRect(x,y+15,16,1);
  }c.restore();
 }c.restore();return true;
}
function fieldDraw(c,x,y,w,h,fx){const p=worldPalette(fx.stage);c.save();c.fillStyle=p[0];c.fillRect(x,y,w,h);c.globalAlpha=.18;c.fillStyle=p[1];const unit=Math.max(12,Math.min(w,h)/18);for(let i=0;i<18;i++)for(let j=0;j<18;j++)if((i+j)%4===0)c.fillRect(x+i*unit,y+j*unit,unit*.8,unit*.8);c.restore()}
function cameraZoom(geo,opt={},run){
 // No evidence links a straight/corner proximity to native zoom. R85's
 // invented permanent push-in is removed. Native layout effects render below.
 return 1;
}
// Track the lane, never the simulated world. During a jump, let the body
// move within a soft band instead of moving the whole floor by the same amount.
// Only filter the offset: the map can rebase coordinates at any corner.
const followOffsets=new WeakMap();
function forwardView(viewport,geo,opt,run,basis,scale){
 const {width,height}=viewport, time=opt.presentationTime??run.time;
 const q=geo.player;
 if(opt.reduced||geo.reducedMotion||opt.dreamIntensity==='calm'){
  followOffsets.delete(run);
  return {x:0,y:0};
 }
 const size=Math.min(width,height);
 const length=Math.min(52,size*(opt.dreamIntensity==='intense'?.128:.094));
 const weight=geo.nativeScene?.transition?0:1;
 const rise=Math.min(32*scale,Math.max(0,q.height||0)*.68*scale);
 const x=weight*(basis.tx*length-basis.nx*rise);
 const y=weight*(basis.ty*length-basis.ny*rise);
 let a=followOffsets.get(run);
 if(!a||a.width!==width||a.height!==height||time<a.time||a.attempt!==run.attempt){
  a={width,height,time,x,y,attempt:run.attempt};followOffsets.set(run,a);
 }else{
  const dt=clamp(time-a.time,0,.1);
  a.time=time;
  if(run.state==='play'){
   const blend=1-Math.exp(-dt*12);
   a.x+=(x-a.x)*blend;a.y+=(y-a.y)*blend;
  }
 }
 return a;
}
function camera(viewport,geo,opt={},run){
 if(!geo.nativeRuntime||geo.boss||!geo.player)return null;
 const width=Math.max(1,viewport.width),height=Math.max(1,viewport.height),q=geo.player,basis=actorBasis(q);
 const baseScale=Math.min(width/384,height/384),zoom=cameraZoom(geo,opt,run),scale=baseScale;
 const look=opt.forwardView&&run?forwardView(viewport,geo,opt,run,basis,scale):{x:0,y:0};
 const half=(q.bodyHeight||42.5)/2,targetX=q.x+basis.nx*half+look.x/scale,targetY=q.y+basis.ny*half+look.y/scale;
 const offsetX=width/2-targetX*scale,offsetY=height/2-targetY*scale;
 return {width,height,scale,baseScale,zoom,offsetX,offsetY,left:-offsetX/scale,right:(width-offsetX)/scale,top:-offsetY/scale,bottom:(height-offsetY)/scale,follow:true,framing:'viewport-cover',target:{x:targetX,y:targetY}};
}

function title(c,opt={}){if(dreamEdition&&root.MongyuOpening)return root.MongyuOpening.drawLobby(c,opt);const w=opt.viewport.width,h=opt.viewport.height,wide=w>h*1.15,t=opt.reduced?0:opt.time||0;
 c.save();atmosphere(c,0,0,w,h,t,0,opt.reduced?0:1);c.save();c.globalAlpha=.16;fieldDraw(c,0,0,w,h,{stage:2,poseTime:t,gain:opt.reduced?0:.5});c.restore();const x=wide?w*.65:w*.5,y=wide?h*.45:h*.47,r=Math.min(w*(wide?.21:.38),h*.245);
 // Four suspended corners, an eclipse, and a looping traveller: the game's motif.
 c.translate(x,y);const halo=c.createRadialGradient(0,0,r*.15,0,0,r*1.7);halo.addColorStop(0,'#d4b18d24');halo.addColorStop(1,'#d4b18d00');c.fillStyle=halo;c.fillRect(-r*1.7,-r*1.7,r*3.4,r*3.4);
 oval(c,0,0,r*.69,r*.69,'#dfbea0');oval(c,r*.12,-r*.08,r*.65,r*.65,'#202d43');
 c.save();c.rotate(-.23+Math.sin(t*.16)*.035);c.strokeStyle='#dccbb1';c.lineWidth=1.2;
 for(let i=0;i<4;i++){c.save();c.rotate(i*Math.PI/2);c.beginPath();c.moveTo(-r*.98,-r*.44);c.lineTo(-r*.98,-r*.98);c.lineTo(-r*.44,-r*.98);c.stroke();oval(c,-r*.98,-r*.98,2,2,'#e6bd98');c.restore()}c.restore();
 const a=t*.22+.8;c.save();c.rotate(-.2);c.strokeStyle='#ddc8ae50';c.lineWidth=1;c.beginPath();c.ellipse(0,0,r*1.22,r*.79,0,0,TAU);c.stroke();c.restore();
 for(let i=0;i<8;i++){const aa=a-i*.045;oval(c,Math.cos(aa)*r*1.22,Math.sin(aa)*r*.79,Math.max(.5,2-i*.2),Math.max(.5,2-i*.2),'#efd4ac'+Math.round(180-i*18).toString(16).padStart(2,'0'))}
 c.save();c.translate(-r*.06,r*.85);const scale=Math.min(1.2,r/105);c.scale(scale,scale);sprite(c,{x:0,y:0,tangent:{x:1,y:0},bodyHeight:64},{poseTime:t,onDark:true},!!opt.reduced);c.restore();
 c.restore();return {kind:'r80-title',width:w,height:h};
}
let immersiveAttempted=false;
function requestImmersive(event,doc=root.document){
 if(immersiveAttempted||event?.isTrusted!==true||doc?.fullscreenElement||!root.matchMedia?.('(pointer: coarse)').matches||typeof doc?.documentElement?.requestFullscreen!=='function')return false;
 immersiveAttempted=true;
 try{Promise.resolve(doc.documentElement.requestFullscreen({navigationUI:'hide'})).catch(()=>{});return true}catch(_){return false}
}
function hud(v){return Math.max(0,Math.floor(v.score||0))+'  '+('●'.repeat(Math.max(0,Math.min(5,v.hearts||0))))}
function hint(v,run){
 if(run.openingCourse)return v.cue?.text||'';
 if(v.native?.awaitingBossConfirmation)return '탭하여 다음으로';
 if(v.nativeRuntime&&v.scoreFinalization&&v.qualified&&v.state==='play')return '목표 달성 · 계속 달립니다.';
 if(v.cue?.text&&v.cue.phase==='confirm')return v.cue.text;
 if(v.feedback?.kind==='hit')return '';
 if((v.time||0)<6&&(run.inputCount||run.jumps||0)===0)return v.boss?'타이밍에 맞춰 탭':'탭하여 점프';
 return '';
}
function icon(item){return '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35" fill="#9eacac"/><g fill="'+item.body+'"><path d="M39 43Q35 49 29 52Q27 54 31 63L33 65L34 64L33 62L32 54Q40 52 42 47L48 53L41 63L40 65L44 65L45 63L53 54Q54 51 43 43L46 32L45 29L42 29Q42 35 39 43Z"/><path d="M43 33Q37 33 32 40L35 47L38 47L37 44L36 40L42 37Q48 41 53 40L56 35L54 33L51 37L46 33Z"/><path d="M41 29L41 23L46 19L50 19L49 24L46 27L46 30Z"/></g></svg>'}
function narrative(c,x,y,h,pose,t,reduced,ink){return sprite(c,{x,y,bodyHeight:h,pose,tangent:{x:1,y:0}},{poseTime:t,ink},reduced)}
function mount(host){
 if(root.MONGYU_STAGE_HUD)return root.MongyuKeepsakes.mount(host);
 const d=host.document,$=id=>d.getElementById(id);progress=host.progress;try{selected=decode(host.storage.getItem(KEY))}catch(_){saved=false}
 function render(){const n=count(progress()),equipped=look();$('wardrobeCount').textContent=n+' / 100개의 기억';$('wardrobeStatus').textContent=saved?'기억을 모으면 새로운 옷이 열려요.':'이번 실행에만 옷을 보관할 수 있어요.';
  for(const item of looks){const b=$('look-'+item.id),owned=available(item.id,n);b.disabled=!owned;b.setAttribute('aria-pressed',String(equipped.id===item.id));b.setAttribute('aria-label',item.name+(owned?equipped.id===item.id?' · 입는 중':' · 입기':' · 기억 '+item.at+'개 필요'));b.querySelector('small').textContent=owned?equipped.id===item.id?'입는 중':'입기':'기억 '+item.at+'개'}
 }
 for(const item of looks){const b=d.createElement('button');b.id='look-'+item.id;b.setAttribute('id',b.id);if(dreamEdition){
  const portrait=d.createElement('canvas');portrait.width=80;portrait.height=80;portrait.setAttribute('aria-hidden','true');
  const c=portrait.getContext('2d');oval(c,40,40,34,34,'#302547');
  sprite(c,{x:39,y:66,bodyHeight:51,pose:'stand'},{onDark:true},true,'walker',item);
  const name=d.createElement('span');name.textContent=item.name;b.append(portrait,name,d.createElement('small'));
 }else b.innerHTML=icon(item)+'<span>'+item.name+'</span><small></small>';b.onclick=()=>{if(!available(item.id,progress()))return;selected=item.id;try{const value=JSON.stringify({schema:1,selected});host.storage.setItem(KEY,value);saved=host.storage.getItem(KEY)===value}catch(_){saved=false}render();host.redraw()};$('wardrobeLooks').appendChild(b)}
 $('wardrobeClose').onclick=host.close;
 $('shopOpen').textContent='옷장';$('shopOpen').onclick=e=>{host.open(e);render();$('wardrobeClose').focus({preventScroll:true})};
 render();return {render,view:()=>({selected:look().id,saved,collected:count(progress())})};
}
const api={joint,gait,runFoot,footPoints,actorBasis,contour,limbContour,worldPalette,nativeSupport,looks,available,decode,count,look,clock,sprite,dog,narrative,title,exterior,chamber,camera,cameraZoom,requestImmersive,hud,hint,mount,storageKey:KEY};root.MongyuMobile=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
