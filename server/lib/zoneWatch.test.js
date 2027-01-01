'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { prepare, closedConfirmations } = require('./zoneWatch');
const { formatEventForTelegram } = require('./telegramEventFormatter');
const { classifyTradingBrainEvents, buildActiveSetup } = require('../../events');
const { MarketState } = require('../marketState');
const now = Date.parse('2026-12-10T12:02:00Z');
const live = { websocketStatus:'streaming', isPriceLive:true, lastPriceUpdate:new Date(now).toISOString() };
function frames() {
  return Object.fromEntries(Object.entries({'5min':5,'15min':15,'1h':60,'4h':240}).map(([id,min]) =>
    [id,{ fetchedAt:new Date(now), series:[{datetime:new Date(now-(min+2)*60000).toISOString().slice(0,19)}] }]));
}
function sample(side='BUY') {
  const buy = side==='BUY', direction = buy?'bullish':'bearish';
  return { symbol:'XAUUSD', report:{}, liquidity:[
    {id:'asiaLow',type:'low',price:2345,status:'sweeped',relevance:{tier:'high'}},
    {id:'nyHigh',type:'high',price:2360,status:'sweeped',relevance:{tier:'high'}},
    {id:'londonHigh',type:'high',price:2362,status:'touched',relevance:{tier:'high'}}],
    decision:{status:'WATCH_'+side,direction,primaryPoi:{id:'test',direction,type:'fvg',timeframe:'1H',priceLow:2346,priceHigh:2349},
      confirmation:{status:'NO_CONFIRMATION'},confirmation5m:{status:'NO_CONFIRMATION'},reasons:['Test'] }};
}
function classify(brain,prev={entryStatus:'WAIT'},data=frames(),feed=live) {
  const {events}=classifyTradingBrainEvents(prev,brain,2350,now);
  prepare(events,brain,data,feed,now);
  return events;
}
for(const side of ['BUY','SELL']) test(side+' uses matching swept levels only',()=>{
  const msg=classify(sample(side)).map(formatEventForTelegram).find(Boolean);
  assert.match(msg,new RegExp(side+'-Zone'));
  assert.match(msg,/1H FVG.*2346.*2349/);
  assert.match(msg,side==='BUY'?/Asia Low/:/New York High/);
  assert.doesNotMatch(msg,side==='BUY'?/New York High/:/Asia Low/);
  assert.doesNotMatch(msg,/London High/);
});
test('M5 alone cannot change the M15 decision',()=>{
  const b=sample(), prev={entryStatus:b.decision.status,activeSetup:buildActiveSetup(b.decision,null,2350)};
  b.decision.confirmation5m={status:'ENGULFING_CONFIRMED'};
  const msg=classify(b,prev).map(formatEventForTelegram).find(Boolean);
  assert.match(msg,/M5 .*Engulfing bestätigt/);
  assert.match(msg,/M15 .*offen/);
  assert.doesNotMatch(msg,/manuell prüfen/);
});
test('same transition batch sends once and preserves individual events',()=>{
  const b=sample(), prev={entryStatus:b.decision.status,activeSetup:buildActiveSetup(b.decision,null,2350)};
  b.decision.status='BUY_READY';
  b.decision.confirmation={status:'STRUCTURE_CONFIRMED'};
  b.decision.confirmation5m={status:'ENGULFING_CONFIRMED'};
  const events=classify(b,prev);
  assert.ok(events.length>=3);
  const messages=events.map(formatEventForTelegram).filter(Boolean);
  assert.equal(messages.length,1);
  assert.match(messages[0],/M15 .*Struktur bestätigt/);
});
test('old price and disconnected streams suppress alerts',()=>{
  for(const f of [{...live,websocketStatus:'offline'},{...live,lastPriceUpdate:new Date(now-21000).toISOString()}])
    assert.equal(classify(sample(),undefined,frames(),f).map(formatEventForTelegram).filter(Boolean).length,0);
});
test('missing or stale candle data blocks each zone push',()=>{
  for(const id of Object.keys(frames())){
    const data=frames(); data[id].series[0].datetime='2026-12-08 01:00:00';
    assert.equal(classify(sample(),undefined,data)[0].zoneHold,'STALE_'+id);
    delete data[id];
    assert.equal(classify(sample(),undefined,data)[0].skipZonePush,true);
  }
});
test('partial M5 and M15 bars never mature out of cache',()=>{
  const data=frames();
  for(const id of ['5min','15min']) data[id].series.push({datetime:'2026-12-10 12:00:00'});
  const result=closedConfirmations(data,now+3600000);
  for(const id of ['5min','15min']){
    assert.equal(result[id].series.length,1);
    assert.equal(data[id].series.length,2);
  }
});
test('invalid zone and incomplete HTF never become watches',()=>{
  const b=sample(); b.report.status='DATA_NOT_READY';
  assert.equal(classify(b)[0].skipZonePush,true);
  b.report={}; b.decision.primaryPoi.priceLow=NaN;
  assert.equal(classify(b)[0].skipZonePush,true);
});
test('cold start remains silent, unrelated event delivery preserved',()=>{
  assert.deepEqual(classify(sample(),null),[]);
  const event={type:'ASIA_LOW_SWEPT',category:'trading'};
  prepare([event],sample(),{},null,now);
  assert.match(formatEventForTelegram(event),/Asia Session Low/);
  const state=new MarketState({});
  state._recomputeTradingBrain();
  assert.equal(state.tradingBrain.status,'DATA_NOT_READY');
});

test('app logs a combined M5 event once, skips expired alerts and leaves Telegram to the server',async()=>{
  const vm=require('node:vm');
  const source=require('node:fs').readFileSync(require.resolve('../../app.js'),'utf8');
  const body=source.slice(source.indexOf('const ALERT_CATEGORY_TYPES='),source.indexOf("$('tgSave').addEventListener"));
  const seen=new Map(), messages=[], sent=[];
  const event={source:'tradingBrainV1',type:'BUY_READY',zoneTypes:['BUY_READY','5M_ENGULFING_CONFIRMED'],
    zoneWatch:'XAUUSD · BUY-Zone',dedupeKey:'current',at:new Date().toISOString(),serverTelegram:true};
  const events=[event,{...event,at:new Date(Date.now()-90000).toISOString(),dedupeKey:'old'}];
  const ctx={marketServerUrl:'https://test.invalid',marketServerReachable:true,
    $:id=>({checked:id==='alertConfirmation',addEventListener(){}}),
    localStorage:{getItem:k=>seen.get(k)??null,setItem:(k,v)=>seen.set(k,v)},
    fetch:async()=>({ok:true,json:async()=>({events})}),
    assistantLogMessage:(_,text)=>messages.push(text),assistantSpeak(){},
    tg:{token:'test',chatId:'test'},sendTelegramMessage:async()=>sent.push(1)};
  vm.runInNewContext(body,ctx);
  await ctx.pollAndSendEventAlerts();
  await ctx.pollAndSendEventAlerts();
  assert.deepEqual(messages,['JARVIS · '+event.zoneWatch]);
  assert.equal(sent.length,0);
  events[0]={...event,dedupeKey:'browser',serverTelegram:false};
  await ctx.pollAndSendEventAlerts();
  assert.equal(sent.length,1);
});
