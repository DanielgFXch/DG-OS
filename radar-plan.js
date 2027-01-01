// Evidence for observation only. No sizing, order or entry permission.
(()=>{
  const minute=60000;
  const stamp=b=>Date.parse(b.datetime.replace(' ','T').replace(/Z?$/,'Z'));
  // Observational only. The final candle need not engulf its predecessor.
  function flip(bars,span,end,sweeps=[],zones=[]){
    const trio=bars.slice(-3);
    if(trio.length!==3||!trio.every((b,i)=>stamp(b)===end-(3-i)*span&&
      [b.open,b.high,b.low,b.close].every(Number.isFinite)&&
      b.low<=Math.min(b.open,b.close)&&b.high>=Math.max(b.open,b.close)))return null;
    const [a,b,c]=trio,dir=globalThis.candleDirection;
    const first=dir(a),last=dir(c);
    if(!first||!last||first!==dir(b)||last===first)return {found:false};
    const bull=last==='bullish',start=stamp(a),turn=stamp(c);
    const extreme=bull?Math.min(a.low,b.low):Math.max(a.high,b.high);
    const sweep=sweeps.find(s=>s.covered&&s.bull===bull&&s.crossedAt>=start&&s.crossedAt<turn&&
      s.at<=end&&(bull?extreme<s.level&&c.close>s.level:extreme>s.level&&c.close<s.level));
    const zone=zones.find(z=>z.bull===bull&&z.formed<=start&&trio.some(k=>k.low<=z.hi&&k.high>=z.lo));
    return {found:true,bull,end,extreme,move:Math.abs(a.open-extreme),sweep,zone,
      engulfing:globalThis.detectEngulfingCandles([b,c].map(k=>({...k,datetime:k.datetime.replace(/Z$/,'')}))).length>0};
  }
  // Last session completed before the first candle. Never use its future range.
  function sessionRange(bars,start){
    const hour=3600000,base=Math.floor(start/86400000)*86400000;
    const [from,to,name]=[[13,21,'New York'],[8,16,'London'],[0,8,'Asia'],[-11,-3,'New York']]
      .find(([,end])=>base+end*hour<=start);
    const slice=bars.filter(b=>stamp(b)>=base+from*hour&&stamp(b)<base+to*hour);
    if(slice.length!==96||slice.some((b,i)=>stamp(b)!==base+from*hour+i*300000))return null;
    const high=Math.max(...slice.map(b=>b.high)),low=Math.min(...slice.map(b=>b.low));
    return high>low?{high,low,name}:null;
  }
  // Display geometry only. The wider filter also shows large-bodied candles.
  function upperWick(bars,span,end){
    const c=bars.at(-1),prev=bars.at(-2);
    const valid=(b,t)=>b&&stamp(b)===t&&[b.open,b.close,b.high,b.low].every(Number.isFinite)&&
      b.low<=Math.min(b.open,b.close)&&b.high>=Math.max(b.open,b.close);
    if(!valid(c,end-span))return null;
    const range=c.high-c.low,body=Math.abs(c.close-c.open);
    const upper=c.high-Math.max(c.open,c.close),lower=Math.min(c.open,c.close)-c.low;
    if(!range||upper<=lower||upper<0.30*range)return {found:false};
    const rising=valid(prev,end-2*span)&&prev.close>prev.open&&c.high>prev.high;
    const star=!!(rising&&body>0&&upper>=2*body&&lower<=body&&globalThis.isRejectionCandle(c,'bearish'));
    return {found:true,star,upper,share:upper/range,body,end,high:c.high,low:c.low,close:c.close};
  }
  function m5Body(bars,at){
    const span=300000,end=Math.floor(at/span)*span;
    const pair=bars.slice(-2);
    if(pair.length!==2||!pair.every((b,i)=>stamp(b)===end-(2-i)*span&&
      [b.open,b.high,b.low,b.close].every(Number.isFinite)&&
      b.low<=Math.min(b.open,b.close)&&b.high>=Math.max(b.open,b.close)))return null;
    const [a,b]=pair,dir=globalThis.candleDirection;
    const direction=dir(b),bull=direction==='bullish';
    if(!direction||!dir(a)||dir(a)===direction)return {found:false};
    const full=globalThis.detectEngulfingCandles(pair.map(k=>({...k,datetime:k.datetime.replace(/Z$/,'')}))).length>0;
    const beyond=bull?b.close>a.high:b.close<a.low;
    const overlap=bull?b.open<a.open:b.open>a.open;
    if(!full&&!(beyond&&overlap))return {found:false};
    const body=Math.abs(b.close-b.open);
    return {found:true,direction,beyond,full,confirmed:full&&beyond,body,ratio:body/Math.abs(a.close-a.open),end};
  }
  // Three-hour display window, not a validity period for a trade.
  // Each origin remains independent when a later engulfing appears on the pullback.
  function bearishRanges(bars,end){
    const span=300000;
    const rows=bars.filter(b=>stamp(b)<end&&stamp(b)>=end-37*span);
    const ranges=[];
    if(!rows.length||stamp(rows.at(-1))!==end-span)return ranges;
    for(let i=1;i<rows.length;i++){
      const c=rows[i],pair=[rows[i-1],c],t=stamp(c)+span;
      const body=m5Body(pair,t);
      if(!body){ranges.length=0;continue}
      const wick=upperWick(pair,span,t);
      for(const r of ranges){
        if(r.broken)continue;
        if(c.close>r.high){r.broken=t;continue}
        if(!r.exit){
          if(c.close<r.low)r.exit=t;
          continue;
        }
        if(c.high<r.low||c.low>r.high){
          if(r.wicks.length&&c.close<r.low&&!r.below)r.below=t;
          continue;
        }
        if(!r.retest)r.retest=t;
        if(wick?.found&&Math.max(c.open,c.close)<=r.high){
          r.wicks.push(wick);
          r.below=null;
        }
        if(r.wicks.length&&c.close<r.low&&!r.below)r.below=t;
      }
      if(body.confirmed&&body.direction==='bearish'){
        ranges.push({end:t,low:c.low,high:c.high,wicks:[]});
      }
    }
    return ranges;
  }
  function wickHistory(bars,end){
    const span=300000,rows=bars.filter(b=>stamp(b)<end&&stamp(b)>=end-38*span);
    const groups=[];
    let group=null;
    if(!rows.length||stamp(rows.at(-1))!==end-span)return groups;
    for(let i=1;i<rows.length;i++){
      const pair=rows.slice(i-1,i+1),t=stamp(rows[i])+span;
      const body=m5Body(pair,t);
      if(!body){group=null;continue}
      if(t<=end-36*span)continue;
      const wick=upperWick(pair,span,t);
      if(group&&wick?.found&&rows[i].high>rows[i-1].high){
        if(!group.wicks.length)groups.push(group);
        group.wicks.push(wick);
      }
      if(body.confirmed&&body.direction==='bearish')group={end:t,wicks:[]};
    }
    return groups;
  }
  function plan({price,direction,levels,near,sweep,missing,historical,conflict,pattern,m5Confirmed=false,m15Checked,pairChecked,divergences=[]}){
    const mixed=divergences.some(l=>l.upper)&&divergences.some(l=>!l.upper);
    const against=divergences.some(l=>direction&&(l.upper?1:-1)===direction);
    const live=!historical&&!missing.includes('5min');
    const aligned=!!(direction&&sweep&&sweep.bull===(direction>0));
    const intact=aligned&&sweep.covered&&!sweep.lost&&(sweep.bull?price>sweep.level:price<sweep.level);
    const targets=levels.filter(l=>l.high===(direction>0)&&direction*(l.level-price)>0)
      .sort((a,b)=>Math.abs(a.level-price)-Math.abs(b.level-price));
    const target=live&&direction&&!conflict?targets[0]:null;
    const bounds=live&&!direction?[true,false].map(high=>levels.filter(l=>l.high===high&&(high?l.level>price:l.level<price))
      .sort((a,b)=>Math.abs(a.level-price)-Math.abs(b.level-price))[0]).filter(Boolean):[];
    const obstacle=target&&near.find(z=>z.bull!==(direction>0)&&z.dist<Math.abs(target.level-price)&&
      (direction>0?z.hi>=price:z.lo<=price));
    const candidate=direction&&near.find(z=>z.bull===(direction>0));
    const tests=[
      ['D1 / H4',direction?'Struktur vorhanden':'Richtung offen'],
      ['M5-Sweep',!live?'Ungeprüft':intact?'Rückkehr hält':aligned?'Rückkehr prüfen':'Passender Sweep fehlt'],
      ['Paarvergleich',!pairChecked?'M15-Vergleich ungeprüft':mixed?'Gegenläufig':against?'Gegenargument':divergences.length?'Einseitiger Sweep':'Keine bestätigte Divergenz'],
      ['H1 / H4',candidate?candidate.label+'-FVG · Relevanz prüfen':'Keine passende FVG belegt'],
      [m5Confirmed?'M5':'M15',!live||(!m5Confirmed&&!m15Checked)?'Ungeprüft':pattern&&intact?'Engulfing am POI':'Muster offen'],
      ['Ziel',target?target.label:'Kein offenes Ziel belegt'],
      ['Risiko / News','Manuell prüfen']
    ];
    return {target,bounds,obstacle,intact,mixed,against,aligned,tests,
      review:!!(live&&pairChecked&&(m5Confirmed||m15Checked)&&intact&&pattern&&target&&!missing.length&&!conflict&&!mixed&&!against)};
  }
  // Replay at the NY boundary first. Only then reveal subsequent M5 bars.
  function replay(bars,now){
    const day=86400000,hour=3600000,results=[];
    if(!bars.length)return results;
    for(let base=Math.floor(stamp(bars[0])/day)*day;base+13*hour<=now;base+=day){
      const start=base+13*hour,end=base+21*hour;
      const idea=DGRadarSession.session(bars,start);
      if(!idea||idea.both||idea.hit||idea.invalid)continue;
      const until=Math.min(end,Math.floor(now/(5*minute))*5*minute);
      const after=bars.filter(b=>stamp(b)>=start&&stamp(b)<until);
      if(after.length!==(until-start)/(5*minute)||after.some((b,i)=>stamp(b)!==start+i*5*minute))continue;
      const hit=after.find(b=>idea.sell?b.low<=idea.target:b.high>=idea.target);
      const lost=after.find(b=>idea.sell?b.close>=idea.level:b.close<=idea.level);
      const outcome=hit&&hit===lost?'Reihenfolge unklar':hit&&(!lost||stamp(hit)<stamp(lost))?'Ziel zuerst':lost?'Rückkehr verloren':until===end?'Offen bis NY-Ende':'NY läuft';
      results.push({date:new Date(base).toISOString().slice(0,10),side:idea.sell?'Sell':'Buy',level:idea.level,target:idea.target,outcome,hitAt:hit&&stamp(hit)+5*minute,lostAt:lost&&stamp(lost)+5*minute});
    }
    return results;
  }
  globalThis.DGRadarPlan={plan,replay,flip,sessionRange,m5Body,upperWick,wickHistory,bearishRanges};
})();
