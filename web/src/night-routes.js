// Original one-button episodes. All timings are measured in beats, including holds.
(function(root){'use strict';
const routes=[
 {name:'일요일 도난 사건',bpm:150,
  hook:'눈을 떴더니 토요일 다음이 월요일이다.\n알람이 일요일을 물고 튀었다!',
  lines:['내 휴일 내놔!','솔아, 빵은 안 돼!','할머니 타세요!','막차까지 셋이!'],
  fail:['알람한테 졌다. 딱 5분만…','빵에 눌려 납작해졌다.','고양이가 천장을 긁고 도망쳤다.','기차가 눈앞에서 떠났다!'],
  end:'알람 속에서 젖은 승차권이 나왔다.\n목적지는 해저 목욕탕. 수건은 별매.',
  tips:['알람이 오면 톡!','식빵 밑으로 쏙!','거꾸로도 한 번씩!','별을 받아쳐!'],
  art:[0,1,2,0],objects:[0,1,3],
  palette:[['#ff527d','#59176b','#ffbd54'],['#47edff','#143892','#80ffb5'],['#faaaee','#5623aa','#ffea52'],['#ff9148','#9d174c','#fff26a']],
  patterns:[[[5,9,13,16,19,21],[5,8,11,14,16,18,21],[4,6,9,11,14,17,19,21],[4,7,9,12,14,16,18,21]],
            [[5,8,12,14,17,21],[4,7,10,13,16,19,21],[4,7,9,12,14,16,19,21],[4,6,9,11,13,16,18,21]]]},
 {name:'해저 목욕탕',bpm:160,
  hook:'막차가 바닷속에 멈췄다.\n“일요일 찾으러 왔어요? 때부터 밀죠.”',
  lines:['탕에 게가 왜?','솔아, 개헤엄!','할머니는 등목!','배수구를 막아!'],
  fail:['게한테 수건을 뺏겼다.','다리가 여덟이면 반칙이지!','귀에 물 들어갔다…','휴일이 하수구로 빨려 간다!'],
  end:'배수구에서 달토끼의 사직서를 건졌다.\n“저도 일요일에 쉬고 싶습니다.”',
  tips:['꽃게를 건너뛰어!','해파리 밑으로!','꼬리별은 꾹!','비눗방울을 튕겨!'],
  art:[4,5,6,5],objects:[4,5,6],
  palette:[['#45ffc3','#06356b','#ffe678'],['#8beaff','#211171','#ff85cf'],['#ff9c78','#422071','#58fbf9'],['#ff85de','#172473','#69ffd9']],
  patterns:[[[4,6,9,12,14,17,20],[4,7,9,12,14,16,19,21],[4,6,8,11,13,16,18,21],[4,7,9,11,14,16,18,20]],
            [[4,7,9,12,15,18,20],[4,6,9,12,14,17,19,21],[4,6,9,11,14,16,18,20],[4,6,8,11,13,16,19,21]]]},
 {name:'달나라 야간조',bpm:174,
  hook:'달토끼가 찍어 내는 건 떡이 아니라 내일.\n오늘 야간조는 내가 맡는다.',
  lines:['야근은 처음이지?','솔이도 출근!','할머니는 야근!','일요일 발사!'],
  fail:['출근 3초 만에 산재라니…','인절미에 발이 붙었다.','무중력인데 왜 넘어져?','월요일이 두 개가 됐다!'],
  end:'일요일이 돌아왔다. 두 시 알람이 울린다.\n「오늘은 나랑 놀아 줄 거지?」',
  tips:['떡을 피해 톡!','꼬리별은 꾹!','토끼와 달려!','별을 돌려보내!'],
  art:[7,8,7,3],objects:[8,7,3],
  palette:[['#fa85ff','#302276','#fff982'],['#ffb446','#7c1549','#89ffff'],['#7bffcc','#3a1279','#ffa3ff'],['#fff17d','#6e105d','#ff9971']],
  patterns:[[[4,6,8,11,13,16,18,21],[4,6,9,11,13,16,18,20],[4,7,9,11,13,16,18,20],[4,6,8,10,12,14,16,18,20]],
            [[4,6,9,11,13,15,17,20],[4,7,9,11,14,16,18,21],[4,6,8,10,13,15,18,20],[4,6,8,10,12,14,16,18,21]]]}
];
const badges=['완주','열 콤보','무실수'];
function stamps(round){
 return (round.done&&round.hp>0?1:0)|(round.max>=10?2:0)|(round.done&&round.hp===4&&!round.falseStart?4:0);
}
function epilogue(masks,secret=true){
 if(masks.length!==routes.length)return '';
 if(secret&&masks.every(m=>m===7))return '어린 내가 내 주머니에 알람을 맞춰 뒀다.\n「매주 일요일 두 시. 나랑 놀기.」';
 if(masks.every(m=>m&1))return '셋이서 잔디밭에 누웠다. 알람도 같이.\n꿈속에서 처음으로 내가 웃는 얼굴이 보였다.';
 return '';
}
function course(route,seed){
 const rows=routes[route].patterns;
 return rows[seed%2].flatMap((row,a)=>row.map((at,i)=>{
  const kind=a===2?(i+seed+(i>>2))%2:a;
  // Extra tails only on spaced cues. Releasing early forfeits the bonus, never a heart.
  const tail=route>0&&i>0&&i%3===1&&(row[i+1]??25)-at>=2;
  return {at:a*24+at,kind,tail};
 }));
}
// Authored sprites, all using the same ink and accent palette as the clock.
const sprites=[
 ['..KK.......KK..','.KRRK.....KRRK.','KRKRK.....KRKRK','KRRRK.KKK.KRRRK','.KKKKRRRRRKKKK.','..KRRWWRWWRRK..','.KRRRKWRKWRRRK.','.KRRRRRKRRRRRK.','KKKRRRKKKRRRKKK','K.KKKRRRRRKKK.K','..K.KKKKKKK.K..','.KK..K...K..KK.'],
 ['.....KKKKK.....','...KKPPPPPKK...','..KPPWWPPPPPK..','.KPPWWPPPPPPPK.','.KPPPPPPPPPPPK.','KPPPWKPPPKWPPPK','KPPPRPPKPPRPPPK','KKPPPPKKKPPPPKK','..KKKKKKKKKKK..','..KP.KP.KP.KP..','..PK.PK.PK.PK..','PK...PK.KP..PK.'],
 ['.....KKKKK.....','...KKPPPPPKK...','..KPPWWPPPPPK..','.KPPWWPPPPPPPK.','.KPWPPPPPPPPPK.','KPPPPWPPPWPPPPK','KPPPPPWPWPPPPPK','KPPPPPPWPPPPPPK','.KPPPPPPPPPPWK.','.KPPPPPPPPPWWK.','..KPPPPPPPPPK..','...KKPPPPPKK...','.....KKKKK.....'],
 ['...KK....KK....','..KWWK..KWWK...','..KRWK..KRWK...','..KRWK..KRWK...','..KWWKKKKWWK...','.KWWWWWWWWWWK..','KWWWWWWWWWWWWK.','KWWWKWWWWKWWWK.','KWRRWWKKWWRRWK.','.KWWWKWWKWWWK..','..KKWWWWWWKK...','....KKKKKK.....'],
 ['.....KKKKK.....','....KYYYYYK....','...KKKKKKKKK...','..KWWWWWWWWWK..','.KWWWWWWWWWWWK.','.KWWWKWWWKWWWK.','KWWRRWWKWWRRWWK','KWWWWWKKKWWWWWK','KPPWWWWWWWWWPPK','.KKKKKKKKKKKKK.']
];
function scenery(c,route,a,t,pop,sun,night){
 if(route===1){
  // Water caustics, drifting bubbles, a school of fish and a tiled bath.
  c.save();
  for(let i=0;i<11;i++){
   const x=-180+i*38+9*Math.sin(t*.45+i);
   c.fillStyle='#88ffff17';c.beginPath();c.moveTo(x,-150);c.lineTo(x+17,-150);c.lineTo(x-16,96);c.lineTo(x-70,96);c.fill();
  }
  for(let i=0;i<28;i++){
   const x=(i*107)%294-147+Math.sin(i+t*.48)*6,y=96-((i*57+t*(4+i%5))%256);
   c.strokeStyle=i%3?'#caffff66':sun;c.lineWidth=1;c.beginPath();c.arc(x,y,1.5+i%5,0,Math.PI*2);c.stroke();
  }
  for(let i=0;i<8;i++){
   const x=172-(t*9+i*49)%345,y=-136+(i*37)%95+Math.sin(i+t)*5;
   c.fillStyle=i%2?sun:pop;c.fillRect(x,y,13,5);c.fillRect(x+2,y-2,8,9);c.fillRect(x+12,y-3,3,11);
   c.fillStyle=night;c.fillRect(x+2,y,2,2);
  }
  for(let x=-150;x<151;x+=12){
   const top=55+13*Math.sin(x*.04+a)+7*Math.sin(t*.38+x);
   c.fillStyle=night;c.fillRect(x,top,12,96-top);
   c.fillStyle=pop;c.fillRect(x,top,12,2);
  }
  c.restore();
 }else if(route===2){
  c.save();c.translate(59,-47);c.rotate(-.4);
  c.fillStyle=sun;c.beginPath();c.arc(0,0,62,0,Math.PI*2);c.fill();
  for(let i=0;i<7;i++){c.fillStyle='#32104628';c.beginPath();c.arc(Math.cos(i*2.4)*41,Math.sin(i*2.4)*41,4+i,0,Math.PI*2);c.fill()}
  c.strokeStyle=pop;c.lineWidth=7;c.beginPath();c.ellipse(0,0,101,20,0,0,Math.PI);c.stroke();
  c.restore();
  for(let i=0;i<22;i++){
   const x=220-(i*67+t*(i%4+1)*4)%435,y=(i*71)%206-138;
   c.fillStyle=creamColor(i,pop);c.fillRect(x,y,4,4);c.fillRect(x-3,y+1,10,1);c.fillRect(x+1,y-3,1,10);
  }
  for(let i=0;i<3;i++){
   const y=46+i*17;c.strokeStyle=i?pop:night;c.lineWidth=1;c.beginPath();
   for(let x=-150;x<=150;x+=5)c.lineTo(x,y+7*Math.sin(x*.04+t*.3+i));c.stroke();
  }
 }
}
function creamColor(i,pop){return i%2?'#fffce5':pop}
const api={routes,sprites,stamps,badges,epilogue,course,scenery};
root.MongyuNight=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
