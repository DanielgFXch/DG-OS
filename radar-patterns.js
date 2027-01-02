(()=>{
  const five=300000,quarter=900000;
  function patternText(p,frames,now,signals=[]){
    const engine=globalThis.DGRadarPlan;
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
  globalThis.DGRadarPatterns=patternText;
})();
