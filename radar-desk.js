// Foreground-only scanner, local journal and historical session review.
(()=>{
  const el=id=>document.getElementById(id);
  const root=el('goldRadar'),desk=el('grDeskTools');
  if(!root||!desk)return;
  const buttons=Array.from(el('grWatch').querySelectorAll('button[data-symbol]'));
  const session=DGRadarSession,quarter=900000;
  const make=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
  const fmt=t=>new Intl.DateTimeFormat('de-CH',{timeZone:'Europe/Zurich',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}).format(t);
  const visible=()=>!document.hidden&&(document.body.dataset.dgosRoute==='home'||el('tradingWorkspace').open&&document.body.dataset.dgosRoute==='trading');
  let due=0,pending=false,prior=new Map(),lastAlert='',selectedBars;
  const alert=el('grAlert');
  const drafts=new Map();
  let selected=el('tradingWorkspace').dataset.asset||'XAUUSD';
  root.addEventListener('radar-market',e=>{
    const note=el('grNote'),kind=el('grKind');
    drafts.set(selected,{note:note.value,kind:kind.value});selected=e.detail;
    note.value=drafts.get(selected)?.note||'';kind.value=drafts.get(selected)?.kind||'Beobachtung';
    el('grResult').textContent=selected+' · nur auf diesem Gerät';
  });
  function describe(symbol,report,source,stale=false){
    if(!report?.levels?.length)return {symbol,text:'Kein vollständiger Vergleich',source,rank:3};
    const solo=report.levels.filter(l=>l.solo);
    const item=solo.find(l=>l.solo==='own'&&l.name==='Asia')||solo.find(l=>l.solo==='own')||solo[0];
    const conflict=solo.some(l=>l.upper)&&solo.some(l=>!l.upper);
    const key=solo.map(l=>[l.name,l.upper,l.solo,l[l.solo].returned].join('/')).join('|');
    const market=item?.solo==='own'?symbol:session.partner(symbol);
    const text=!item?'Kein einseitiger Sweep':
      (market===symbol?'Sweep':market+' holte')+' '+item.name+(item.upper?' High':' Low')+(conflict?' · Konflikt':'');
    return {symbol,text,source,rank:stale?2:item?0:1,key:!stale&&key};
  }
  const prefs=s=>globalThis.DGRadarOptions?.get(s)??{watch:true,m5:true,m15:true,flip:true,wick:true,range:true};
  const snapshots=new Map();
  const five=300000;
  let revision=0;
  const focus=el('grFocus'),home=el('grHomeFocus');
  const focusKeys=new Set();
  let focusByMarket=new Map(),focusEnd=0;
  let primed=false;
  function pendingFocus(message){
    focusByMarket.clear();
    focus.replaceChildren(make('b','JARVIS · Marktbriefing'),make('span',message));
    home.textContent='Trading · '+message;
  }
  function paintFocus(rows,start){
    const available=rows.filter(r=>r.focus.rank<6);
    const gaps=rows.filter(r=>r.focus.rank===6).map(r=>r.symbol);
    const pick=available[0]?.focus;
    focusByMarket=new Map(available.map(r=>[r.symbol,r.focus]));
    focusEnd=(Math.floor(start/five)+1)*five;
    const header=make('div','');
    header.className='grFocusHead';
    header.append(make('b','JARVIS · Fokus M5/M15'),make('small',fmt(start)+' CH'));
    focus.replaceChildren(header);
    const title=pick&&pick.rank<=4?pick.symbol+' · '+pick.title:
      pick?'Kein klares Session-Szenario':'Aktuelle Kerzen fehlen';
    const next=pick&&pick.rank<=4?pick.next:pick?'Auf einen Session-Sweep mit Rückkehr achten.':'Kerzenversorgung prüfen. Keine aktuelle Richtung ableitbar.';
    focus.append(make('strong',title));
    if(pick&&pick.rank<=4)focus.append(make('p',pick.reason));
    const step=make('div',next);step.className='grFocusNext';focus.append(step);
    if(pick?.target)focus.append(make('p','Offenes Ziel · '+pick.target+' · Rückkehr verloren bei '+pick.invalid));
    const links=make('div','');links.className='grFocusLinks';
    for(const row of available.filter(r=>r.focus.rank<=4).slice(0,2)){
      const button=make('button',row.symbol+' öffnen');button.type='button';
      button.onclick=()=>el('grScan').querySelector('[data-market="'+row.symbol+'"]')?.click();
      links.append(button);
    }
    if(links.children.length)focus.append(links);
    if(pick?.tag){
      try{
        const prior=read().find(r=>r.symbol===pick.symbol&&r.scenario===pick.tag&&r.lesson);
        if(prior){
          const details=make('details','');
          details.append(make('summary','Deine Notiz zum letzten '+pick.tag),make('p',prior.lesson));
          focus.append(details);
        }
      }catch{/* The scan is independent of local storage. */}
    }
    const coverage=make('small',available.length+'/'+rows.length+' mit M5 und M15 · keine Entry-Freigabe'+
      (gaps.length?' · Ungeprüft: '+gaps.join(', '):''));
    focus.append(coverage);
    home.replaceChildren(make('small','JARVIS · TRADING · '+available.length+'/'+rows.length+' · '+fmt(start)+' CH'),make('strong',title),make('span',pick&&pick.rank<=3?pick.reason+' '+next:next));
    const ready=available.filter(r=>r.focus.rank===0);
    const fresh=ready.filter(r=>!focusKeys.has(r.focus.key));
    if(primed&&fresh.length&&el('grFocusAlerts').checked){
      const note=make('button','Neu · '+fresh.map(r=>r.symbol).join(', ')+' · Sweep und Muster prüfen');
      note.type='button';note.onclick=()=>el('grScan').querySelector('[data-market="'+fresh[0].symbol+'"]')?.click();
      focus.prepend(note);
    }
    for(const r of ready)focusKeys.add(r.focus.key);
    primed=true;
  }
  function patternText(symbol,frames,now,signals=[]){
    const p=prefs(symbol),engine=globalThis.DGRadarPlan;
    if(!engine)return 'Musterprüfung nicht geladen';
    const hits=[],missing=[],checked=[];
    for(const [id,label,span] of [['5min','M5',five],['15min','M15',quarter]]){
      if(!p.wick&&!p.flip&&!(span===five?p.m5||p.range:p.m15))continue;
      const end=Math.floor(now/span)*span;
      const count=p.flip?3:2;
      const bars=frames?.[id]?.series?.filter(b=>typeof b.datetime==='string'&&
        Date.parse(b.datetime.replace(' ','T').replace(/Z?$/,'Z'))+span<=end)||[];
      if(bars.length<count||!bars.slice(-count).every((b,i)=>
        Date.parse(b.datetime.replace(' ','T').replace(/Z?$/,'Z'))===end-(count-i)*span&&
        [b.open,b.high,b.low,b.close].every(Number.isFinite)&&b.low<=Math.min(b.open,b.close)&&b.high>=Math.max(b.open,b.close))){
        missing.push(label);continue;
      }
      checked.push(label);
      const add=(label,dir=0,primary=false)=>{hits.push(label);signals.push({label,dir,primary,start:end-span})};
      const side=bull=>bull?' ↑':' ↓';
      if(span===five&&p.m5){
        const e=engine.m5Body(bars,end);
        if(e?.confirmed)add('M5 Engulfing'+side(e.direction==='bullish'),e.direction==='bullish'?1:-1,true);
      }
      if(span===quarter&&p.m15){
        const e=globalThis.detectEngulfingCandles(bars.slice(-2).map(b=>({...b,datetime:b.datetime.replace(/Z$/,'')})))[0];
        if(e)add('M15 Engulfing'+side(e.direction==='bullish'),e.direction==='bullish'?1:-1,true);
      }
      if(p.flip){
        const f=engine.flip(bars,span,end);
        if(f?.found)add(label+' Flip'+side(f.bull),f.bull?1:-1);
      }
      if(p.wick){
        const w=engine.upperWick(bars,span,end);
        if(w?.found)add(label+(w.star?' Shooting Star':' oberer Docht'));
      }
      if(span===five&&p.range){
        const r=engine.bearishRanges(bars,end).filter(r=>!r.broken&&r.retest).at(-1);
        if(r)add('M5 Rücklauf'+(r.wicks.length?' mit Docht':''));
      }
    }
    if(!checked.length&&!missing.length)return 'Muster aus';
    if(!hits.length&&checked.length)hits.push(checked.join('/')+' · kein Treffer');
    if(missing.length)hits.push(missing.join('/')+' ungeprüft');
    return hits.join(' · ');
  }
  root.addEventListener('radar-bars',e=>{
    const d=e.detail;
    if(!d?.frames||!d.symbol)return;
    snapshots.set(d.symbol,d);
    const existing=el('grScan').querySelector('[data-market="'+d.symbol+'"] .grPatternsText');
    if(existing&&prefs(d.symbol).watch&&Date.now()-d.at<five&&d.at<=Date.now())
      existing.textContent=patternText(d.symbol,d.frames,Date.now());
  });
  el('grExtra').onchange=()=>root.dispatchEvent(new CustomEvent('radar-options',{detail:null}));
  root.addEventListener('radar-options',()=>{
    revision++;primed=false;due=0;prior.clear();alert.hidden=true;
    el('grScan').replaceChildren();
    monitor();
  });
  async function scan(){
    if(!visible()||pending||Date.now()<due)return;
    const version=revision,watched=buttons.map(b=>b.dataset.symbol).filter(s=>prefs(s).watch);
    if(!watched.length){pendingFocus('Überwachung pausiert · Märkte auswählen');el('grScanStatus').textContent='Überwachung pausiert';due=Infinity;return}
    pending=true;
    pendingFocus('Prüfe '+watched.length+' Märkte …');
    const start=Date.now(),end=Math.floor(start/quarter)*quarter;
    const frames={},reports={},boundary=Math.floor(start/five)*five;
    due=boundary+five+10000;
    el('grScanStatus').textContent='Prüfe gemeinsame Kerzenschlüsse …';
    try{
      const groups=[['BTCUSD','ETHUSD'],['EURUSD','GBPUSD']];
      const daily=watched.some(s=>['XAUUSD','XAGUSD','NAS100','SP500'].includes(s))&&fetch('./data/radar-reference.json',{cache:'no-store',signal:AbortSignal.timeout(12000)})
        .then(r=>r.ok?r.json():null).catch(()=>null);
      const gold=watched.includes('XAUUSD')&&fetch('./data/market.json',{cache:'no-store',signal:AbortSignal.timeout(12000)}).then(r=>r.ok?r.json():null).catch(()=>null);
      const results=[];
      for(const group of groups){
        if(!group.some(s=>watched.includes(s)))continue;
        if(!visible()||revision!==version){due=0;return}
        const [bars,short]=await Promise.all([15,5].map(min=>Promise.all(group.map(s=>
          min===5&&!watched.includes(s)?[]:DGRadarFeeds.quarters(s,start,min).catch(()=>[])))));
        for(let i=0;i<2;i++){
          const symbol=group[i],p=prefs(symbol);
          if(!p.watch)continue;
          frames[symbol]={'15min':{series:bars[i]}};
          frames[symbol]['5min']={series:short[i]};
          const report=session.sessionPairs(bars[i],bars[1-i],start);
          reports[symbol]=report;
          results.push(describe(group[i],report,'Kraken · M15 '+fmt(end)));
        }
      }
      const data=await daily,snap=await gold;
      if(['XAUUSD','XAU/USD'].includes(snap?.symbol)&&Date.parse(snap.updatedAt)<=start)frames.XAUUSD=snap.candlesByTimeframe;
      const sources={};
      await Promise.all(watched.map(async s=>{
        if(!['XAUUSD','XAGUSD','NAS100','SP500'].includes(s))return;
        const d=snapshots.get(s);
        if(d&&(!frames[s]||d.at>=Date.parse(snap?.updatedAt)))frames[s]=d.frames;
        const p=prefs(s);
        if(!el('grExtra').checked||revision!==version||!visible()||!(p.m5||p.m15||p.flip||p.wick||p.range))return;
        const detail={symbol:s,now:start};
        root.dispatchEvent(new CustomEvent('radar-intraday',{detail}));
        if(!detail.request){sources[s]='Twelve Data · Zugang fehlt';return}
        const data=await detail.request.catch(()=>null);
        if(data?.['5min']?.series?.length){frames[s]=data;sources[s]='Twelve Data'}
        else sources[s]='Twelve Data · Abruf fehlgeschlagen';
      }));
      for(const symbol of ['NAS100','SP500']){
        if(!watched.includes(symbol))continue;
        const report=session.indexPairs(symbol,data,start);
        results.push(describe(symbol,report,report?'US-Schluss · '+report.prior+' → '+new Date(report.end).toISOString().slice(0,10):'Tagesdaten fehlen',true));
      }
      const metals=data?.metals;
      for(const symbol of ['XAUUSD','XAGUSD']){
        if(!watched.includes(symbol))continue;
        const report=metals?.end<=start&&Math.floor(metals.end/86400000)===Math.floor(start/86400000)?metals:null;
        const ordered=symbol==='XAGUSD'&&report?{levels:report.levels.map(l=>({...l,own:l.peer,peer:l.own,solo:l.solo==='peer'?'own':l.solo==='own'?'peer':null}))}:report;
        const row=describe(symbol,ordered,report?'Snapshot · '+fmt(report.end):'M15-Snapshot fehlt',true);
        results.push({...row,symbol});
      }
      if(revision!==version||!visible()||Date.now()>=boundary+five){due=0;return}
      for(const row of results){
        const signals=[],symbol=row.symbol;
        if(!reports[symbol]&&frames[symbol]?.['15min']&&frames[session.partner(symbol)]?.['15min']){
          reports[symbol]=session.sessionPairs(frames[symbol]['15min'].series,frames[session.partner(symbol)]['15min'].series,start);
        }
        try{
          row.patterns=patternText(symbol,frames[symbol],start,signals);
          row.focus=DGRadarFocus.assess(symbol,frames[symbol],reports[symbol],start,signals,prefs(symbol));
        }catch{row.focus={symbol,rank:6};row.patterns='Muster ungeprüft'}
      }
      results.sort((a,b)=>a.focus.rank-b.focus.rank||a.rank-b.rank);
      const grid=el('grScan');grid.replaceChildren();
      const events=[];
      for(const row of results){
        const button=make('button','');button.type='button';
        button.dataset.rank=String(row.rank);
        button.append(make('b',row.symbol),make('span',row.text),make('small',row.source));
        button.dataset.market=row.symbol;
        const info=make('span',row.patterns);
        if(row.focus.rank<4)button.append(make('small',row.focus.title));
        if(sources[row.symbol])button.append(make('small',sources[row.symbol]));
        info.className='grPatternsText';button.append(info);
        button.onclick=()=>{
          buttons.find(b=>b.dataset.symbol===row.symbol)?.click();
          desk.open=false;
          if(!el('grList').hidden)el('grToggle').click();
          el('grBrief').scrollIntoView({block:'nearest'});
        };
        grid.append(button);
        if(row.rank===0&&prior.has(row.symbol)&&prior.get(row.symbol)!==row.key&&(['BTCUSD','EURUSD'].includes(row.symbol)||!watched.includes(session.partner(row.symbol))))
          events.push(row.symbol+' / '+session.partner(row.symbol)+' · '+row.text);
        if(row.rank<2)prior.set(row.symbol,row.key);
      }
      paintFocus(results,start);
      if(events.length&&el('grAlerts').checked){
        lastAlert=fmt(end)+' CH · '+events.join(' · ');
        alert.textContent=lastAlert;
        alert.hidden=false;
      }
      const gaps=results.filter(r=>r.rank===3).length;
      if(results.some(r=>r.rank===3&&['BTCUSD','ETHUSD','EURUSD','GBPUSD'].includes(r.symbol)))due=Math.min(due,Date.now()+60000);
      const unavailable=results.filter(r=>r.rank===3).map(r=>r.symbol);
      const labels=[['BTCUSD','BTC/ETH'],['EURUSD','EUR/GBP'],['NAS100','NAS/S&P'],['XAUUSD','Gold/Silber']]
        .filter(([symbol])=>unavailable.includes(symbol)||unavailable.includes(session.partner(symbol))).map(([,label])=>label);
      const dailyCount=results.filter(r=>r.rank===2&&['NAS100','SP500'].includes(r.symbol)).length;
      el('grScanStatus').textContent=(results.length-gaps)+'/'+results.length+' Paarvergleiche · '+(dailyCount?dailyCount+' mit Tagesdaten · ':'')+fmt(start)+' CH'+
        (labels.length?' · Offen: '+labels.join(', '):'');
    }catch{
      pendingFocus('Marktdaten fehlen · neuer Versuch in einer Minute');
      due=Date.now()+60000;
      el('grScan').replaceChildren();
      el('grScanStatus').textContent='Vergleich fehlgeschlagen · Neuversuch in einer Minute';
    }finally{pending=false;if(revision!==version){due=0;monitor()}}
  }
  function monitor(){
    if(!visible())return;
    if(focusEnd&&Date.now()>=focusEnd){focusEnd=0;pendingFocus('Warte auf den neuen M5-Schluss …');el('grScan').replaceChildren()}
    if(Date.now()>=due&&due>0&&!pending)el('grScan').replaceChildren();
    scan();
  }
  el('grRefresh').addEventListener('click',()=>{due=0;monitor()});
  new MutationObserver(monitor).observe(document.body,{attributes:true,attributeFilter:['data-dgos-route']});
  setInterval(monitor,5000);
  window.addEventListener('hashchange',monitor);
  document.addEventListener('visibilitychange',monitor);
  el('tradingWorkspace').addEventListener('toggle',monitor);
  desk.addEventListener('toggle',monitor);
  el('grAlerts').onchange=()=>{if(!el('grAlerts').checked)alert.hidden=true};
  alert.onclick=()=>{alert.hidden=true;desk.open=true};
  monitor();

  // Save only the visible analysis and the user's own notes, never provider keys.
  const journalKey='dgos.radar.journal.v1';
  const read=()=>JSON.parse(localStorage.getItem(journalKey)||'[]');
  function entries(){
    const list=el('grEntries');
    list.replaceChildren();
    try{
      const rows=read();
      el('grCount').textContent=rows.length+' lokal';
      for(const row of rows){
        const item=make('details','');
        item.append(make('summary',row.symbol+' · '+fmt(row.saved)+' · '+row.kind),
          make('p',row.note),make('p',row.brief));
        if(row.scenario)item.append(make('small',row.scenario));
        const label=make('label','Was nimmst du daraus mit?');
        const lesson=make('textarea','');
        lesson.rows=2;lesson.value=row.lesson||'';label.append(lesson);
        const save=make('button','Rückblick speichern');save.type='button';
        save.onclick=()=>{
          try{
            const current=read(),saved=current.find(r=>r.saved===row.saved&&r.symbol===row.symbol);
            if(!saved)throw Error();
            saved.lesson=lesson.value.trim();
            localStorage.setItem(journalKey,JSON.stringify(current));
            save.textContent='Lokal gespeichert';
          }catch{save.textContent='Speichern fehlgeschlagen'}
        };
        lesson.oninput=()=>{save.textContent='Rückblick speichern'};
        item.append(label,save);list.append(item);
      }
    }catch{el('grCount').textContent='Speicher nicht lesbar'}
  }
  el('grSave').onclick=()=>{
    const input=el('grNote'),note=input.value.trim();
    if(!note){el('grResult').textContent='Bitte begründe deine Einschätzung.';input.focus();return}
    try{
      const symbol=el('tradingWorkspace').dataset.asset;
      const brief=[el('grTime'),el('grPrice'),el('grBrief')].map(n=>n.innerText).join('\n');
      const rows=read();
      const scenario=Date.now()<focusEnd?focusByMarket.get(symbol)?.tag:undefined;
      rows.unshift({symbol,brief,scenario,saved:Date.now(),kind:el('grKind').value,note});
      localStorage.setItem(journalKey,JSON.stringify(rows));
      input.value='';entries();el('grResult').textContent='Auf diesem Gerät gespeichert.';
    }catch{el('grResult').textContent='Speichern fehlgeschlagen. Notiz bleibt im Feld.'}
  };
  el('grExport').onclick=()=>{
    try{
      const url=URL.createObjectURL(new Blob([JSON.stringify(read(),null,2)],{type:'application/json'}));
      const link=make('a','');link.href=url;link.download='DG-Journal.json';link.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
    }catch{el('grResult').textContent='Export fehlgeschlagen.'}
  };
  entries();
  const replay=el('grReplay');
  function review(){
    replay.replaceChildren();
    if(!globalThis.DGRadarPlan){replay.append(make('p','Sessionplan fehlt. Bitte Update antippen.'));return}
    const cases=selectedBars?DGRadarPlan.replay(selectedBars.bars,selectedBars.at):[];
    if(!cases.length)replay.append(make('p','Keine vollständige, passende Sitzung im geladenen M5-Verlauf.'));
    for(const c of cases){
      const events=[[c.lostAt,'M5-Rückkehr verloren'],[c.hitAt,'Ziel berührt']]
        .filter(([at])=>at).sort((a,b)=>a[0]-b[0]);
      replay.append(make('p',c.date+' · '+c.side+'-Idee · Sweep '+c.level+' → Ziel '+c.target+' · '+c.outcome));
      for(const [at,label] of events)replay.append(make('p',fmt(at)+' CH · '+label));
    }
  }
  el('grReview').addEventListener('toggle',review);
  root.addEventListener('radar-bars',e=>{selectedBars=e.detail;if(el('grReview').open)review()});
})();
