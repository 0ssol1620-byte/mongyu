/* R105 dream-temple lobby scene (workstream LB, R105.1 art swap). Back layer: the user-selected title artwork `lobby-dream`
   (a pastel isometric dream temple: a lotus mandala in the sky, stairs climbing through archways, lotus platforms over cloud).
   Portrait: cover-fit. Landscape: cover-fit with a right-hand scrim behind the menu column.
   Live layers (all slow, low alpha, palette = MongyuTrip.get('violet') only, no hue cycling):
   a soft breathing halo behind the mandala (7.5 s period, +-6%), violet / cyan drifting motes, the dreamer standing on the
   artwork's lower platform with a breathing scale, and the neon violet-to-magenta "몽유" logo with a thin cyan contour.
   Nothing moves faster than ~0.3 Hz; reduced = one static frame.
   draw(ctx,{viewport:{width,height,dpr},time,reduced}) is what MongyuMobile.title delegates to. */
(function(root){'use strict';
const enabled=root.MONGYU_UI_EDITION===true;
const TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}

/* Palette: the violet trip (rim #7b3cff, rim2 #ff2e9a, glow #b46bff, accent cyan #19e3ff) with a local fallback. */
const FALLBACK={sky:['#07031a','#140a33','#2a1259'],block:['#2b1b5e','#170d3a','#0a0620'],rim:'#7b3cff',rim2:'#ff2e9a',glow:'#b46bff',accent:'#19e3ff',ink:'#f3eaff'};
const pal=()=>{try{const t=root.MongyuTrip?.get?.('violet');if(t&&t.rim&&t.rim2&&t.glow)return t}catch(_){}return FALLBACK};
const BASE='#0b0322';
const hex3=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const rgba=(h,a)=>{const [r,g,b]=hex3(h);return 'rgba('+r+','+g+','+b+','+a+')'};

/* ---------- backdrop geometry ---------- */
/* Image space is the 720x1518 title artwork. Measured on the picture: the lotus mandala is centred at (352,246) with a radius
   of ~184 px; the lower platform the dreamer stands on is the wide paving whose front edge sits at (396,994). */
const IMG=Object.freeze({w:720,h:1518,
 moon:Object.freeze({x:352,y:246,rx:184,ry:184,r:184,top:62,bottom:430,star:Object.freeze({x:352,y:246})}),
 stone:Object.freeze({x:396,y:994})});
const CTA_H=58,DOCK_H=88,DOCK_B=10,CTA_GAP=12;
function layout(w,h){
 const wide=w>h*1.15;
 let ps,ox,oy,s,title,hero;
 const th=clamp(Math.min(w*.185,h*.085),42,76);
 ps=Math.max(w/IMG.w,h/IMG.h);
 ox=(w-IMG.w*ps)*.5;
 oy=(h-IMG.h*ps)*.5;
 s=clamp(Math.min(w/390,h/760),.72,1.55);
 if(!wide){
  title={x:w*.5,y:th*.5+12,h:th};
  const ctaTop=h-(DOCK_B+DOCK_H+CTA_GAP)-CTA_H;
  const hy=oy+IMG.stone.y*ps;                                          /* stand on the picture's lower platform */
  hero={x:ox+IMG.stone.x*ps,y:clamp(hy,th+60,ctaTop-8),h:clamp(h*.062,38,58)};
 }else{
  title={x:Math.max(th+10,w*.1),y:h*.04+th*.5+10,h:th};
  hero=null;                                                            /* landscape: the picture carries the scene, the menu owns the right column */
 }
 const moon={x:IMG.moon.x*ps+ox,y:IMG.moon.y*ps+oy,rx:IMG.moon.rx*ps,ry:IMG.moon.ry*ps,r:IMG.moon.rx*ps};
 return {wide,w,h,s,ps,ox,oy,moon,title,hero,useSlab:false,slab:hero?{x:hero.x,y:hero.y,rx:hero.h*.42,depth:hero.h*.22}:null,
  cta:{top:wide?h-(12+68+18)-56:h-(DOCK_B+DOCK_H+CTA_GAP)-CTA_H}};
}

/* ---------- canvas plumbing ---------- */
let factory=null,cache=null;
function setFactory(fn){factory=typeof fn==='function'?fn:null;cache=null}
function makeCanvas(w,h){
 if(factory)return factory(w,h);
 const doc=root.document;if(!doc?.createElement)return null;
 const c=doc.createElement('canvas');c.width=w;c.height=h;return c;
}
function sprite(wCss,hCss,ax,ay,dpr,paint){
 const cw=Math.max(1,Math.ceil(wCss*dpr)),ch=Math.max(1,Math.ceil(hCss*dpr)),canvas=makeCanvas(cw,ch);
 if(!canvas)return null;
 const g=canvas.getContext('2d');if(!g)return null;
 g.setTransform(dpr,0,0,dpr,0,0);g.translate(ax,ay);paint(g);
 return {canvas,ax,ay,w:wCss,h:hCss};
}
function linear(c,x0,y0,x1,y1,stops){const g=c.createLinearGradient(x0,y0,x1,y1);for(const [o,col] of stops)g.addColorStop(o,col);return g}
function radial(c,x,y,r0,r1,stops){const g=c.createRadialGradient(x,y,r0,x,y,r1);for(const [o,col] of stops)g.addColorStop(o,col);return g}
function glow(dpr,size,stops){const r=size/2;return sprite(size,size,r,r,dpr,g=>{g.fillStyle=radial(g,0,0,0,r,stops);g.fillRect(-r,-r,size,size)})}
const spriteDpr=(dpr,R)=>Math.min(dpr,Math.max(1,720/(R*2.2)));

/* ---------- small sprites ---------- */
function mote(dpr,r,col){return glow(dpr,r*2,[[0,rgba(col,.95)],[.3,rgba(col,.45)],[1,rgba(col,0)]])}

/* ---------- hand-built lettering: violet -> magenta neon, thin cyan contour, soft glow (fixed colours) ---------- */
/* Strokes are authored in a 200x100 box: 몽 = ㅁ + ㅗ + ㅇ at x 0..92, 유 = ㅇ + ㅠ at x 108..200. */
const LETTER_W=200,LETTER_H=100,STROKE=11;
function letterPaths(g){
 const rr=(x,y,w,h,r)=>{g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y)};
 g.beginPath();
 rr(17,4,58,25,8);
 g.moveTo(46,37);g.lineTo(46,49);g.moveTo(13,50);g.quadraticCurveTo(46,47,79,50.5);
 g.moveTo(60,76);g.ellipse(46,76,14,14.4,0,0,TAU);
 g.moveTo(108+61,20);g.ellipse(108+46,20,15,15.2,0,0,TAU);
 g.moveTo(108+8,53);g.quadraticCurveTo(108+46,50,108+84,53.5);
 g.moveTo(108+29,54);g.quadraticCurveTo(108+30.5,72,108+28,91);
 g.moveTo(108+63,54);g.quadraticCurveTo(108+61.5,72,108+64,91);
}
function titleSprite(dpr,hCss,P){
 const k=hCss/LETTER_H,pad=26*Math.max(.6,k);
 const W=LETTER_W*k+pad*2,H=LETTER_H*k+pad*2;
 const body=sprite(W,H,pad,pad,dpr,g=>{
  g.scale(k,k);g.lineCap='round';g.lineJoin='round';
  // soft outer glow: a wide violet stroke with a blurred shadow, drawn first
  g.save();g.shadowColor=rgba(P.glow,.9);g.shadowBlur=18*k+4;letterPaths(g);g.lineWidth=STROKE+5;g.strokeStyle=rgba(P.rim,.55);g.stroke();g.restore();
  g.save();g.shadowColor=rgba(P.rim2,.8);g.shadowBlur=10*k+3;letterPaths(g);g.lineWidth=STROKE+5;g.strokeStyle=rgba(P.rim2,.35);g.stroke();g.restore();
  // thin cyan contour, then the dark keyline, then the gradient body
  letterPaths(g);g.lineWidth=STROKE+4.6;g.strokeStyle=P.accent;g.stroke();
  letterPaths(g);g.lineWidth=STROKE+2.2;g.strokeStyle='#12043a';g.stroke();
  letterPaths(g);g.lineWidth=STROKE;g.strokeStyle=linear(g,0,0,LETTER_W,LETTER_H*.35,[[0,'#8d55ff'],[.45,'#c43dff'],[1,'#ff3fb4']]);g.stroke();
  // inner highlight in the same family
  g.save();g.translate(-1.4,-1.6);letterPaths(g);g.lineWidth=1.3;g.strokeStyle='rgba(232,208,255,.7)';g.stroke();g.restore();
 });
 return {body,k,W,H,pad};
}

