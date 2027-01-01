// Replay captured public Kraken OHLC JSON files from the same observation.
const assert=require('node:assert/strict');
const fs=require('node:fs');
require('../radar-session');
const {session,risingLine,compare}=DGRadarSession;
function bars(file,key){
  const rows=JSON.parse(fs.readFileSync(file)).result[key];
  return rows.map(([t,o,h,l,c])=>({datetime:new Date(t*1000).toISOString().slice(0,19),open:+o,high:+h,low:+l,close:+c}));
}
const [five,quarter,other]=process.argv.slice(2);
const btc=bars(quarter,'XXBTZUSD'),eth=bars(other,'XETHZUSD'),m=bars(five,'XXBTZUSD');
const at=Date.parse(btc.at(-1).datetime+'Z');
const c=compare(btc,eth,at);
assert.ok(c&&Math.abs(c.r)<=1.0000001);
assert.equal(compare(btc,eth.slice(0,-2),at),null);
assert.equal(session(m.slice(0,-4),at),null);
assert.equal(risingLine(btc.slice(0,-2),at),null);
if(new Date(at).toISOString().startsWith('2027-01-01')&&at>=Date.parse('2027-01-01T17:00Z')){
  const open=Date.parse('2027-01-01T13:00Z');
  assert.equal(session(m,open).sell,true);
  assert.equal(session(m,open).hit,undefined);
  assert.equal(risingLine(btc,open).broken,undefined);
  assert.ok(session(m,at).hit>open);
  assert.ok(risingLine(btc,at).broken>open);
  assert.ok(c.back&&c.today>c.ny&&c.today<c.prior);
}
console.log('Session replay passed',c);
