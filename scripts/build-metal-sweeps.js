// Optional addition to the gold workflow. Publish derived levels only.
const fs=require('node:fs');
require('../radar-session');
const step=900000;
function derive(gold,silver,now){
  if(gold.symbol!=='XAU/USD'||silver.meta?.symbol!=='XAG/USD'||silver.meta.interval!=='15min')return null;
  const end=Math.floor(now/step)*step;
  const a=gold.candlesByTimeframe['15min'].series;
  const b=silver.values.map(v=>({datetime:v.datetime,high:+v.high,low:+v.low,close:+v.close})).reverse();
  const pairs=globalThis.DGRadarSession.sessionPairs(a,b,end);
  if(!pairs.levels.some(l=>l.name==='Asia'))return null;
  return pairs;
}
async function update(){
  const key=process.env.TWELVEDATA_API_KEY;
  const gold=require('../data/market.json');
  const when=Date.parse(gold.updatedAt),hour=new Date(when).getUTCHours();
  const path='data/radar-reference.json',data=JSON.parse(fs.readFileSync(path));
  const hourId=Math.floor(when/3600000);
  if(!key||!Number.isFinite(when)||hour<8||hour>21||new Date(when).getUTCDay()===6||
     data.metalAttempt>=hourId||!gold.candlesByTimeframe['15min']?.series?.length)return;
  data.metalAttempt=hourId;
  try{
    // The gold run consumes its own minute quota first.
    await new Promise(resolve=>setTimeout(resolve,61000));
    const r=await fetch('https://api.twelvedata.com/time_series?symbol=XAG%2FUSD&interval=15min&outputsize=160&timezone=UTC',
      {headers:{Authorization:'apikey '+key},redirect:'error',signal:AbortSignal.timeout(15000)});
    const result=r.ok&&derive(gold,await r.json(),when);
    if(result)data.metals=result;
    console.log(result?'Metal sweep report updated':'No verified matching metal candles');
  }catch{console.warn('Optional silver data unavailable')}
  fs.writeFileSync(path,JSON.stringify(data,null,2)+'\n');
}
if(require.main===module)update().catch(()=>{console.warn('Metal reference unchanged')});
module.exports={derive};