/* ---------- per-viewport cache ---------- */
const N_MOTES=22;
function build(w,h,dpr){
 const L=layout(w,h),P=pal(),C={key:w+'x'+h+'@'+dpr,L,dpr,P};
 C.title=titleSprite(dpr,L.title.h,P);
 C.templeGlow=glow(dpr,Math.ceil(L.moon.r*3.4),[[0,rgba(P.glow,.75)],[.28,rgba(P.rim,.34)],[.62,rgba(P.rim2,.1)],[1,rgba(P.rim2,0)]]);
 C.footShadow=glow(dpr,64,[[0,'rgba(24,12,48,.55)'],[.55,'rgba(24,12,48,.22)'],[1,'rgba(24,12,48,0)']]);
 C.motes=[mote(dpr,8,P.glow),mote(dpr,8,P.accent),mote(dpr,8,P.rim2)];
 const r=rng(77);C.mote=[];
 for(let i=0;i<N_MOTES;i++){
  const kind=i%5===0?1:i%7===0?2:0;                                  // mostly violet, some cyan, few magenta
  C.mote.push({kind,x:r()*IMG.w,y:r(),sz:(.5+r()*.9),v:.012+r()*.02,sw:6+r()*18,ph:r()*TAU,fr:.12+r()*.2,a:.28+r()*.4});
 }
 return C;
}
function ensure(w,h,dpr){
 const key=w+'x'+h+'@'+dpr;
 if(!cache||cache.key!==key)cache=build(w,h,dpr);
 return cache;
}

