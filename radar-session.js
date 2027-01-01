// DG §§2, 8, 13. UTC windows match trading-session-clock.js.
// All inputs are closed bars. Never infer a missing path through a gap.
(()=>{
  const hour=3600000,quarter=hour/4;
  const time=b=>Date.parse(b.datetime.replace(' ','T')+'Z');
  function windowOf(bars,start,end,step){
    const rows=bars.filter(b=>time(b)>=start&&time(b)<end);
    return rows.length===(end-start)/step&&rows.every((b,i)=>time(b)===start+i*step)?rows:null;
  }
  const low=bars=>Math.min(...bars.map(b=>b.low));
  const high=bars=>Math.max(...bars.map(b=>b.high));
  function sweep(rows,level,upper){
    const crossed=rows.findIndex(b=>upper?b.high>level:b.low<level);
    if(crossed<0)return null;
    return rows.slice(crossed).find(b=>upper?b.close<level:b.close>level)||null;
  }
  function session(m5,at){
    const base=Math.floor(at/(24*hour))*24*hour,end=Math.floor(at/300000)*300000;
    const london=base+8*hour,ny=base+13*hour;
    if(end<=london)return null;
    const rows=windowOf(m5,base,end,300000);
    if(!rows)return null;
    const asia=rows.slice(0,96),before=rows.slice(96,156),later=rows.slice(96);
    const hi=high(asia),lo=low(asia);
    const up=sweep(before,hi,true),down=sweep(before,lo,false);
    if(!up&&!down)return null;
    if(up&&down)return {both:true,hi,lo};
    const sell=!!up,level=sell?hi:lo,target=sell?lo:hi;
    const hit=later.find(b=>sell?b.low<=target:b.high>=target);
    const lost=rows.at(-1).close;
    return {sell,level,target,at:time(up||down)+300000,hit:hit&&time(hit)+300000,
      invalid:sell?lost>=level:lost<=level,phase:end<ny?'Vor NY':end<base+21*hour?'New York':'Rückblick'};
  }
  function compare(btc,eth,at){
    const end=Math.floor(at/quarter)*quarter,base=Math.floor(end/(24*hour))*24*hour;
    const returns=bars=>{
      const rows=windowOf(bars,end-97*quarter,end,quarter);
      if(!rows)return null;
      const r=rows.slice(1).map((b,i)=>Math.log(b.close/rows[i].close));
      const avg=r.reduce((a,b)=>a+b,0)/r.length;
      return r.map(v=>v-avg);
    };
    const x=returns(btc),y=returns(eth);
    if(!x||!y)return null;
    const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
    const scale=Math.sqrt(dot(x,x)*dot(y,y));
    if(!scale)return null;
    const result={r:dot(x,y)/scale};
    if(end<base+8*hour)return result;
    const rows=windowOf(eth,base-24*hour,base+8*hour,quarter);
    if(!rows)return result;
    const prior=low(rows.slice(0,32)),ny=rows.slice(52,84),today=low(rows.slice(96));
    const back=low(ny)<prior?sweep(rows.slice(52,96),prior,false):null;
    return {...result,prior,ny:low(ny),today,back:back&&time(back)+quarter};
  }
  // User example: connect previous NY low to today's higher Asia low.
  // Do not project until Asia closes. No score or breakout signal.
  function risingLine(bars,at){
    const end=Math.floor(at/quarter)*quarter,base=Math.floor(end/(24*hour))*24*hour;
    if(end<base+8*hour)return null;
    const rows=windowOf(bars,base-11*hour,end,quarter);
    if(!rows)return null;
    const anchor=part=>part.find(b=>b.low===low(part));
    const a=anchor(rows.slice(0,32)),b=anchor(rows.slice(44,76));
    if(a.low>=b.low)return null;
    const value=t=>a.low+(b.low-a.low)*(t-time(a))/(time(b)-time(a));
    const broken=rows.slice(76).find(c=>c.close<value(time(c)));
    return {a:a.low,b:b.low,broken:broken&&time(broken)+quarter,close:broken?.close};
  }
  globalThis.DGRadarSession={session,compare,risingLine};
})();
