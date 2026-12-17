// Keepsakes are projections of the campaign save. Replays and previews cannot grant items.
(function(root){
'use strict';
let count=()=>0;
const entries=[
 {at:0,name:'빈 이름표',hint:'꿈속으로',note:'내 이름은 길. 나머지는 다 지워졌다.\n사진에도 그림자만 남았다.',art:[
  '...............','......KKK......','.....KGGGK.....','.....KG.KG.....','..KKKKKGKKKKK..','.KWWWWWWWWWWWK.','.KWRRRRRRRRRWK.','.KWWWWWWWWWWWK.','.KWKKKWWKKKKWK.','.KWKKKWWWWWWWK.','.KWKKKWWKKKWWK.','.KWWWWWWWWWWWK.','..KKKKKKKKKKK..','...............','...............']},
 {at:2,name:'알람 속 쪽지',hint:'첫 달리기를 마치고 알람을 열어 보자.',note:'「일요일 두 시에 꼭 놀아 주기.」\n내 글씨다. 누구랑 한 약속일까?',icon:0},
 {at:22,name:'솔이 물어 온 양말',hint:'양말 한 짝을 물고 간 솔을 찾아보자.',note:'발뒤꿈치에 단추 두 개. 눈이었구나.\n솔이 맨 앞줄에 앉아 꼬리를 든다.',art:[
  '....KKKKKKK....','....KRRRRRK....','....KWWWWWK....','....KRRRRRK....','....KWWWWWK....','....KWWWWWK....','....KWWWWWK....','....KWWWWWRK...','...KWWWWWRRK...','..KWWWWWWRRK...','.KRRWWWWWWK....','.KRRRWWWKK.....','.KRRRWKK.......','..KKKK.........','...............']},
 {at:47,name:'담 할머니의 귤',hint:'세탁소에서 담 할머니를 만나자.',note:'어릴 적 날 업으셨던 그 등에서\n늘 겨울 냄새가 났다. 귤 두 개와 비누.',art:[
  '...............','.........KKKK..','.......KKGGGK..','......KKGGKK...','....KKKKKKK....','..KKYYYYYYYKK..','.KYYWWYYYYYYYK.','.KYWYYYYYYYYYK.','KYYYYYYYYYYYYRK','KYYYYYYYYYYYYRK','KYYYYYYYYYYYRRK','.KYYYYYYYYYRRK.','.KKYYYYYYRRRKK.','...KKRRRRRKK...','.....KKKKK.....']},
 {at:69,name:'여울의 차표',hint:'막차를 타고 여울을 만나자.',note:'종점이 비어 있으면 내릴 수 없다.\n여울이 먼저 쓰는 쪽이 이긴댔다.',art:[
  '...............','...............','...............','.KKKKKKKKKKKKK.','KGGGGGGGGKWGGGK','KGWWWWGGGGWGWGK','KGWGGGGGGKWGGGK','.KGGGGGGGGWGWK.','KGWWWWWWGKWGGGK','KGGGGGGGGGWGWGK','KGGGGGGGGKWGGGK','.KKKKKKKKKKKKK.','...............','...............','...............']},
 {at:100,name:'일요일 두 시',hint:'마지막 모퉁이에서 기다리는 애를 찾아가자.',note:'나랑 한 약속은 자꾸 미뤄도 되는 줄 알았다.\n오늘은 내가 먼저 나와 기다렸다.',art:[
  '...............','...............','..KKKK...KKKK..','.KRRRRK.KRRRRK.','KRWWRRRKRRRRRRK','KRWRRRRRRRRRRRK','KRRRRRRRRRRRRRK','.KRRRRRRRRRRRK.','..KRRRRRRRRRK..','...KRRRRRRRK...','....KRRRRRK....','.....KRRRK.....','......KRK......','.......K.......','...............']}
];
// Use only the last completed scene. Entering or replaying a scene cannot
// move the bookmark, and old saves need no extra fields.
const bookmarks=[
 [0,'꿈속에서 내 얼굴을 찾아보자.'],
 [1,'두 시에 마지막 공연이 열린다. 목소리를 따라가자.'],
 [2,'약속을 적은 건 나다. 작은 손도장의 주인을 찾아보자.'],
 [5,'분실물 센터에 내가 먼저 와 있다니. 저 알람에 뭐가 들었지?'],
 [13,'미룬 약속은 길이 된다. 달려서 접힌 기억을 펴 보자.'],
 [16,'세탁소 앞 양말극장이 문을 닫는다. 양말을 물고 간 솔을 따라가자.'],
 [22,'솔은 내 맨 앞줄 손님이었다. 이 양말에 손을 넣어 볼까?'],
 [34,'커서도 매주 공연하겠다고 약속했다. 그때 신던 신발은 어디 있지?'],
 [39,'작은 신발 속에서 평생 입장권을 찾았다. 담 할머니는 극장을 기억하실까?'],
 [47,'극장을 접겠다는 건 그 꼬마다. 공연이 끝나기 전에 만나야 한다.'],
 [52,'막차에 탔다. 맨 뒷자리에서 전화가 울린다.'],
 [55,'열일곱 번이나 전화를 건 사람은 ‘나중에’. 남긴 말을 들어 보자.'],
 [62,'두 손에 양말을 낀 애가 혼자 공연하고 있다. 막차는 어디에 서지?'],
 [69,'빈 차표로는 내릴 수 없다. 여울과 먼저 목적지를 쓰는 내기를 했다.'],
 [80,'쓸데없는 짓도 참 재밌네. 차창에 그린 얼굴에 뭐가 빠졌더라?'],
 [84,'나를 기다리던 건 어린 나였다. 이번엔 어떤 대답을 해 줄까?'],
 [87,'여울은 풀빵집에 내린다. 내 차표엔 어디를 적을까?'],
 [92,'세탁소 앞 빨간 우산 아래, 내 작은 신발이 보인다.'],
 [96,'아이가 한 발 물러났다. 이번엔 내가 기다릴 차례다.'],
 [100,'다음 일요일 두 시에도 공연합니다. 맨 앞줄은 솔과 담 할머니 자리.']
];
function recap(count){
 for(let i=bookmarks.length-1;i>=0;i--)if(count>=bookmarks[i][0])return bookmarks[i][1];
 return bookmarks[0][1];
}
function unlocked(n){return entries.filter(item=>item.at<=n)}
function draw(c,item,x,y,size){
 const entry=entries[item];
 if(!entry.art)return root.MongyuWake.pixel(c,entry.icon,x,y,size,'#ff668a');
 const colors={K:'#110b22',R:'#ff6384',G:'#56e9ca',W:'#fff8d0',Y:'#ffb941'};
 root.MongyuWake.grid(c,entry.art,colors,x,y,size);
}
function mount(host){
 const $=id=>host.document.getElementById(id),list=$('wardrobeLooks');
 count=host.progress;
 $('shopOpen').textContent='주머니';
 $('wardrobeTitle').textContent='꿈 주머니';
 $('wardrobeClose').setAttribute('aria-label','주머니 닫기');
 list.setAttribute('aria-label','되찾은 물건');
 let selected=0;
 const buttons=entries.map((entry,i)=>{
  const button=host.document.createElement('button');
  button.id='keepsake'+i;
  const canvas=host.document.createElement('canvas');canvas.width=canvas.height=90;
  canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');
  draw(ctx,i,45,45,90);
  const label=host.document.createElement('span');
  button.append(canvas,label);list.append(button);
  button.onclick=()=>{selected=i;render()};
  return {button,canvas,label};
 });
 function render(){
  const owned=unlocked(count());
  selected=Math.min(selected,owned.length-1);
  $('wardrobeCount').textContent='길이 주운 것들';
  buttons.forEach(({button,canvas,label},i)=>{
   const locked=i>=owned.length;
   button.disabled=locked;canvas.hidden=locked;
   label.textContent=locked?'?':entries[i].name;
   button.setAttribute('aria-pressed',String(i===selected));
   button.setAttribute('aria-label',locked?entries[i].hint:entries[i].name);
  });
  $('wardrobeStatus').textContent=owned[selected].note;
  $('pocketHint').textContent=recap(count());
 }
 $('wardrobeClose').onclick=host.close;
 $('shopOpen').onclick=e=>{
  selected=unlocked(count()).length-1;render();host.open(e);$('wardrobeClose').focus();
 };
 return {render,view:()=>({collected:count(),items:unlocked(count()).map(e=>e.name)})};
}
const api={mount,recap,entries,draw,unlocked,progress:()=>count()};
root.MongyuKeepsakes=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);
