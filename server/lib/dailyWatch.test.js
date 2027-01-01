'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {observe,update}=require('./dailyWatch');
const {formatEventForTelegram}=require('./telegramEventFormatter');
const now=Date.parse('2026-12-31T16:05:03Z');
const brain={report:{},decision:{}};
const live={websocketStatus:'streaming',isPriceLive:true,lastPriceUpdate:new Date(now).toISOString()};
function frames(){
  const bar=(time,low,high,close)=>({datetime:'2026-12-31 '+time+':00',low,high,close,open:close});
  return {daily:{series:[{datetime:'2026-12-30',low:3513.82691,high:3571.93885},{datetime:'2026-12-31'}]},
    '1h':{fetchedAt:now,series:[bar('12:00',3551,3558.8206,3553),bar('13:00',3551,3573,3570),
      bar('14:00',3569.26152,3591,3573),bar('15:00',3571,3594,3571)]},
    '5min':{series:[bar('01:00',3509,3524,3509),bar('01:05',3509,3520,3516),
      bar('03:40',3568,3577,3569),bar('16:00',3567,3572,3568)]}};
}
test('both returns and open H1 gap in one contextual message, once across restart',()=>{
  const events=[],data=frames();
  const state=update(events,brain,data,3568,live,null,now);
  assert.equal(events.length,1);
  assert.match(formatEventForTelegram(events[0]),/Previous Daily Low 3513.83.*\nPrevious Daily High 3571.94.*\nKurs im bullischen H1-FVG .*3558.82.*3569.26/);
  update(events,brain,data,3568,live,JSON.parse(JSON.stringify(state)),now);
  assert.equal(events.length,1);
});
test('a break alone, exact touch or wrong-side sweep cannot make a BUY watch',()=>{
  const data=frames();
  data['5min'].series=[{datetime:'2026-12-31 16:00:00',low:3509,high:3515,close:3510}];
  assert.equal(observe(data,3568,now).zones.length,0);
  data['5min'].series[0].low=3513.82691;
  data['5min'].series[0].close=3515;
  assert.equal(observe(data,3568,now).levels.some(l=>l.returnedAt),false);
});
test('fresh return alone can notify without a zone',()=>{
  const events=[],data=frames();
  data['5min'].series= data['5min'].series.slice(-1);
  data['5min'].series[0].low=3509;
  update(events,brain,data,3570,live,null,now);
  assert.match(events[0].zoneWatch,/Previous Daily Low/);
  assert.doesNotMatch(events[0].zoneWatch,/FVG/);
});
test('stale price, stale daily and filled FVG produce no watch',()=>{
  const data=frames(),events=[];
  update(events,brain,data,3568,{},null,now);
  assert.equal(events.length,0);
  data['5min'].series.at(-1).low=3557;
  assert.equal(observe(data,3568,now).zones.length,0);
  data.daily.series.pop();
  assert.equal(observe(data,3568,now),null);
});
test('bearish mirror uses high return and SELL zone',()=>{
  const data=frames();
  for(const id of ['1h','5min'])for(const b of data[id].series){
    [b.low,b.high,b.close,b.open]=[7100-b.high,7100-b.low,7100-b.close,7100-b.open];
  }
  const events=[];
  update(events,brain,data,3532,live,null,now);
  assert.match(events[0].zoneWatch,/Kurs im bärischen H1-FVG/);
});
test('30 Dec: bearish return without PDH plus bullish zone with earlier PDL is not a BUY',()=>{
  const at=Date.parse('2026-12-30T07:15:00Z');
  const bar=(date,low,high,close)=>({datetime:'2026-12-'+date+':00',low,high,close,open:close});
  const data={daily:{series:[{datetime:'2026-12-29',low:3537.44,high:3623.32},{datetime:'2026-12-30'}]},
    '1h':{fetchedAt:at,series:[bar('29 14:00',3574.36,3580,3577),bar('29 15:00',3564,3579,3566),
    bar('29 16:00',3559,3566.84,3560),bar('30 04:00',3547,3555.43,3555),
    bar('30 05:00',3553,3567.73,3566),bar('30 06:00',3564.68,3571.94,3567.78)]},
    '5min':{series:[bar('30 01:15',3534,3540,3539),bar('30 07:05',3564.43,3566.38,3564.76),bar('30 07:10',3564.30,3566.72,3564.53)]},
    '15min':{series:[bar('30 07:00',3564.30,3568,3564.53)]}};
  const events=[];
  update(events,brain,data,3564.53,{...live,lastPriceUpdate:new Date(at).toISOString()},null,at);
  assert.match(events[0].zoneWatch,/unter bärischem H1-FVG 3566.84/);
  assert.match(events[0].zoneWatch,/bullischen H1-FVG 3555.43/);
  assert.doesNotMatch(events[0].zoneWatch,/BUY|SELL|Previous Daily High/);
  assert.equal(observe(data,3564.53,at-1).rejections.length,0);
});
