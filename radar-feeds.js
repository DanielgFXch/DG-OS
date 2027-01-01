(() => {
  'use strict';
  const iso=t=>new Date(t).toISOString(), stamp=b=>Date.parse(b.datetime.replace(' ','T').replace(/Z?$/,'Z'));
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
    const bar=frames['5min']?.series?.at(-1);
    if(!bar)return null;
    const at=live?Date.parse(quote.at):stamp(bar)+300000;
    return {symbol,price:live?quote.price:bar.close,barDate:day,weekBarDate:iso(week).slice(0,10),
      candlesByTimeframe,sessions,updatedAt:iso(at),live,missing,provider:symbol==='BTCUSD'?'Kraken':'Twelve Data'};
  }
  function bitcoin(notify=()=>{}){
    const errors={};
    const frames={},lastTry={},control=new AbortController();
    let socket,quote,stopped=false,next=0,lastMessage=0,backoff=2000;
    function connect(){
      lastMessage=Date.now();
      const s=socket=new WebSocket('wss://ws.kraken.com/v2');
      s.onopen=()=>{if(socket===s)s.send(JSON.stringify({method:'subscribe',params:{channel:'trade',symbol:['BTC/USD'],snapshot:false}}))};
      s.onmessage=({data})=>{
        if(stopped||socket!==s)return;
        lastMessage=Date.now();
        try{
          const msg=JSON.parse(data);
          if(msg.channel!=='trade'||msg.type!=='update')return;
          for(const x of msg.data){
            const t=Date.parse(x.timestamp);
            if(x.symbol!=='BTC/USD'||!Number.isFinite(t)||t>Date.now()+5000||t<=(quote?.time||0)||!Number.isFinite(x.price)||x.price<=0)continue;
            quote={symbol:'BTCUSD',price:x.price,at:iso(t),time:t};backoff=2000;if(!frames["5min"])notify();
          }
        }catch{}
      };
      s.onclose=()=>{if(socket===s){socket=null;quote=null;next=Date.now()+backoff;backoff=Math.min(60000,backoff*2)}};
    }
    async function load(id,min,now){
      const duration=min*60000, end=Math.floor(now/duration)*duration;
      const last=frames[id]?.series.at(-1);
      if((last&&stamp(last)+duration===end)||now-(lastTry[id]||0)<30000)return;
      lastTry[id]=now;
      const url='https://api.kraken.com/0/public/OHLC?pair=XBTUSD&interval='+min;
      const request=new AbortController(),cancel=()=>request.abort();
      control.signal.addEventListener('abort',cancel,{once:true});
      const timer=setTimeout(cancel,12000);
      let body;
      try{
        const r=await fetch(url,{cache:'no-store',credentials:'omit',signal:request.signal});
        if(!r.ok)throw Error('HTTP '+r.status);
        body=await r.json();
      }finally{clearTimeout(timer);control.signal.removeEventListener('abort',cancel)}
      const rows=body.result?.XXBTZUSD||body.result?.XBTUSD;
      if(body.error?.length||!Array.isArray(rows))throw Error('API-Antwort ungültig');
      const series=[];
      for(const [sec,o,h,l,c] of rows){
        const t=Number(sec)*1000;
        if(!Number.isFinite(t)||t+duration>now)continue;
        const open=+o,high=+h,low=+l,close=+c;
        if(![open,high,low,close].every(x=>Number.isFinite(x)&&x>0)||low>Math.min(open,close)||high<Math.max(open,close))continue;
        series.push({datetime:iso(t).slice(0,id==='daily'?10:19).replace('T',' '),open,high,low,close});
      }
      if(series.length<3)throw Error("Kerzen fehlen");
      delete errors[id];
      if(!stopped&&(!last||stamp(series.at(-1))>=stamp(last)))frames[id]={series:series.slice(id==='5min'?-600:-200)};
    }
    const running=new Set();
    function update(id,min,now){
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
        return {quote:live?quote:null,count:Object.keys(frames).length,error:errors['5min']};
      },
      poll(now){
        if(stopped)return null;
        if(socket&&now-lastMessage>25000)socket.close();
        if(!socket&&now>=next)try{connect()}catch{next=now+30000}
        for(const [id,min] of Object.entries(periods))update(id,min,now);
        return pack('BTCUSD',frames,quote,now);
      },
      stop(){stopped=true;control.abort();socket?.close();socket=null;quote=null}
    };
  }
  globalThis.DGRadarFeeds={pack,bitcoin};
})();