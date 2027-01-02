const assert=require('node:assert/strict');
Object.assign(globalThis,require('../marketBrain'));
require('../radar-session');
require('../radar-plan');
require('../radar-focus');
require('../radar-patterns');
require('../radar-feeds');
const friday=Date.UTC(2026,2,6,14,30),monday=Date.UTC(2026,2,9,13,30),step=300000;
function session(t,n){
  return Array.from({length:n},(_,i)=>({datetime:new Date(t+i*step).toISOString().slice(0,19),open:10,close:10,high:11,low:9}));
}
const past=session(friday,78),today=session(monday,6),end=monday+6*step;
today.forEach(b=>{b.low=9.2;b.high=10.8});
today[0].high=12;
Object.assign(today[4],{open:10,close:10.4,low:9.8});
Object.assign(today[5],{open:10.5,close:9.4});
function check(bars,on=true){
  const frames={'5min':{series:bars},'15min':DGRadarFeeds.aggregate(bars,15)},signals=[];
  const prefs={m5:on};
  DGRadarPatterns(prefs,frames,end,signals);
  return DGRadarFocus.assess('NAS100',frames,null,end,signals,prefs);
}
const bars=past.concat(today);
assert.equal(check(bars).rank,0);
assert.match(check(bars).tag,/US-Vortag/);
assert.notEqual(check(bars,false).rank,0);
assert.notEqual(check(bars.slice(1)).rank,0);
assert.notEqual(check(bars.filter((_,i)=>i!==79)).rank,0);
assert.notEqual(check(bars.slice(0,-1)).rank,0);
console.log('PASS cash sessions, US DST, missing bars, disabled engulfing');
