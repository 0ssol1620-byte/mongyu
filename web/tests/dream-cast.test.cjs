'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {cast,rooms,pixels}=require('../src/night-cast.js');
const keepers=require('../src/dream-keepers.js');
const catalog=require('../src/restoration-catalog.js');
test('each resident belongs to a playable memory and has a distinct face and voice',()=>{
 assert.equal(rooms.length,100);
 assert.equal(cast.length,109);
 for(const key of ['name','quote'])assert.equal(new Set(cast.map(a=>a[key])).size,cast.length);
 assert.equal(new Set(rooms.flat()).size,cast.length);
 for(const {number} of catalog.slots){
  const list=rooms[number-1];
  assert.equal(list.length,number%10===0&&number<100?2:1);
  for(const a of list)assert.equal(a.slot,number);
 }
 const frames=new Set();
 for(const a of cast){
  const still=pixels(a,0);
  assert.ok(still.includes(3)&&still.includes(2));
  assert.notDeepEqual(still,pixels(a,2));
  frames.add(still.join(''));
 }
 assert.equal(frames.size,109);
});
test('every encounter has a keeper with an introduction and a reply',()=>{
 const bosses=catalog.slots.filter(s=>s.rule.type==='boss');
 assert.deepEqual(keepers.cast.map(k=>k.slot),bosses.map(b=>b.number));
 for(const {number} of bosses){
  const k=keepers.bySlot[number];assert.ok(k.name&&k.line&&k.reply);
  const calls=[];
  const c=new Proxy({},{get:(o,key)=>(...args)=>calls.push([key,...args])});
  keepers.cell(c,k,0,0,1);
  const rects=calls.filter(([key])=>key==='fillRect'||key==='strokeRect');
  assert.ok(rects.length>=2);
  for(const [,x,y,w,h] of rects)assert.ok(x>=0&&y>=0&&x+w<=16&&y+h<=16);
 }
});
