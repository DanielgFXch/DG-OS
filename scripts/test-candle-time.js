const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
// V8 accepts date-only strings with a trailing Z. Reproduce WebKit's stricter parser.
class StrictDate extends Date{
  constructor(...args){
    if(/^\d{4}-\d{2}-\d{2}Z$/.test(args[0]))throw Error('Missing time before UTC designator');
    super(...args);
  }
}
const sandbox={Date:StrictDate,module:{exports:{}}};
vm.runInNewContext(fs.readFileSync(require.resolve('../marketBrain.js'),'utf8'),sandbox);
const {candleTimeToIso}=sandbox.module.exports;
assert.equal(candleTimeToIso('2027-01-01'),'2027-01-01T00:00:00.000Z');
assert.equal(candleTimeToIso('2027-01-01 15:05:00'),'2027-01-01T15:05:00.000Z');
assert.equal(candleTimeToIso('2027-01-01T15:05:00Z'),'2027-01-01T15:05:00.000Z');
assert.equal(candleTimeToIso('2027-01-01T16:05:00+01:00'),'2027-01-01T15:05:00.000Z');
assert.equal(candleTimeToIso(null),null);
assert.throws(()=>candleTimeToIso('invalid'));
console.log('PASS UTC daily and intraday timestamps');
