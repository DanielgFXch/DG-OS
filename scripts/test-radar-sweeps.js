const assert=require('node:assert/strict');
require('../radar-sweeps');
const {read,windowFor}=DGRadarSweeps;
const start=Date.UTC(2027,0,2),step=300000,now=start+102*step;
const series=Array.from({length:102},(_,i)=>({
  datetime:new Date(start+i*step).toISOString(),open:10,high:11,low:9,close:10
}));
const get=(rows=series)=>read({'5min':{series:rows}},now,5);
assert.equal(get().high.state,'touch');
series[96].high=12;
series[97].high=12;series[97].close=12;
assert.equal(get().high.state,'again');
assert.deepEqual(get().high.events.map(e=>e.kind),['sweep','lost','again']);
series[99].low=8;
assert.equal(get().low.state,'sweep');
assert.equal(get(series.slice(1)),null);
assert.equal(get(series.filter((_,i)=>i!==98)),null);
assert.equal(get(series.slice(0,-1)),null);
assert.equal(get([...series,{...series[100],datetime:new Date(now).toISOString(),close:12,high:12}]).high.state,'again');
const opt={zone:'Europe/Zurich',from:'00:00',to:'08:00'};
assert.deepEqual(windowFor(now,opt),{from:start-3600000,to:start+7*3600000});
const summer=Date.UTC(2027,6,1);
assert.equal(windowFor(summer+12*3600000,opt).from,summer-7200000);
assert.equal(windowFor(now,{...opt,from:'08:00'}),null);
assert.equal(windowFor(now,{...opt,from:'23:00',zone:'UTC'}).from,start-3600000);
console.log('PASS closed sweeps, lost/returned, gaps, overnight, Swiss time');