/* ---------- frame ---------- */
const stats={frames:0,last:0,avg:0,max:0,built:0};
function now(){return root.performance?.now?.()??Date.now()}
function drawHero(c,C,t,reduced,x,y){
 const M=root.MongyuMobile;if(!M?.sprite)return;
 const L=C.L,br=reduced?0:Math.sin(t*TAU/4.2);
 const sh=C.footShadow,gz=L.hero.h*1.5;
 if(sh){c.save();c.globalAlpha=.55;c.drawImage(sh.canvas,x-gz/2,y-gz*.22,gz,gz*.44);c.restore()}
 c.save();c.translate(x,y);c.scale(1,1+.012*br);c.translate(-x,-y);
 try{M.sprite(c,{x,y,bodyHeight:L.hero.h,pose:'stand'},{poseTime:t,onDark:true},reduced)}catch(_){}
 c.restore();
}
function draw(c,opts){
 const t0=now(),vp=opts.viewport,w=vp.width,h=vp.height,dpr=vp.dpr||1,reduced=!!opts.reduced;
 const t=reduced?0:(opts.time||0);
 const buildStart=!cache||cache.key!==w+'x'+h+'@'+dpr;
 const C=ensure(w,h,dpr),L=C.L,s=L.s,m=L.moon,P=C.P;
 c.save();
 c.globalAlpha=1;c.globalCompositeOperation='source-over';
 // 1. backdrop: the dream temple, cover-fit
 const A=root.MongyuArt;
 c.fillStyle=BASE;c.fillRect(0,0,w,h);
 if(A?.ready&&A.ready('lobby-dream')){const im=A.image('lobby-dream');c.drawImage(im,L.ox,L.oy,IMG.w*L.ps,IMG.h*L.ps)}
 else A?.image?.('lobby-dream');
 // light falling from the mandala, and the scrims the logo and the menu need
 c.globalCompositeOperation='lighter';
 if(C.templeGlow){const k=1+(reduced?0:.06*Math.sin(t*TAU/7.5)),g=C.templeGlow;c.globalAlpha=.22*k;c.drawImage(g.canvas,m.x-g.w/2,m.y-g.h/2,g.w,g.h)}
 c.globalCompositeOperation='source-over';c.globalAlpha=1;
 c.fillStyle=linear(c,0,0,0,h*.24,[[0,'rgba(14,8,30,.55)'],[1,'rgba(14,8,30,0)']]);c.fillRect(0,0,w,h*.24);
 c.fillStyle=linear(c,0,h*.5,0,h,[[0,'rgba(14,8,30,0)'],[.45,'rgba(14,8,30,.34)'],[1,'rgba(12,6,26,.7)']]);c.fillRect(0,h*.5,w,h*.5);
 if(L.wide){c.fillStyle=linear(c,w*.45,0,w,0,[[0,'rgba(10,5,22,0)'],[1,'rgba(10,5,22,.72)']]);c.fillRect(w*.45,0,w*.55,h)}
 // 2. violet / cyan motes drifting up through the picture
 c.globalCompositeOperation='lighter';
 {
  const top=IMG.moon.top,span=IMG.h*.9-top;
  for(let i=0;i<C.mote.length;i++){
   const o=C.mote[i],u=reduced?(i*.37)%1:(o.y+t*o.v*1.0)%1,iy=top+(1-u)*span,ix=o.x+(reduced?0:Math.sin(t*.2+o.ph)*o.sw);
   const sx=L.ox+ix*L.ps,sy=L.oy+iy*L.ps;if(sx<-12||sx>w+12||sy<-12||sy>h+12)continue;
   const a=Math.sin(Math.PI*u)*o.a*(reduced?1:.8+.2*Math.sin(t*TAU*o.fr+o.ph));if(a<=.02)continue;
   const sp=C.motes[o.kind],z=(5+o.sz*7)*s;
   c.globalAlpha=a;c.drawImage(sp.canvas,sx-z,sy-z,z*2,z*2);
  }
 }
 c.globalAlpha=1;c.globalCompositeOperation='source-over';
 // 3. the dreamer on the lower platform
 if(L.hero)drawHero(c,C,t,reduced,L.hero.x,L.hero.y);
 // 4. logo: dark plate behind it, then the neon letters (fixed colours, no cycling)
 {
  const T=C.title,tx=L.title.x-(LETTER_W*T.k)/2,ty=L.title.y-(LETTER_H*T.k)/2;
  c.save();c.translate(L.title.x,L.title.y);c.scale(1,.5);
  c.fillStyle=radial(c,0,0,0,LETTER_W*T.k*.9,[[0,'rgba(11,3,34,.5)'],[.6,'rgba(11,3,34,.22)'],[1,'rgba(11,3,34,0)']]);c.fillRect(-LETTER_W*T.k,-LETTER_W*T.k,LETTER_W*T.k*2,LETTER_W*T.k*2);
  c.restore();
  if(T.body)c.drawImage(T.body.canvas,tx-T.pad,ty-T.pad,T.W,T.H);
 }
 c.restore();
 const ms=now()-t0;stats.frames++;stats.last=ms;stats.max=Math.max(stats.max,ms);stats.avg+=(ms-stats.avg)*.05;if(buildStart)stats.built=ms;
 return {kind:'r105-lobby',width:w,height:h};
}

/* Reset sprites (e.g. after the character look changes). */
function invalidate(){cache=null}
const api=Object.freeze({enabled,draw,layout,invalidate,setFactory,stats,IMG,letterPaths,LETTER_W,LETTER_H,rng,
 CTA_H,DOCK_H,DOCK_B,CTA_GAP,
 get cached(){return cache?cache.key:null}});
root.MongyuLobbyScene=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
