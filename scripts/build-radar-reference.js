// Closed US index sessions only. Never treat the trailing quote as a bar.
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const {computeTimeframeBrain,biasVoteFromStructure}=require('../marketBrain');
const path='data/radar-reference.json';
const reference=fs.existsSync(path)?JSON.parse(fs.readFileSync(path)):{};
function fetchJSON(url){
  return JSON.parse(execFileSync('curl',['-fsSL','--max-time','8','-A','DGOS market dashboard',url],{encoding:'utf8'}));
}
function session(code,now){
  const r=fetchJSON('https://query1.finance.yahoo.com/v8/finance/chart/%5E'+code+'?interval=1d&range=6mo').chart.result[0];
  if(r.meta.symbol!=='^'+code||r.meta.currency!=='USD'||r.meta.instrumentType!=='INDEX'||r.meta.dataGranularity!=='1d')throw Error('metadata');
  const q=r.indicators.quote[0];
  const bars=r.timestamp.map((t,i)=>({datetime:new Date(t*1000).toISOString().slice(0,10),
    open:q.open[i],high:q.high[i],low:q.low[i],close:q.close[i]}))
    .filter(b=>Date.parse(b.datetime+'T21:00:00Z')<=now);
  if(bars.length<20||bars.some((b,i)=>!([b.open,b.high,b.low,b.close].every(v=>Number.isFinite(v)&&v>0)&&
    b.low<=Math.min(b.open,b.close)&&b.high>=Math.max(b.open,b.close))||i&&b.datetime<=bars[i-1].datetime))throw Error('invalid bars');
  const {datetime,high,low,close}=bars.at(-1);
  const direction=biasVoteFromStructure(computeTimeframeBrain(bars,'Daily'));
  return {code,datetime,high,low,close,direction,prior:bars.at(-2),previous:bars.at(-2).close,dates:bars.slice(-20).map(b=>b.datetime),closes:bars.slice(-20).map(b=>b.close)};
}
for(const [symbol,code] of [['NAS100','NDX'],['SP500','GSPC']]){
  try{
    const next=session(code,Date.now());
    if(!reference[symbol]||next.datetime>=reference[symbol].datetime)reference[symbol]=next;
    console.log(symbol,next.datetime);
  }catch{console.warn(symbol,'No verified update. Keeping previous date.')}
}
// Keep both sides of each daily comparison from the same dated USD table.
// Only fetch missing dates. Never interpolate a gap or update a single leg.
const existing=new Map((reference.usdRates||[]).map(row=>[row.date,row]));
const today=Date.now();
const rates=[];
for(let i=0;i<22;i++){
  const date=new Date(today-i*86400000).toISOString().slice(0,10);
  try{
    let row=existing.get(date);
    if(!row){
      const data=fetchJSON('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@'+date+'/v1/currencies/usd.json');
      if(data.date!==date)throw Error('wrong date');
      row={date};
      for(const key of ['xau','xag','eur','gbp']){
        const value=data.usd[key];
        if(!Number.isFinite(value)||value<=0)throw Error('invalid rate');
        row[key.toUpperCase()+'USD']=1/value;
      }
    }
    rates.unshift(row);
  }catch{console.warn('USD reference unavailable',date)}
}
if(rates.length>=21)reference.usdRates=rates;
fs.writeFileSync(path,JSON.stringify(reference,null,2)+'\n');
