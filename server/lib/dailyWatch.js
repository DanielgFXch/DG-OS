'use strict';
const MB = require('../../marketBrain');
const gate = require('../../trading-evidence-gate');
const M5=300000, H1=3600000;
const start=b=>Date.parse(String(b.datetime).replace(' ','T').replace(/Z?$/,'Z'));
const valid=b=>[b.high,b.low,b.close].every(Number.isFinite) && b.low<=b.close && b.high>=b.close;
const labels={prevDayLow:'Previous Daily Low',prevDayHigh:'Previous Daily High'};

// Observation only. No change to entry decisions. M5 close back inside is
// the explicit evidence used for the return, even for a single-bar wick.
function observe(frames,price,now) {
  const day=new Date(now).toISOString().slice(0,10);
  const daily=frames.daily?.series||[];
  const prev=daily.at(-2);
  const bars=(frames['5min']?.series||[]).filter(b=>b.datetime?.startsWith(day)&&start(b)+M5<=now);
  if(!Number.isFinite(price)||daily.at(-1)?.datetime!==day||!prev||prev.datetime>=day||
     !Number.isFinite(prev.low)||!Number.isFinite(prev.high)||prev.low>=prev.high||
     !bars.length||!bars.every(valid)||now-start(bars.at(-1))>2*M5) return null;
  const levels=MB.previousDayLiquidityFrom(daily).map(l=>{
    const low=l.type==='low';
    let crossed=false,returnedAt=null;
    for(const b of bars){
      if(low?b.low<l.price:b.high>l.price) crossed=true;
      if(crossed&&(low?b.close>l.price:b.close<l.price)){
        returnedAt=start(b)+M5;
        break;
      }
    }
    return {id:l.id,price:l.price,returnedAt,side:low?'bullish':'bearish'};
  });
  const hourly=frames['1h'];
  const cutoff=Math.min(now,new Date(hourly?.fetchedAt).getTime());
  const hours=(hourly?.series||[]).filter(b=>start(b)+H1<=cutoff);
  const zones=[],rejections=[];
  const last15=frames['15min']?.series?.filter(b=>valid(b)&&start(b)+3*M5<=now).at(-1);
  if(hours.length>=3&&now-start(hours.at(-1))<=2*H1&&hours.every(valid)){
    for(const z of MB.detectFairValueGaps(hours,'H1')){
      const formed=start(z.formedThroughCandle)+H1;

      const i=hours.indexOf(z.formedThroughCandle);
      if(i<2||start(hours[i-2])+3*H1!==formed||start(hours[i-1])+2*H1!==formed)continue;
      const bull=z.direction==='bullish';
      const filled=b=>bull?b.low<=z.priceLow:b.high>=z.priceHigh;
      if(hours.slice(i+1).some(filled)||bars.some(b=>start(b)>=formed&&filled(b))||
        (bull?price<=z.priceLow:price>=z.priceHigh))continue;
      // Describe only a completed return out of the gap, independent of PDH/PDL.
      if(last15 && start(last15)>=formed && now-start(last15)<6*M5 &&
         (bull ? last15.low<=z.priceHigh && last15.close>z.priceHigh && price>z.priceHigh
               : last15.high>=z.priceLow && last15.close<z.priceLow && price<z.priceLow)){
        rejections.push({id:'return-'+z.id+'-'+last15.datetime,side:z.direction,low:z.priceLow,high:z.priceHigh});
      }
      if(price<z.priceLow||price>z.priceHigh||!levels.some(l=>l.returnedAt&&l.side===z.direction))continue;
      zones.push({id:z.id,side:z.direction,low:z.priceLow,high:z.priceHigh});
    }
  }
  return {day,levels,zones,rejections};
}
function update(events,brain,frames,price,freshness,prior,now=Date.now()){
  // Generic classifier records the first break. Do not push it as a sweep.
  for(const e of events) if(/^LIQUIDITY_(SWEPT|REACTED)-prevDay(High|Low):/.test(e.dedupeKey||'')){
    e.skipZonePush=true;
    e.zoneHold='DAILY_RETURN_MONITOR';
  }
  if(!gate.assess({reachable:true,marketState:{symbol:'XAUUSD',freshness},brain,nowMs:now}).live||
    brain.status==='DATA_NOT_READY'||brain.report?.status==='DATA_NOT_READY')return prior;
  const obs=observe(frames,price,now);
  if(!obs)return prior;
  const sent=new Set(prior?.day===obs.day?prior.sent:[]);
  const fresh=[];
  for(const l of obs.levels){
    if(!l.returnedAt||sent.has(l.id))continue;
    sent.add(l.id);
    if(now-l.returnedAt<M5) fresh.push(l);
  }
  const zones=obs.zones.filter(z=>!sent.has(z.id));
  const returns=obs.rejections.filter(z=>!sent.has(z.id));
  if(fresh.length||zones.length||returns.length){
    const lines=['XAUUSD · '+MB.zurichTimeString(new Date(now))+' Zürich'];
    for(const l of obs.levels.filter(l=>l.returnedAt).sort((a,b)=>a.returnedAt-b.returnedAt)){
      lines.push(labels[l.id]+' '+MB.fmtPrice(l.price)+' gesweept · M5 zurück um '+MB.zurichTimeString(new Date(l.returnedAt)));
    }
    for(const z of returns){
      sent.add(z.id);
      lines.push('M15 schliesst '+(z.side==='bullish'?'über bullischem':'unter bärischem')+
        ' H1-FVG '+MB.fmtPrice(z.low)+' – '+MB.fmtPrice(z.high));
    }
    for(const z of zones){
      sent.add(z.id);
      lines.push('Kurs im '+(z.side==='bullish'?'bullischen':'bärischen')+' H1-FVG '+MB.fmtPrice(z.low)+' – '+MB.fmtPrice(z.high));
    }
    lines.push('Kurs '+MB.fmtPrice(price)+' · Kontextmeldung, keine Entry-Bestätigung');
    events.push({type:'DAILY_WATCH',symbol:'XAUUSD',category:'trading',source:'tradingBrainV1',
      at:new Date(now).toISOString(),price,zoneWatch:lines.join('\n'),zoneTypes:['LIQUIDITY_SWEPT'],
      dedupeKey:['DAILY_WATCH',obs.day,...fresh.map(l=>l.id),...zones.map(z=>z.id),...returns.map(z=>z.id)].join('|')});
  }
  return {day:obs.day,sent:[...sent]};
}
module.exports={observe,update};
