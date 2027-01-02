import { createClient } from "npm:@supabase/supabase-js@2";

const ORIGIN = "https://danielgfxch.github.io";
const url = Deno.env.get("SUPABASE_URL") || "";
let key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
if (!key) { try { key = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}").default || ""; } catch {} }
const db = url && key ? createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false }
}) : null;

function headers(origin: string, extra: Record<string, string> = {}) {
  return {
    "cache-control": "no-store",
    "vary": "Origin",
    "x-content-type-options": "nosniff",
    ...(origin === ORIGIN ? { "access-control-allow-origin": ORIGIN } : {}),
    ...extra
  };
}
function json(body: unknown, status: number, origin: string) {
  return new Response(JSON.stringify(body), {
    status,
    headers: headers(origin, { "content-type": "application/json; charset=utf-8" })
  });
}
function base64url(bytes: Uint8Array) {
  let value = "";
  for (const byte of bytes) value += String.fromCharCode(byte);
  return btoa(value).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function authorizedOwner(req: Request) {
  if (!db) return false;
  const match = (req.headers.get("authorization") || "").match(/^Bearer ([A-Za-z0-9_-]{32,512})$/);
  if (!match) return false;
  const hash = base64url(new Uint8Array(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(match[1]))
  ));
  const [session, owner] = await Promise.all([
    db.from("dgos_device_sessions").select("chat_id").eq("token_hash", hash)
      .gt("expires_at", new Date().toISOString()).maybeSingle(),
    db.from("dgos_telegram_config").select("chat_id").eq("id", "primary").maybeSingle()
  ]);
  return !session.error && !owner.error && Boolean(session.data?.chat_id && owner.data?.chat_id) &&
    String(session.data?.chat_id) === String(owner.data?.chat_id) && hash;
}
import push from 'npm:web-push@3.6.7';
import '../../../marketBrain.js';
import '../../../radar-plan.js';
import '../../../radar-feeds.js';
import '../../../radar-session.js';
import '../../../radar-focus.js';
import '../../../radar-patterns.js';
const {DGRadarFeeds:feeds,DGRadarSession:sessions,DGRadarFocus:focus,DGRadarPatterns:patterns}=globalThis as any;
const markets=['BTCUSD','ETHUSD','EURUSD','GBPUSD','XAUUSD','XAGUSD','NAS100','SP500'];
const indexes={NAS100:'^NDX',SP500:'^GSPC'};
const metals=Deno.env.get('DG_RADAR_TWELVE_KEY');
const five=300000;
async function candles(s:string,now:number){
  if(s in indexes){
    const code=indexes[s];
    const r=await fetch('https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(code)+'?interval=5m&range=5d',
      {headers:{'User-Agent':'DGOS market dashboard'},signal:AbortSignal.timeout(10000)});
    const result=(await r.json()).chart.result[0],m=result.meta,q=result.indicators.quote[0];
    if(m.symbol!==code||m.instrumentType!=='INDEX'||m.currency!=='USD'||m.dataGranularity!=='5m')return;
    const local=new Intl.DateTimeFormat('en-GB',{timeZone:'America/New_York',hour:'2-digit',minute:'2-digit'});
    const series=[];
    for(const [i,sec] of result.timestamp.entries()){
      const t=sec*1000;
      if(!Number.isFinite(t)||t%five||t+five>now||t+five>m.regularMarketTime*1000)continue;
      const clock=local.format(t);
      if(clock<'09:30'||clock>='16:00')continue;
      const [open,high,low,close]=[q.open[i],q.high[i],q.low[i],q.close[i]];
      if([open,high,low,close].every(v=>Number.isFinite(v)&&v>0)&&high>=Math.max(open,close)&&low<=Math.min(open,close))
        series.push({datetime:new Date(t).toISOString().slice(0,19).replace('T',' '),open,high,low,close});
    }
    if(series.length)return {'5min':{series},'15min':feeds.aggregate(series,15),'1h':feeds.aggregate(series,60)};
  }else if(['XAUUSD','XAGUSD'].includes(s)){
    if(metals)return await feeds.twelve(()=>{},s,metals).intraday(now);
  }else{
    const [a,b]=await Promise.all([5,15].map(n=>feeds.quarters(s,now,n)));
    return {'5min':{series:a},'15min':{series:b}};
  }
}
async function vapid(){
  const table=()=>db!.from('dgos_radar_keys');
  const read=async()=> (await table().select('keys').single()).data?.keys;
  const existing=await read();
  if(existing)return existing;
  await table().insert({id:true,keys:push.generateVAPIDKeys()});
  return await read();
}
const devices=()=>db!.from('dgos_radar_devices');
function valid(sub:any){
  return /^https:\/\/(web\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com)\/[A-Za-z0-9_:./%-]{8,2048}$/.test(sub?.endpoint)
    && /^[\w-]{87}$/.test(sub?.keys?.p256dh)&&/^[\w-]{22}$/.test(sub?.keys?.auth);
}
async function scan(dry:boolean){
  const now=Date.now(),keys=await vapid();
  const {data:owner}=await db!.from('dgos_telegram_config').select('chat_id').eq('id','primary').single();
  const {data}=await devices().select('*,dgos_device_sessions!inner(chat_id,expires_at)')
    .eq('dgos_device_sessions.chat_id',owner.chat_id).gt('dgos_device_sessions.expires_at',new Date().toISOString()).throwOnError();
  const symbols=markets.filter(s=>dry||data!.some(d=>d.settings[s]||d.settings[sessions.partner(s)]));
  const frames={};
  await Promise.all(symbols.map(async s=>{frames[s]=await candles(s,now).catch(()=>null)}));
  if(dry){
    // Exercise VAPID signing and payload encryption locally, without sending.
    const pair=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
    const p256dh=base64url(new Uint8Array(await crypto.subtle.exportKey('raw',pair.publicKey)));
    const auth=base64url(crypto.getRandomValues(new Uint8Array(16)));
    const check=push.generateRequestDetails({endpoint:'https://web.push.apple.com/dry-check',keys:{auth,p256dh}},
      'DG OS',{TTL:120,vapidDetails:{subject:ORIGIN+'/DG-OS/',...keys}});
    return {signed:!!check.body?.length,key:!!keys?.publicKey,metals:!!metals,coverage:symbols.map(s=>{
    const f=frames[s],signals=[];
    patterns({m5:true,m15:true,flip:true,wick:true,range:true},f,now,signals);
    return [s,f?.['5min']?.series?.at(-1)?.datetime||null,focus.assess(s,f,null,now,signals,{m5:true}).rank];
    })};
  }
  for(const d of data!){
    for(const s of symbols){
      const p=d.settings[s],f=frames[s],peer=frames[sessions.partner(s)];
      if(!p||!f||!valid(d.subscription))continue;
      const signals=[];
      patterns(p,f,now,signals);
      const pair=sessions.sessionPairs(f['15min']?.series||[],peer?.['15min']?.series||[],now);
      const a=focus.assess(s,f,pair,now,signals,p);
      if(a.rank!==0||a.key===d.sent[s]||Math.floor(Date.now()/five)!==Math.floor(now/five))continue;
      const req=push.generateRequestDetails(d.subscription,JSON.stringify({symbol:s,title:a.title,body:a.tag+' · '+a.next}),
        {TTL:120,vapidDetails:{subject:ORIGIN+'/DG-OS/',...keys}});
      const sent={...d.sent,[s]:a.key};
      const claim=await devices().update({sent}).eq('device',d.device).eq('sent',JSON.stringify(d.sent))
        .eq('settings',JSON.stringify(d.settings)).eq('subscription',JSON.stringify(d.subscription)).select('device');
      if(!claim.data?.length)continue;
      d.sent=sent;
      const response=await fetch(req.endpoint,{method:'POST',headers:req.headers,body:req.body,redirect:'error',signal:AbortSignal.timeout(5000)}).catch(()=>null);
      if([404,410].includes(response?.status||0)){
        await devices().delete().eq('device',d.device).eq('subscription',JSON.stringify(d.subscription));break;
      }
    }
  }
  return {ok:true};
}
Deno.serve(async req=>{
  const origin=req.headers.get('origin')||'';
  const reply=(body:unknown,status=200)=>json(body,status,origin);
  if(req.method==='OPTIONS')return new Response(null,{headers:headers(origin,{'access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'POST'})});
  if(req.method!=='POST'||!db)return reply({},405);
  try{
    const cron=req.headers.get('x-radar-cron');
    if(cron&&cron===(await db.rpc('dgos_radar_secret')).data)return reply(await scan((await req.json()).dry===true));
    const device=origin===ORIGIN&&await authorizedOwner(req);
    if(!device)return reply({},401);
    const {action,symbol,subscription,settings}=await req.json();
    if(action==='candles'&&markets.slice(4).includes(symbol))return reply({frames:await candles(symbol,Date.now())});
    if(action==='stop')await devices().delete().eq('device',device).throwOnError();
    if(action==='save'){
      if(!valid(subscription))return reply({},400);
      const selected={};
      for(const s of markets){
        const p=settings?.[s];
        if(p?.watch===true&&(p.m5===true||p.m15===true))
          selected[s]={m5:p.m5===true,m15:p.m15===true,flip:p.flip===true};
      }
      await devices().upsert({device,subscription,settings:selected},{defaultToNull:false}).throwOnError();
    }
    const {data}=await devices().select('device').eq('device',device).maybeSingle().throwOnError();
    return reply({publicKey:(await vapid()).publicKey,active:!!data,metals:!!metals});
  }catch{return reply({error:'Radar unavailable'},503)}
});
