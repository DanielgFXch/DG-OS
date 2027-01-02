(() => {
  const el=id=>document.getElementById(id), root=el('goldRadar'), ws=el('tradingWorkspace');
  if(!root || !ws)return;
  const fmt=n=>Number.isFinite(n)?n.toFixed(['EURUSD','GBPUSD'].includes(active)?5:active==='XAGUSD'?3:2):'—';
  const clock=(ms,date=false)=>new Intl.DateTimeFormat('de-CH',{timeZone:'Europe/Zurich',...(date?{day:'2-digit',month:'2-digit',year:'numeric'}:{}),hour:'2-digit',minute:'2-digit'}).format(ms);
  const time=b=>Date.parse(b.datetime.length===10?b.datetime+'T00:00:00Z':b.datetime.replace(' ','T').replace(/Z?$/,'Z'));
  const valid=b=>Number.isFinite(b?.high)&&Number.isFinite(b.low)&&Number.isFinite(b.close)&&b.low<=b.close&&b.close<=b.high;
  const node=(tag,str,cls='')=>Object.assign(document.createElement(tag),{textContent:str,className:cls});
  let data, busy=false, loaded=0, marketFeed=null, active='XAUUSD', previous='', retry=0;
  const prefs=()=>globalThis.DGRadarOptions?.get(active)??{m5:true,m15:true,wick:true,range:true,flip:true};
  root.addEventListener('radar-options',e=>{
    if(e.detail!==active)return;
    previous='';tick();
  });
  let structureOpen=false;
  function showQuote(d){
    const at=Date.parse(d.updatedAt),price=d.price;
    if(!Number.isFinite(at)||at>Date.now()+5000||!Number.isFinite(price)||price<=0||
      d.symbol?.replace('/','')!==active)return false;
    const stamp=clock(at,true);
    el('grPrice').textContent=fmt(price);
    const source=d.polled?'Letzter Trade · Kraken REST':d.live?'Livekurs · '+d.provider:d.provider?d.interval+'-Schluss · '+d.provider+' · kein Livekurs':'Snapshot · kein Livekurs';
    el('grTime').textContent=source+' · '+stamp+' CH';
    return true;
  }
  function render(d){
    const at=Date.parse(d.updatedAt), day=d.barDate, price=d.price;
    if(!day||!d.candlesByTimeframe||!showQuote(d))throw Error('Ungültiger Marktstand');
    const seq=id=>(d.candlesByTimeframe[id]?.series||[]).filter(valid).sort((a,b)=>time(a)-time(b));
    const m=seq('5min').filter(b=>time(b)+300000<=at), events=[];
    root.dispatchEvent(new CustomEvent('radar-bars',{detail:{bars:m,at,symbol:active,frames:{
      '5min':{series:d.missing?.includes('5min')?[]:m},
      '15min':{series:d.missing?.includes('15min')?[]:seq('15min').filter(b=>time(b)+900000<=at)}
    }}}));
    el('grTick').textContent=d.missing?.length?'Kerzen fehlen oder verspätet · '+d.missing.join(', '):d.live?'Kerzen aktuell · nur Beobachtung':d.provider?d.provider==='Twelve Data'?'Abgeschlossene Kerzen · kein Live-Signal':'Warte auf aktuellen Kurs · kein Live-Signal':'';
    const notes=[],near=[],evidence=[],levels=[];
    const rows=el('grRows');rows.replaceChildren();
    const previous=(id,date)=>seq(id).filter(b=>b.datetime.slice(0,10)<date).at(-1);
    const base=Date.parse(day+'T00:00:00Z');
    function level(v,high,from,title,forming){
      const cell=node('td','');
      cell.append(node('b',fmt(v)));
      let status=typeof forming==='string'?forming:'Keine Daten',tone='';
      if(Number.isFinite(v)){
        const bars=m.filter(b=>time(b)>=from);
        const touch=bars.find(b=>high?b.high>=v:b.low<=v);
        const crossed=bars.find(b=>high?b.high>v:b.low<v);
        // A return across missing M5 history cannot establish the sequence.
        let back;
        for(let i=bars.indexOf(crossed);i>=0&&i<bars.length;i++){
          const b=bars[i];
          if(b!==crossed&&time(b)-time(bars[i-1])!==300000)break;
          if(high?b.close<v:b.close>v){back=b;break}
        }
        const covered=bars.length&&time(bars[0])===from&&at-time(bars.at(-1))<600000&&bars.every((b,i)=>!i||time(b)-time(bars[i-1])===300000);
        status=typeof forming==='string'?forming:forming?'Läuft':back?'Swept':crossed?'Gebrochen':touch?'Tapped':covered?'Offen':'Ungeprüft';
        const label=title+(high?' High':' Low');
        const exact=covered&&time(bars.at(-1))+300000===Math.floor(at/300000)*300000;
        if(status==='Offen'&&exact&&!(title==='Vortag'&&d.missing?.includes('daily')))levels.push({high,level:v,label});
        if(!forming&&back){
          const lost=bars.some(b=>time(b)>time(back)&&(high?b.close>=v:b.close<=v));
          notes.push({bull:!high,crossedAt:time(crossed),at:time(back)+300000,label:label+' '+fmt(v),level:v,covered:exact,lost});
        }
        tone=forming?'':back?'violet':touch?'amber':covered?'mint':'';
        if(!forming&&touch)events.push([time(back||crossed||touch)+300000,title+(high?' High':' Low')+' · '+status,fmt(v)]);
      }
      cell.append(node('small',status,tone));return cell;
    }
    function line(name,b,from,forming=false){
      const row=node('tr','');row.append(node('th',name),level(b?.high,true,from,name,forming),level(b?.low,false,from,name,forming));rows.append(row);
    }
    line('Vortag',previous('daily',day),base);
    line('Vorwoche',previous('weekly',d.weekBarDate),Date.parse(d.weekBarDate+'T00:00:00Z'));
    const today=m.filter(b=>time(b)>=base);
    const complete=today.length&&time(today[0])===base&&at-time(today.at(-1))<600000&&today.every((b,i)=>time(b)===base+i*300000);
    line('Heute',complete?{high:Math.max(...today.map(b=>b.high)),low:Math.min(...today.map(b=>b.low))}:seq('daily').find(b=>b.datetime===day),Infinity,complete?'M5 · abgeschlossen':d.provider?'M5 ausstehend':'Tageskerze');
    const hour=3600000;
    for(const [id,label,begin,end] of [['asia','Asia',0,8],['london','London',8,16],['ny','New York',13,21]]){
      const start=base+begin*hour,finish=base+end*hour;
      const session=d.sessions?.[id];
      const range=bars=>({high:Math.max(...bars.map(b=>b.high)),low:Math.min(...bars.map(b=>b.low))});
      if(at<start){
        const prev=session?.date<day?session:null;
        line(label,prev,finish,prev?'Letzte · '+prev.date.slice(8)+'.'+prev.date.slice(5,7)+'.':'Ab '+clock(start));
        continue;
      }
      const until=Math.min(at,finish);
      const slice=m.filter(b=>time(b)>=start&&time(b)<until);
      const full=slice.length>0&&slice.length===Math.floor((until-start)/300000)&&slice.every((b,i)=>time(b)===start+i*300000);
      const hourly=seq('1h').filter(b=>time(b)>=start&&time(b)+hour<=until);
      const tail=m.filter(b=>time(b)>=start+hourly.length*hour&&time(b)<until);
      const completeH=hourly.length&&hourly.every((b,i)=>time(b)===start+i*hour)&&tail.length===Math.floor((until-start-hourly.length*hour)/300000);
      const source=full?range(slice):completeH?range(hourly.concat(tail)):session?.date===day?session:null;
      line(label,source,finish,!source?'Kerzen ausstehend':at<finish?'Bis '+clock(Math.floor(until/300000)*300000):false);
    }
    const fill=z=>d.missing?.includes('5min')&&z.state!=='Filled'?'Füllgrad ungeprüft':z.state==='Filled'?'Vollständig gefüllt':z.state==='Fresh'?'Unberührt':z.state==='Tapped'?'Rand berührt':
      'Teilweise gefüllt · '+(z.pct<1?'<1':z.pct>99?'>99':Math.round(z.pct))+' %';
    const position=z=>z.dist===0?'Kurs in der Zone':'Kurs '+fmt(z.dist)+' USD '+(price>z.hi?'darüber':'darunter');
    const expanded=new Set(Array.from(root.querySelectorAll?.('#grZones details[open]')||[],x=>x.dataset.tf));
    const zones=el('grZones');zones.replaceChildren();
    for(const [id,label,hours] of [['1h','H1',1],['4h','H4',4],['15min','M15',.25]]){
      const dur=hours*3600000, bars=seq(id).filter(b=>time(b)+dur<=at);
      const gaps=[];
      for(let i=2;i<bars.length;i++){
        const a=bars[i-2],c=bars[i],bull=a.high<c.low;
        if(time(c)-time(a)!==2*dur||time(c)-time(bars[i-1])!==dur||(!bull&&a.low<=c.high))continue;
        const lo=bull?a.high:c.high,hi=bull?c.low:a.low,formed=time(c)+dur;
        const later=bars.slice(i+1).concat(m.filter(b=>time(b)>=Math.max(formed,time(bars.at(-1))+dur)));
        const extreme=bull?Math.min(price,...later.map(x=>x.low)):Math.max(price,...later.map(x=>x.high));
        const depth=bull?hi-extreme:extreme-lo;
        const state=depth>=hi-lo?'Filled':depth>0?'Partial':depth===0?'Tapped':'Fresh';
        gaps.push({bull,lo,hi,formed,state,pct:100*depth/(hi-lo),dist:Math.max(lo-price,price-hi,0)});
      }
      // Reuse MarketBrain facts only within the last uninterrupted OHLC run.
      let start=bars.length;
      while(start>0){
        const b=bars[start-1];
        if(!(b.open>=b.low&&b.open<=b.high)||start<bars.length&&time(bars[start])-time(b)!==dur)break;
        start--;
      }
      const run=bars.slice(start);
      const blocks=globalThis.detectOrderBlocks(run,label);
      const breaks=globalThis.detectStructure(run,globalThis.STRUCTURE_INTERNAL_WINDOW,'internal',label)
        .elements.filter(e=>e.type==='BOS'||e.type==='CHOCH');
      const br=breaks.at(-1),ob=blocks.at(-1);
      if(br)evidence.push(label+' · '+br.type+' '+br.direction+' · '+fmt(br.brokenLevel.price)+' · '+clock(time(br.sourceCandle)+dur,true));
      if(ob)evidence.push(label+' · OB-Kandidat '+ob.direction+' · '+fmt(ob.priceLow)+' – '+fmt(ob.priceHigh)+' · '+clock(time(ob.formedThroughCandle)+dur,true));
      const extras=[];
      const group=node('div','','grGroup');group.append(node('strong',label));
      for(const bull of [true,false]){
        const all=gaps.filter(g=>g.bull===bull).sort((a,b)=>a.dist-b.dist||b.formed-a.formed);
        const z=all.find(g=>g.state!=='Filled')||all[0];
        const open=all.filter(g=>g.state!=='Filled');
        if(open.length&&label!=='M15'&&!d.missing?.includes(id)){
          const gap=open[0];
          const overlap=blocks.some(o=>o.direction===(bull?'bullish':'bearish')&&o.status==='fresh'&&o.priceHigh>=gap.lo&&o.priceLow<=gap.hi);
          near.push({...gap,label,overlap});
        }
        for(const g of open.slice(1,4))extras.push((bull?'Bullish':'Bearish')+' · '+fmt(g.lo)+' – '+fmt(g.hi)+' · '+fill(g));
        const cell=node('div','');
        cell.append(node('b',z?fmt(z.lo)+' – '+fmt(z.hi):'—'),node('small',z?fill(z):bars.length<3?'Keine Daten':'Keine Zone',z?.state==='Fresh'?'mint':z?.state==='Partial'?'amber':''));
        if(z&&z.state!=='Filled')cell.append(node('small',position(z),z.dist===0?'mint':''));
        if(z)cell.title='Gebildet '+clock(z.formed,true)+' CH';
        group.append(cell);
      }
      zones.append(group);
      if(extras.length){
        const more=node('details','');more.dataset.tf=label;more.open=expanded.has(label);
        more.append(node('summary','Weitere '+label+'-Zonen ('+extras.length+')'));
        extras.forEach(item=>more.append(node('div',item)));
        zones.append(more);
      }
      for(const g of gaps)events.push([g.formed,label+(g.bull?' bullish':' bearish')+' · FVG gebildet',fmt(g.lo)+' – '+fmt(g.hi)]);
    }
    const last=notes.sort((a,b)=>b.at-a.at)[0];
    const closest=near.sort((a,b)=>a.dist-b.dist)[0];
    const context=el('grContext');context.replaceChildren();
    const inside=near.filter(z=>z.dist===0);
    const conflict=inside.some(z=>z.bull!==closest.bull);
    const title=!closest?'Keine offene H1- oder H4-Zone':conflict?'Überlappende Gegenzonen':inside.length?'Kurs in der Zone':'Kurs ausserhalb der Zonen';
    context.append(node('strong','JARVIS · '+title),node('small',' · H1 / H4'));
    let confirmed='',m15Checked=false;
    const m5=!prefs().m5||d.missing?.includes('5min')?null:globalThis.DGRadarPlan?.m5Body?.(m,at);
    const panels=node('div','','grChecks');
    function card(label,result,detail,tone=''){
      const box=node('div','');box.append(node('small',label),node('b',result,tone),node('small',detail));panels.append(box);
    }
    card('Nächste Zone',closest?closest.label+(closest.bull?' bullish':' bearish')+' · '+fmt(closest.lo)+' – '+fmt(closest.hi):'Keine Zone',closest?position(closest)+(closest.overlap?' · OB-Überlappung':''):'Kein Vergleich möglich');
    card('Letzter belegter Sweep',last?last.label:m.length?'Keiner belegt':'M5 fehlt',last?clock(last.at,true)+' CH':'Im verfügbaren M5-Verlauf');
    for(const [id,label,min] of [['5min','M5 · Engulfing',5],['15min','M15 · Bestätigung',15]]){
      if(!(min===5?prefs().m5:prefs().m15)){card(label,'Aus','Unter Märkte & Muster aktivieren');continue}
      const span=min*60000;
      const pair=seq(id).filter(b=>time(b)+span<=at).slice(-2);
      const [a,b]=pair;
      if(Date.now()-at>=span||at>Date.now()+5000||d.missing?.includes(id)||!b||!pair.every(x=>Number.isFinite(x.open))||time(b)-time(a)!==span||Date.now()-time(b)>=span*2||typeof globalThis.detectEngulfingCandles!=='function'){
        card(label,'Ungeprüft','Kerzen oder Prüfung fehlen');continue;
      }
      if(min===15)m15Checked=true;
      const pattern=min===5?(m5?.confirmed?m5:null):globalThis.detectEngulfingCandles(pair)[0];
      const touch=closest&&time(b)>=closest.formed&&b.high>=closest.lo&&b.low<=closest.hi;
      const aligned=pattern&&closest&&pattern.direction===(closest.bull?'bullish':'bearish');
      const result=min===5&&m5?.full&&!m5.beyond?'Körper umschlossen · Dochtschluss fehlt':pattern?(pattern.direction==='bullish'?'Bullishes':'Bearishes')+' Engulfing':'Kein Engulfing';
      const why=conflict?'Richtung unklar':!closest?'Keine Zone':!touch?'Kein Kontakt zur Zone':!pattern?'Muster fehlt':aligned?'Passend zur Zone':'Gegen die Zone';
      const sweep=!d.missing?.includes("5min")&&last&&last.covered&&!last.lost&&last.bull===closest?.bull&&last.at<=time(b);
      const matches=aligned&&touch&&!conflict&&sweep;
      if(matches&&!confirmed)confirmed='M'+min;
      card(label,matches?'Sweep + FVG + Engulfing':min===15?'Nicht bestätigt':'Kein passender Hinweis',
        clock(time(b)+span)+' CH · '+result+(aligned&&touch&&!sweep?' · Vorheriger passender Sweep fehlt':'')+(why==='Muster fehlt'?'':' · '+why),matches?'mint':'');
    }
    briefing(d,seq,at,near,last,conflict,confirmed,m15Checked,levels,notes,m5);
    root.dataset.loaded="yes";
    context.append(panels);
    if(evidence.length){
      const more=node('details','');
      more.open=structureOpen;
      more.ontoggle=()=>{if(more.isConnected)structureOpen=more.open};
      more.append(node('summary','Struktur & Order Blocks · nur Beobachtung'));
      evidence.forEach(line=>more.append(node('p',line+' CH')));
      context.append(more);
    }
    const log=el('grLog');log.replaceChildren();
    for(const [t,label,v] of events.sort((a,b)=>b[0]-a[0]).slice(0,5)){
      const row=node('div','');row.append(node('time',clock(t,true).replace(/\.\d{4}/,'')),node('span',label),node('b',v));log.append(row);
    }
    if(!log.children.length)log.textContent='Keine bestätigten Ereignisse im Datenausschnitt.';
  }
  const buttons=Array.from(el('grWatch').children);
  const pair=()=>active.endsWith('USD')?active.slice(0,-3)+'/USD':active;
  const tf=id=>({'5min':'M5','15min':'M15','1h':'H1','4h':'H4',daily:'D1'})[id];
  let planRetry=0;
  function ensurePlan(){
    if(globalThis.DGRadarPlan||Date.now()<planRetry)return;
    planRetry=Date.now()+60000;
    const script=document.createElement('script');
    script.src='./radar-plan.js?v=5&retry='+planRetry;
    script.onload=()=>{script.remove();previous='';tick()};
    script.onerror=()=>script.remove();
    document.head.append(script);
  }
  function show(d){
    ensurePlan();
    const key=[active,d.candlesByTimeframe?.peer?.series?.at(-1)?.datetime,d.interval,d.polled,Math.floor(Date.now()/60000),d.price,d.updatedAt,d.live,d.missing?.join(',')].join('|');
    if(key===previous)return;
    try{render(d);previous=key}
    catch(error){
      console.error('Radar',active,error);
      clear('Analyse nicht verfügbar');
      const priced=showQuote(d);
      brief('Kerzenanalyse nicht verfügbar',priced?'Kurs und Zeit sind verfügbar. Die Kerzen konnten nicht vollständig ausgewertet werden.':'Marktdaten konnten nicht geprüft werden.',
        'Richtung und Setup ungeprüft.','Update antippen oder die App neu laden.','UNGEPRÜFT');
    }
  }
  function clear(message){
    root.dispatchEvent(new CustomEvent('radar-bars'));
    previous='';pairedBars=null;sweepPair=null;root.dataset.loaded='no';
    brief('Richtung offen',message,'Kurs und Kerzen müssen zum gewählten Markt gehören.','Ich prüfe den letzten abgeschlossenen Zeitraum.');
    for(const id of ['grRows','grLog','grZones','grContext'])el(id).replaceChildren();
    el('grPrice').textContent='—';el('grTime').textContent=message;el('grTick').textContent='';
    el('grContext').textContent='JARVIS · Keine geprüften Marktdaten';
  }
  async function baseline(){
    if(busy)return;
    busy=true;retry=Date.now()+60000;
    try{
      const r=await fetch('./data/market.json',{cache:'no-store',signal:AbortSignal.timeout(15000)});
      if(!r.ok)throw Error();
      const next=await r.json();
      if(!(next.price>0)||Date.parse(next.updatedAt)>Date.now()+5000||!['XAUUSD','XAU/USD'].includes(next.symbol)||!Number.isFinite(next.price)||!next.candlesByTimeframe||!Number.isFinite(Date.parse(next.updatedAt)))throw Error();
      if(!data||Date.parse(next.updatedAt)>=Date.parse(data.updatedAt))data=next;
      loaded=Date.now();
    }catch{if(active==='XAUUSD'&&!data&&!previous)clear('Gold-Daten nicht verfügbar')}
    finally{busy=false;if(active==='XAUUSD')tick()}
  }
  const isCrypto=()=>['BTCUSD','ETHUSD'].includes(active);
  let submittedKey='';
  const getKey=()=>submittedKey||el('tdKey')?.value?.trim()||'';
  const extraCache=new Map();
  root.addEventListener('radar-intraday',e=>{
    const {symbol,now}=e.detail;
    if(!el('grExtra')?.checked||!['XAUUSD','XAGUSD','NAS100','SP500'].includes(symbol))return;
    const key=getKey();
    if(!key)return;
    const slot=Math.floor(now/300000);
    let saved=extraCache.get(symbol);
    if(!saved||saved.slot!==slot||saved.key!==key){
      const feed=globalThis.DGRadarFeeds.twelve(()=>{},symbol,key);
      saved={slot,key,request:feed.intraday(now).finally(()=>feed.stop())};
      extraCache.set(symbol,saved);
    }
    e.detail.request=saved.request;
  });
  const usesKraken=()=>isCrypto()||(['EURUSD','GBPUSD'].includes(active)&&!getKey());
  for(const icon of root.querySelectorAll?.('#grWatch i')||[]){
    const images=Array.from(icon.querySelectorAll('img'));
    const fallback=()=>images.forEach(img=>img.remove());
    for(const img of images){img.onerror=fallback;if(img.complete&&!img.naturalWidth)fallback()}
  }
  const strip=el('grStrip'),toggle=el('grToggle'),list=el('grList');
  const tabs=buttons.map(button=>{
    const tab=button.cloneNode(true);
    for(const img of tab.querySelectorAll('img'))img.onerror=()=>tab.querySelectorAll('img').forEach(i=>i.remove());
    tab.onclick=()=>button.click();
    strip.append(tab);
    return tab;
  });
  const wheel=matchMedia('(max-width:700px)');
  let settle;
  function centerTab(){
    clearTimeout(settle);
    const tab=tabs.find(t=>t.dataset.symbol===active);
    if(wheel.matches)strip.scrollTop=tabs.indexOf(tab)*tab.offsetHeight;
    else strip.scrollLeft=tab.offsetLeft-tabs[0].offsetLeft-(strip.clientWidth-tab.offsetWidth)/2;
  }
  strip.addEventListener('scroll',()=>{
    clearTimeout(settle);
    if(wheel.matches)settle=setTimeout(()=>{
      if(!wheel.matches||!strip.clientHeight)return;
      const tab=tabs[Math.round(strip.scrollTop/tabs[0].offsetHeight)];
      if(tab&&tab.dataset.symbol!==active)tab.click();
    },160);
  });
  wheel.addEventListener('change',centerTab);
  ws.addEventListener('toggle',()=>{if(ws.open)centerTab()});
  toggle.onclick=()=>{
    list.hidden=!list.hidden;
    toggle.setAttribute('aria-expanded',String(!list.hidden));
    if(!list.hidden){
      const current=buttons.find(b=>b.dataset.symbol===active);
      el('grWatch').scrollTop=current.parentElement.offsetTop-buttons[0].parentElement.offsetTop;
    }
  };
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!list.hidden){toggle.click();toggle.focus()}
  });
  function visual(enabled){
    const box=el('grVisual');
    if(!enabled){box.hidden=true;box.replaceChildren();return}
    if(!box.hidden&&box.dataset.market===active)return;
    const symbol=buttons.find(b=>b.dataset.symbol===active).dataset.chart;
    if(!/^[A-Z0-9]+:[A-Z0-9]+$/.test(symbol))return;
    const options={symbol,interval:'60',timezone:'Europe/Zurich',theme:'dark',style:'1',locale:'de',autosize:true,allow_symbol_change:false,hide_side_toolbar:true,calendar:false};
    const chart=document.createElement('iframe');
    chart.title='TradingView · '+symbol;
    chart.src='https://www.tradingview-widget.com/embed-widget/advanced-chart/?locale=de#'+encodeURIComponent(JSON.stringify(options));
    box.replaceChildren(node('p','TradingView · '+symbol+' · Chart zur Ansicht. JARVIS benötigt für die Auswertung eigene Kerzen.'),chart);
    box.dataset.market=active;box.hidden=false;
  }
  const engine=globalThis.DGRadarSession;
  let dailyData,dailyDue=0,pairedBars,sweepPair,detailsOpen=false;
  let directKey='',directDue=0,directRequest=0,directPair;
  // Optional Twelve Data comparison uses two verified series, never a spot sample.
  async function refreshDirect(now){
    const key=getKey(),symbol=active;
    if(!key||usesKraken()||indexes[symbol]||now<directDue&&key===directKey)return;
    const token=++directRequest;
    directKey=key;
    directDue=now+60000;
    try{
      const [a,b]=await Promise.all([symbol,engine.partner(symbol)].map(async id=>{
        const instrument=id.slice(0,3)+'/USD';
        const params=new URLSearchParams({symbol:instrument,interval:'15min',timezone:'UTC',outputsize:'160',apikey:key});
        const r=await fetch('https://api.twelvedata.com/time_series?'+params,{credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});
        if(!r.ok)throw Error();
        const {meta,values}=await r.json();
        if(meta?.symbol!==instrument||meta.interval!=='15min'||!Array.isArray(values))throw Error();
        return values.map(b=>({datetime:b.datetime,high:+b.high,low:+b.low,close:+b.close})).sort((a,b)=>time(a)-time(b));
      }));
      if(token!==directRequest||symbol!==active)return;
      directPair=engine.sessionPairs(a,b,now);
      directDue=directPair.levels.length?directPair.end+908000:now+300000;
      drawPair();
    }catch{if(token===directRequest)directDue=now+300000}
  }
  function refreshPairs(now){
    refreshDirect(now);
    if(isCrypto()||now<dailyDue)return;
    dailyDue=now+300000;
    fetch('./data/radar-reference.json',{cache:'no-store',signal:AbortSignal.timeout(12000)})
      .then(r=>{if(!r.ok)throw Error();return r.json()})
      .then(data=>{dailyData=data;drawPair()})
      .catch(()=>{dailyDue=Date.now()+60000;drawPair()});
  }
  function drawPair(){
    const box=el('grPair');
    if(!box||!engine)return;
    const peer=engine.partner(active),now=Date.now(),end=Math.floor(now/900000)*900000;
    const index=!!indexes[active];
    const comparison=index?engine.indexPairs(active,dailyData,now):usesKraken()?sweepPair:directPair;
    box.dataset.period=String(Math.floor(now/900000));
    let levels=comparison&&(index||comparison.end===end)?comparison.levels:[];
    const saved=dailyData?.metals;
    const snapshot=['XAUUSD','XAGUSD'].includes(active)&&!levels.length&&Array.isArray(saved?.levels)&&
      saved.end<=end&&Math.floor(saved.end/86400000)===Math.floor(end/86400000);
    if(snapshot)levels=active==='XAUUSD'?saved.levels:saved.levels.map(l=>({...l,own:l.peer,peer:l.own,
      solo:l.solo==='own'?'peer':l.solo==='peer'?'own':null}));
    const solo=levels.filter(l=>l.solo);
    const focus=solo.find(l=>l.name==='Asia')||solo[0]||levels.find(l=>l.name==='Asia')||levels[0];
    const row=node('div','','grPairTop');
    row.append(node('b',active+' / '+peer),node('span',solo.length?'Sweep-Divergenz':levels.length?'Levelvergleich':'Ungeprüft'));
    box.dataset.state=solo.length?'divergence':'neutral';
    box.replaceChildren(row);
    const title=l=>l.name==='NY gestern'?'NY-'+(l.upper?'Hoch':'Tief')+' von gestern':l.name==='Vortag'?(l.upper?'Vortageshoch':'Vortagestief'):l.name+(l.upper?'-Hoch':'-Tief');
    const states={held:'gehalten',touch:'nur berührt',broken:'durchbrochen',swept:'gesweept',lost:'erneut gebrochen'};
    function describe(l){
      const first=l.solo==='peer'?peer:active,second=first===active?peer:active;
      const a=first===active?l.own:l.peer,b=first===active?l.peer:l.own;
      const status=x=>states[x.state]+(x.state==='swept'&&x.returned?' · M15 zurück um '+clock(x.returned)+' CH':'');
      return title(l)+' · '+first+' '+fmt(a.level)+' '+status(a)+', '+second+' '+fmt(b.level)+' '+status(b)+'.';
    }
    if(focus){
      box.append(node('span',describe(focus)));
      if(!focus.solo){
        const other=levels.find(l=>l.name===focus.name&&l.upper!==focus.upper);
        if(other)box.append(node('span',describe(other)));
      }else{
        const opposing=solo.find(l=>l.upper!==focus.upper);
        if(opposing)box.append(node('span',describe(opposing)),node('span','Gegenläufige Sweeps. Keine eindeutige Richtung.'));
        else box.append(node('span',snapshot?'Zeitversetzter Vergleich, keine Live-Bestätigung.':index?'Tageskontext, kein Intraday-Signal.':
          'Auf '+(focus.upper?'bärische':'bullische')+' Reaktion bei '+active+' am POI und eigene M15-Bestätigung achten.'));
      }
      box.append(node('small',index?'US-Kassa · '+comparison.prior+' → '+new Date(comparison.end).toISOString().slice(0,10)+' · Tagesschluss, keine Asia-Kerzen':
        snapshot?'Twelve Data · M15-Snapshot bis '+clock(saved.end,true)+' CH':(usesKraken()?'Kraken':'Twelve Data')+' · M15 bis '+clock(comparison.end)+' CH · Rückkehr per Schlusskurs'));
    }else{
      box.append(node('span',index?'Gemeinsame US-Sitzungen fehlen.':!getKey()&&!usesKraken()?
        'Für Gold und Silber fehlen gemeinsame M15-Kerzen. Spotpreise belegen keinen Sweep.':
        'Noch kein lückenloser M15-Vergleich. Fehlende Kerzen zählen nicht als gehaltenes Level.'));
    }
    const stats=pairedBars?.end===end?pairedBars:engine.daily(active,dailyData,now);
    if(!stats&&!levels.length)return;
    const more=node('details','');
    more.open=detailsOpen;
    more.ontoggle=()=>{if(more.isConnected)detailsOpen=more.open};
    more.append(node('summary',levels.length?'Alle Levels und Korrelation':'Korrelation der Renditen'));
    for(const l of levels)more.append(node('p',describe(l)));
    if(stats){
      const format=n=>(n>0?'+':'')+n.toFixed(2).replace('.',',');
      const period=stats.date?'Tageswerte bis '+stats.date:'M15 · 24 h';
      more.append(node('small','Korrelation r '+format(stats.r)+' · '+period+' · '+stats.count+' Renditen'),
        node('small','Letzte Änderung: '+active+' '+format(stats.own)+' % · '+peer+' '+format(stats.peer)+' %'));
    }
    box.append(more);
  }
  function brief(title,reason,level,wait,status='KONTEXT',entry='Keine Freigabe',plan=null){
    const box=el('grBrief');
    root.dispatchEvent(new CustomEvent('radar-structure',{detail:{symbol:active,view:plan?.view||null}}));
    el('grDirection').textContent=title+' · '+status;
    const heading=node('div','','grHeadline');
    heading.append(node('small','JARVIS · '+pair()),node('span',status));
    box.replaceChildren(heading,node('strong',title),node('p',reason));
    const pairBox=node('div','');
    pairBox.id='grPair';
    box.append(pairBox);
    drawPair();
    const steps=[['Beachten',level],['Nächster Schritt',wait],['Entry',entry]];
    if(plan){
      steps.splice(1,0,['Ziel',plan.objective]);
      steps.splice(3,0,['Ungültig',plan.invalid]);
    }
    for(const [label,value] of steps){
      const row=node('div','','grStep');
      row.append(node('b',label),node('span',value));
      box.append(row);
    }
    if(plan){
      const list=node('details','','grSetup');
      list.open=setupOpen;
      list.ontoggle=()=>{if(list.isConnected)setupOpen=list.open};
      list.append(node('summary','Setup prüfen · 7 Punkte'));
      for(const [name,value] of plan.tests){
        const line=node('div','','grStep');
        line.append(node('b',name),node('span',value));list.append(line);
      }
      box.append(list);
    }
  }
  function drawWicks(d,seq,at,notes,near,historical){
    const panel=node('details','','grWicks'),summary=node('summary',''),titles=[];
    panel.open=wickOpen;
    panel.ontoggle=()=>{if(panel.isConnected)wickOpen=panel.open};
    panel.append(summary);
    if(prefs().wick)for(const [id,label,span] of [['5min','M5',300000],['15min','M15',900000]]){
      const end=Math.floor(at/span)*span;
      const bars=seq(id).filter(b=>time(b)+span<=end);
      const current=!d.missing?.includes(id)&&(historical||end===Math.floor(Date.now()/span)*span);
      const wick=current?DGRadarPlan.upperWick(bars,span,end):null;
      const title=!wick?'ungeprüft':!wick.found?'kein langer Docht':wick.star?'Shooting Star':'oberer Docht';
      titles.push(label+' '+title);
      if(!wick?.found)continue;
      const row=node('div','','grInsight');
      row.append(node('b',label+' · '+title+' · Schluss '+clock(end)+' CH'));
      const size=n=>n.toLocaleString('de-CH',{maximumSignificantDigits:4});
      row.append(node('span','Docht '+size(wick.upper)+' USD · '+Math.round(wick.share*100)+' % der Spanne · Körper '+size(wick.body)+' USD'));
      const zone=near.find(z=>!z.bull&&z.formed<=end-span&&z.lo<=wick.high&&z.hi>=wick.high-wick.upper);
      const sweep=!d.missing?.includes('5min')&&notes.find(s=>!s.bull&&s.covered&&s.crossedAt>=end-span&&s.at<=end&&
        wick.high>s.level&&wick.close<s.level&&!(s.label.startsWith('Vortag')&&d.missing?.includes('daily')));
      row.append(node('span',(sweep?sweep.label+' gesweept'+(sweep.lost?' · Rückkehr verloren':''):'Kein Hoch-Sweep belegt')+
        (zone?' · Docht in bärischer '+zone.label+'-FVG':' · Kein Dochtkontakt mit angezeigter bärischer FVG belegt')));
      panel.append(row);
    }
    const end=Math.floor(at/300000)*300000;
    const ranges=prefs().range&&!d.missing?.includes('5min')&&DGRadarPlan.bearishRanges?.(seq('5min'),end);
    const range=ranges&&(ranges.filter(r=>!r.broken&&r.wicks.length).at(-1)||
      ranges.filter(r=>!r.broken&&r.retest).at(-1)||ranges.filter(r=>!r.broken).at(-1)||ranges.at(-1));
    let zoneTitle='';
    if(range){
      const r=range,row=node('div','','grInsight grRetest');
      zoneTitle=r.broken?'Schluss über der Zone':r.below?'Nach Docht unter Zone geschlossen':
        r.wicks.length?'Oberer Docht in der Zone':r.retest?'Rücklauf ohne langen Docht':
        r.exit?'Rücklauf offen':'Schluss unter Zone offen';
      row.append(node('b','M5 · Bärisches Engulfing '+clock(r.end-300000)+' CH · '+fmt(r.low)+' – '+fmt(r.high)),
        node('span',zoneTitle));
      if(r.exit)row.append(node('span','Schluss darunter '+clock(r.exit)+' CH'+
        (r.retest?' · erster Rücklauf ab '+clock(r.retest-300000)+' CH':'')));
      for(const w of r.wicks.slice(-3)){
        row.append(node('span',clock(w.end-300000)+' · '+(w.star?'Shooting Star':'Oberer Docht')+' · Hoch '+fmt(w.high)+(w.high>r.high?' · über Zonenhoch, Schluss '+(w.close<r.low?'unter der Zone':'in der Zone'):'')));
      }
      if(r.below)row.append(node('span','Schluss unter dem Engulfing-Tief um '+clock(r.below)+' CH.'));
      if(r.broken)row.append(node('span','Schluss über dem Hoch um '+clock(r.broken)+' CH. Beobachtung beendet.'));
      row.append(node('small','Letzte 3 Stunden · Range inklusive Dochten · Kerzenbeginn CH, Schlüsse separat.'));
      panel.append(row);
    }
    const history=prefs().range&&!d.missing?.includes('5min')&&DGRadarPlan.wickHistory(seq('5min'),end).at(-1);
    if(history&&!(range?.end===history.end&&range.wicks.length)){
      const row=node('div','','grInsight');
      row.append(node('b','M5-Rückblick · letzte 3 Stunden · Kerzenbeginn CH'),
        node('span',clock(history.end-300000)+' · Bärisches Engulfing'));
      for(const wick of history.wicks.slice(-3)){
        row.append(node('span',clock(wick.end-300000)+' · '+(wick.star?'Shooting Star':'Oberer Docht')+
          ' · Hoch '+fmt(wick.high)+' · '+Math.round(wick.share*100)+' % Docht'));
      }
      row.append(node('small','Zeitliche Abfolge bei höherem Hoch als die Vorkerze. Diese zeitliche Abfolge allein belegt keinen Zonentest.'));
      panel.append(row);
    }
    summary.textContent=(historical?'Rückblick · ':'')+(titles.join(' · ')||'M5-Rücklauf')+(zoneTitle?' · '+zoneTitle:history?' · M5-Verlauf anzeigen':!prefs().wick?(d.missing?.includes('5min')?' · ungeprüft':' · kein Treffer'):'');
    panel.append(node('small','Letzte geschlossene Kerze je Zeitraum. Oberer Docht ab 30 % der Spanne und länger als der untere. Shooting Star als Zusatzhinweis, keine Entry-Freigabe.'));
    el('grBrief').querySelector('.grSetup').before(panel);
  }
  function drawFlips(d,seq,at,notes,near,historical){
    const box=el('grBrief'),section=node('details','','grFlips');
    section.open=flipOpen;
    section.ontoggle=()=>{if(section.isConnected)flipOpen=section.open};
    const headline=node('summary','');
    section.append(headline);
    const short=[];
    for(const [id,label,span] of [['15min','M15',900000],['5min','M5',300000]]){
      const end=Math.floor(at/span)*span;
      const bars=seq(id).filter(b=>time(b)+span<=end);
      const checked=!d.missing?.includes(id)&&(historical||end===Math.floor(Date.now()/span)*span);
      const sweeps=d.missing?.includes('5min')?[]:notes.filter(n=>!(n.label.startsWith('Vortag')&&d.missing?.includes('daily')));
      const f=checked?DGRadarPlan.flip(bars,span,end,sweeps,near):null;
      const state=!f?'ungeprüft':!f.found?'kein Flip':(f.bull?'bullisch':'bärisch')+
        (f.sweep?(f.sweep.lost?' · Rückkehr verloren':' · mit Sweep'):' · nur Muster');
      short.push(label+' '+state);
      const row=node('div','','grInsight');
      row.append(node('b',label+(id==='5min'?' · Früher Hinweis':' · Musterprüfung')+' · '+clock(end)+' CH'));
      section.append(row);
      if(!f?.found){
        row.append(node('span',f?'Keine passende Kerzenfolge.':'Drei lückenlose, abgeschlossene Kerzen fehlen.'));
        continue;
      }
      row.append(node('span',(f.bull?'2 Sell → Buy · Rückgang ':'2 Buy → Sell · Anstieg ')+fmt(f.move)+
        ' USD bis '+fmt(f.extreme)+((id==='5min'?prefs().m5:prefs().m15)?(f.engulfing?' · mit Engulfing':' · ohne Engulfing'):'')));
      const range=!d.missing?.includes('5min')&&DGRadarPlan.sessionRange(seq('5min'),end-3*span);
      if(range){
        const pos=f.extreme<range.low?'unter dem Tief':f.extreme>range.high?'über dem Hoch':
          Math.round(100*(f.extreme-range.low)/(range.high-range.low))+' % vom Tief zum Hoch';
        row.append(node('span','Extrem relativ zur letzten abgeschlossenen Session vor dem Muster ('+range.name+'): '+pos+'.'));
      }
      row.append(node('span',f.sweep?f.sweep.label+' gesweept · M5 zurück um '+clock(f.sweep.at)+' CH'+
        (f.sweep.lost?' · Rückkehr wieder verloren.':'.'):'Kein passender Sweep der beiden Vorkerzen belegt.'));
      row.append(node('span',f.zone?'Kontakt mit '+f.zone.label+'-FVG '+fmt(f.zone.lo)+' – '+fmt(f.zone.hi):'Kein passender Kontakt mit den angezeigten H1/H4-FVGs belegt.'));
    }
    headline.textContent=(historical?'Flip Candle · Rückblick':'Flip Candle')+' · '+short.join(' · ');
    section.append(node('small','Inducement und Lage in der Range manuell prüfen. Ein Farbwechsel allein gibt keinen Entry frei.'));
    box.querySelector('.grSetup').before(section);
  }
  let setupOpen=false,flipOpen=false,wickOpen=false;
  const trend=n=>n>0?'aufwärts':n<0?'abwärts':'unklar';
  function briefing(d,seq,at,near,last,conflict,confirmed,m15Checked,levels,notes,m5){
    const vote=(id,span)=>{
      if(d.missing?.includes(id))return 0;
      const bars=seq(id).filter(b=>time(b)+span<=at);
      if(!bars.length)return 0;
      return biasVoteFromStructure(computeTimeframeBrain(bars,id));
    };
    const day=vote('daily',86400000),h4=vote('4h',14400000);
    const missing=d.missing||[];
    const historical=Date.now()-at>=300000||at>Date.now()+5000||(!d.live&&!d.polled);
    const opposed=day&&h4&&day!==h4;
    const direction=opposed?0:h4||day;
    const frame=day&&h4?'D1 und H4':h4?'H4':'D1';
    const heading=opposed?'D1 und H4 widersprechen sich':direction?
      (direction>0?'Bullische':'Bärische')+' Struktur · '+frame:'Richtung offen';
    const label=(id,n)=>missing.includes(id)?'ungeprüft':trend(n);
    const sweep=last&&!missing.includes('5min')?last:null;
    const reason='D1 '+label('daily',day)+' · H4 '+label('4h',h4)+'. '+
      (sweep?'M5-Sweep am '+sweep.label+' um '+clock(sweep.at)+' CH.':missing.includes('5min')?'Sweep ungeprüft.':'Kein Sweep im geprüften Verlauf.');
    const zone=near[0];
    const role=zone&&!zone.bull&&zone.lo> d.price?'Möglicher Widerstand':zone?.bull&&zone.hi<d.price?'Mögliche Unterstützung':'Beobachtungszone';
    const level=zone?role+' · '+zone.label+' '+(zone.bull?'bullische':'bärische')+' FVG '+fmt(zone.lo)+' – '+fmt(zone.hi)+'.':
      'Keine geprüfte offene H1/H4-Zone. Letztes Session-Hoch und -Tief beachten.';
    const aligned=direction&&sweep&&sweep.bull===(direction>0);
    const pattern=confirmed&&aligned&&zone?.bull===sweep.bull;
    const side=direction>0?'bullische':'bärische';
    let next;
    if(historical)next='Kurs und Kerzen aktualisieren. Die Struktur gilt nur für den angezeigten Stand.';
    else if(opposed||conflict)next='Konflikt offen. Prüfe die Reaktion am nächsten relevanten Hoch oder Tief.';
    else if(!direction)next='Auf eine klare H4-Struktur und die Reaktion an einem relevanten Level achten.';
    else if(missing.includes('5min'))next='M5-Verlauf für den Sweep nachladen. M15 separat beurteilen.';
    else if(!aligned)next=direction>0?'Auf einen Sweep unter einem relevanten Tief mit Rückkehr darüber achten.':'Auf einen Sweep über einem relevanten Hoch mit Rückkehr darunter achten.';
    else if(pattern)next=(confirmed==='M5'?'M5-Engulfing genügt als Bestätigung. Kein Warten auf M15.':'M15-Engulfing erkannt.')+' Makrokontext, Ziel, Risiko und News prüfen.';
    else next='Nach dem Sweep auf eine '+side+' Reaktion an einer passenden Zone achten. '+
      (prefs().m5?'Ein passendes M5-Engulfing reicht als Bestätigung.':prefs().m15?'M15-Reaktion prüfen.':'Engulfing-Prüfung ausgeschaltet.');
    sweepPair=d.provider==='Kraken'?engine.sessionPairs(seq('15min'),seq('peer'),at):null;
    const comparison=usesKraken()?sweepPair:directPair;
    const pairChecked=comparison?.end===Math.floor(Date.now()/900000)*900000&&comparison.levels.length>0;
    const divergences=pairChecked?comparison.levels.filter(l=>l.solo):[];
    if(!globalThis.DGRadarPlan){
      brief(heading,reason,level,'Sessionplan fehlt. Automatischer Neuversuch in einer Minute.',
        historical?'HISTORISCH':'TEILANSICHT','Keine Freigabe · Setup ungeprüft');
      return;
    }
    const plan=DGRadarPlan.plan({at,price:d.price,direction,levels,near,sweep,missing,historical,conflict,pattern,m5Confirmed:confirmed==='M5',m15Checked,pairChecked,divergences});
    if(!prefs().m15&&!confirmed)plan.tests[4]=['Engulfing',prefs().m5?'M5 · kein bestätigtes Setup':'Ausgeschaltet'];
    if(!historical&&direction&&!conflict){
      if(plan.mixed||plan.against)next='Die Sweeps im Paar widersprechen der Idee. Erst die Reaktion am eigenen POI prüfen.';
      else if(plan.aligned&&!plan.intact)next='Die Rückkehr ist nicht mehr lückenlos bestätigt. Keinen alten Sweep als Einstieg verwenden.';
      else if(pattern&&!plan.target)next='Muster vorhanden, aber kein offenes Gegenziel belegt. Keinen Trade daraus ableiten.';
    }
    const status=historical?'HISTORISCH':plan.mixed||plan.against?'KONFLIKT':plan.review?'PRÜFEN':opposed||conflict?'GEMISCHT':pattern&&plan.intact?confirmed+'-MUSTER':plan.intact?'SWEEP':direction?'STRUKTUR':'OFFEN';
    const entry=historical?'Keine Live-Bewertung':missing.length?'Keine Freigabe · '+missing.map(tf).join(', ')+' ungeprüft':
      plan.review?'Keine Freigabe · Risiko und News prüfen':'Keine Freigabe · Setup offen';
    pairedBars=d.provider==='Kraken'?engine.intraday(seq('15min'),seq('peer'),at):null;
    const target=plan.target;
    if(plan.bounds.length&&!historical)next='An den offenen Levels auf Sweep, Rückkehr und Reaktion am POI achten. Die Richtung bleibt offen.';
    const objective=target?target.label+' '+fmt(target.level)+' · nächstes offenes Level'+
      (plan.obstacle?'. Davor '+plan.obstacle.label+'-Gegenzone '+fmt(plan.obstacle.lo)+' – '+fmt(plan.obstacle.hi):''):
      historical?'Aktuelle Ziele ungeprüft.':plan.bounds.length?'Offene Levels: '+plan.bounds.map(l=>l.label+' '+fmt(l.level)).join(' · '):!direction?'Erst die Richtung klären.':'Kein lückenlos belegtes Gegenziel.';
    const invalid=historical?'Kein aktuelles Szenario.':plan.intact?
      'M5-Schluss '+(sweep.bull?'bei oder unter ':'bei oder über ')+fmt(sweep.level)+' hebt die Sweep-Rückkehr auf. Kein Stop-Loss.':
      plan.aligned?'Rückkehr verloren oder Verlauf unvollständig.':'Ohne passenden Sweep kein belastbares Level.';
    const inPath=z=>direction>0?z.hi>=d.price:z.lo<=d.price;
    const candidate=direction&&near.find(z=>z.bull===(direction>0)&&
      (direction>0?z.lo<=d.price:z.hi>=d.price));
    const counter=direction&&near.find(z=>z.bull!==(direction>0)&&inPath(z));
    const range=z=>z.label+'-FVG '+fmt(z.lo)+' – '+fmt(z.hi);
    brief(heading,reason,level,next,status,entry,{objective,invalid,tests:plan.tests,
      view:{direction,frame,historical,opposed,conflict:!!(conflict||plan.mixed||plan.against),review:!!plan.review,
        objective:target?target.label+' '+fmt(target.level):null,
        pairChecked,pairConflict:plan.mixed||plan.against,zoneConflict:conflict,
        intact:plan.intact,confirmation:pattern?confirmed:null,missing,hasTarget:!!target,
        candidate:candidate?(candidate.dist===0?'Reaktion in der ':'Rücklauf zur ')+range(candidate)+' prüfen.':null,
        counterZone:counter?range(counter)+(counter.bull?' könnte den Rückgang abfangen.':' könnte den Anstieg bremsen.'):null,
        period:Math.floor(at/300000)}});

    const bodyBox=node('div','','grInsight grM5Body');
    const fresh=historical||Math.floor(at/300000)===Math.floor(Date.now()/300000);
    const found=fresh&&m5?.found;
    const caption=!fresh||!m5?'ungeprüft':!found?'kein Engulfing':(m5.direction==='bullish'?'bullisch':'bärisch');
    bodyBox.append(node('b','M5 · '+(found&&m5.full?'Engulfing · ':'')+(historical?'Rückblick · ':'')+caption));
    if(found){
      const ratio=m5.ratio.toLocaleString('de-CH',{maximumSignificantDigits:3});
      const close=m5.beyond?(m5.full?'Körper umschlossen · ':'Nur teilweise überdeckt · ')+(m5.direction==='bullish'?'Schluss über Vorhoch':'Schluss unter Vortief'):'Nur Körper umschlossen · Dochtschluss fehlt';
      bodyBox.append(node('span',clock(m5.end)+' CH · Körper '+m5.body.toLocaleString('de-CH',{maximumSignificantDigits:4})+' USD · '+ratio+' × Vorkörper. '+close+'.'));
      if(!historical&&m5.confirmed)bodyBox.append(node('span',pattern&&confirmed==='M5'&&plan.intact?'Sweep und FVG passen zum M5-Engulfing.':'Nur Muster · Setup nicht bestätigt.'));
    }
    if(prefs().m5)el('grBrief').querySelector('.grSetup').before(bodyBox);
    if((prefs().wick||prefs().range)&&DGRadarPlan.upperWick)drawWicks(d,seq,at,notes,near,historical);
    if(prefs().flip&&DGRadarPlan.flip&&DGRadarPlan.sessionRange)drawFlips(d,seq,at,notes,near,historical);
    sessionContext(d,seq,at,direction,historical);
  }
  function sessionContext(d,seq,at,direction,historical){
    const box=el('grBrief'),engine=globalThis.DGRadarSession;
    if(!engine)return;
    const add=(title,text)=>{
      const p=node('div','','grInsight');
      p.append(node('b',title),node('span',text));box.append(p);
    };
    const s=engine.session(seq('5min'),at);
    if(s?.both)add('London · beide Seiten geholt','Asia High und Low wurden vor New York gesweept. Kein offenes Gegenziel aus dieser Range.');
    else if(s){
      const side=s.sell?'Sell':'Buy',from=s.sell?'High':'Low',to=s.sell?'Low':'High';
      const idea=s.hit||s.invalid||historical||s.phase==='Rückblick'?'Rückblick':s.phase+' · '+side+'-Szenario';
      let detail='London hat das Asia '+from+' bei '+fmt(s.level)+' gesweept. M5 zurück um '+clock(s.at)+' CH. ';
      const review=DGRadarPlan.replay(seq('5min'),at).find(c=>c.date===new Date(at).toISOString().slice(0,10));
      if(review?.lostAt&&(!s.hit||review.lostAt<s.hit))detail+='M5-Rückkehr um '+clock(review.lostAt)+' CH verloren. ';
      if(s.hit)detail+='Asia '+to+' '+fmt(s.target)+' bereits um '+clock(s.hit)+' CH erreicht. Ziel erledigt, kein später Einstieg daraus.';
      else if(review?.lostAt)detail+='Die ursprüngliche NY-Idee neu prüfen.';
      else if(s.invalid)detail+='Der letzte M5-Schluss liegt wieder auf der Ausbruchsseite. Die Rückkehr trägt das Szenario nicht mehr.';
      else{
        detail+='Mögliches Gegenziel: Asia '+to+' '+fmt(s.target)+'. ';
        if(direction===(s.sell?1:-1))detail+='Gegen die übergeordnete Struktur. ';
        detail+='Erst '+(s.sell?'bärische':'bullische')+' Reaktion am POI und gewählte Kerzenmuster prüfen.';
      }
      add(idea,detail);
    }
    const bars=seq('15min');
    const line=engine.risingLine(bars,at);
    if(line)add('Steigende M15-Referenz','Vorheriges NY-Tief '+fmt(line.a)+' → Asia-Tief '+fmt(line.b)+'. '+
      (line.broken?'Erster Schluss darunter um '+clock(line.broken)+' CH bei '+fmt(line.close)+'.':'Seit Asia-Ende kein Schluss darunter.')+' Stärke ungeprüft.');
    if(!isCrypto())return;
    const other=seq('peer');
    const c=active==='BTCUSD'?engine.compare(bars,other,at):engine.compare(other,bars,at);
    if(!c?.back)return;
    let reason='';
    if(c.back){
      reason+='Gestern holte ETH in NY das Asia-Tief '+fmt(c.prior)+' und schloss um '+clock(c.back)+' CH wieder darüber. ';
      reason+='Heutiges Asia-Tief '+fmt(c.today)+(c.today>c.ny?' über ':c.today<c.ny?' unter ':' gleich ')+
        'NY-Tief '+fmt(c.ny)+', '+(c.today>c.prior?'über':c.today<c.prior?'unter':'auf')+' dem vorherigen Asia-Tief. ';
      if(c.today>c.ny&&c.r>0&&(active==='ETHUSD'?bars:other).at(-1).close>c.today)reason+='Das höhere Tief gegenüber NY lässt eine Fortsetzung nach oben offen. ';
    }
    add('ETH · Sessionvergleich',reason);
  }
  const indexes={NAS100:'NDX',SP500:'GSPC'};
  let referenceDue=0,requestId=0,spot;
  const silverRates=new Map();
  async function silverComparison(days,now){
    const date=new Date(now-days*86400000).toISOString().slice(0,10);
    if(silverRates.has(date))return silverRates.get(date);
    try{
      const r=await fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@'+date+'/v1/currencies/xag.json',
        {credentials:'omit',signal:AbortSignal.timeout(5000)});
      const body=await r.json(),usd=body.xag?.usd;
      if(r.ok&&body.date===date&&Number.isFinite(usd)&&usd>0){
        const rate={date,usd};
        silverRates.set(date,rate);
        return rate;
      }
    }catch{/* The independent spot quote remains usable. */}
  }
  function silverBrief(price,day,week){
    const relative=rate=>{
      const pct=100*(price/rate.usd-1);
      return (pct>=0?'+':'')+pct.toFixed(2)+' %';
    };
    const same=day&&week&&Math.sign(price-day.usd)===Math.sign(price-week.usd);
    const title=!day||!week?'Silber · Richtung offen':!same?'Tag und Woche uneinig':
      price>day.usd?'Über beiden Vergleichswerten':price<day.usd?'Unter beiden Vergleichswerten':'Unverändert';
    brief(title,day&&week?'Spot gegenüber den XAG/USD-Referenzen von Currency API: 1 Tag '+relative(day)+', 7 Tage '+relative(week)+'.':
      'Spotkurs verfügbar. Tagesvergleich noch offen.',
      day&&week?day.date+': '+fmt(day.usd)+' · '+week.date+': '+fmt(week.usd)+'. Keine Session-Extrema.':
      'Im Chart das Hoch und Tief der letzten Sitzung markieren.',
      'Erst einen Sweep und die Rückkehr am Level prüfen, dann die gewählten Kerzenmuster an der Zone. Für die automatische Prüfung fehlen Kerzen.');
  }
  function reference(now){
    const symbol=active,metal=symbol==='XAGUSD',code=indexes[symbol];
    if(spot&&now-spot.at>=90000){
      spot=null;el('grPrice').textContent='—';el('grTime').textContent='Spotkurs veraltet';
      brief('Silberkurs veraltet','Die letzte Abfrage ist zu alt.','Chartzeit und Quelle prüfen.','Frischen Spotkurs abwarten.');
    }
    if(now<referenceDue)return;
    referenceDue=now+(metal?30000:300000);
    const token=++requestId;
    const url=metal?'https://api.gold-api.com/price/XAG':'./data/radar-reference.json';
    fetch(url,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)})
      .then(r=>{if(!r.ok)throw Error();return r.json()}).then(body=>{
        if(token!==requestId||symbol!==active)return;
        if(metal){
          const at=Date.parse(body.updatedAt),age=Date.now()-at;
          if(body.symbol!=='XAG'||body.currency!=='USD'||!Number.isFinite(body.price)||body.price<=0||!(age>=-5000&&age<90000))throw Error();
          if(spot&&at<spot.at)return;
          const price=body.price;
          spot={at};
          el('grPrice').textContent=fmt(price);
          el('grTime').textContent='Gold API · Spot · '+clock(at,true)+' CH';
          silverBrief(price);
          Promise.all([1,7].map(n=>silverComparison(n,at))).then(([day,week])=>{
            if(token===requestId&&spot?.at===at)silverBrief(price,day,week);
          });
          return;
        }
        const r=body[symbol];
        if(r?.code!==code||!Array.isArray(r.closes)||r.closes.length!==20||![r.high,r.low,r.previous,...r.closes].every(v=>Number.isFinite(v)&&v>0)||
          r.close!==r.closes.at(-1)||r.close<r.low||r.close>r.high||!(Date.parse(r.datetime+'T21:00:00Z')<=Date.now()))throw Error();
        el('grPrice').textContent=fmt(r.close);
        el('grTime').textContent='Yahoo Finance · '+code+' · Schluss '+r.datetime+' · kein Livekurs';
        const pct=100*(r.close/r.previous-1);
        brief('D1 am '+r.datetime.slice(8)+'.'+r.datetime.slice(5,7)+'. · '+trend(r.direction),'Letzte erfasste Sitzung '+(pct>=0?'+':'')+pct.toFixed(2)+' %. H4 und Live-Richtung ungeprüft.',
          'Hoch '+fmt(r.high)+' · Tief '+fmt(r.low)+'.',
          'Im aktuellen Chart prüfen, ob eines der Levels überschritten und zurückerobert wird. Erst danach Reaktion an einer Zone und gewählte Kerzenmuster prüfen.');
        const box=el('grVisual'),canvas=document.createElement('canvas');
        canvas.width=640;canvas.height=126;
        const ctx=canvas.getContext('2d'),min=Math.min(...r.closes),max=Math.max(...r.closes);
        ctx.strokeStyle='#63d5fa';ctx.lineWidth=4;ctx.lineJoin='round';
        r.closes.forEach((v,i)=>ctx.lineTo(6+i*628/19,115-104*(v-min)/(max-min||1)));
        ctx.stroke();
        box.replaceChildren(node('p','20 Tagesschlüsse · '+fmt(r.closes[0])+' → '+fmt(r.close)),canvas);
        box.hidden=false;
      }).catch(()=>{
        if(token!==requestId||spot)return;
        referenceDue=Date.now()+30000;
        if(el('grPrice').textContent==='—'){
          el('grTime').textContent='Keine verifizierten Kurse';
          brief('Richtung offen','Die Datenquelle antwortet nicht mit gültigen Werten.','TradingView extern öffnen oder Twelve Data verbinden.','Ich versuche es in 30 Sekunden erneut.');
        }
      });
  }
  function tick(){
    const now=Date.now(), feeds=globalThis.DGRadarFeeds;
    if(!ws.open||document.hidden||document.body.dataset.dgosRoute&&document.body.dataset.dgosRoute!=='trading'){
      marketFeed?.stop();marketFeed=null;return;
    }
    if(el('grPair')?.dataset.period!==String(Math.floor(now/900000)))drawPair();
    refreshPairs(now);
    const relay=globalThis.DGRadarBackground;
    const remote=(!getKey()||active==='XAUUSD')&&relay?.load(active,now)?.frames;
    const packed=remote&&feeds.pack(active,remote,null,now);
    if(packed)packed.provider=relay.source(active);
    if(active!=='XAUUSD'){
      const kraken=usesKraken(),provider=kraken?'Kraken':'Twelve Data';
      if(!marketFeed){
        if(!kraken&&!getKey()){
          if(packed&&!packed.missing.includes('5min')){
            if(referenceDue||spot){requestId++;referenceDue=0;spot=null}
            visual(false);show(packed);return;
          }
          if(active==='XAGUSD')visual(true);
          el('grKeyBox').hidden=false;
          reference(now);
          return;
        }
        clear(provider+' · Verbinde '+pair()+' …');
        marketFeed=kraken?feeds.kraken(tick,active):feeds.twelve(tick,active,getKey());retry=now+16000;
      }
      if(!kraken)el('grKeyBox').hidden=!marketFeed.status(now).error;
      const d=marketFeed.poll(now);
      if(d){
        if(!el('grVisual').hidden||referenceDue){visual(false);requestId++;referenceDue=0;spot=null}
        show(d);
        const {error}=marketFeed.status(now);
        if(d.missing.length)el('grTick').textContent=(5-d.missing.length)+'/5 aktuell · Ausstehend: '+d.missing.map(tf).join(', ')+(error?' · '+error:'')+' · automatischer Neuversuch';
      }
      else{
        const {quote,count,error}=marketFeed.status(now);
        if(error&&!isCrypto()){
          el('grKeyBox').hidden=false;
          if(indexes[active]||active==='XAGUSD'){
            if(active==='XAGUSD')visual(true);
            el('grTick').textContent='Twelve Data nicht verfügbar · alternative Quelle';
            reference(now);return;
          }
          visual(true);
        }
        el('grPrice').textContent=quote?fmt(quote.price):'—';
        el('grTime').textContent=quote?(quote.polled?'Letzter Trade · Kraken REST · ':'Livekurs · Kraken · ')+clock(quote.time,true)+' CH':provider+' · '+pair()+' · Kerzenabruf';
        el('grTick').textContent=count+'/5 Zeiträume geladen · '+(error?error+' · automatischer Neuversuch':now>=retry?'M5 ausstehend · automatischer Neuversuch':'Kerzen werden geladen …');
        el('grContext').textContent='JARVIS · Analyse wartet auf abgeschlossene Kerzen';
      }
      return;
    }
    const snap=globalThis.DGOSBrowserTradingBrain?.getSnapshot?.();
    const q=globalThis.DGOSBrowserGoldFeed?.getQuote?.();
    if(snap?.verified&&snap.radarFrames&&q){
      const d=feeds.pack('XAUUSD',snap.radarFrames,q,now);
      if(d?.live&&snap.radarFrames['5min']?.series?.length){show(d);return}
    }
    if(packed&&!packed.missing.includes('5min')&&(!data||Date.parse(packed.updatedAt)>Date.parse(data.updatedAt))){
      show(packed);return;
    }
    if(data){
      show(data);
      el('grTick').textContent=q?'Livekurs '+fmt(q.price)+' USD · Analyse weiterhin zeitversetzt':'';
    }else if(previous)clear('Warte auf Gold-Daten');
    if(now-loaded>240000&&now>=retry)baseline();
  }
  function select(symbol='XAUUSD'){
    marketFeed?.stop();marketFeed=null;retry=0;
    pairedBars=null;sweepPair=null;
    directPair=null;directRequest++;directKey='';directDue=0;detailsOpen=false;
    active=symbol;structureOpen=false;setupOpen=false;flipOpen=false;wickOpen=false;referenceDue=0;requestId++;spot=null;
    visual(false);
    for(const b of [...buttons,...tabs])b.setAttribute('aria-pressed',String(b.dataset.symbol===active));
    centerTab();
    el('grAsset').textContent=pair()+' · '+buttons.find(b=>b.dataset.symbol===active).dataset.name;
    ws.dataset.asset=active;
    root.dispatchEvent(new CustomEvent('radar-market',{detail:active}));
    el('grKeyBox').hidden=true;
    el('grChart').href='https://www.tradingview.com/chart/?symbol='+encodeURIComponent(buttons.find(b=>b.dataset.symbol===active).dataset.chart);
    el('grConnect').hidden=el('grAsk').hidden=active!=='XAUUSD';
    clear(pair()+' wird geladen …');
    tick();
  }
  for(const b of buttons)b.onclick=()=>{
    if(active!==b.dataset.symbol)select(b.dataset.symbol);
    if(wheel.matches&&!list.hidden)toggle.click();
  };
  // A tick belongs to a market, session and Zurich calendar day, independent of price updates.
  function setupChecklist(){
    const dateFmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich',year:'numeric',month:'2-digit',day:'2-digit'});
    const sessions=[{id:'lon',name:'London',hour:8,end:16,total:el('grLon')},{id:'ny',name:'New York',hour:13,end:21,total:el('grNy')}];
    const checks=[],prefix='dgos.radar.analysis.v1.';
    let day='',memoryOnly=false;
    function read(key){
      try{return localStorage.getItem(prefix+key)===day}
      catch{memoryOnly=true;return false}
    }
    function paint(now){
      const h=now.getUTCHours(),weekend=[0,6].includes(now.getUTCDay());
      const next=el('grNext'),msg=el('grReminder');
      const due=[];
      for(const s of sessions){
        const remaining=checks.filter(c=>c.s===s&&!c.input.checked);
        s.total.querySelector('b').textContent=(buttons.length-remaining.length)+'/'+buttons.length;
        const current=!weekend&&h>=s.hour&&h<s.end;
        s.total.dataset.state=!remaining.length?'done':current?'active':'';
        if(remaining.length)due.push({s,current,count:remaining.length,first:remaining[0].button});
      }
      el("grProgress").textContent=sessions.map(s=>(s.id==="lon"?"LDN ":"NY ")+s.total.querySelector("b").textContent).join(" · ");
      const item=due.filter(x=>x.current).at(-1)||due[0];
      let text='Beide Analysen erledigt ✓';
      next.hidden=!item;
      if(item){
        const {s,first,count,current}=item;
        const start=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate(),s.hour);
        text=weekend?'Wochenende · optional':current?s.name+' · '+count+' offen':h<s.hour?s.name+' ab '+clock(start)+' CH':s.name+' · '+count+' offen';
        const label=first.dataset.symbol+' →';
        if(next.textContent!==label)next.textContent=label;
        next.title=s.name+' · Ersten offenen Markt anzeigen';
        next.onclick=()=>{first.click();first.focus({preventScroll:true});first.scrollIntoView({block:'nearest',inline:'nearest'})};
      }
      if(memoryOnly)text+=' · Speichern blockiert';
      if(msg.textContent!==text)msg.textContent=text;
    }
    function sync(force=false){
      const now=new Date(),today=dateFmt.format(now);
      if(force||today!==day){
        day=today;
        el('grDay').textContent=day.slice(8)+'.'+day.slice(5,7)+'. CH';
        for(const c of checks)c.input.checked=read(c.key);
      }
      paint(now);
    }
    for(const button of buttons){
      const row=node('div','','grMarket');
      button.before(row);row.append(button);
      for(const s of sessions){
        const key=s.id+'.'+button.dataset.symbol;
        const label=node('label',''),input=document.createElement('input');
        label.title=button.dataset.symbol+' · '+s.name+' analysiert';
        input.type='checkbox';input.autocomplete='off';input.setAttribute('aria-label',label.title);
        input.onchange=()=>{
          const value=input.checked;
          if(dateFmt.format(new Date())!==day)sync();
          input.checked=value;
          try{if(value)localStorage.setItem(prefix+key,day);else localStorage.removeItem(prefix+key)}
          catch{memoryOnly=true}
          paint(new Date());
        };
        label.append(input,node('span',s.id==='lon'?'LDN':'NY'));row.append(label);
        checks.push({input,key,s,button});
      }
    }
    sync();
    window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(prefix))sync(true)});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync(!memoryOnly)});
    setInterval(()=>sync(),15000);
  }
  if(el('grTotals')?.querySelector)setupChecklist();
  el('grLoad').onclick=()=>{if(!isCrypto()&&active!=='XAUUSD'){submittedKey=el('grKey').value.trim();select(active)}};
  el('grRefresh').onclick=()=>{planRetry=0;previous='';if(active!=='XAUUSD'){marketFeed?.retry();referenceDue=0;tick()}else{baseline();tick()}};
  el('grConnect').onclick=()=>{el('tradingAdvanced').open=true;el('tradingSetupLive').click()};
  el('grAsk').onclick=()=>{el('grTools').open=true;el('tradingAskJarvis').click()};
  ws.addEventListener('toggle',tick);document.addEventListener('visibilitychange',tick);
  window.addEventListener('hashchange',tick);
  window.addEventListener('pagehide',()=>{marketFeed?.stop();marketFeed=null});
  const requested=new URLSearchParams(location.search).get('radar');
  setInterval(tick,2000);select(buttons.find(b=>b.dataset.symbol===requested)?.dataset.symbol);
})();