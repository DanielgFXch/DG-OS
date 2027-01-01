// Evidence for observation only. No sizing, order or entry permission.
(()=>{
  const minute=60000;
  const stamp=b=>Date.parse(b.datetime.replace(' ','T')+'Z');
  function plan({price,direction,levels,near,sweep,missing,historical,conflict,pattern,m15Checked,pairChecked,divergences=[]}){
    const mixed=divergences.some(l=>l.upper)&&divergences.some(l=>!l.upper);
    const against=divergences.some(l=>direction&&(l.upper?1:-1)===direction);
    const live=!historical&&!missing.includes('5min');
    const aligned=!!(direction&&sweep&&sweep.bull===(direction>0));
    const intact=aligned&&sweep.covered&&!sweep.lost&&(sweep.bull?price>sweep.level:price<sweep.level);
    const targets=levels.filter(l=>l.high===(direction>0)&&direction*(l.level-price)>0)
      .sort((a,b)=>Math.abs(a.level-price)-Math.abs(b.level-price));
    const target=live&&direction&&!conflict?targets[0]:null;
    const bounds=live&&!direction?[true,false].map(high=>levels.filter(l=>l.high===high&&(high?l.level>price:l.level<price))
      .sort((a,b)=>Math.abs(a.level-price)-Math.abs(b.level-price))[0]).filter(Boolean):[];
    const obstacle=target&&near.find(z=>z.bull!==(direction>0)&&z.dist<Math.abs(target.level-price)&&
      (direction>0?z.hi>=price:z.lo<=price));
    const candidate=direction&&near.find(z=>z.bull===(direction>0));
    const tests=[
      ['D1 / H4',direction?'Struktur vorhanden':'Richtung offen'],
      ['M5-Sweep',!live?'Ungeprüft':intact?'Rückkehr hält':aligned?'Rückkehr prüfen':'Passender Sweep fehlt'],
      ['Paarvergleich',!pairChecked?'M15-Vergleich ungeprüft':mixed?'Gegenläufig':against?'Gegenargument':divergences.length?'Einseitiger Sweep':'Keine bestätigte Divergenz'],
      ['H1 / H4',candidate?candidate.label+'-FVG · Relevanz prüfen':'Keine passende FVG belegt'],
      ['M15',!live||!m15Checked?'Ungeprüft':pattern&&intact?'Engulfing am POI':'Muster offen'],
      ['Ziel',target?target.label:'Kein offenes Ziel belegt'],
      ['Risiko / News','Manuell prüfen']
    ];
    return {target,bounds,obstacle,intact,mixed,against,aligned,tests,
      review:!!(live&&pairChecked&&m15Checked&&intact&&pattern&&target&&!missing.length&&!conflict&&!mixed&&!against)};
  }
  // Replay at the NY boundary first. Only then reveal subsequent M5 bars.
  function replay(bars,now){
    const day=86400000,hour=3600000,results=[];
    if(!bars.length)return results;
    for(let base=Math.floor(stamp(bars[0])/day)*day;base+13*hour<=now;base+=day){
      const start=base+13*hour,end=base+21*hour;
      const idea=DGRadarSession.session(bars,start);
      if(!idea||idea.both||idea.hit||idea.invalid)continue;
      const until=Math.min(end,Math.floor(now/(5*minute))*5*minute);
      const after=bars.filter(b=>stamp(b)>=start&&stamp(b)<until);
      if(after.length!==(until-start)/(5*minute)||after.some((b,i)=>stamp(b)!==start+i*5*minute))continue;
      const hit=after.find(b=>idea.sell?b.low<=idea.target:b.high>=idea.target);
      const lost=after.find(b=>idea.sell?b.close>=idea.level:b.close<=idea.level);
      const outcome=hit&&hit===lost?'Reihenfolge unklar':hit&&(!lost||stamp(hit)<stamp(lost))?'Ziel zuerst':lost?'Rückkehr verloren':until===end?'Offen bis NY-Ende':'NY läuft';
      results.push({date:new Date(base).toISOString().slice(0,10),side:idea.sell?'Sell':'Buy',level:idea.level,target:idea.target,outcome,hitAt:hit&&stamp(hit)+5*minute,lostAt:lost&&stamp(lost)+5*minute});
    }
    return results;
  }
  globalThis.DGRadarPlan={plan,replay};
})();
