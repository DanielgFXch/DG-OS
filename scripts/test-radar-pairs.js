// Verify the checked-in market observations and isolated decision branches.
const assert=require('node:assert/strict');
require('../radar-session');
const {partner,daily,interpret,metrics}=DGRadarSession;
const data=require('../data/radar-reference.json');
for(const [a,b] of [['BTCUSD','ETHUSD'],['XAUUSD','XAGUSD'],['EURUSD','GBPUSD'],['NAS100','SP500']]){
  assert.equal(partner(a),b);
  assert.equal(partner(b),a);
  if(a==='BTCUSD')continue;
  const left=daily(a,data,Date.now()),right=daily(b,data,Date.now());
  assert.ok(left&&right&&Math.abs(left.r)<=1);
  assert.equal(left.r,right.r);
  assert.equal(left.own,right.peer);
  assert.equal(left.peer,right.own);
  assert.equal(left.count,a==='NAS100'?19:20);
  assert.notEqual(interpret(left,1),'support');
}
assert.equal(partner('DXY'),undefined);
assert.equal(daily('NAS100',{...data,SP500:{...data.SP500,dates:data.SP500.dates.slice(1)}},Date.now()),null);
assert.equal(daily('XAUUSD',{usdRates:data.usdRates.slice(-20)},Date.now()),null);
assert.equal(daily('XAGUSD',data,0),null);
assert.equal(metrics([],[]),null);
assert.equal(interpret(null,1),'missing');
for(const side of [1,-1]){
  const both={r:1,own:side,peer:side};
  assert.equal(interpret(both,side),'support');
  assert.equal(interpret(both,-side),'opposition');
  assert.equal(interpret(both,0),'aligned');
  assert.equal(interpret({...both,peer:-side},side),'divergence');
  assert.equal(interpret({...both,reaction:{side:-side}},side),'mixed');
  assert.equal(interpret({...both,peer:0},side),'flat');
  for(const r of [0,-1])assert.equal(interpret({...both,r},side),'inactive');
}
console.log('PASS: four symmetric market pairs, matched dates, gaps, polarity and divergence');

const {levelState,indexPairs}=DGRadarSession;
const at=Date.parse(data.NAS100.datetime+'T21:00:00Z');
const report=indexPairs('NAS100',data,at);
assert.equal(report.levels.length,2);
assert.deepEqual(report.levels.map(l=>l.own),indexPairs('SP500',data,at).levels.map(l=>l.peer));
assert.equal(indexPairs('SP500',data,at-1),null);
assert.equal(indexPairs('SP500',{...data,NAS100:{...data.NAS100,prior:null}},at),null);
// Boundaries using actual market bars, including equality and no return.
for(const upper of [true,false]){
  const bar=data.NAS100,edge=upper?bar.high:bar.low;
  assert.equal(levelState(edge,[bar],upper).state,'touch');
  assert.equal(levelState(bar.close,[bar],upper).state,'broken');
}
console.log('PASS: prior US session and exact touches');
