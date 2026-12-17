// Residents are scenery. No world coordinates, contacts, RNG or save writes.
(function(root){
'use strict';
const streets=['베갯잇 골목','일요일 세탁소','산책로','문방구 앞','귤 시장','막차 차고지','빗물 정류장','옥상 극장','분실물 센터','두 시 놀이터'];
const lines=[
`꼬박 졸다가 네 꿈에 떨어졌어.
기지개 팔을 쭉 펴 봐. 천장이 좀 높아지지?
헛꿈 오늘도 출근하는 꿈이야? 반품해.
눈곱 한쪽 눈만 뜨면 반나절 더 자도 돼.
거꿀 거울 속 애가 먼저 손을 흔들던데.
자장 잠꼬대는 속마음이 야근하는 소리야.
배개 내 배를 베고 자면 꼬르륵 소리 나.
한숨 나 길게 쉬었다 와도 되지?
몽글 구름에서 솜을 조금만 빌렸어.
이불 발끝까지 덮어 줄게. 한 발은 내놔.`,
`보풀 자꾸 떨어져도 또 붙는 게 내 특기야.
탈탈 주머니 속 걱정은 빼고 넣으세요.
구김 웃을 때 생긴 주름은 못 펴 드려요.
뽀득 영수증까지 빨았는데 글씨가 남네.
헹굼 일요일은 찬물에 빨아야 안 줄어.
다림 두 시에 온댔지? 벌써 다섯 번 다렸다.
옷깃 스치는 데도 인연값 받나요?
쪼글 나도 원래는 어른 옷만 했어.
단추 맨 위 칸은 비워 둬. 숨 좀 쉬게.
너울 널어 둔 셔츠가 팔을 흔들더라.`,
`흙발 우리 집 개는 나를 산책시켜.
쫑긋 솔이 방금 너 보고 친구래.
살랑 꼬리 없는 넌 반가울 때 뭘 흔드니?
짝짝 양말 한 짝이 혼자 산책 나왔어.
봉봉 공 던진 척하면 나도 속아.
킁킁 이 길에서 어릴 적 네 냄새가 나.
돌돌 산책 줄에 내가 묶였어. 잠깐만.
풀잎 발로 밟을 때마다 간지러워 죽겠어.
쏜살 내 그림자보다 빨랐어. 봤어?
개울 신발 벗고 와. 물이 딱 발목만큼이야.`,
`딱풀 친구 붙여 드립니다. 떨어져도 또 와요.
콩알 구슬 하나면 해 질 때까지 놀았지.
찰칵 사진 찍을게. 하나 둘… 눈 떴니?
양말 오늘 인형극은 전석 매진! 한 자리!
삐뚤 선 밖에 칠한 데가 바다야.
도화 나를 반 접으면 비행장이 돼.
땡땡 종 치기 전에 운동장으로 튀자.
나팔 후 불면 내 혀가 세 배로 길어져.
실내 한 짝 남은 신발이 네 이름을 알아.
뽑기 꽝도 모으면 한 판 더야.`,
`한봉 귤 한 봉지에 햇살 한 줌 덤!
저울 가벼운 척해도 다 나와. 내려놔.
소쿠리 내 구멍으로 별 보이지?
외상 어릴 때 먹은 건 어른이 내는 거야.
푼돈 백 원으로 뭘 사냐고? 네 웃음 샀지.
흥정 두 개 살 테니까 하나는 제가 먹을게요.
업둥 담 할머니가 업혀 가는 줄은 몰랐지?
시식 한 입만 먹다가 저녁 됐네.
귤락 귤에 붙은 흰 줄도 내 편이야.
오순 뜨끈한 손 두 개면 장갑이 왜 필요해.`,
`부릉 버스도 잠들면 코를 골아. 부르릉.
무임 짐이라면서요. 짐이 왜 귤을 까요?
손잡 내 손 꼭 잡아. 나도 처음 타.
잔돈 거스름돈 대신 오 분 더 드릴게.
부재 나중에 씨 전화 좀 받아 주세요!
삐삐 삐 소리 뒤에 하고 싶던 말 해.
뒷문 문 닫습니다. 마음은 열어 놓고요.
차멀미 거꾸로 앉았더니 어제가 보여.
회송 막차 놓쳤어? 내가 한 바퀴 더 돌지.
정차 잠깐 멈춘다고 길이 없어지진 않아.`,
`빗점 한 방울일 땐 나도 하늘을 날았어.
새침 이 빠진 소리 들었어? 휘파람 같지?
방울 빗방울 하나씩 세다 잠이 들었어.
우비 뒤집어 입으면 안쪽에도 비 와.
토독 창문에다 북 치는 건 나야.
장화 웅덩이가 있으면 뛰는 게 예의지.
물결 버스 지나간 자리마다 작은 바다가 생겨.
보송 네 자리만은 젖지 않게 닦아 뒀어.
차창 여울이가 문손잡이를 간질이는 중이야.
소나기 우산 하나면 둘이 더 가까워지지.`,
`영사 오늘 영화는 네가 잊은 오후야.
별똥 빌어 봐. 나 떨어지는 중이거든.
딩동 하차 벨로 연주하니까 다 내리더라.
옥탑 지붕 위에서는 발소리도 드럼이야.
반짝 별 하나 껐다 켜 봐. 객석에서 답해.
풍선 바람 빠지는 소리로도 노래할 수 있어.
야광 불 꺼야 보이는 애들도 있어.
모서리 화면 밖에도 이야기는 계속돼.
박수 잘해서 치는 게 아냐. 네가 나왔잖아.
한번더 앙코르라고 외치면 또 놀 수 있어.`,
`접수 찾으시는 분 성함이 본인 맞나요?
흘림 어제 흘린 말은 이쪽 서랍이야.
빈칸 이름 모르겠으면 얼굴을 그려 줘.
앞니 여기 이 하나가 비어야 너 같아.
보관 우린 버려진 약속을 다림질해 놔.
도장 찾아간다는 칸에 네 손 찍어.
미룸 내일의 내가 또 반송했어. 오늘 놀래.
메아리 네가 부르면 꼭 한 번 더 불러 줄게.
수화 전화선 꼬인 거 풀다 밤샜어.
막내 빨간 우산 주인이 널 찾고 있어.`,
`금긋 땅에 선 하나 그으면 그게 출발선이야.
우산 내 밑에 아직 한 명 더 들어와.
시소 네가 와야 내 발이 땅에 닿아.
그네 밀어 줄까? 이번엔 내가 뒤에 설게.
모래 손에 꽉 쥘수록 흘러. 살짝만 쥐어.
한발 다가오면 나도 한 발 다가갈게.
꼭꼭 꼭꼭 숨어라. 근데 너무 멀리 가진 마.
술래 다 셌다. 오늘은 꼭 찾을 거야.
새끼손 약속할 땐 제일 작은 손가락을 쓰더라.
먼저와 오늘은 네가 먼저 와 있었네.`];
const extras=`베갯잇 뒤집으면 이쪽은 아직 차가워.
빨랫줄 둘 사이에 양말 하나만 더 널자.
물수제비 내 최고 기록은 세 번 반이야.
지우 오늘 틀린 건 내일 그림의 밑그림이야.
도란 한 명 더 와도 귤은 나눠 먹으면 돼.
종점 내리실 때 꿈 두고 가지 마세요.
무지개 비 그치면 내가 다리 놔 줄게.
자막 웃음소리는 글자로 쓰면 다 같이 웃겨.
분실 잃어버린 줄 알았지? 나도 널 찾았어.`;
const cast=Object.freeze([...lines,extras].join('\n').split('\n').map((s,i)=>{
 const cut=s.indexOf(' '),slot=i<100?i+1:(i-99)*10,chapter=Math.floor((slot-1)/10),pos=i%10;
 return Object.freeze({id:i,slot,name:s.slice(0,cut),quote:s.slice(cut+1),street:streets[chapter],chapter,
  head:(pos+3*chapter)%10,body:i>=100?10:(pos+4*chapter)%10,move:(chapter+pos*3)%6});
}));
const rooms=streets.flatMap((_,j)=>Array.from({length:10},(_,i)=>cast.filter(a=>a.slot===j*10+i+1)));
const colors=['#f8a9ee','#76eaf7','#ffce66','#9bffa5','#ff9667','#88bcff','#65f3d7','#e6afff','#fff08c','#ff7699'];
// Pixel masks are drawn at integer positions, then outlined once as a union.
const W=44,H=48,cache=new Map();
function grid(W,H,cx,cy){
 const data=new Uint8Array(W*H);
 const dot=(x,y,v=1)=>{x=Math.round(x)+cx;y=Math.round(y)+cy;if(x>=0&&x<W&&y>=0&&y<H)data[y*W+x]=v};
 function box(x,y,w,h,v){for(let i=0;i<w;i++)for(let j=0;j<h;j++)dot(x+i,y+j,v)}
 function disc(x,y,rx,ry=rx,v){for(let i=-rx;i<=rx;i++)for(let j=-ry;j<=ry;j++)if(i*i/(rx*rx)+j*j/(ry*ry)<=1)dot(x+i,y+j,v)}
 function line(x,y,u,v,r=1,color){const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)));for(let i=0;i<=n;i++)disc(x+(u-x)*i/n,y+(v-y)*i/n,r,r,color)}
 return {data,dot,disc,line,box};
}
function pixels(a,frame){
 const {data,dot,disc,line,box}=grid(W,H,22,0),wave=[0,1,2,1,0,-1,-2,-1][frame],hop=Math.max(0,wave);
 const b=a.body,m=a.move,base=42-(m===2?2*hop:0),y=base-[25,21,19,23,20,18,21,22,20,18,17][b]-hop;
 const x=m===1?wave:0,w=[4,7,10,6,9,5,8,6,5,9,4][b];
 for(const s of [-1,1]){
  const step=m===4&&s*wave>0?4:0;
  if(b!==5&&b!==10){
   const leg=s*(b===0?4:b===2?8:6);
   line(s*3,y+11,leg,base-step,b===4?3:1);box(leg-2+(s<0?-1:1),base-step,5,2,1);
  }
  const lift=m===0&&s===1?wave*2:m===3?-hop*3:s*wave;
  const end=y+(m===0&&s===1?2:m===5?12:7)+lift;
  line(s*(w-2),y+7,s*(w+4),y+11,b===4?3:1);
  line(s*(w+4),y+11,s*(w+7),end,1);disc(s*(w+7),end,2);
 }
 switch(b){
  case 0:box(-4,y+4,9,12);break;
  case 1:disc(0,y+11,7,7);break;
  case 2:box(-10,y+6,21,9);box(-8,y+4,17,13);break;
  case 3:for(let j=0;j<14;j++)box(-3-(j>>1),y+4+j,7+(j>>1)*2,1);break;
  case 4:disc(0,y+8,10,6);box(-4,y+9,9,7);break;
  case 5:disc(0,y+10,6,7);for(let i=-1;i<=1;i++)line(i*3,y+10,i*5+wave,base-1,2);break;
  case 6:disc(0,y+12,9,5);box(-5,y+5,11,10);break;
  case 7:box(-6,y+5,13,11);disc(-6,y+6,4);disc(6,y+6,4);break;
  case 8:disc(0,y+7,6);disc(0,y+13,5);break;
  case 9:for(let j=0;j<12;j++)box(-10+(j>>1),y+4+j,21-(j>>1)*2,1);break;
  case 10:disc(0,y+9,8);line(3,y+11,10+wave,y+16,2);break;
 }
 disc(x,y,8,7);
 switch(a.head){
  case 0: // Slouching pillow
   for(const s of [-1,1]){box(x+s*8-1,y-7,3,5);box(x+s*8-1,y+3,3,4)}
   box(x-8,y-5,17,11);box(x-5,y-6,5,1,2);break;
  case 1: // Sprout
   line(x,y-5,x+wave,y-10);disc(x-3+wave,y-10,3,2,2);disc(x+3+wave,y-11,3,2,2);break;
  case 2: // Dumpling
   disc(x-6,y-2,4,5);disc(x+6,y-2,4,5);disc(x,y-7,4,3);box(x-3,y-6,7,2,2);break;
  case 3: // Folded paper boat
   for(let j=0;j<8;j++)box(x-10+j,y-9+j,21-j*2,1);box(x-9,y-8,19,2,2);box(x-1,y-13,2,5);box(x+1,y-13,5,3,2);break;
  case 4: // Headphones
   disc(x,y-2,9,8);for(const s of [-1,1]){disc(x+s*9,y,3,5);box(x+s*10-1,y-2,3,5,2)}break;
  case 5: // Steam curls
   for(let j=-1;j<=1;j++)disc(x+j*6,y-5,5,5);
   box(x+4,y-9,4,2,2);box(x+5,y-10,2,4,2);break;
  case 6: // Long snout
   disc(x+6,y+2,6,4);disc(x-6,y-6,4);disc(x+6,y-6,4);box(x+9,y+1,4,3,2);break;
  case 7: // Little tiled roof
   for(let j=0;j<7;j++)box(x-2*j,y-11+j,4*j+1,1);
   box(x-12,y-5,25,2,2);box(x-11,y-4,2,6,2);break;
  case 8: // Sleepy moon
   disc(x-4,y-3,8);disc(x-7,y-7,5,5,0);disc(x,y,8,7);
   box(x+4,y-6,3,3,2);break;
  case 9: // Pigtails
   for(const s of [-1,1]){disc(x+s*9,y-4,4);line(x+s*10,y-4,x+s*12+wave,y+4,2);box(x+s*9-1,y-4,3,2,2)}break;
 }
 const blink=frame===7;
 for(const sign of [-1,1]){
  const u=x+sign*3;
  if(a.chapter%4===1){box(u-2,y-1,4,2,3);dot(u+sign*2,y-2,3)}
  else if(a.chapter%4===2){disc(u,y,2,2,3);dot(u+1,y,1)}
  else box(u-1,y-1,2,blink?1:3,3);
 }
 if(a.chapter%3===0){box(x-1,y+4,3,1,3);dot(x+2,y+3,3)}
 if(a.chapter%3===1)box(x-1,y+3,2,2,2);
 if(a.chapter%3===2)box(x-2,y+3,5,2,3);
 // Different hems and footwear for each neighbourhood.
 const hem=y+12;
 switch(a.chapter){
  case 0:box(-3,hem,7,1,2);break;
  case 1:for(let i=-3;i<=3;i+=3)box(i,hem,2,2,2);break;
  case 2:for(const s of [-1,1])box(s*(w+7)-1,y+7+s*wave,3,2,2);break;
  case 3:box(-3,hem-2,7,4,3);box(-2,hem-1,5,1,2);break;
  case 4:disc(-2,hem,2,2,2);disc(2,hem,2,2,2);break;
  case 5:box(-4,hem-2,9,3,2);box(-2,hem-2,2,3);break;
  case 6:for(const s of [-1,1])box(s*3,hem-1,2,3,2);break;
  case 7:line(-3,hem+1,3,hem-2,1,2);break;
  case 8:box(-3,hem-1,6,4,2);box(-2,hem-1,4,2);break;
  case 9:box(-3,hem,7,2,2);box(2,hem,2,4,2);break;
 }
 return outline(data,W);
}
function outline(data,W){
 const mask=data.slice();
 for(let i=W+1;i<data.length-W-1;i++)if(!data[i]&&(data[i-W]||data[i+W]||data[i-1]||data[i+1]))mask[i]=4;
 return mask;
}
function paint(p,W,H,accent){
  const tile=root.document.createElement('canvas');tile.width=W;tile.height=H;
  const ctx=tile.getContext('2d'),inks=['','#0a0814',accent,'#fff6cf','#ffeaca','#ff9945','#90ed92'];
  for(let i=0;i<p.length;){
   if(!p[i]){i++;continue}
   const start=i;while(p[i]===p[start]&&i<p.length)i++;
   ctx.fillStyle=inks[p[start]];ctx.fillRect(start%W,Math.floor(start/W),i-start,1);
  }
 return tile;
}
// Use the residents' ink, grid and one-pixel outer rim. Keep the rig's foot
// positions in surface coordinates, even on ceilings and in a corner turn.
const runnerTiles=new Map();
function dog(c,q,phase,reduced){
 const frame=reduced?0:Math.floor(phase*12)%12,air=q.height>1;
 const key=['sol',frame,air,q.sock!==false,!!q.pose].join(',');
 let tile=runnerTiles.get(key);
 if(!tile){
  const {data,box,disc,line}=grid(44,30,21,27);
  const wag=Math.round(Math.sin(frame*Math.PI/6)*2);
  for(let i=0;i<4;i++){
   const x=i<2?-6:4,u=q.pose?0:Math.sin(frame*Math.PI/6+i*Math.PI+(i>1?1.1:0));
   const dx=air?(i<2?-4:4):Math.round(u*4);
   const foot=air?-5:-2-Math.max(0,-u)*3;
   line(x,-8,x+dx,foot);box(x+dx-1,foot,4,2);
  }
  line(-7,-9,-14,-13);line(-14,-13,-15+wag,-18);line(-15+wag,-18,-12+wag,-20);
  box(-8,-12,14,8);disc(-7,-9,4);disc(5,-10,4);
  disc(9,-15,6);box(11,-16,7,5);box(16,-16,3,2);
  box(5,-21,4,6);box(5,-23,2,3);box(11,-22,3,6);
  line(3,-13,7,-9,1,2);box(11,-17,2,3,3);
  if(q.sock!==false){box(14,-11,3,7,3);box(12,-6,5,3,3);box(14,-10,3,1,2)}
  tile=paint(outline(data,44),44,30,'#ff5c82');
  if(runnerTiles.size>=96)runnerTiles.delete(runnerTiles.keys().next().value);
  runnerTiles.set(key,tile);
 }
 c.imageSmoothingEnabled=false;c.drawImage(tile,-21,-27);
}
function runner(c,q,pose,character,t,reduced){
 const width=64,height=56,feet=53;
 const [hx,hy]=pose.hip.map(Math.round),y=Math.round(-31+pose.bob)+(character==='elder'?1:0);
 const face=character==='woman'?'cap':character==='elder'?'carry':q.child?'child':'gil';
 const blink=!reduced&&t%3.7>3.58;
 const limbs=[...pose.legs,...pose.arms].flat(2).map(Math.round);
 const key=[face,hx,hy,y,blink,q.grin,...limbs].join(',');
 let tile=runnerTiles.get(key);
 if(!tile){
  const {data,line,box,disc,dot}=grid(width,height,32,feet);
  for(const [i,[,k,f]] of pose.legs.entries()){
   const side=i?1:-1;
   line(hx+side*2,hy,k[0],k[1]);line(...k,...f);
   box(f[0]-1,Math.min(-2,f[1]-1),5,2);
  }
  box(-3,y+1,7,hy-y+1);box(-2,y,5,3);
  for(const [i,[s,e,f]] of pose.arms.entries()){
   const shift=-s[0]+(i?3:-3);
   const ex=e[0]+shift,fx=f[0]+shift;
   line(i?3:-3,y+2,ex,e[1]);line(ex,e[1],fx,f[1]);disc(fx,f[1],2);
  }
  // Tousled fringe, square eyes, a crooked smile. No accessory on the torso.
  const x=1;
  disc(x,y-5,7,6);box(x-5,y-9,11,9);
  if(face==='cap'){
   box(-6,y-11,14,4);box(-6,y-9,16,2,2);box(-7,y-6,3,9);
  }else{
   box(-4,y-12,7,4);box(-3,y-13,3,2);box(-4,y-14,2,1);box(2,y-12,3,2);
   box(-7,y-9,5,3);box(-8,y-10,4,1);
  }
  for(const eye of [0,5])box(eye,y-6,2,blink?1:3,3);
  box(2,y-2,3,1,3);dot(5,y-3,3);
  if(q.grin){box(1,y-3,5,2,3);dot(4,y-2,1)}
  if(face==='child'){box(-5,y-12,11,3);box(-4,y-14,9,3);box(1,y-15,2,2)}
  if(face==='carry'){
   const a=-10,b=y-4;
   box(a-3,b+3,7,9);line(a,b+5,-3,b+7);
   disc(a,b,6);disc(a-3,b-6,3);box(a-3,b-3,7,1,2);
   for(const j of [-1,3]){disc(a+j,b,2,2,3);box(a+j,b-1,1,2)}
   box(a,b+3,3,1,3);disc(a-4,b+8,3,3,5);box(a-4,b+5,2,1,6);
  }
  tile=paint(outline(data,width),width,height,'#80f5ea');
  if(runnerTiles.size>=96)runnerTiles.delete(runnerTiles.keys().next().value);
  runnerTiles.set(key,tile);
 }
 c.imageSmoothingEnabled=false;c.drawImage(tile,-32,-feet);
}
function draw(c,a,x,feet,size,t=0,reduced=false){
 const frame=reduced?0:Math.floor(Math.max(0,t)*6)%8,key=a.id*8+frame;
 let tile=cache.get(key);
 if(!tile){
  tile=paint(pixels(a,frame),W,H,colors[a.chapter]);
  cache.set(key,tile);
 }
 const unit=size/H;
 c.save();c.imageSmoothingEnabled=false;c.drawImage(tile,Math.round(x-W*unit/2),Math.round(feet-45*unit),Math.round(W*unit),Math.round(size));c.restore();
}
function visit(c,slot,x,feet,size,t,reduced){
 const actors=rooms[slot-1];if(!actors)return;
 actors.forEach((a,i)=>draw(c,a,x+(i-(actors.length-1)/2)*size*.81,feet,size,t,reduced));
}
function street(c,slot,opt,time){
 if(!slot||!root.MONGYU_STAGE_HUD)return;
 const {width:w,height:h}=opt.viewport,size=Math.min(68,Math.min(w,h)*.17);
 const boss=root.MongyuKeepers?.bySlot[slot];
 const x=w*(slot===2?.26:slot%2?.79:.21);
 const y=slot===2?h*.73:boss?Math.min(h-16,h*.52+Math.min(w/400,h/448)*192+size+9):h*.77;
 c.save();c.globalAlpha*=.8;
 const span=size*(rooms[slot-1].length===2?.7:.38);
 c.fillStyle='#1a1235';c.fillRect(x-span,y-1,2*span,5);
 c.fillStyle=colors[Math.floor((slot-1)/10)];c.fillRect(x-span,y-1,2*span,2);
 visit(c,slot,x,y,size,time,opt.reduced);c.restore();
}
function journal(doc,done,slot,reduced){
 const $=id=>doc.getElementById(id),list=$('storyJournalList'),panel=$('castPanel'),toggle=$('castToggle'),grid=$('castGrid');
 if(!toggle||!panel)return ()=>[];
 let page=0,choice,ids=[],request;
 const group=()=>cast.filter(a=>a.chapter===page);
 function choose(a){
  choice=a;
  $('castName').textContent=a.name;
  $('castQuote').textContent=a.quote;
  $('castPlace').textContent='기억 '+a.slot+(done(a.slot)?' · 지나온 곳':'');
  for(const b of grid.children)b.setAttribute('aria-pressed',String(b.id==='resident-'+a.id));
  const canvas=$('castPortrait'),c=canvas.getContext('2d');
  canvas.setAttribute('aria-label',a.name);
  root.cancelAnimationFrame(request);
  let prev=-1;
  function paint(time){
   if(panel.hidden||$('storyJournal').hidden)return;
   const still=reduced(),frame=still?0:Math.floor(time*.006);
   if(frame!==prev){prev=frame;c.clearRect(0,0,132,144);draw(c,a,66,135,144,time/1000,still)}
   if(!still)request=root.requestAnimationFrame(paint);
  }
  paint(0);
 }
 function show(n,focusSlot){
  page=(n+10)%10;
  $('castStreet').textContent=streets[page];grid.replaceChildren();ids=[];
  const residents=group().sort((a,b)=>a.slot-b.slot);
  for(const a of residents){
   const b=doc.createElement('button'),icon=doc.createElement('canvas'),label=doc.createElement('span');
   b.id='resident-'+a.id;ids.push(b.id);b.type='button';b.onclick=()=>choose(a);
   icon.width=88;icon.height=96;icon.setAttribute('aria-hidden','true');
   draw(icon.getContext('2d'),a,44,90,96,0,true);label.textContent=a.name;
   b.append(icon,label);grid.appendChild(b);
  }
  choose(residents.find(a=>a.slot===focusSlot)||residents[0]);
 }
 function switchTo(open){
  panel.hidden=!open;list.hidden=open;
  $('storyJournalTitle').textContent=open?'꿈 주민들':'지난 이야기';
  toggle.textContent=open?'지난 이야기 보기':'꿈 주민들 만나기';
  if(open)show(Math.floor((slot-1)/10),slot);
  else root.cancelAnimationFrame(request);
 }
 toggle.onclick=()=>switchTo(panel.hidden);
 $('castPrev').onclick=()=>show(page-1);$('castNext').onclick=()=>show(page+1);
 switchTo(false);
 return ()=>panel.hidden?['castToggle']:['castToggle','castPrev','castNext',...ids];
}
const api={dog,runner,cast,rooms,pixels,draw,visit,street,journal};
root.MongyuNightCast=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
