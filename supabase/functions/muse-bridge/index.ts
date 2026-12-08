import { createClient } from "npm:@supabase/supabase-js@2.49.4";

// DG-OS Muse Bridge v1: read-only, independently revocable and no trading/health data.
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const db = SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {auth:{persistSession:false,autoRefreshToken:false}})
  : null;
const TRUSTED_ORIGIN = "https://danielgfxch.github.io";
function headers(origin:string) {
  return {
    "content-type":"application/json; charset=utf-8", "cache-control":"no-store",
    "x-content-type-options":"nosniff", "vary":"Origin",
    "access-control-allow-origin": origin === TRUSTED_ORIGIN ? TRUSTED_ORIGIN : "*",
    "access-control-allow-methods":"GET, POST, OPTIONS",
    "access-control-allow-headers":"authorization, content-type"
  };
}
function reply(data:unknown,status:number,origin:string){return new Response(JSON.stringify(data),{status,headers:headers(origin)});}
function b64url(bytes:Uint8Array){let s=""; for(const b of bytes)s+=String.fromCharCode(b);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
async function sha256(token:string){return b64url(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token))));}
function bearer(req:Request){return (req.headers.get("authorization")||"").match(/^Bearer ([A-Za-z0-9_-]{32,128})$/)?.[1]||"";}
async function isPairedOwner(token:string){
  if(!db||!token||token.startsWith("dgm_"))return false;
  const hash=await sha256(token);
  const [device,owner]=await Promise.all([
    db.from("dgos_device_sessions").select("chat_id").eq("token_hash",hash).gt("expires_at",new Date().toISOString()).maybeSingle(),
    db.from("dgos_telegram_config").select("chat_id").eq("id","primary").maybeSingle()
  ]);
  return !device.error&&!owner.error&&Boolean(device.data?.chat_id)&&String(device.data?.chat_id)===String(owner.data?.chat_id);
}
async function keyAuthorized(token:string){
  if(!db||!/^dgm_[a-f0-9]{64}$/.test(token))return false;
  const hash=await sha256(token);
  const r=await db.from("dgos_muse_bridge_keys").select("id").eq("token_hash",hash).is("revoked_at",null).gt("expires_at",new Date().toISOString()).maybeSingle();
  if(r.error||!r.data)return false;
  // Last-used timestamp is operational metadata, never a user-data write.
  void db.from("dgos_muse_bridge_keys").update({last_used_at:new Date().toISOString()}).eq("id",r.data.id).then(()=>{});
  return true;
}
Deno.serve(async(req:Request)=>{
  const origin=req.headers.get("origin")||"";
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers:headers(origin)});
  if(!db)return reply({error:"server_not_configured"},503,origin);
  const url=new URL(req.url),action=url.searchParams.get("action")||"";
  const token=bearer(req);
  try{
    if(action==="pair"||action==="revoke"||action==="status"){
      // Pairing and management only from the user's existing GitHub Pages app.
      if(origin!==TRUSTED_ORIGIN)return reply({error:"trusted_app_required"},403,origin);
      if(!await isPairedOwner(token))return reply({error:"device_pairing_required"},401,origin);
      if(action==="status"&&req.method==="GET"){
        const r=await db.from("dgos_muse_bridge_keys").select("id,label,created_at,expires_at,revoked_at,last_used_at")
          .order("created_at",{ascending:false}).limit(10);
        return r.error?reply({error:"read_failed"},503,origin):reply({connections:r.data||[]},200,origin);
      }
      if(req.method!=="POST")return reply({error:"method_not_allowed"},405,origin);
      if(action==="revoke"){
        const r=await db.from("dgos_muse_bridge_keys").update({revoked_at:new Date().toISOString()})
          .is("revoked_at",null).select("id");
        return r.error?reply({error:"revoke_failed"},503,origin):reply({revoked:true,count:r.data?.length||0},200,origin);
      }
      if(action==="pair"){
        const bytes=crypto.getRandomValues(new Uint8Array(32));
        const raw="dgm_"+Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
        const hashed=await sha256(raw);
        // Revoke old keys before issuing a new one to prevent uncontrolled proliferation.
        const revoke=await db.from("dgos_muse_bridge_keys").update({revoked_at:new Date().toISOString()}).is("revoked_at",null);
        if(revoke.error)return reply({error:"revoke_failed"},503,origin);
        const expires=new Date(Date.now()+30*86400000).toISOString();
        const result=await db.from("dgos_muse_bridge_keys").insert({token_hash:hashed,label:"Muse read-only",expires_at:expires}).select("id").single();
        if(result.error)return reply({error:"pair_failed"},503,origin);
        return reply({token:raw,expiresAt:expires,scope:"tasks:read calendar:read bills:read shopping:read",note:"Copy now. This key is never shown again."},201,origin);
      }
    }
    if(req.method!=="GET")return reply({error:"read_only"},405,origin);
    if(!await keyAuthorized(token))return reply({error:"invalid_or_expired_key"},401,origin);
    if(action==="health")return reply({ok:true,service:"DG-OS Muse Bridge",scope:"read-only"},200,origin);
    if(!["","overview","tasks","calendar","bills","shopping"].includes(action))return reply({error:"unknown_action"},404,origin);
    const now=new Date().toLocaleDateString("en-CA",{timeZone:"Europe/Zurich"});
    const [tasks,privateItems]=await Promise.all([
      db.from("dgos_tasks").select("id,title,notes,due_date,due_time,priority,status").eq("status","open")
        .order("due_date",{ascending:true}).limit(100),
      db.from("dgos_private_items").select("id,kind,title,due_date,due_time,amount,currency,status")
        .eq("status","open").in("kind",["appointment","bill","shopping"]).order("due_date",{ascending:true,nullsFirst:false}).limit(100)
    ]);
    if(tasks.error||privateItems.error)return reply({error:"data_unavailable"},503,origin);
    const normalizedTasks=(tasks.data||[]).map(t=>({id:t.id,title:t.title,notes:t.notes,dueDate:t.due_date,dueTime:t.due_time,priority:t.priority,status:t.status}));
    const appointments=(privateItems.data||[]).filter(i=>i.kind==="appointment")
      .map(i=>({id:i.id,title:i.title,date:i.due_date,time:i.due_time}));
    const bills=(privateItems.data||[]).filter(i=>i.kind==="bill")
      .map(i=>({id:i.id,title:i.title,dueDate:i.due_date,amount:i.amount,currency:i.currency}));
    const shopping=(privateItems.data||[]).filter(i=>i.kind==="shopping").map(i=>({id:i.id,title:i.title}));
    const data={asOf:now,timeZone:"Europe/Zurich",source:"DG-OS saved records only; external calendars and Gmail are NOT included",tasks:normalizedTasks,calendar:appointments,bills,shopping};
    if(action==="tasks")return reply({asOf:now,tasks:normalizedTasks},200,origin);
    if(action==="calendar")return reply({asOf:now,calendar:appointments},200,origin);
    if(action==="bills")return reply({asOf:now,bills},200,origin);
    if(action==="shopping")return reply({asOf:now,shopping},200,origin);
    return reply(data,200,origin);
  }catch(e){console.warn("muse_bridge_error",e instanceof Error?e.name:"unknown");return reply({error:"temporary_failure"},503,origin);}
});