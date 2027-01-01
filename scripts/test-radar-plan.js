const assert=require('node:assert/strict');
require('../radar-session');
require('../radar-plan');
const {plan,replay}=DGRadarPlan;
const ref=require('../data/radar-reference.json').NAS100;
const upper={label:'High',high:true,level:ref.high},lower={label:'Low',high:false,level:ref.low};
const inputs={price:(ref.low+ref.high)/2,direction:1,levels:[upper,lower],near:[],sweep:{level:ref.low,bull:true,covered:true},missing:[],m15Checked:true,pairChecked:true};
assert.equal(plan(inputs).target,upper);
assert.equal(plan({...inputs,direction:-1}).target,lower);
assert.deepEqual(plan({...inputs,direction:0}).bounds,[upper,lower]);
assert.equal(plan({...inputs,price:upper.level}).target,undefined);
assert.equal(plan({...inputs,historical:true}).target,null);
assert.equal(plan({...inputs,missing:['5min']}).target,null);
assert.equal(plan({...inputs,missing:['daily']}).target,upper);
assert.equal(plan({...inputs,sweep:{...inputs.sweep,lost:true}}).intact,false);
assert.equal(plan({...inputs,divergences:[{upper:true},{upper:false}]}).mixed,true);
assert.equal(plan({...inputs,pattern:true}).review,true);
for(const gate of [{pairChecked:false},{m15Checked:false},{historical:true},{levels:[]},{conflict:true},{missing:['daily']},{divergences:[{upper:true}]},{sweep:null}]){
  assert.equal(plan({...inputs,pattern:true,...gate}).review,false);
}
assert.deepEqual(replay([],Date.now()),[]);
// Optional Kraken BTC/USD M5 capture covering 2027-01-01 UTC.
if(process.argv[2]){
  const values=JSON.parse(require('node:fs').readFileSync(process.argv[2])).result.XXBTZUSD;
  const bars=values.map(([t,o,h,l,c])=>({datetime:new Date(t*1000).toISOString().slice(0,19),high:+h,low:+l,close:+c}));
  const at=t=>replay(bars,Date.parse('2027-01-01T'+t+'Z')).find(r=>r.date==='2027-01-01');
  assert.equal(at('12:55'),undefined);
  assert.equal(at('13:00').outcome,'NY läuft');
  assert.equal(at('13:05').lostAt,undefined);
  assert.equal(at('13:10').lostAt,Date.parse('2027-01-01T13:10Z'));
  assert.equal(at('14:30').hitAt,undefined);
  assert.equal(at('14:35').hitAt,Date.parse('2027-01-01T14:35Z'));
  assert.equal(at('14:35').outcome,'Rückkehr verloren');
  const gap=bars.filter(b=>b.datetime!=='2027-01-01T13:15:00');
  assert.ok(!replay(gap,Date.parse('2027-01-01T14:35Z')).some(r=>r.date==='2027-01-01'));
}
console.log('PASS: targets, structural conflicts, expired sweeps, session replay');

Object.assign(globalThis,require('../marketBrain'));
const {m5Body}=DGRadarPlan;
// Isolated geometry fixtures only. A close on the wick is not beyond it.
const first={datetime:'2025-01-01 00:00:00',open:10,close:12,low:9,high:13};
const end=Date.parse('2025-01-01T00:10Z');
const second={datetime:'2025-01-01 00:05:00',open:12,close:6,low:5,high:12};
const measure=(patch={})=>m5Body([first,{...second,...patch}],end);
assert.equal(measure().ratio,3);
assert.equal(measure().confirmed,true);
assert.equal(measure({close:9}).confirmed,false);
assert.equal(measure({open:11}).confirmed,false);
assert.equal(measure({open:6}).found,false);
assert.equal(measure({datetime:first.datetime}),null);
assert.equal(m5Body([first,second],end-1),null);
assert.equal(m5Body([{...first,open:12,close:10},{...second,open:10,close:16,high:16}],end).confirmed,true);
assert.equal(plan({...inputs,pattern:true,m5Confirmed:true,m15Checked:false}).review,true);
assert.equal(plan({...inputs,pattern:true,m5Confirmed:true,historical:true}).review,false);
console.log('PASS M5 body strength and independent confirmation');
const {upperWick,wickHistory}=DGRadarPlan;
const step=300000;
const third={datetime:'2025-01-01 00:10:00',open:6,low:6,close:10,high:11};
const star={datetime:'2025-01-01 00:15:00',open:10,low:9,high:16,close:11};
const wick=patch=>upperWick([third,{...star,...patch}],step,end+2*step);
assert.equal(wick().star,true);
assert.equal(wick({open:11,close:10}).star,true);
assert.equal(wick({high:11}).found,false);
assert.equal(wick({open:9,close:13}).star,false);
assert.equal(wick({open:9,close:13}).found,true);
assert.equal(wick({open:11}).star,false);
assert.equal(wick({high:10}),null);
const sequence=[first,second,third,star];
assert.equal(wickHistory(sequence,end+2*step)[0].wicks[0].star,true);
assert.deepEqual(wickHistory(sequence,end+step),[]);
assert.deepEqual(wickHistory([first,second,star],end+2*step),[]);
console.log('PASS upper wicks, shooting stars and M5 sequence');
