// Paired devices only. Never forward a locally stored market API key.
(()=>{
  const root=document.getElementById('goldRadar'),button=document.getElementById('grPush');
  const status=document.getElementById('grPushStatus');
  if(!root||!button)return;
  function token(){try{return localStorage.getItem('dgos.deviceSession')}catch{return null}}
  async function call(action,extra={}){
    if(!token())throw Error();
    const res=await fetch('https://jzvnmhfhyvmmbontsoej.supabase.co/functions/v1/dgos-radar',{
      method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(18000),
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+token()},
      body:JSON.stringify({action,...extra})
    });
    if(!res.ok)throw Error();
    return res.json();
  }
  const cache=new Map();
  let metals=false,active=false,pub,queue=Promise.resolve();
  function load(symbol,now){
    if(!token()||!(['NAS100','SP500'].includes(symbol)||metals&&['XAUUSD','XAGUSD'].includes(symbol)))return;
    const slot=Math.floor(now/300000);
    let item=cache.get(symbol);
    if(item?.slot!==slot){
      item={slot};
      cache.set(symbol,item);
      item.ready=call('candles',{symbol}).then(({frames})=>{
        if(!frames?.['5min']?.series?.length)return;
        item.frames=frames;
        return frames;
      }).catch(()=>null);
    }
    return item;
  }
  globalThis.DGRadarBackground={load,source:s=>s.startsWith('X')?'Twelve Data':'Yahoo Finance · Kassaindex'};
  function render(message){
    button.disabled=false;
    button.textContent=active?'Push ausschalten':'Push aktivieren';
    status.textContent=message;
  }
  const settings=()=>Object.fromEntries(Array.from(root.querySelectorAll('#grWatch button[data-symbol]'),b=>{
    const s=b.dataset.symbol;return [s,DGRadarOptions.get(s)];
  }));
  async function sync(sub){
    const opts=settings();
    await call('save',{subscription:sub.toJSON(),settings:opts});
    const n=Object.values(opts).filter(p=>p.watch&&(p.m5||p.m15)).length;
    active=true;
    render(n?'Push aktiv · '+n+' Märkte ausgewählt. Nur bei vollständigen Kerzen.'+(metals?'':' Gold und Silber ohne Serverzugang.'):'Push pausiert · Markt und Engulfing auswählen.');
  }
  async function initialize(){
    active=false;button.disabled=true;
    if(!token()){status.textContent='Für Push zuerst dieses Gerät mit JARVIS verbinden.';return}
    try{
      const info=await call('status');
      metals=info.metals;pub=info.publicKey;
      if(!('PushManager' in window&&'Notification' in window&&'serviceWorker' in navigator)){
        status.textContent='Auf dem iPhone ab iOS 16.4 über „Zum Home-Bildschirm“ installieren und dort öffnen.';return;
      }
      active=info.active;
      if(active){
        const sub=await (await navigator.serviceWorker.ready).pushManager.getSubscription();
        if(sub&&Notification.permission==='granted')return await sync(sub);
        await call('stop');active=false;
      }
      render('Alle 5 Minuten bei Sweep, Rückkehr und passendem Engulfing. Auswahl und Push-Adresse werden beim Aktivieren gespeichert.'+(metals?'':' Gold und Silber ohne Serverzugang.'));
    }catch{status.textContent='Push-Status fehlt. Geräteverbindung prüfen oder neu laden.';button.disabled=!pub}
  }
  button.onclick=async()=>{
    button.disabled=true;
    try{
      if(active){
        await queue;
        await call('stop');active=false;
        const sub=await (await navigator.serviceWorker.ready).pushManager.getSubscription();
        await sub?.unsubscribe();
        render('Hintergrundmeldungen ausgeschaltet.');
      }else{
        if(await Notification.requestPermission()!=='granted'){render('Benachrichtigungen in den Geräteeinstellungen erlauben.');return}
        const manager=(await navigator.serviceWorker.ready).pushManager;
        const applicationServerKey=Uint8Array.from(atob(pub.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
        await sync(await manager.subscribe({userVisibleOnly:true,applicationServerKey}));
      }
    }catch{render('Änderung nicht bestätigt. Verbindung prüfen und erneut versuchen.')}
  };
  root.addEventListener('radar-options',()=>{
    if(!active)return;
    queue=queue.then(async()=>{
      if(active)await sync(await (await navigator.serviceWorker.ready).pushManager.getSubscription());
    }).catch(()=>render('Push-Auswahl nicht aktualisiert. Letzte gespeicherte Auswahl gilt.'));
  });
  window.addEventListener('dgos-device-session',initialize);
  window.addEventListener('dgos-device-session-invalid',()=>{cache.clear();button.disabled=true;status.textContent='Gerät erneut verbinden.'});
  initialize();
})();
