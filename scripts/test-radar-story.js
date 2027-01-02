const assert=require('node:assert/strict');
require('../radar-session');
require('../radar-focus');
require('../radar-story');
const {describe,verdict}=DGRadarStory;
const five=300000,base=Date.UTC(2027,0,1),end=base+102*five;
const bar=i=>({datetime:new Date(base+i*five).toISOString().slice(0,19),open:10,close:10,low:9.5,high:10.5});
const m=Array.from({length:102},(_,i)=>bar(i));
m[0].high=11;m[0].low=9;
m[98].high=12;
const frames={'5min':{series:m},'15min':{series:[bar(96),bar(99)]}};
const view={direction:-1,frame:'D1 und H4'};
const current=(report=null)=>{
  const p=DGRadarFocus.assess('BTCUSD',frames,report,end,[],{m5:true});
  p.story=describe(p,frames,report,end);
  return p;
};
const sell=current();
assert.equal(verdict(sell,view).tone,'sell');
assert.match(verdict(sell,view).status,/WARTEN/);
for(const bad of [{historical:true},{conflict:true},{direction:1},{opposed:true}]){
  assert.equal(verdict(sell,{...view,...bad}).tone,'wait');
}
m[96].low=9;
const done=current({end,levels:[{name:'Asia',upper:true,solo:'own',own:{level:11},peer:{level:15}}]});
assert.equal(done.story.spent,true);
assert.match(done.story.explanation,/vor dem Sweep/);
assert.match(done.story.events[0].text,/Low/);
assert.match(done.story.events[2].text,/ETHUSD/);
assert.match(verdict(done,view).status,/Ziel berührt/);
m[96].low=9.5;m[100].low=9;
assert.match(current().story.events[1].text,/Low/);
assert.doesNotMatch(current().story.explanation,/vor dem Sweep/);
m[98].high=10.5;m[100].low=8;
assert.equal(verdict(current(),{direction:1}).tone,'buy');
m.pop();
assert.equal(verdict(current(),view).tone,'wait');
console.log('PASS direction, no entry, target timing, divergence, missing data');
