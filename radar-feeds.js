(() => {
  'use strict';
  const iso=t=>new Date(t).toISOString(), stamp=b=>Date.parse(b.datetime.length===10?b.datetime+'T00:00:00Z':b.datetime.replace(' ','T').replace(/Z?$/,'Z'));
  const periods={'5min':5,'15min':15,'1h':60,'4h':240,daily:1440};
  function pack(symbol,frames,quote,now){
    const day=iso(now).slice(0,10),base=Date.parse(day+'T00:00:00Z');
    const week=base-((new Date(base).getUTCDay()+6)%7)*86400000;
    const daily=frames.daily?.series||[], weeks=new Map(), sessions={};
    for(const b of daily){
      const date=stamp(b), key=iso(date-((new Date(date).getUTCDay()+6)%7)*86400000).slice(0,10);
      const w=weeks.get(key)||{datetime:key,high:-Infinity,low:Infinity};
      weeks.set(key,{...w,high:Math.max(w.high,b.high),low:Math.min(w.low,b.low),close:b.close});
    }
    for(const [id,start,end] of [['asia',0,8],['london',8,16],['ny',13,21]]){
      for(let i=0;i<6;i++){
        const midnight=base-i*86400000;
        const bars=(frames['1h']?.series||[]).filter(b=>stamp(b)>=midnight+start*3600000&&stamp(b)<midnight+end*3600000);
        if(bars.length===end-start){
          sessions[id]={date:iso(midnight).slice(0,10),high:Math.max(...bars.map(b=>b.high)),low:Math.min(...bars.map(b=>b.low))};break;
        }
      }
    }
    const candlesByTimeframe={...frames,weekly:frames.weekly||{series:[...weeks.values()]}};
    const missing=Object.entries(periods).filter(([id,min])=>{
      const b=frames[id]?.series?.at(-1),dur=min*60000;
      return !b||stamp(b)+dur!==Math.floor(now/dur)*dur;
    }).map(([id])=>id);
    const age=now-Date.parse(quote?.at);
    const live=quote?.symbol===symbol&&quote.price>0&&Number.isFinite(quote.price)&&age>=-5000&&age<20000;
    const candidates=Object.entries(periods).map(([id,min])=>{
      const b=frames[id]?.series?.at(-1);
      return b&&{close:b.close,end:stamp(b)+min*60000,label:({5:'M5',15:'M15',60:'H1',240:'H4',1440:'D1'})[min]};
    }).filter(b=>b&&b.end<=now&&Number.isFinite(b.close));
    const bar=candidates.sort((a,b)=>b.end-a.end)[0];
    if(!bar)return null;
    const at=live?Date.parse(quote.at):bar.end;
    return {symbol,price:live?quote.price:bar.close,barDate:day,weekBarDate:iso(week).slice(0,10),
      candlesByTimeframe,sessions,updatedAt:iso(at),live,missing,interval:bar.label,provider:['BTCUSD','ETHUSD'].includes(symbol)?'Kraken':'Twelve Data'};
  }
  // Switching from a market to its partner reuses the same closed M15 bars.
  const quarterCache=new Map(),fiveCache=new Map();
    const symbols={BTCUSD:['XBTUSD','XXBTZUSD','BTCUSD'],ETHUSD:['ETHUSD','XETHZUSD'],EURUSD:['EURUSD','ZEURZUSD'],GBPUSD:['GBPUSD','ZGBPZUSD']};
  function parseKraken(body,source,id,min,now){
      const duration=min*60000;
      const rows=source.map(k=>body.result?.[k]).find(Array.isArray);
      if(body.error?.length||!Array.isArray(rows))throw Error('API-Antwort ungültig');
      const series=[];
      for(const [sec,o,h,l,c] of rows){
        const t=Number(sec)*1000;
        if(!Number.isFinite(t)||t%duration!==0||t+duration>now)continue;
        const open=+o,high=+h,low=+l,close=+c;
        if(![open,high,low,close].every(x=>Number.isFinite(x)&&x>0)||low>Math.min(open,close)||high<Math.max(open,close))continue;
        series.push({datetime:iso(t).slice(0,id==='daily'?10:19).replace('T',' '),open,high,low,close});
      }
      if(series.length<3||series.some((b,i)=>i&&stamp(b)<=stamp(series[i-1])))throw Error("Kerzen fehlen");
      return series;
  }
  async function quarters(symbol,now,min=15){
    const cache=min===5?fiveCache:quarterCache,dur=min*60000;
    const source=symbols[symbol],key=source[0],end=Math.floor(now/dur)*dur;
    const cached=cache.get(key);
    if(cached&&stamp(cached.series.at(-1))+dur===end)return cached.series;
    const r=await fetch('https://api.kraken.com/0/public/OHLC?pair='+key+'&interval='+min,
      {cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)});
    if(!r.ok)throw Error('Kraken M'+min);
    const series=parseKraken(await r.json(),source,min+'min',min,now).slice(min===5?-600:-200);
    if(stamp(series.at(-1))+dur!==end)throw Error('M'+min+' verzögert');
    cache.set(key,{series});
    return series;
  }
  function kraken(notify=()=>{},symbol='BTCUSD'){
    const keys=symbols[symbol];
    if(!keys)throw Error('Unbekannter Markt');
    const pair=symbol.slice(0,-3)+'/USD';
    const peer=symbols[globalThis.DGRadarSession?.partner(symbol)];
    const errors={};
    const frames={},lastTry={},control=new AbortController();
    let socket,quote,stopped=false,next=0,lastMessage=0,backoff=2000;
    function connect(){
      lastMessage=Date.now();
      const s=socket=new WebSocket('wss://ws.kraken.com/v2');
      s.onopen=()=>{if(socket===s)s.send(JSON.stringify({method:'subscribe',params:{channel:'trade',symbol:[pair],snapshot:true}}))};
      s.onmessage=({data})=>{
        if(stopped||socket!==s)return;
        lastMessage=Date.now();
        try{
          const msg=JSON.parse(data);
          if(msg.channel!=='trade'||!['snapshot','update'].includes(msg.type))return;
          for(const x of msg.data){
            const t=Date.parse(x.timestamp);
            if(x.symbol!==pair||!Number.isFinite(t)||t>Date.now()+5000||t<=(quote?.time||0)||!Number.isFinite(x.price)||x.price<=0)continue;
            quote={symbol,price:x.price,at:iso(t),time:t};backoff=2000;if(!frames["5min"])notify();
          }
        }catch{}
      };
      s.onclose=()=>{if(socket===s){socket=null;if(!quote?.polled)quote=null;next=Date.now()+backoff;backoff=Math.min(60000,backoff*2)}};
    }
    // Public trades carry exchange timestamps. Never re-date a cached trade.
    let nextTrade=0;
    async function fallback(now){
      if(now<nextTrade||quote&&!quote.polled&&now-quote.time<15000)return;
      nextTrade=now+15000;
      try{
        const r=await fetch('https://api.kraken.com/0/public/Trades?pair='+keys[0]+'&count=1',
          {cache:'no-store',credentials:'omit',signal:AbortSignal.any([control.signal,AbortSignal.timeout(10000)])});
        if(!r.ok)return;
        const body=await r.json();
        const row=keys.map(k=>body.result?.[k]).find(Array.isArray)?.at(-1);
        if(stopped||body.error?.length||!row)return;
        const price=Number(row[0]),time=Math.floor(Number(row[2])*1000);
        if(!(price>0&&Number.isFinite(price)&&time>(quote?.time||0)&&time<=Date.now()+5000&&Date.now()-time<20000))return;
        quote={symbol,price,time,at:iso(time),polled:true};
        notify();
      }catch{/* OHLC remains available independently. */}
    }
    async function load(id,min,now){
      const duration=min*60000, end=Math.floor(now/duration)*duration;
      const last=frames[id]?.series.at(-1);
      if((last&&stamp(last)+duration===end)||now-(lastTry[id]||0)<30000)return;
      lastTry[id]=now;
      const source=id==='peer'?peer:keys;
      const url='https://api.kraken.com/0/public/OHLC?pair='+source[0]+'&interval='+min;
      const request=new AbortController(),cancel=()=>request.abort();
      control.signal.addEventListener('abort',cancel,{once:true});
      const timer=setTimeout(cancel,12000);
      let body;
      try{
        const r=await fetch(url,{cache:'no-store',credentials:'omit',signal:request.signal});
        if(!r.ok)throw Error('HTTP '+r.status);
        body=await r.json();
      }finally{clearTimeout(timer);control.signal.removeEventListener('abort',cancel)}
      const series=parseKraken(body,source,id,min,now);
      delete errors[id];
      if(!stopped&&(!last||stamp(series.at(-1))>=stamp(last))){
        frames[id]={series:series.slice(id==='5min'?-600:-200)};
        if(min===5)fiveCache.set(source[0],frames[id]);
        if(min===15)quarterCache.set(source[0],frames[id]);
      }
    }
    const running=new Set();
    function update(id,min,now){
      const cached=min===5?fiveCache.get(keys[0]):min===15&&quarterCache.get((id==='peer'?peer:keys)[0]);
      if(cached&&stamp(cached.series.at(-1))+min*60000===Math.floor(now/(min*60000))*min*60000)frames[id]=cached;
      const last=frames[id]?.series.at(-1),dur=min*60000;
      if(running.has(id)||(last&&stamp(last)+dur===Math.floor(now/dur)*dur)||now-(lastTry[id]||0)<30000)return;
      running.add(id);
      load(id,min,now).catch(e=>{
        errors[id]=e.name==='AbortError'?'Zeitlimit':e.name==='TypeError'?'Netzwerkfehler':e.message;
      }).finally(()=>{running.delete(id);if(!stopped)notify()});
    }
    return {
      retry(){for(const id in errors)lastTry[id]=0},
      status(now){
        const live=quote&&now-quote.time<20000&&now-quote.time>=-5000;
        return {quote:live?quote:null,count:Object.keys(periods).filter(k=>frames[k]).length,error:Object.keys(periods).map(k=>errors[k]).find(Boolean)};
      },
      poll(now){
        if(stopped)return null;
        if(socket&&now-lastMessage>25000)socket.close();
        if(!socket&&now>=next)try{connect()}catch{next=now+30000}
        for(const [id,min] of Object.entries(periods))update(id,min,now);
        if(peer&&frames['15min'])update('peer',15,now);
        fallback(now);
        const snapshot=pack(symbol,frames,quote,now);
        if(snapshot){
          snapshot.provider='Kraken';
          if(snapshot.live&&quote.polled){snapshot.live=false;snapshot.polled=true}
        }
        return snapshot;
      },
      stop(){stopped=true;control.abort();socket?.close();socket=null;quote=null}
    };
  }
  // Build higher intervals only from contiguous, closed UTC candles.
  function aggregate(series,minutes){
    const bars=[],size=minutes/5;
    for(let i=0;i+size<=series.length;i++){
      const start=stamp(series[i]);
      if(start%(minutes*60000))continue;
      const bucket=series.slice(i,i+size);
      if(!bucket.every((b,j)=>stamp(b)===start+j*300000))continue;
      bars.push({...bucket[0],close:bucket.at(-1).close,high:Math.max(...bucket.map(b=>b.high)),low:Math.min(...bucket.map(b=>b.low))});
      i+=size-1;
    }
    return {series:bars.slice(-200)};
  }
  function twelve(notify,symbol,key){
    const id={XAUUSD:'XAU/USD',XAGUSD:'XAG/USD',EURUSD:'EUR/USD',GBPUSD:'GBP/USD',NAS100:'NDX',SP500:'SPX'}[symbol];
    if(!id||!key)throw Error('Zugang fehlt');
    const frames={},errors={},next={},pending=new Map();
    let stopped=false;
    async function load(tf,now){
      if(pending.has(tf)||next[tf]>now)return;
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
      pending.set(tf,controller);
      const daily=tf==='daily',span=daily?86400000:300000;
      try{
        const params=new URLSearchParams({symbol:id,interval:daily?'1day':'5min',outputsize:daily?'45':'4600',timezone:'UTC',apikey:key});
        if(!id.includes('/'))params.set('type','Index');
        const response=await fetch('https://api.twelvedata.com/time_series?'+params,{signal:controller.signal,credentials:'omit',cache:'no-store',redirect:'error'});
        if(!response.ok)throw Error();
        const {meta,values}=await response.json();
        if(meta?.symbol!==id||meta.interval!==(daily?'1day':'5min')||(!id.includes('/')&&!/^index$/i.test(meta.type))||!Array.isArray(values))throw Error();
        const series=values.map(b=>({datetime:b.datetime,open:+b.open,high:+b.high,low:+b.low,close:+b.close}))
          .filter(b=>typeof b.datetime==='string'&&stamp(b)+span<=now&&[b.open,b.high,b.low,b.close].every(v=>Number.isFinite(v)&&v>0)&&b.high>=Math.max(b.open,b.close)&&b.low<=Math.min(b.open,b.close))
          .sort((a,b)=>stamp(a)-stamp(b));
        if(series.length<3||series.some((b,i)=>i&&stamp(b)===stamp(series[i-1])))throw Error();
        if(stopped)return;
        frames[tf]={series:series.slice(-1600)};
        if(!daily)for(const t of ['15min','1h','4h'])frames[t]=aggregate(series,periods[t]);
        delete errors[tf];
        next[tf]=(Math.floor(now/span)+1)*span+8000;
      }catch{errors[tf]='Daten fehlen · Symbol, Tarif oder API-Key prüfen';next[tf]=now+300000}
      finally{clearTimeout(timer);pending.delete(tf);if(!stopped)notify()}
    }
    return {
      async intraday(now){await load('5min',now);return frames},
      poll(now){if(stopped)return null;load('5min',now);load('daily',now);return pack(symbol,frames,null,now)},
      status(){return {count:Object.keys(periods).filter(k=>frames[k]).length,error:Object.keys(periods).map(k=>errors[k]).find(Boolean)}},
      retry(){next.daily=next['5min']=0},
      stop(){stopped=true;pending.forEach(c=>c.abort())}
    };
  }
  globalThis.DGRadarFeeds={pack,aggregate,kraken,twelve,quarters,bitcoin:kraken};
})();