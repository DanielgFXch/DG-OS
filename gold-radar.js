(() => {
  const el=id=>document.getElementById(id), root=el('goldRadar'), ws=el('tradingWorkspace');
  if(!root || !ws)return;
  const fmt=n=>Number.isFinite(n)?n.toFixed(['EURUSD','GBPUSD'].includes(active)?5:active==='XAGUSD'?3:2):'—';
  const clock=(ms,date=false)=>new Intl.DateTimeFormat('de-CH',{timeZone:'Europe/Zurich',...(date?{day:'2-digit',month:'2-digit',year:'numeric'}:{}),hour:'2-digit',minute:'2-digit'}).format(ms);
  const time=b=>Date.parse(b.datetime.replace(' ','T').replace(/Z?$/,'Z'));
  const valid=b=>Number.isFinite(b?.high)&&Number.isFinite(b.low)&&Number.isFinite(b.close)&&b.low<=b.close&&b.close<=b.high;
  const node=(tag,str,cls='')=>Object.assign(document.createElement(tag),{textContent:str,className:cls});
  let data, busy=false, loaded=0, marketFeed=null, active='XAUUSD', previous='', retry=0;
  let structureOpen=false;
  function render(d){
    const at=Date.parse(d.updatedAt), day=d.barDate, price=d.price;
    if(!Number.isFinite(at)||!Number.isFinite(price)||!day||!d.candlesByTimeframe||d.symbol?.replace('/','')!==active)throw Error();
    const seq=id=>(d.candlesByTimeframe[id]?.series||[]).filter(valid).sort((a,b)=>time(a)-time(b));
    const m=seq('5min').filter(b=>time(b)+300000<=at), events=[];
    const stamp=clock(at,true);
    el('grPrice').textContent=fmt(price);
    const source=d.polled?'Letzter Trade · Kraken REST':d.live?'Livekurs · '+d.provider:d.provider?d.interval+'-Schluss · '+d.provider+' · kein Livekurs':'Snapshot · kein Livekurs';
    el('grTime').textContent=source+' · '+stamp+' CH';
    el('grTick').textContent=d.missing?.length?'Kerzen fehlen oder verspätet · '+d.missing.join(', '):d.live?'Kerzen aktuell · nur Beobachtung':d.provider?d.provider==='Twelve Data'?'Abgeschlossene Kerzen · kein Live-Signal':'Warte auf aktuellen Kurs · kein Live-Signal':'';
    const notes=[],near=[],evidence=[];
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
        if(!forming&&back)notes.push({bull:!high,at:time(back)+300000,label:title+(high?' High':' Low')+' '+fmt(v)});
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
        if(open.length&&label!=='M15'){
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
    const title=d.missing?.length?'Teilansicht · Bestätigung ausstehend':!closest?'Keine offene H1- oder H4-Zone':conflict?'Überlappende Gegenzonen':inside.length?'Kurs in der Zone':'Kurs ausserhalb der Zonen';
    context.append(node('strong','JARVIS · '+title),node('small',' · H1 / H4'));
    const panels=node('div','','grChecks');
    function card(label,result,detail,tone=''){
      const box=node('div','');box.append(node('small',label),node('b',result,tone),node('small',detail));panels.append(box);
    }
    card('Nächste Zone',closest?closest.label+(closest.bull?' bullish':' bearish')+' · '+fmt(closest.lo)+' – '+fmt(closest.hi):'Keine Zone',closest?position(closest)+(closest.overlap?' · OB-Überlappung':''):'Kein Vergleich möglich');
    card('Letzter belegter Sweep',last?last.label:m.length?'Keiner belegt':'M5 fehlt',last?clock(last.at,true)+' CH':'Im verfügbaren M5-Verlauf');
    for(const [id,label,min] of [['5min','M5 · Früher Hinweis',5],['15min','M15 · Bestätigung',15]]){
      const span=min*60000;
      const pair=seq(id).filter(b=>time(b)+span<=at).slice(-2);
      const [a,b]=pair;
      if(Date.now()-at>=span||at>Date.now()+5000||d.missing?.length||!b||!pair.every(x=>Number.isFinite(x.open))||time(b)-time(a)!==span||at-time(b)>=span*2||typeof globalThis.detectEngulfingCandles!=='function'){
        card(label,'Ungeprüft','Kerzen oder Prüfung fehlen');continue;
      }
      const pattern=globalThis.detectEngulfingCandles(pair)[0];
      const touch=closest&&time(b)>=closest.formed&&b.high>=closest.lo&&b.low<=closest.hi;
      const aligned=pattern&&closest&&pattern.direction===(closest.bull?'bullish':'bearish');
      const result=pattern?(pattern.direction==='bullish'?'Bullishes':'Bearishes')+' Engulfing':'Kein Engulfing';
      const why=conflict?'Richtung unklar':!closest?'Keine Zone':!touch?'Kein Kontakt zur Zone':!pattern?'Muster fehlt':aligned?'Passend zur Zone':'Gegen die Zone';
      const sweep=last&&last.bull===closest?.bull&&last.at<=time(b);
      const matches=aligned&&touch&&!conflict&&sweep;
      card(label,matches?'Sweep + FVG + Engulfing':min===15?'Nicht bestätigt':'Kein passender Hinweis',
        clock(time(b)+span)+' CH · '+result+(aligned&&touch&&!sweep?' · Vorheriger passender Sweep fehlt':'')+(why==='Muster fehlt'?'':' · '+why),matches?'mint':'');
    }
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
  function show(d){
    const key=[active,d.interval,d.polled,Math.floor(Date.now()/60000),d.price,d.updatedAt,d.live,d.missing?.join(',')].join('|');
    if(key===previous)return;
    render(d);previous=key;
  }
  function clear(message){
    previous='';
    for(const id of ['grRows','grLog','grZones','grContext'])el(id).replaceChildren();
    el('grPrice').textContent='—';el('grTime').textContent=message;el('grTick').textContent='';
    el('grContext').textContent='JARVIS · Keine geprüften Marktdaten';
  }
  async function baseline(){
    if(busy)return;
    busy=true;retry=Date.now()+60000;
    try{
      const r=await fetch('./data/market.json',{cache:'no-store'});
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
  function tick(){
    const now=Date.now(), feeds=globalThis.DGRadarFeeds;
    if(!ws.open||document.hidden||document.body.dataset.dgosRoute&&document.body.dataset.dgosRoute!=='trading'){
      marketFeed?.stop();marketFeed=null;return;
    }
    if(active!=='XAUUSD'){
      const kraken=usesKraken(),provider=kraken?'Kraken':'Twelve Data';
      if(!marketFeed){
        if(!kraken&&!getKey()){
          visual(true);clear('Chartansicht · keine JARVIS-Kerzen');
          el('grKeyBox').hidden=false;
          el('grContext').textContent='Für '+pair()+' den Key eingeben oder den Chart in TradingView öffnen.';
          return;
        }
        clear(provider+' · Verbinde '+pair()+' …');
        marketFeed=kraken?feeds.kraken(tick,active):feeds.twelve(tick,active,getKey());retry=now+16000;
      }
      if(!kraken)el('grKeyBox').hidden=!marketFeed.status(now).error;
      const d=marketFeed.poll(now);
      if(d){
        if(!el('grVisual').hidden)visual(false);
        show(d);
        const {error}=marketFeed.status(now);
        if(d.missing.length)el('grTick').textContent=(5-d.missing.length)+'/5 aktuell · Ausstehend: '+d.missing.map(tf).join(', ')+(error?' · '+error:'')+' · automatischer Neuversuch';
      }
      else{
        const {quote,count,error}=marketFeed.status(now);
        if(error&&!isCrypto()){visual(true);el('grKeyBox').hidden=false}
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
    if(data){
      show(data);
      el('grTick').textContent=q?'Livekurs '+fmt(q.price)+' USD · Analyse weiterhin zeitversetzt':'';
    }else if(previous)clear('Warte auf Gold-Daten');
    if(now-loaded>240000&&now>=retry)baseline();
  }
  function select(symbol='XAUUSD'){
    marketFeed?.stop();marketFeed=null;retry=0;
    active=symbol;structureOpen=false;
    visual(false);
    for(const b of [...buttons,...tabs])b.setAttribute('aria-pressed',String(b.dataset.symbol===active));
    centerTab();
    el('grAsset').textContent=pair()+' · '+buttons.find(b=>b.dataset.symbol===active).dataset.name;
    ws.dataset.asset=active;
    el('grKeyBox').hidden=true;
    el('grChart').href='https://www.tradingview.com/chart/?symbol='+encodeURIComponent(buttons.find(b=>b.dataset.symbol===active).dataset.chart);
    el('grConnect').hidden=el('grAsk').hidden=active!=='XAUUSD';
    clear((usesKraken()?'Kraken':'Twelve Data')+' · '+pair()+' wird geladen …');
    tick();
  }
  for(const b of buttons)b.onclick=()=>{if(active!==b.dataset.symbol)select(b.dataset.symbol)};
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
  el('grRefresh').onclick=()=>{if(active!=='XAUUSD'){marketFeed?.retry();tick()}else{baseline();tick()}};
  el('grConnect').onclick=()=>{el('tradingAdvanced').open=true;el('tradingSetupLive').click()};
  el('grAsk').onclick=()=>{el('grTools').open=true;el('tradingAskJarvis').click()};
  ws.addEventListener('toggle',tick);document.addEventListener('visibilitychange',tick);
  window.addEventListener('hashchange',tick);
  window.addEventListener('pagehide',()=>{marketFeed?.stop();marketFeed=null});
  setInterval(tick,2000);select();
})();