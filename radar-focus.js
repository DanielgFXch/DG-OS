// Foreground watchlist briefing. No entry decisions or model of profitability.
(()=>{
  const five=300000,hour=3600000;
  const time=b=>Date.parse(b.datetime.replace(' ','T').replace(/Z?$/,'Z'));
  const clock=t=>new Intl.DateTimeFormat('de-CH',{timeZone:'Europe/Zurich',hour:'2-digit',minute:'2-digit'}).format(t);
  const valid=b=>[b.low,b.high,b.open,b.close].every(n=>Number.isFinite(n)&&n>0)&&
    b.low<=Math.min(b.open,b.close)&&b.high>=Math.max(b.open,b.close);
  // Cash indices have no Asia candles. Require a complete preceding US session
  // and every M5 bar since today's open. Skip holidays and shortened sessions.
  function cashWindow(bars,base,end){
    const day=new Date(base).getUTCDay();
    if(!day||day===6)return [];
    const prior=base-(day===1?3:1)*24*hour;
    const ny=new Intl.DateTimeFormat('en-GB',{timeZone:'America/New_York',hour:'2-digit',minute:'2-digit'});
    const opening=d=>[13.5,14.5].map(h=>d+h*hour).find(t=>ny.format(t)==='09:30');
    const from=opening(prior),today=opening(base);
    if(!from||!today||end<=today||end>today+6.5*hour)return [];
    const rows=bars.filter(b=>time(b)>=from&&time(b)<end);
    if(rows.length!==78+(end-today)/five||!rows.every((b,i)=>valid(b)&&time(b)===(i<78?from+i*five:today+(i-78)*five)))return [];
    return [['US-Vortag',0,0,rows,78]];
  }
  function levels(bars,end,untouched=[],cash=false){
    const base=Math.floor(end/(24*hour))*24*hour;
    const out=[];
    const windows=cash?cashWindow(bars,base,end):[['Asia',0,8],['London',8,16],['NY gestern',-11,-3]];
    for(const [name,start,stop,checked,count] of windows){
      const from=base+start*hour,until=base+stop*hour;
      if(end<=until)continue;
      const rows=checked||bars.filter(b=>time(b)>=from&&time(b)<end);
      if(!checked&&(rows.length!==(end-from)/five||!rows.every((b,i)=>valid(b)&&time(b)===from+i*five)))continue;
      const n=count||(until-from)/five,ref=rows.slice(0,n),later=rows.slice(n);
      const hi=Math.max(...ref.map(b=>b.high)),lo=Math.min(...ref.map(b=>b.low));
      for(const upper of [true,false]){
        const level=upper?hi:lo,target=upper?lo:hi;
        const cross=later.findIndex(b=>upper?b.high>level:b.low<level);
        if(cross<0){
          if(later.every(b=>upper?b.high<level:b.low>level))untouched.push({name,upper,level});
          continue;
        }
        const back=later.slice(cross).find(b=>upper?b.close<level:b.close>level);
        if(!back||later.some(b=>time(b)>time(back)&&(upper?b.close>=level:b.close<=level)))continue;
        const open=later.every(b=>upper?b.low>target:b.high<target);
        out.push({name,upper,level,at:time(back)+five,target:open?target:null});
      }
    }
    return out.sort((a,b)=>b.at-a.at);
  }
  function assess(symbol,frames,report,now,signals,prefs){
    const end=Math.floor(now/five)*five;
    const bars=(frames?.['5min']?.series||[]).filter(b=>typeof b.datetime==='string'&&time(b)<end);
    const m15=(frames?.['15min']?.series||[]).filter(b=>typeof b.datetime==='string'&&time(b)<end);
    const current=(rows,step)=>rows.length>=2&&rows.slice(-2).every((b,i)=>valid(b)&&time(b)===(Math.floor(now/step)-2+i)*step);
    const ok5=current(bars,five),ok15=current(m15,3*five);
    const fmt=n=>n.toFixed(['EURUSD','GBPUSD'].includes(symbol)?5:symbol==='XAGUSD'?3:2);
    const empty={symbol,rank:6,reason:!ok5&&!ok15?'M5/M15 fehlen oder veraltet':!ok5?'M5 ungeprüft':'M15 ungeprüft'};
    if(!ok5||!ok15)return empty;
    const open=[],own=levels(bars,end,open,['NAS100','SP500'].includes(symbol)),s=own[0];
    const close=bars.at(-1).close;
    const nearest=open.sort((a,b)=>Math.abs(a.level-close)-Math.abs(b.level-close))[0];
    const pair=report?.end===Math.floor(now/900000)*900000?report.levels:[];
    const solo=pair.filter(l=>l.solo);
    const peer=DGRadarSession.partner(symbol);
    const both=list=>list.some(l=>l.upper)&&list.some(l=>!l.upper);
    const conflict=both(own)||both(solo)||!!(s&&solo.some(l=>l.upper!==s.upper));
    const row={symbol,rank:5,title:'Kein offenes Szenario',reason:'Kein passender Session-Sweep belegt.',next:'Auf einen Sweep mit M5-Rückkehr achten.'};
    if(nearest)row.next=nearest.name+(nearest.upper?' High ':' Low ')+fmt(nearest.level)+' ist unberührt. Auf Sweep und M5-Rückkehr achten.';
    if(conflict)return {...row,rank:3,title:'Richtung offen',reason:both(own)?'Rückkehr nach Hoch- und Tief-Sweep.':'Gegenläufige Sweeps im Vergleich mit '+peer+'.',next:'Beide Seiten prüfen. Kein eindeutiges Szenario.'};
    if(!s){
      const recent=bars.filter(b=>time(b)>=report?.end);
      const other=solo.find(l=>l.solo==='peer'&&recent.length===(end-report.end)/five&&
        recent.every((b,i)=>valid(b)&&time(b)===report.end+i*five&&(l.upper?b.high<=l.own.level:b.low>=l.own.level)));
      if(other)return {...row,rank:2,title:'Partner im Blick',reason:peer+' holte das '+other.name+(other.upper?' High':' Low')+'. '+symbol+' hielt das eigene Level bis '+clock(report.end)+' CH.',next:'Eigene Reaktion bei '+fmt(other.own.level)+' prüfen. Der Partner allein gibt keine Richtung vor.'};
      if(signals.length)return {...row,rank:4,title:'Nur Muster',reason:signals[0].label+' · kein intakter M5-Session-Sweep belegt.'};
      return nearest?{...row,rank:4,title:'Offenes Level'}:row;
    }
    const side=s.upper?-1:1;
    const evidence=s.name+(s.upper?' High ':' Low ')+fmt(s.level)+' gesweept · M5 zurück um '+clock(s.at)+' CH.';
    if(!s.target)return {...row,rank:4,title:'Gegenseite berührt',reason:evidence,next:'Das Gegenziel der Range ist verbraucht. Neue Liquidität abwarten.'};
    const after=signals.filter(e=>e.start>=s.at&&e.dir);
    const match=after.find(e=>e.dir===side&&e.primary);
    const counter=after.find(e=>e.dir!==side);
    const same=solo.find(l=>l.name===s.name&&l.upper===s.upper&&l.solo==='own');
    const pairNote=same?' '+peer+' hielt das eigene Level bis '+clock(report.end)+' CH.':
      !pair.some(l=>l.name===s.name)?' Paarvergleich für dieses Level offen.':'';
    const wait=prefs.m5?'M5-Engulfing':prefs.m15?'M15-Engulfing':prefs.flip?'Flip Candle':'Reaktion';
    const extra=after.find(e=>e.dir===side&&!e.primary);
    const context=extra?' '+extra.label+' als Zusatzhinweis.':'';
    const waiting=extra&&!prefs.m5&&!prefs.m15?'POI und übergeordnete Struktur prüfen.':
      'Am POI auf '+(s.upper?'bärische':'bullische')+' Reaktion achten · '+wait+' offen.';
    return {...row,rank:counter?3:match?0:1,title:counter?'Gegenbewegung':(s.upper?'Short-Szenario':'Long-Szenario')+' beobachten',
      reason:evidence+pairNote+context,tag:(s.upper?'Hoch':'Tief')+'-Sweep · '+s.name,
      next:counter?counter.label+' läuft dem Sweep-Szenario entgegen. Richtung offen.':
        match?match.label+' nach Rückkehr. POI, D1/H4 und Risiko prüfen.':
        waiting,
      target:!counter?s.name+(s.upper?' Low ':' High ')+fmt(s.target):null,
      invalid:'M5-Schluss '+(s.upper?'ab ':'bei oder unter ')+fmt(s.level),
      key:[symbol,s.at,s.level,match?.label].join('|')};
  }
  globalThis.DGRadarFocus={assess,levels};
})();
