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
  // Each market has its own level, but both must cover identical observation windows.
  function levelState(level,rows,upper){
    let state='held',returned=null;
    const sign=upper?1:-1;
    for(const b of rows){
      const probe=sign*((upper?b.high:b.low)-level);
      if(probe===0&&state==='held')state='touch';
      if(probe>0&&state!=='swept')state='broken';
      if(state==='broken'&&sign*(b.close-level)<0){
        state='swept';
        returned=b.datetime?.length>10?time(b)+quarter:null;
      }
      if(state==='swept'&&sign*(b.close-level)>=0)state='lost';
      if(state==='lost'&&sign*(b.close-level)<0){
        state='swept';
        returned=time(b)+quarter;
      }
    }
    return {level,state,returned};
  }
  function compareLevels(name,a,b,left,right){
    return [false,true].map(upper=>{
      const extreme=upper?high:low;
      const own=levelState(extreme(a),left,upper),peer=levelState(extreme(b),right,upper);
      const holds=s=>s==='held'||s==='touch';
      const solo=own.state==='swept'&&holds(peer.state)?'own':peer.state==='swept'&&holds(own.state)?'peer':null;
      return {name,upper,own,peer,solo};
    });
  }
  const rangeOK=b=>[b?.low,b?.high,b?.close].every(v=>Number.isFinite(v)&&v>0)&&b.low<=b.close&&b.close<=b.high;
  function sessionPairs(left,right,at){
    const end=Math.floor(at/quarter)*quarter,base=Math.floor(end/(24*hour))*24*hour;
    const levels=[];
    for(const [name,start,stop] of [['Asia',0,8],['London',8,16],['NY gestern',-11,-3]]){
      const from=base+start*hour,until=base+stop*hour;
      if(end<=until)continue;
      const a=windowOf(left,from,end,quarter),b=windowOf(right,from,end,quarter);
      if(!a||!b||!a.every(rangeOK)||!b.every(rangeOK))continue;
      const n=(until-from)/quarter;
      levels.push(...compareLevels(name,a.slice(0,n),b.slice(0,n),a.slice(n),b.slice(n)));
    }
    return {end,levels};
  }
  function indexPairs(symbol,data,now){
    const codes={NAS100:'NDX',SP500:'GSPC'},other=partner(symbol);
    const a=data?.[symbol],b=data?.[other];
    if(!codes[symbol]||a?.code!==codes[symbol]||b?.code!==codes[other])return null;
    if(![a,b,a.prior,b.prior].every(rangeOK)||a.datetime!==b.datetime||a.prior.datetime!==b.prior.datetime)return null;
    const end=Date.parse(a.datetime+'T21:00:00Z');
    if(!(Date.parse(a.prior.datetime+'T21:00:00Z')<end&&end<=now))return null;
    return {end,prior:a.prior.datetime,levels:compareLevels('Vortag',[a.prior],[b.prior],[a],[b])};
  }
  const pairs=[['BTCUSD','ETHUSD'],['EURUSD','GBPUSD'],['XAUUSD','XAGUSD'],['NAS100','SP500']];
  const partner=symbol=>pairs.find(p=>p.includes(symbol))?.find(s=>s!==symbol);
  function metrics(a,b){
    if(a.length!==b.length||a.length<3||![...a,...b].every(v=>Number.isFinite(v)&&v>0))return null;
    const centered=values=>{
      const r=values.slice(1).map((v,i)=>Math.log(v/values[i]));
      const avg=r.reduce((sum,n)=>sum+n,0)/r.length;
      return r.map(v=>v-avg);
    };
    const x=centered(a),y=centered(b);
    const dot=(u,v)=>u.reduce((sum,n,i)=>sum+n*v[i],0);
    const scale=Math.sqrt(dot(x,x)*dot(y,y));
    if(!scale)return null;
    const change=values=>100*(values.at(-1)/values.at(-2)-1);
    const r=Math.max(-1,Math.min(1,dot(x,y)/scale));
    return {r,own:change(a),peer:change(b),count:a.length-1};
  }
  function daily(symbol,data,now){
    const other=partner(symbol);
    if(!other||!data)return null;
    const index=['NAS100','SP500'].includes(symbol);
    let dates,a,b;
    if(index){
      const left=data[symbol],right=data[other];
      const codes={NAS100:'NDX',SP500:'GSPC'};
      if(left?.code!==codes[symbol]||right?.code!==codes[other])return null;
      dates=left.dates;a=left.closes;b=right.closes;
      if(!Array.isArray(dates)||dates.length!==20||dates.at(-1)!==left.datetime||left.datetime!==right.datetime||
        dates.some((d,i)=>right.dates?.[i]!==d)||a?.length!==20||b?.length!==20)return null;
    }else{
      if(!['XAUUSD','XAGUSD','EURUSD','GBPUSD'].includes(symbol)||!Array.isArray(data.usdRates))return null;
      const rows=data.usdRates.slice(-21);
      if(rows.length!==21)return null;
      dates=rows.map(row=>row.date);a=rows.map(row=>row[symbol]);b=rows.map(row=>row[other]);
    }
    const times=dates.map(d=>Date.parse(d+'T00:00:00Z'));
    if(times.some((v,i)=>!Number.isFinite(v)||v>now||i>0&&(v<=times[i-1]||!index&&v-times[i-1]!==86400000)))return null;
    const stats=metrics(a,b);
    return stats&&{...stats,date:dates.at(-1),index};
  }
  function intraday(own,peer,at){
    const end=Math.floor(at/quarter)*quarter;
    const align=bars=>windowOf(bars,end-97*quarter,end,quarter);
    const left=align(own),right=align(peer);
    if(!left||!right)return null;
    const stats=metrics(left.map(b=>b.close),right.map(b=>b.close));
    if(!stats)return null;
    // Only describe a partner sweep if the entire Asia session and return are visible.
    const base=Math.floor(end/(24*hour))*24*hour;
    const today=windowOf(peer,base,end,quarter);
    if(today&&today.length>32){
      const asia=today.slice(0,32),later=today.slice(32);
      const hi=high(asia),lo=low(asia);
      const up=sweep(later,hi,true),down=sweep(later,lo,false);
      const latest=later.at(-1).close;
      if(down&&!up&&latest>lo)stats.reaction={side:1,level:lo,at:time(down)+quarter};
      if(up&&!down&&latest<hi)stats.reaction={side:-1,level:hi,at:time(up)+quarter};
    }
    return {...stats,end};
  }
  function interpret(stats,direction){
    if(!stats)return 'missing';
    if(stats.r<=0)return 'inactive';
    const side=Math.sign(stats.peer);
    if(!side||!stats.own)return 'flat';
    if(side!==Math.sign(stats.own))return 'divergence';
    if(stats.reaction&&stats.reaction.side!==side)return 'mixed';
    if(!direction||stats.date)return 'aligned';
    return direction===side?'support':'opposition';
  }
  function compare(btc,eth,at){
    const end=Math.floor(at/quarter)*quarter,base=Math.floor(end/(24*hour))*24*hour;
    const result=intraday(btc,eth,at);
    if(!result)return null;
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
  globalThis.DGRadarSession={session,compare,risingLine,levelState,sessionPairs,indexPairs,partner,metrics,daily,intraday,interpret};
})();
