const test=require('node:test'),assert=require('node:assert/strict');
const {layout}=require('../src/title-city.js');
test('title art and controls have separate space in phone, tablet and desktop layouts',()=>{
 for(const [w,h] of [[320,568],[360,640],[390,844],[430,932],[375,540],[412,412],[568,320],[667,375],[812,375],[768,1024],[1024,768],[1440,900],[1920,1080]]){
  const {wide,x,y,r,menuX,menuY,menuWidth,button,gap,top,logo}=layout(w,h);
  assert.ok(menuY+button*2+gap*2+44<=h);
  assert.ok(top-logo*.42>0);
  assert.ok(menuX-menuWidth/2>=0&&menuX+menuWidth/2<=w);
  assert.ok(button>=44&&menuWidth>=3*44);
  assert.ok(x+1.34*r<w);
  if(wide){
   assert.ok(menuX+menuWidth/2<x-r);
   assert.ok(top+logo*.58+45<menuY);
  }else{
   assert.ok(y+18<menuY);
   assert.ok(top+logo*.58+34<y-r*1.85);
  }
 }
});
