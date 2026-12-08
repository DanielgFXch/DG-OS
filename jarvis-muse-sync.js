/* DG-OS Muse Sync: owner-only briefing panel. No third-party tokens in UI. */
(()=>{
  'use strict';
  const jarvis=document.getElementById('personalJarvis');
  const anchor=document.getElementById('jarvisIntelligence');
  if(!jarvis||!anchor||document.getElementById('dgosMusePanel'))return;
  const BASE='https://jzvnmhfhyvmmbontsoej.supabase.co/functions/v1/muse-bridge';
  const panel=document.createElement('section');
  panel.className='dgos-muse-panel';
  panel.id='dgosMusePanel';
  panel.setAttribute('aria-label','Muse Synchronisation');
  panel.innerHTML='<div class="dgos-muse-head"><div><small>JARVIS · MUSE SYNC</small><h3>Muse in deinem Jarvis</h3><p>Deine von Muse gespeicherten Briefings und Aktionen – auf allen gekoppelten Geräten.</p></div><button id="dgosMuseReload" type="button">↻ Aktualisieren</button></div><div id="dgosMuseConnection" class="dgos-muse-status" role="status">Verbindung wird geprüft …</div><div class="dgos-muse-grid"><div><h4>✦ Dein letztes Briefing</h4><div id="dgosMuseBriefing">Noch kein Briefing geladen.</div></div><div><h4>↗ Muse-Aktivitäten</h4><div id="dgosMuseActivity">Noch keine Änderungen geladen.</div></div></div><a href="./muse-bridge.html" class="dgos-muse-settings">Muse-Zugriff verwalten ↗</a><p class="dgos-muse-notice">Muse-generierte Texte sind Vorschläge, keine unabhängig geprüften Fakten. Nur bestätigte Daten und freigegebene Schreibaktionen werden gespeichert. Kein Trading- oder Zahlungszugriff.</p>';
  anchor.insertAdjacentElement('afterend',panel);
  const $=id=>document.getElementById(id);
  const token=()=>{try{return localStorage.getItem('dgos.deviceSession')||'';}catch{return '';}};
  const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
  const clock=raw=>{try{return new Intl.DateTimeFormat('de-CH',{timeZone:'Europe/Zurich',dateStyle:'medium',timeStyle:'short'}).format(new Date(raw));}catch{return 'Unbekannter Zeitpunkt';}};
  const humanType={morning:'Morgenbriefing',evening:'Abendbriefing',weekly:'Wochenübersicht'};
  const actionNames={'create-task':'Aufgabe erstellt','update-task':'Aufgabe geändert','complete-task':'Aufgabe erledigt','create-appointment':'Termin erstellt','create-note':'Notiz erstellt','create-shopping':'Einkauf ergänzt','save-briefing':'Briefing gespeichert'};
  let busy=false,last=0;
  async function read(action){
    const t=token();if(!t)throw Error('Bitte dieses iPhone zuerst im Jarvis-Bereich mit Telegram koppeln.');
    const res=await fetch(BASE+'?action='+action,{headers:{Authorization:'Bearer '+t},cache:'no-store'});
    const body=await res.json().catch(()=>({}));
    if(!res.ok)throw Error(res.status===401?'Geräteverbindung abgelaufen. Bitte Jarvis-Gerät erneut verbinden.':'Serverantwort: '+(body.error||res.status));
    return body;
  }
  function renderBrief(items){
    const host=$('dgosMuseBriefing');host.replaceChildren();
    if(!items.length){host.append(make('p','dgos-muse-empty','Noch kein Briefing aus Muse in DG-OS gespeichert. Muse muss ausdrücklich ?action=save-briefing aufrufen.'));return;}
    const x=items[0],card=make('article','dgos-muse-brief');
    card.append(make('span','dgos-muse-meta',(humanType[x.briefing_type]||'Briefing')+' · '+String(x.briefing_date||'')+' · '+clock(x.updated_at)));
    card.append(make('strong','',String(x.title||'Briefing')));
    card.append(make('p','',String(x.summary||'')));
    const priorities=Array.isArray(x.priorities)?x.priorities.filter(y=>typeof y==='string').slice(0,5):[];
    if(priorities.length){const label=make('small','dgos-muse-meta','Von Muse vorgeschlagene Prioritäten');const list=make('ol','dgos-muse-priorities');priorities.forEach(p=>list.append(make('li','',p)));card.append(label,list);}
    host.append(card);
    if(items.length>1)host.append(make('span','dgos-muse-meta','Weitere gespeicherte Briefings: '+(items.length-1)));
  }
  function renderActions(items){
    const host=$('dgosMuseActivity');host.replaceChildren();
    if(!items.length){host.append(make('p','dgos-muse-empty','Noch keine durch Muse gespeicherten Aktionen.'));return;}
    const list=make('ul','dgos-muse-log');
    items.slice(0,8).forEach(x=>{
      const li=make('li');li.append(make('span','',actionNames[x.action]||'Aktion'),make('strong','',String(x.title||'')),make('time','',clock(x.created_at)));list.append(li);
    });
    host.append(list);
  }
  async function refresh(){
    if(busy)return;busy=true;
    const status=$('dgosMuseConnection');status.textContent='Muse-Daten werden aus DG-OS geladen …';
    try{
      const [b,a]=await Promise.all([read('owner-briefings'),read('owner-activity')]);
      renderBrief(Array.isArray(b.briefings)?b.briefings:[]);
      renderActions(Array.isArray(a.activity)?a.activity:[]);
      last=Date.now();status.textContent='DG-OS verbunden · '+clock(new Date().toISOString())+' · Zugriff nur mit Eigentümergerät';
    }catch(e){status.textContent=e instanceof Error?e.message:'Synchronisation fehlgeschlagen. Bitte erneut versuchen.';}
    finally{busy=false;}
  }
  $('dgosMuseReload').addEventListener('click',refresh);
  window.addEventListener('dgos-device-session',refresh);
  window.addEventListener('focus',()=>{if(Date.now()-last>30000)refresh();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>30000)refresh();});
  if(token())refresh();else $('dgosMuseConnection').textContent='Bitte dein Gerät im Jarvis-Bereich mit Telegram verbinden.';
})();
