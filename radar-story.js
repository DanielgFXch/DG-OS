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
    if(pair?.solo==='own'&&report.end>=s.at){
      const peer=DGRadarSession.partner(symbol);
      add(report.end,peer+' hielt '+(s.upper?'sein Hoch':'sein Tief')+' bei '+fmt(pair.peer.level)+' bis zum M15-Schluss.');
    }
    if(rank===3&&levels.some(l=>l.upper!==s.upper)){
      const other=levels.find(l=>l.upper!==s.upper);
      add(other.at,other.name+(other.upper?' High ':' Low ')+fmt(other.level)+' ebenfalls gesweept.');
    }
    const before=hit&&cross&&stamp(hit)<stamp(cross);
    const explanation=before?s.name+(s.upper?' Low':' High')+' war schon vor dem Sweep berührt.':'Das Gegenziel wurde bereits berührt.';
    events.sort((a,b)=>a.at-b.at);
    return {side:s.upper?-1:1,spent:!s.target,explanation,events:events.map(e=>({...e,clock:(e.at<base?'Gestern ':'')+ch.format(e.at)}))};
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
  globalThis.DGRadarStory={describe,verdict};
})();
