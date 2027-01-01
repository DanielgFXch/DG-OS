// Foreground-only scanner, local journal and historical session review.
(()=>{
  const el=id=>document.getElementById(id);
  const root=el('goldRadar'),desk=el('grDeskTools');
  if(!root||!desk)return;
  const buttons=Array.from(el('grWatch').querySelectorAll('button[data-symbol]'));
  const session=DGRadarSession,quarter=900000;
  const make=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
  const fmt=t=>new Intl.DateTimeFormat('de-CH',{timeZone:'Europe/Zurich',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}).format(t);
  const visible=()=>!document.hidden&&el('tradingWorkspace').open&&document.body.dataset.dgosRoute==='trading';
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
  async function scan(){
    if(!visible()||pending||Date.now()<due)return;
    pending=true;
    const start=Date.now(),end=Math.floor(start/quarter)*quarter;
    due=end+quarter+10000;
    el('grScanStatus').textContent='Prüfe gemeinsame Kerzenschlüsse …';
    try{
      const groups=[['BTCUSD','ETHUSD'],['EURUSD','GBPUSD']];
      const daily=fetch('./data/radar-reference.json',{cache:'no-store',signal:AbortSignal.timeout(12000)})
        .then(r=>r.ok?r.json():null).catch(()=>null);
      const results=[];
      for(const group of groups){
        if(!visible()){due=0;return}
        const bars=await Promise.all(group.map(s=>DGRadarFeeds.quarters(s,start).catch(()=>[])));
        for(let i=0;i<2;i++){
          const report=session.sessionPairs(bars[i],bars[1-i],start);
          results.push(describe(group[i],report,'Kraken · M15 '+fmt(end)));
        }
      }
      const data=await daily;
      for(const symbol of ['NAS100','SP500']){
        const report=session.indexPairs(symbol,data,start);
        results.push(describe(symbol,report,report?'US-Schluss · '+report.prior+' → '+new Date(report.end).toISOString().slice(0,10):'Tagesdaten fehlen',true));
      }
      const metals=data?.metals;
      for(const symbol of ['XAUUSD','XAGUSD']){
        const report=metals?.end<=start&&Math.floor(metals.end/86400000)===Math.floor(start/86400000)?metals:null;
        const ordered=symbol==='XAGUSD'&&report?{levels:report.levels.map(l=>({...l,own:l.peer,peer:l.own,solo:l.solo==='peer'?'own':l.solo==='own'?'peer':null}))}:report;
        const row=describe(symbol,ordered,report?'Snapshot · '+fmt(report.end):'M15-Snapshot fehlt',true);
        results.push({...row,symbol});
      }
      if(!visible()||Date.now()>=end+quarter){due=0;return}
      const grid=el('grScan');grid.replaceChildren();
      const events=[];
      for(const row of results.sort((a,b)=>a.rank-b.rank)){
        const button=make('button','');button.type='button';
        button.dataset.rank=String(row.rank);
        button.append(make('b',row.symbol),make('span',row.text),make('small',row.source));
        button.onclick=()=>{
          buttons.find(b=>b.dataset.symbol===row.symbol)?.click();
          desk.open=false;
          if(!el('grList').hidden)el('grToggle').click();
          el('grBrief').scrollIntoView({block:'nearest'});
        };
        grid.append(button);
        if(row.rank===0&&prior.has(row.symbol)&&prior.get(row.symbol)!==row.key&&['BTCUSD','EURUSD'].includes(row.symbol))
          events.push(row.symbol+' / '+session.partner(row.symbol)+' · '+row.text);
        if(row.rank<2)prior.set(row.symbol,row.key);
      }
      if(events.length&&el('grAlerts').checked){
        lastAlert=fmt(end)+' CH · '+events.join(' · ');
        alert.textContent=lastAlert;
        alert.hidden=false;
      }
      const gaps=results.filter(r=>r.rank===3).length;
      if(results.some(r=>r.rank===3&&['BTCUSD','ETHUSD','EURUSD','GBPUSD'].includes(r.symbol)))due=Math.min(due,Date.now()+60000);
      const unavailable=results.filter(r=>r.rank===3).map(r=>r.symbol);
      const labels=[['BTCUSD','BTC/ETH'],['EURUSD','EUR/GBP'],['NAS100','NAS/S&P'],['XAUUSD','Gold/Silber']]
        .filter(([symbol])=>unavailable.includes(symbol)).map(([,label])=>label);
      const dailyCount=results.filter(r=>r.rank===2&&['NAS100','SP500'].includes(r.symbol)).length;
      el('grScanStatus').textContent=(8-gaps)+'/8 Märkte · '+(dailyCount?dailyCount+' mit Tagesdaten · ':'')+fmt(start)+' CH'+
        (labels.length?' · Offen: '+labels.join(', '):'');
    }catch{
      due=Date.now()+60000;
      el('grScan').replaceChildren();
      el('grScanStatus').textContent='Vergleich fehlgeschlagen · Neuversuch in einer Minute';
    }finally{pending=false}
  }
  function monitor(){
    if(!visible())return;
    if(Date.now()>=due&&due>0&&!pending)el('grScan').replaceChildren();
    scan();
  }
  el('grRefresh').addEventListener('click',()=>{due=0;monitor()});
  setInterval(monitor,10000);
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
        list.append(item);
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
      rows.unshift({symbol,brief,saved:Date.now(),kind:el('grKind').value,note});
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
