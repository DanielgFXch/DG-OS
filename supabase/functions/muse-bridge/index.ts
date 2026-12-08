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
  const r=await db.from("dgos_muse_bridge_keys").select("id,can_write").eq("token_hash",hash).is("revoked_at",null).gt("expires_at",new Date().toISOString()).maybeSingle();
  if(r.error||!r.data)return false;
  // Last-used timestamp is operational metadata, never a user-data write.
  void db.from("dgos_muse_bridge_keys").update({last_used_at:new Date().toISOString()}).eq("id",r.data.id).then(()=>{});
  return r.data;
}
Deno.serve(async(req:Request)=>{
  const origin=req.headers.get("origin")||"";
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers:headers(origin)});
  if(!db)return reply({error:"server_not_configured"},503,origin);
  const url=new URL(req.url),action=url.searchParams.get("action")||"";
  const token=bearer(req);
  try{
    if(["pair","revoke","status","set-write"].includes(action)){
      // Pairing and management only from the user's existing GitHub Pages app.
      if(origin!==TRUSTED_ORIGIN)return reply({error:"trusted_app_required"},403,origin);
      if(!await isPairedOwner(token))return reply({error:"device_pairing_required"},401,origin);
      if(action==="status"&&req.method==="GET"){
        const r=await db.from("dgos_muse_bridge_keys").select("id,label,created_at,expires_at,revoked_at,last_used_at,can_write")
          .order("created_at",{ascending:false}).limit(10);
        return r.error?reply({error:"read_failed"},503,origin):reply({connections:r.data||[]},200,origin);
      }
      if(req.method!=="POST")return reply({error:"method_not_allowed"},405,origin);
      if(action==="revoke"){
        const r=await db.from("dgos_muse_bridge_keys").update({revoked_at:new Date().toISOString(),can_write:false})
          .is("revoked_at",null).select("id");
        return r.error?reply({error:"revoke_failed"},503,origin):reply({revoked:true,count:r.data?.length||0},200,origin);
      }
      if(action==="set-write"){
        const b=await req.json().catch(()=>({}));
        if(typeof b.enabled!=="boolean")return reply({error:"invalid_permission"},400,origin);
        const current=await db.from("dgos_muse_bridge_keys").select("id").is("revoked_at",null)
          .gt("expires_at",new Date().toISOString()).order("created_at",{ascending:false}).limit(1).maybeSingle();
        if(current.error||!current.data)return reply({error:"no_active_key"},409,origin);
        const r=await db.from("dgos_muse_bridge_keys").update({can_write:b.enabled}).eq("id",current.data.id)
          .is("revoked_at",null).select("can_write").single();
        return r.error?reply({error:"permission_update_failed"},503,origin):reply({canWrite:r.data.can_write},200,origin);
      }
      if(action==="pair"){
        const bytes=crypto.getRandomValues(new Uint8Array(32));
        const raw="dgm_"+Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
        const hashed=await sha256(raw);
        // Revoke old keys before issuing a new one to prevent uncontrolled proliferation.
        const revoke=await db.from("dgos_muse_bridge_keys").update({revoked_at:new Date().toISOString()}).is("revoked_at",null);
        if(revoke.error)return reply({error:"revoke_failed"},503,origin);
        const expires=new Date(Date.now()+30*86400000).toISOString();
        const result=await db.from("dgos_muse_bridge_keys").insert({token_hash:hashed,label:"Muse organizer",expires_at:expires,can_write:false}).select("id").single();
        if(result.error)return reply({error:"pair_failed"},503,origin);
        return reply({token:raw,expiresAt:expires,scope:"tasks:read calendar:read bills:read shopping:read",note:"Copy now. This key is never shown again."},201,origin);
      }
    }
    async function getBriefings(){
      const r=await db.from("dgos_muse_briefings").select("id,briefing_type,briefing_date,title,summary,priorities,source,created_at,updated_at")
        .order("briefing_date",{ascending:false}).order("updated_at",{ascending:false}).limit(20);
      if(r.error)throw Error("briefings_failed");return r.data||[];
    }
    async function getActivity(){
      const r=await db.from("dgos_muse_activity").select("id,action,title,target_id,created_at").order("created_at",{ascending:false}).limit(20);
      if(r.error)throw Error("activity_failed");return r.data||[];
    }
    if(["owner-briefings","owner-activity"].includes(action)){
      if(origin!==TRUSTED_ORIGIN||req.method!=="GET"||!await isPairedOwner(token))
        return reply({error:"device_pairing_required"},401,origin);
      return action==="owner-briefings"?reply({briefings:await getBriefings()},200,origin):reply({activity:await getActivity()},200,origin);
    }
    const key=await keyAuthorized(token);
    if(!key)return reply({error:"invalid_or_expired_key"},401,origin);
    if(req.method==="POST"){
      if(!key.can_write)return reply({error:"write_permission_not_enabled"},403,origin);
      if(!["create-task","update-task","complete-task","create-appointment","create-note","create-shopping","save-briefing"].includes(action))
        return reply({error:"action_not_allowed"},404,origin);
      if(Number(req.headers.get("content-length")||0)>18000)return reply({error:"payload_too_large"},413,origin);
      const raw=await req.text();if(raw.length>18000)return reply({error:"payload_too_large"},413,origin);
      let b:any;try{b=JSON.parse(raw);if(!b||typeof b!=="object"||Array.isArray(b))throw Error();}catch{return reply({error:"invalid_json"},400,origin);}
      const s=(v:any,max:number)=>typeof v==="string"?v.trim().slice(0,max):"";
      const dateValid=(v:string)=>/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v+"T12:00:00Z"))&&new Date(v+"T12:00:00Z").toISOString().slice(0,10)===v;
      const timeValid=(v:string)=>/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v);
      const uuid=(v:string)=>/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(v);
      const title=s(b.title,241),date=s(b.dueDate,10),time=s(b.dueTime,5),notes=s(b.notes,1000),requestId=s(b.requestId,64);
      const log=async (label:string,targetId:string|null)=>{const r=await db.from("dgos_muse_activity").insert({action,title:(title||label).slice(0,240),target_id:targetId});if(r.error)console.warn("muse_activity_log_failed",r.error.code);};
      if(action==="save-briefing"){
        const type=s(b.type,16),day=s(b.date,10),summary=s(b.summary,3001);
        const priorities=Array.isArray(b.priorities)?b.priorities:[];
        if(!["morning","evening","weekly"].includes(type)||!dateValid(day)||!title||title.length>120||!summary||summary.length>3000||
           priorities.length>5||!priorities.every((v:any)=>typeof v==="string"&&v.length>0&&v.length<=180))
          return reply({error:"invalid_briefing"},400,origin);
        const r=await db.from("dgos_muse_briefings").upsert({briefing_type:type,briefing_date:day,title,summary,priorities,source:"muse",updated_at:new Date().toISOString()},
          {onConflict:"briefing_type,briefing_date"}).select("id,briefing_type,briefing_date,title,updated_at").single();
        if(r.error)return reply({error:"save_failed"},503,origin);
        await log(action,r.data.id);return reply({saved:true,briefing:r.data},200,origin);
      }
      if(action==="update-task"||action==="complete-task"){
        const id=s(b.id,64);if(!uuid(id))return reply({error:"invalid_id"},400,origin);
        const changes:any={updated_at:new Date().toISOString()};
        if(action==="complete-task"){changes.status="done";changes.completed_at=new Date().toISOString();}
        else{
          if(typeof b.title==="string"){if(!title||title.length>240)return reply({error:"invalid_title"},400,origin);changes.title=title;}
          if(typeof b.dueDate==="string"){if(!dateValid(date))return reply({error:"invalid_date"},400,origin);changes.due_date=date;}
          if(typeof b.priority==="string"){if(!["low","normal","high"].includes(b.priority))return reply({error:"invalid_priority"},400,origin);changes.priority=b.priority;}
          if(Object.keys(changes).length===1)return reply({error:"no_changes"},400,origin);
        }
        const r=await db.from("dgos_tasks").update(changes).eq("id",id).select("id,title,due_date,priority,status").maybeSingle();
        if(r.error)return reply({error:"save_failed"},503,origin);
        if(!r.data)return reply({error:"task_not_found"},404,origin);
        await log(action,r.data.id);return reply({updated:true,task:r.data},200,origin);
      }
      if(!title||title.length>240||!uuid(requestId))return reply({error:"invalid_title_or_request_id"},400,origin);
      if(action==="create-task"){
        if(!dateValid(date)||(time&&!timeValid(time))||
          (b.priority!==undefined&&!["low","normal","high"].includes(b.priority)))
          return reply({error:"invalid_task"},400,origin);
        const old=await db.from("dgos_tasks").select("id,title,due_date").eq("source","muse").eq("source_ref",requestId).maybeSingle();
        if(old.error)return reply({error:"lookup_failed"},503,origin);
        if(old.data)return reply({created:false,task:old.data},200,origin);
        const r=await db.from("dgos_tasks").insert({title,notes,due_date:date,due_time:time||null,priority:b.priority||"normal",status:"open",source:"muse",source_ref:requestId})
          .select("id,title,due_date,priority,status").single();
        if(r.error)return reply({error:r.error.code==="23505"?"duplicate_request":"save_failed"},r.error.code==="23505"?409:503,origin);
        await log(action,r.data.id);return reply({created:true,task:r.data},201,origin);
      }
      if(action==="create-appointment"&&(!dateValid(date)||!timeValid(time)))return reply({error:"invalid_appointment"},400,origin);
      const kind=action==="create-appointment"?"appointment":action==="create-note"?"note":"shopping";
      const old=await db.from("dgos_private_items").select("id,kind,title,due_date").eq("source","muse").eq("source_ref",requestId).maybeSingle();
      if(old.error)return reply({error:"lookup_failed"},503,origin);
      if(old.data)return reply({created:false,item:old.data},200,origin);
      const r=await db.from("dgos_private_items").insert({kind,title,details:notes,due_date:kind==="appointment"?date:null,
        due_time:kind==="appointment"?time:null,status:"open",source:"muse",source_ref:requestId})
        .select("id,kind,title,due_date,due_time").single();
      if(r.error)return reply({error:r.error.code==="23505"?"duplicate_request":"save_failed"},r.error.code==="23505"?409:503,origin);
      await log(action,r.data.id);return reply({created:true,item:r.data},201,origin);
    }
    if(req.method!=="GET")return reply({error:"method_not_allowed"},405,origin);
    if(action==="health")return reply({ok:true,service:"DG-OS Muse Bridge",scope:key.can_write?"organizer:read+write":"read-only",capabilities:{read:true,write:key.can_write,trading:false,payments:false,email:false}},200,origin);
    if(action==="briefings")return reply({briefings:await getBriefings()},200,origin);
    if(action==="activity")return reply({activity:await getActivity()},200,origin);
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