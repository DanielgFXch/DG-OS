const assert=require('node:assert/strict');
Object.assign(globalThis,require('../marketBrain'));
require('../radar-plan');
const {flip,sessionRange}=DGRadarPlan;
// Isolated OHLC test fixtures only.
const span=900000,end=3*span;
const bar=(i,open,close)=>({datetime:new Date(Math.round(i*span)).toISOString(),open,close,
  low:Math.min(open,close),high:Math.max(open,close)});
const bars=[bar(0,10,9),bar(1,9,7),bar(2,7,8)];
const s={level:7.5,bull:true,covered:true,crossedAt:span,at:end};
const check=(changes={})=>flip(bars,span,end,[{...s,...changes}]);
assert.equal(check().bull,true);
assert.equal(check().move,3);
assert.equal(check().engulfing,false);
assert.equal(check().sweep.level,s.level);
for(const change of [{bull:false},{at:end+1},{crossedAt:-1},{crossedAt:2*span},{covered:false},{level:8}]){
  assert.equal(check(change).sweep,undefined);
}
const sell=flip([bar(0,6,7),bar(1,7,8),bar(2,8,6)],span,end);
assert.ok(sell.found&&!sell.bull&&sell.engulfing);
assert.equal(flip([...bars.slice(0,2),bar(2,7,7)],span,end).found,false);
assert.equal(flip(bars,span,end+span),null);
assert.equal(flip([bars[0],bars[0],bars[2]],span,end),null);
const m=Array.from({length:96},(_,i)=>bar(i/3,6,7));
assert.equal(sessionRange(m,8*3600000).name,'Asia');
assert.equal(sessionRange(m,8*3600000-1),null);
assert.equal(sessionRange(m.slice(1),8*3600000),null);
console.log('PASS Flip Candle, sweep timing, session coverage');
