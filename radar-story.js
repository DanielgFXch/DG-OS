// Read-only view of the existing M5 focus, M15 comparison and D1/H4 votes.
(()=>{
  const five=300000,hour=3600000;
  const stamp=b=>Date.parse(b.datetime.replace(' ','T').replace(/Z?$/,'Z'));
  const ch=new Intl.DateTimeFormat('de-CH',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Zurich'});
  function describe(pick,frames,report,now){
    const {symbol,rank}=pick;
    if(rank===6)return null;
    const end=Math.floor(now/five)*five;
    const bars=frames['5min'].series.filter(b=>stamp(b)<end);
    const cash=['SP500','NAS100'].includes(symbol);
    const levels=DGRadarFocus.levels(bars,end,[],cash);
    const s=levels[0];
    if(!s)return null;
    const fmt=n=>n.toFixed(['EURUSD','GBPUSD'].includes(symbol)?5:symbol==='XAGUSD'?3:2);
    const events=[];
    const add=(at,text)=>events.push({at,text});
    const base=Math.floor(end/(24*hour))*24*hour;
    // levels() has already validated continuity. Keep touches before a sweep
    // in their actual order, including two events in the same M5 bar.
    const window={'Asia':[0,8],'London':[8,16],'NY gestern':[-11,-3],'US-Vortag':[-72,0]}[s.name];
    const split=base+window[1]*hour;
    const ref=bars.filter(b=>stamp(b)>=base+window[0]*hour&&stamp(b)<split).slice(cash?-78:0);
    const later=bars.filter(b=>stamp(b)>=split);
    const opposite=s.upper?Math.min(...ref.map(b=>b.low)):Math.max(...ref.map(b=>b.high));
    const hit=later.find(b=>s.upper?b.low<=opposite:b.high>=opposite);
    const name=s.name+(s.upper?' High ':' Low ')+fmt(s.level);
    const cross=later.find(b=>s.upper?b.high>s.level:b.low<s.level);
    if(cross&&stamp(cross)+five<s.at)add(stamp(cross)+five,name+(s.upper?' überschritten.':' unterschritten.'));
    add(s.at,name+' gesweept. M5 schloss '+(s.upper?'darunter':'darüber')+'.');
    if(!s.target&&hit)add(stamp(hit)+five,s.name+(s.upper?' Low ':' High ')+fmt(opposite)+' berührt.');
    const pair=report?.end===Math.floor(now/900000)*900000&&report.levels.find(l=>l.name===s.name&&l.upper===s.upper&&l.own.level===s.level);
    let divergence=null;
    if(pair?.solo==='own'&&report.end>=s.at){
      const peer=DGRadarSession.partner(symbol);
      divergence=(s.upper?'Bärische':'Bullische')+' Divergenz · '+peer+' hielt '+fmt(pair.peer.level)+' bis '+ch.format(report.end)+' CH.';
      add(report.end,peer+' hielt '+(s.upper?'sein Hoch':'sein Tief')+' bei '+fmt(pair.peer.level)+' bis zum M15-Schluss.');
    }
    if(rank===3&&levels.some(l=>l.upper!==s.upper)){
      const other=levels.find(l=>l.upper!==s.upper);
      add(other.at,other.name+(other.upper?' High ':' Low ')+fmt(other.level)+' ebenfalls gesweept.');
    }
    const before=hit&&cross&&stamp(hit)<stamp(cross);
    const explanation=before?s.name+(s.upper?' Low':' High')+' war schon vor dem Sweep berührt.':'Das Gegenziel wurde bereits berührt.';
    events.sort((a,b)=>a.at-b.at);
    const sweep=name+' gesweept. M5 schloss um '+ch.format(s.at)+(s.upper?' darunter.':' darüber.');
    return {sweep,divergence,side:s.upper?-1:1,spent:!s.target,explanation,events:events.map(e=>({...e,clock:(e.at<base?'Gestern ':'')+ch.format(e.at)}))};
  }
  function verdict(pick,view){
    const wait={label:'WARTEN',tone:'wait',status:'Kein Entry'};
    if(!pick||pick.rank===6)return wait;
    const story=pick.story;
    if(!view||view.historical||!view.direction||view.opposed)return {...wait,status:view?.opposed?'D1 und H4 uneinig':'Richtung offen'};
    const {direction,frame}=view;
    const clash=pick.rank===3||view.conflict||story&&story.side!==direction;
    if(clash)return {...wait,status:'Widersprüchliche Signale'};
    const confirmed=pick.rank===0&&story&&!story.spent&&view.review;
    return {label:direction>0?'↑ BUY':'↓ SELL',tone:direction>0?'buy':'sell',frame,
      status:story?.spent?'WARTEN · Ziel berührt':confirmed?'Setup prüfen':'WARTEN · Setup offen'};
  }
  // Explain the existing decision. No scoring, new confirmations or order logic.
  function interpret(pick,view,prefs,asia){
    const result=verdict(pick,view),story=pick?.story;
    const why=[],against=[],next=[];
    const summary={result,why,against,next};
    if(!prefs.watch){
      why.push('Überwachung ausgeschaltet.');
      next.push('Unter „Märkte & Muster“ aktivieren.');
      return summary;
    }
    if(!pick||pick.rank===6){
      why.push('M5 oder M15 fehlen oder sind veraltet.');
      next.push('Aktuelle Kerzen abwarten. Ein Kurs allein belegt keinen Sweep.');
      return summary;
    }
    if(!view||view.historical){
      why.push(view?.historical?'Nur historischer Kontext.':'Aktuelle Trendprüfung fehlt.');
      if(story)why.push(story.sweep);
      else why.push(pick.reason);
      next.push('Kurs und Struktur aktualisieren. Keine aktuelle Richtung ableitbar.');
      return summary;
    }
    const buy=view.direction>0;
    const history=!asia?.custom&&asia?.highlights.find(h=>h.tf===5&&h.id===(buy?'low':'high'));
    const interrupted=!story&&view.direction&&history&&['lost','again'].includes(history.state);
    if(view.opposed)against.push('D1 und H4 zeigen in verschiedene Richtungen.');
    else if(view.direction)why.push(view.frame+(buy?' aufwärts.':' abwärts.'));
    else why.push('D1 und H4 liefern keine klare Richtung.');
    if(story){
      const list=view.direction&&story.side!==view.direction?against:why;
      list.push(story.sweep);
      if(story.divergence)list.push(story.divergence);
      if(story.spent)against.push(story.explanation);
    }else if(interrupted){
      against.push(history.state==='again'?'Die erste M5-Rückkehr hielt nicht. Die erneute Rückkehr allein bestätigt kein Setup.':'Der M5-Schluss hat die Sweep-Rückkehr aufgehoben.');
    }else if(pick.rank!==3)why.push(pick.reason);
    if(pick.rank===3)against.push(pick.reason);
    if(view.pairConflict)against.push('Die Paar-Sweeps widersprechen der Richtung.');
    if(view.zoneConflict)against.push('Bullische und bärische Zonen überlappen am Kurs.');
    if(view.counterZone)against.push(view.counterZone);
    if(result.tone==='wait'){
      next.push('Erst eine klare Struktur und einen dazu passenden Sweep mit Rückkehr abwarten.');
      if(!story&&pick.rank!==3)next.push(pick.next);
      return summary;
    }
    if(story?.spent)next.push('Neuen Sweep mit Rückkehr und ein neues offenes Ziel abwarten.');
    else if(interrupted)next.push('Neue Liquidität und eine bestätigte Rückkehr am passenden Level abwarten.');
    else if(!story)next.push(buy?'Auf einen Tief-Sweep mit M5-Schluss darüber achten.':'Auf einen Hoch-Sweep mit M5-Schluss darunter achten.');
    else if(!view.intact)next.push('Die Rückkehr ist im Detailcheck nicht gesichert. Erneut prüfen.');
    if(story&&!story.spent&&view.intact&&view.confirmation&&pick.rank===0){
      why.push(view.confirmation+'-Engulfing an der passenden FVG bestätigt.');
      if(!view.pairChecked)next.push('M15-Paarvergleich fehlt.');
      if(!view.hasTarget)next.push('Offenes Ziel prüfen.');
      if(view.missing.length)next.push('Fehlende Zeitrahmen prüfen · '+view.missing.join(', '));
      next.push('Risiko und Nachrichten manuell prüfen.');
    }else{
      next.push(view.candidate||'Eine passende H1- oder H4-Zone ist noch offen.');
      const tf=prefs.m5&&prefs.m15?'M5 oder M15':prefs.m5?'M5':prefs.m15?'M15':'';
      next.push(tf?(buy?'Bullisches':'Bärisches')+' Engulfing am Level abwarten ('+tf+').':'Engulfing-Prüfung ausgeschaltet.');
    }
    return summary;
  }
  globalThis.DGRadarStory={describe,verdict,interpret};
})();
