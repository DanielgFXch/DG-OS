// Session history stays separate from the stricter, uninterrupted setup check.
(()=>{
  const minute=60000,day=1440*minute;
  const stamp=b=>Date.parse(b.datetime.replace(' ','T').replace(/Z?$/,'Z'));
  const clock=new Intl.DateTimeFormat('de-CH',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Zurich'});
  const display=t=>clock.format(t);
  const defaults={from:'00:00',to:'08:00',zone:'UTC'};
  const minutes=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
  function valid(o){
    return o&&['UTC','Europe/Zurich'].includes(o.zone)&&o.from!==o.to&&
      [o.from,o.to].every(t=>/^([01]\d|2[0-3]):(00|15|30|45)$/.test(t));
  }
  function windowFor(now,o){
    if(!valid(o))return null;
    // Find actual wall-clock boundaries, including Zurich offset changes.
    const utc=o.zone==='UTC';
    const wall=t=>utc?t:t+Math.round((minutes(display(t))-((t%day)/minute)+720+1440)%1440-720)*minute;
    const local=wall(now),midnight=Math.floor(local/day)*day;
    let start=midnight+minutes(o.from)*minute,stop=midnight+minutes(o.to)*minute;
    if(stop<start){if(local<start)start-=day;else stop+=day}
    function instant(t){
      if(utc)return t;
      const matches=[t-60*minute,t-120*minute].filter(x=>wall(x)===t);
      return matches.length===1?matches[0]:NaN;
    }
    const from=instant(start),to=instant(stop);
    return Number.isFinite(from)&&Number.isFinite(to)&&from<to?{from,to}:null;
  }
  function track(rows,level,upper,step){
    const side=upper?1:-1,events=[];
    let pending=false,inside=false,touch=false,returns=0;
    for(const b of rows){
      const probe=side*((upper?b.high:b.low)-level);
      const close=side*(b.close-level),at=stamp(b)+step;
      if(probe===0)touch=true;
      if(probe>0)pending=true;
      if(inside&&close>=0){
        events.push({kind:'lost',at,close:b.close});inside=false;
      }
      if(pending&&close<0){
        if(!inside)events.push({kind:returns++?'again':'sweep',at,close:b.close});
        inside=true;pending=false;
      }
    }
    const state=events.at(-1)?.kind||(pending?'broken':touch?'touch':'open');
    return {level,state,events};
  }
  function read(frames,now,tf,options=defaults){
    const win=windowFor(now,options),step=tf*minute,end=Math.floor(now/step)*step;
    if(!win||end<=win.to)return null;
    const rows=(frames?.[tf+'min']?.series||[]).filter(b=>typeof b.datetime==='string'&&stamp(b)>=win.from&&stamp(b)<end);
    if(rows.length!==(end-win.from)/step||!rows.every((b,i)=>stamp(b)===win.from+i*step&&
      [b.open,b.high,b.low,b.close].every(n=>Number.isFinite(n)&&n>0)&&b.high>=Math.max(b.open,b.close)&&b.low<=Math.min(b.open,b.close)))return null;
    const n=(win.to-win.from)/step,ref=rows.slice(0,n),after=rows.slice(n);
    return {end,high:track(after,Math.max(...ref.map(b=>b.high)),true,step),
      low:track(after,Math.min(...ref.map(b=>b.low)),false,step)};
  }
  const key='dgos.radar.asia.compare.v1';
  function options(){
    try{const o=JSON.parse(localStorage.getItem(key));if(valid(o))return o}catch{}
    return defaults;
  }
  function summary(symbol,frames,now){
    if(['SP500','NAS100'].includes(symbol))return null;
    const o=options(),source=['BTCUSD','ETHUSD','EURUSD','GBPUSD'].includes(symbol)?'Kraken':'Twelve Data';
    const format=v=>v.toFixed(['EURUSD','GBPUSD'].includes(symbol)?5:symbol==='XAGUSD'?3:2);
    const custom=o.from!==defaults.from||o.to!==defaults.to||o.zone!==defaults.zone;
    const title=source+' · Asia '+o.from+'–'+o.to+(o.zone==='UTC'?' UTC':' CH');
    const details=[],highlights=[];
    for(const tf of [15,5]){
      const data=read(frames,now,tf,o);
      if(!data){details.push('M'+tf+' · Session läuft oder Verlauf unvollständig.');continue}
      for(const [id,name] of [['high','Asia High'],['low','Asia Low']]){
        const item=data[id],label=name+' '+format(item.level);
        const state={broken:'durchbrochen, Rückkehr offen',touch:'nur berührt',open:'unberührt',lost:'Rückkehr verloren',again:'erneut zurück',sweep:'gesweept'}[item.state];
        details.push('M'+tf+' · '+label+' · '+state+' bis '+display(data.end)+' CH');
        for(const e of item.events){
          const msg=e.kind==='lost'?'Rückkehr verloren':e.kind==='again'?'erneute Rückkehr':'Sweep bestätigt';
          details.push(display(e.at)+' CH · '+msg+' · Schluss '+format(e.close));
        }
        if(item.events.length){
          const last=item.events.at(-1);
          highlights.push({id,tf,state:item.state,at:last.at,text:label+' gesweept · M'+tf+' '+display(item.events[0].at)+' CH'+
            (item.events.length>1?' · '+state+' '+display(last.at)+' CH':'')});
        }
      }
    }
    if(!highlights.length&&!custom)return null;
    return {title,custom,details,highlights};
  }
  globalThis.DGRadarSweeps={read,summary,windowFor,defaults};
  if(typeof document==='undefined')return;
  const form=document.getElementById('grAsiaWindow');
  if(!form)return;
  const fill=o=>{for(const field of ['from','to','zone'])form.elements[field].value=o[field]};
  fill(options());
  form.onsubmit=e=>{
    e.preventDefault();
    const o=Object.fromEntries(new FormData(form));
    const out=form.querySelector('output');
    if(!valid(o)){out.textContent='Unterschiedliche Zeiten im 15-Minuten-Raster wählen.';return}
    try{localStorage.setItem(key,JSON.stringify(o))}catch{out.textContent='Speichern nicht möglich.';return}
    out.textContent='Gespeichert · Vergleich wird aktualisiert.';
    document.getElementById('goldRadar').dispatchEvent(new CustomEvent('radar-options',{detail:null}));
  };
  form.querySelector('button[type=button]').onclick=()=>{fill(defaults);form.requestSubmit()};
})();
