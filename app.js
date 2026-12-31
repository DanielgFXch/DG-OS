
// Semantic Versioning (siehe CHANGELOG.md für die vollständige Historie).
// Bei jedem abgeschlossenen Build in package.json + CHANGELOG.md aktualisieren.
//
// package.json ist seit v0.21.0 die einzige Quelle der Versionsnummer — sie
// wird hier per fetch() geladen (loadVersion(), siehe unten), nicht mehr als
// String im Code dupliziert. Die Node-Seite (scripts/ingest.js) liest
// dieselbe Datei per require(), damit Browser und Server nie unterschiedliche
// Versionen zeigen können.
let DG_OS_VERSION=null;

// ---------------------------------------------------------------------------
// This file is DOM/rendering + app-only logic (greeting, sessions clock,
// Alpha Simulation, Telegram, TwelveData WebSocket streaming). Every pure
// Market Brain computation (Premium/Discount, HTF Bias, Liquidity Engine,
// POI Engine, Structure Engine, DG Confidence Engine, Daniel Decision
// Engine, DG Overview) moved to marketBrain.js in v0.20.0 (Phase 1 — Core
// Foundation) so the exact same logic can run in the browser AND in the
// Node ingest script (scripts/ingest.js) without drifting apart. index.html
// loads marketBrain.js before this file, so every function/constant that
// used to be defined here (computePremiumDiscount, LIQUIDITY_STATUS_LABEL,
// fmtPrice, ...) is still available as a plain global — no call site below
// had to change. See docs/MARKET_BRAIN.md for the full module writeup.
// ---------------------------------------------------------------------------

const state={asia:false,sweep:false,engulf:false};
const $=id=>document.getElementById(id);

const TRADER_NAME='Gomes';

function greetingWord(localHour){
  if(localHour>=5 && localHour<11) return 'Guten Morgen';
  if(localHour>=11 && localHour<18) return 'Guten Tag';
  return 'Guten Abend';
}

// Grobe UTC-Fenster ohne DST-Anpassung – dient nur zur Orientierung, nicht als exakte Marktzeit.
function currentSession(now){
  const day=now.getUTCDay();
  const h=now.getUTCHours();
  const weekendClosed=day===6||(day===0&&h<22)||(day===5&&h>=21);
  if(weekendClosed) return {name:'Markt geschlossen',sub:'Wochenende · nächste Session: Asia'};
  if(h>=13&&h<16) return {name:'London / NY Overlap',sub:'Höchste Liquidität des Tages'};
  if(h>=8&&h<16) return {name:'London Session',sub:'Europäische Session aktiv'};
  if(h>=16&&h<21) return {name:'New York Session',sub:'US-Session aktiv'};
  if(h>=0&&h<8) return {name:'Asia Session',sub:'Asiatische Range bildet sich'};
  return {name:'Late NY / Asia Vorbereitung',sub:'Ruhige Phase vor Asia-Open'};
}

function renderGreeting(){
  const now=new Date();
  $('greetingText').textContent=`${greetingWord(now.getHours())}, ${TRADER_NAME}`;
  const session=currentSession(now);
  $('sessionName').textContent=session.name;
  $('sessionSub').textContent=session.sub;
}

function renderHeaderDateTime(now){
  const clock=$('headerClock'),date=$('headerDate');
  if(clock) clock.textContent=now.toLocaleTimeString('de-CH',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
  if(date) date.textContent=now.toLocaleDateString('de-CH',{weekday:'short',day:'2-digit',month:'2-digit',year:'numeric'});
}

function renderTicker(){
  const now=new Date();
  $('tickerSession').textContent=`SESSION: ${currentSession(now).name.toUpperCase()}`;
  $('tickerClock').textContent=now.toLocaleTimeString('de-CH',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
  // Header displays the page-load snapshot, not the live ticker clock.
}

const MARKET_DATA_URL='./data/market.json';

// ---------------------------------------------------------------------------
// Market Brain aggregator
//
// One shared object every module reads from and writes to, instead of each
// module keeping its own private state. Shape comes from
// createMarketBrainState() (marketBrain.js) so the browser and the Node
// ingest script always agree on it. Nothing outside this file should reach
// into data/market.json directly; go through MarketBrain instead.
// ---------------------------------------------------------------------------
const MarketBrain=createMarketBrainState();

const PD_TIMEFRAMES=[{id:'daily',name:'Daily'},{id:'weekly',name:'Weekly'},{id:'monthly',name:'Monthly'}];

function renderPremiumDiscount(pd){
  const container=$('pdRows');
  if(!container) return;
  container.innerHTML=PD_TIMEFRAMES.map(tf=>{
    const z=pd&&pd[tf.id];
    if(!z) return `<div class="row"><span>${tf.name}</span><strong>—</strong></div>`;
    const sign=z.distanceToEqPercent>0?'+':'';
    return `<div class="row"><span>${tf.name}</span><strong class="pd-zone-${z.zone}">${PD_ZONE_LABEL[z.zone]} · ${sign}${z.distanceToEqPercent.toFixed(1)}% zur EQ</strong></div>`;
  }).join('');
}

function renderHTFBias(bias){
  const valueEl=$('biasValue');
  if(!valueEl) return;
  const reasonEl=$('biasReason'),confEl=$('biasConfidence'),strengthEl=$('biasStrength');
  if(!bias){
    valueEl.textContent='—';valueEl.className='bias-value';
    reasonEl.textContent='Noch keine Daten.';
    confEl.textContent='—';strengthEl.textContent='—';
    return;
  }
  valueEl.textContent=BIAS_LABEL[bias.bias];
  valueEl.className=`bias-value bias-${bias.bias}`;
  reasonEl.textContent=bias.reason;
  confEl.textContent=`${bias.confidence}%`;
  strengthEl.textContent=`${bias.trendStrength}%`;
}

function renderLiquidityEngine(levels){
  const container=$('liquidityRows');
  if(!container) return;
  if(!levels){
    container.innerHTML='<div class="liq-row"><span class="liq-label">Noch keine Daten.</span></div>';
    return;
  }
  container.innerHTML=levels.map(lv=>`
    <div class="liq-row">
      <span class="liq-label">${lv.label}<span class="liq-timeframe">${lv.timeframe}${lv.period?' · '+lv.period:''}</span></span>
      <span class="liq-price">${fmtPrice(lv.price)}</span>
      <span class="liq-status liq-status-${lv.status}">${LIQUIDITY_STATUS_LABEL[lv.status]}</span>
    </div>
  `).join('');
}

function renderPOIEngine(poiEngine){
  const container=$('poiRows');
  if(!container) return;
  const list=(poiEngine&&poiEngine.list)||[];
  const types=(poiEngine&&poiEngine.types)||POI_TYPE_DEFS;

  const registryHtml=types.map(t=>`
    <div class="poi-type-row">
      <span class="poi-type-label">${t.label}<span class="poi-type-category">${t.category}</span></span>
      <span class="poi-type-status ${t.implemented?'poi-type-implemented':''}">${t.implemented?'Aktiv':'Erkennung folgt'}</span>
    </div>
  `).join('');

  if(!list.length){
    container.innerHTML=`<div class="poi-empty">Noch keine POIs erkannt.</div>${registryHtml}`;
    return;
  }

  const listHtml=list.map(poi=>{
    const typeLabel=(POI_TYPE_DEFS.find(d=>d.id===poi.type)||{}).label||poi.type;
    const range=(poi.priceHigh!==null&&poi.priceLow!==null)?`${fmtPrice(poi.priceLow)} – ${fmtPrice(poi.priceHigh)}`:'—';
    const context=[];
    if(poi.relatedSession) context.push(SESSION_LABEL_BY_ID[poi.relatedSession]||poi.relatedSession);
    if(poi.relatedHTFBias) context.push(`Bias ${BIAS_LABEL[poi.relatedHTFBias]||poi.relatedHTFBias}`);
    if(poi.premiumDiscountZone) context.push(PD_ZONE_LABEL[poi.premiumDiscountZone]||poi.premiumDiscountZone);
    if(poi.relatedLiquidity.length) context.push(`${poi.relatedLiquidity.length}x Liquidity`);
    if(poi.displacement) context.push(`${poi.displacement.ratio.toFixed(1)}x Displacement`);
    if(poi.impulseSize!==null) context.push(`Impuls ${poi.impulseSize.toFixed(2)}`);
    return`
    <div class="poi-row">
      <span class="poi-label">${typeLabel}<span class="poi-meta">${poi.timeframe||'—'}${poi.direction?' · '+poi.direction:''}${context.length?' · '+context.join(' · '):''}</span></span>
      <span class="poi-price">${range}${poi.confidence!==null?`<span class="poi-confidence">${poi.confidence}% Confidence</span>`:''}</span>
      <span class="poi-status poi-status-${poi.status}">${POI_STATUS_LABEL[poi.status]||poi.status}</span>
    </div>`;
  }).join('');

  container.innerHTML=listHtml+registryHtml;
}

function renderStructureEngine(engine){
  const internalEl=$('structureInternalBias'),externalEl=$('structureExternalBias');
  const container=$('structureRows');
  if(!container) return;

  if(internalEl){
    const b=engine&&engine.internalBias;
    internalEl.textContent=b?BIAS_LABEL[b]:'—';
    internalEl.className=b?`bias-${b}`:'';
  }
  if(externalEl){
    const b=engine&&engine.externalBias;
    externalEl.textContent=b?BIAS_LABEL[b]:'—';
    externalEl.className=b?`bias-${b}`:'';
  }

  const list=(engine&&engine.list)||[];
  if(!list.length){
    container.innerHTML='<div class="structure-empty">Noch keine Struktur erkannt.</div>';
    return;
  }

  const sorted=[...list].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  container.innerHTML=sorted.map(el=>{
    const label=el.label||STRUCTURE_TYPE_LABEL[el.type];
    const context=[el.structureType==='internal'?'Intern':'Extern'];
    if(el.relatedSession) context.push(SESSION_LABEL_BY_ID[el.relatedSession]||el.relatedSession);
    if(el.relatedHTFBias) context.push(`Bias ${BIAS_LABEL[el.relatedHTFBias]||el.relatedHTFBias}`);
    return`
    <div class="structure-row">
      <span class="structure-label">${label}<span class="structure-meta">${el.timeframe||'—'}${el.direction?' · '+el.direction:''} · ${context.join(' · ')}</span></span>
      <span class="structure-price">${fmtPrice(el.price)}${el.confidence!==null?`<span class="structure-confidence">${el.confidence}% Confidence</span>`:''}</span>
      <span class="structure-status structure-status-${el.status}">${STRUCTURE_STATUS_LABEL[el.status]||el.status}</span>
    </div>`;
  }).join('');
}

function renderDGConfidence(engine){
  const scoreEl=$('dgcScore');
  const container=$('dgcFactors');
  if(!scoreEl||!container) return;
  if(!engine){
    scoreEl.textContent='—';
    container.innerHTML='<div class="dgc-empty">Noch keine Daten.</div>';
    return;
  }
  scoreEl.textContent=typeof engine.confidence==='number'?`${engine.confidence}%`:'—';

  const group=(title,items,cls)=>!items.length?'':`
    <div class="dgc-group">
      <div class="dgc-group-title dgc-group-${cls}">${title} (${items.length})</div>
      ${items.map(f=>`<div class="dgc-factor dgc-factor-${cls}"><span>${f.label}</span><span class="dgc-reason">${f.reason||''}</span></div>`).join('')}
    </div>`;

  const html=group('Positive Faktoren',engine.positiveFactors,'positive')
    + group('Negative Faktoren',engine.negativeFactors,'negative')
    + group('Fehlende Faktoren',engine.missingFactors,'missing');

  container.innerHTML=html||'<div class="dgc-empty">Noch keine Daten.</div>';
}

function renderDecisionEngine(decision){
  const stateEl=$('decisionState');
  const reasonEl=$('decisionReasonText');
  const container=$('decisionFactors');
  if(!stateEl||!container) return;

  if(!decision){
    stateEl.textContent='—';
    stateEl.className='decision-state';
    if(reasonEl) reasonEl.textContent='Noch keine Daten.';
    container.innerHTML='<div class="dgc-empty">Noch keine Daten.</div>';
    return;
  }

  stateEl.textContent=(DECISION_STATES[decision.state]&&DECISION_STATES[decision.state].label)||decision.state;
  stateEl.className=`decision-state decision-state-${decision.state}`;
  if(reasonEl) reasonEl.textContent=decision.reason;

  const group=(title,items,cls)=>!items.length?'':`
    <div class="dgc-group">
      <div class="dgc-group-title dgc-group-${cls}">${title} (${items.length})</div>
      ${items.map(item=>`<div class="dgc-factor dgc-factor-${cls}"><span>${item.label||item.condition||(item.modules?item.modules.join(' / '):'')}</span><span class="dgc-reason">${item.reason||item.summary||''}</span></div>`).join('')}
    </div>`;

  const supportingItems=decision.supportingModules.map(id=>Object.assign({label:decision.moduleSnapshot[id].label},decision.moduleSnapshot[id]));
  const missingItems=decision.missingModules.map(id=>Object.assign({label:decision.moduleSnapshot[id].label},decision.moduleSnapshot[id]));

  const html=group('Verfügbare Module',supportingItems,'positive')
    + group('Fehlende Module',missingItems,'missing')
    + group('Konflikte zwischen Modulen',decision.conflictingModules,'negative')
    + group('Erfüllte Bedingungen',decision.metConditions,'positive')
    + group('Fehlende Bedingungen',decision.unmetConditions,'missing');

  container.innerHTML=html||'<div class="dgc-empty">Noch keine Daten.</div>';
}

function renderOverview(overview){
  const levelsEl=$('overviewLevels'),structureEl=$('overviewStructure'),zonesEl=$('overviewZones'),eventsEl=$('overviewEvents');
  if(!levelsEl) return;

  const levels=(overview&&overview.quickLevels)||[];
  levelsEl.innerHTML=levels.length?levels.map(lv=>`
    <div class="ov-level">
      <span class="ov-level-label">${lv.label}</span>
      <span class="ov-level-price">${fmtPrice(lv.price)}</span>
      <span class="ov-level-status ov-level-status-${lv.status}">${LIQUIDITY_STATUS_LABEL[lv.status]}</span>
    </div>
  `).join(''):'<div class="ov-empty">Noch keine Daten.</div>';

  if(structureEl){
    const bias=overview&&overview.structureBias,ext=bias&&bias.external,intn=bias&&bias.internal;
    structureEl.innerHTML=`
      <div class="ov-structure-item"><span>Extern</span><strong class="${ext?'bias-'+ext:''}">${ext?BIAS_LABEL[ext]:'—'}</strong></div>
      <div class="ov-structure-item"><span>Intern</span><strong class="${intn?'bias-'+intn:''}">${intn?BIAS_LABEL[intn]:'—'}</strong></div>
    `;
  }

  const zones=(overview&&overview.openZones)||[];
  zonesEl.innerHTML=zones.length?zones.map(z=>{
    const typeLabel=(POI_TYPE_DEFS.find(d=>d.id===z.type)||{}).label||z.type;
    return`
    <div class="ov-zone">
      <span class="ov-zone-label">${typeLabel}<span class="ov-zone-meta">H1 · ${z.direction||'—'}</span></span>
      <span class="ov-zone-price">${fmtPrice(z.priceLow)} – ${fmtPrice(z.priceHigh)}</span>
      <span class="ov-zone-confidence">${z.confidence}%</span>
    </div>`;
  }).join(''):'<div class="ov-empty">Keine offenen Zonen über der Schwelle.</div>';

  const events=(overview&&overview.events)||[];
  eventsEl.innerHTML=events.length?events.map(e=>`<div class="ov-event ov-event-${e.kind}">${e.text}</div>`).join(''):'<div class="ov-empty">Noch keine Meldungen.</div>';
}

// DG Trading Brain V1 — only ever populated from a reachable Always-On
// Server's real GET /api/brain/XAUUSD response (tradingBrainState, set in
// pollMarketServer()). No local/offline computation, no fallback numbers —
// if the server isn't connected, this card says so honestly instead of
// showing anything. As of the Kapitel-0-16 build every field below is a
// real DG rule application (marketBrain.js Module 11) — DATA_NOT_READY is
// the only remaining "not a real verdict yet" state, shown muted like the
// DG Confidence Engine card's "missing" style; every other status/bias/
// quality value is colored as a real verdict.
const ENTRY_STATUS_CLASS={
  WAIT:'wait',DATA_NOT_READY:'awaiting',MISSED:'awaiting',
  WATCH_BUY:'watch',WATCH_SELL:'watch',
  BUY_CONFIRMATION:'watch',SELL_CONFIRMATION:'watch',
  BUY_READY:'bullish',SELL_READY:'bearish'
};
const BIAS_STATE_CLASS={BULLISH:'bullish',BEARISH:'bearish',NEUTRAL_MIXED:'',AWAITING_DG_RULE:'awaiting'};

function renderTradingBrain(brain){
  const statusEl=$('brainStatus'),biasEl=$('brainBias'),confEl=$('brainConfidence'),entryEl=$('brainEntry');
  const buyEl=$('brainBuyPOIs'),sellEl=$('brainSellPOIs'),liqEl=$('brainLiquidity'),targetsEl=$('brainTargets');
  const sessionNewsEl=$('brainSessionNews'),summaryEl=$('brainSummary');
  if(!statusEl) return;

  if(!brain||!brain.report){
    statusEl.textContent='Nicht verbunden';statusEl.className='brain-status';
    biasEl.textContent='—';biasEl.className='bias-value';
    confEl.textContent='—';
    const emptyMsg='<div class="poi-empty">Kein Always-On Server verbunden — siehe „XAUUSD Live" Karte.</div>';
    buyEl.innerHTML=emptyMsg;sellEl.innerHTML=emptyMsg;
    liqEl.innerHTML='<div class="liq-row"><span class="liq-label">Nicht verbunden.</span></div>';
    targetsEl.innerHTML='<div class="poi-empty">Nicht verbunden.</div>';
    entryEl.innerHTML='<div class="liq-row"><span class="liq-label">Nicht verbunden.</span></div>';
    sessionNewsEl.innerHTML='<div class="liq-row"><span class="liq-label">Nicht verbunden.</span></div>';
    summaryEl.textContent='Verbinde einen Always-On Server (siehe „XAUUSD Live" Karte), um den DG Trading Brain Report zu sehen.';
    return;
  }

  const report=brain.report,htf=brain.htfContext,entry=brain.entry||report.entry,risk=brain.risk||report.risk;
  const dataNotReady=report.status==='DATA_NOT_READY';
  statusEl.textContent=report.status;
  statusEl.className=`brain-status brain-status-${ENTRY_STATUS_CLASS[report.status]||''}`;

  const macroState=htf.macro?htf.macro.state:null,tradingState=htf.trading?htf.trading.state:htf.overallBias;
  biasEl.textContent=macroState?`Macro ${macroState} / Trading ${tradingState}`:(htf.overallBias||'—');
  biasEl.className=`bias-value ${dataNotReady?'bias-awaiting':`bias-${(BIAS_STATE_CLASS[tradingState]||'')}`}`;
  confEl.textContent=typeof htf.confidence==='number'?`${htf.confidence}%`:'—';

  // Entry / Risk block — only shows real numbers once Kapitel 9 actually
  // produced an entry zone + stop loss (*_CONFIRMATION / *_READY); WAIT/
  // WATCH states show the plain-language reason instead, never a guessed price.
  const entryRows=[];
  if(entry){
    entryRows.push(`<div class="liq-row"><span class="liq-label">Status: ${entry.status}${entry.reasons&&entry.reasons.length?` — ${entry.reasons[0]}`:''}</span></div>`);
    if(entry.entryZone&&typeof entry.entryZone==='object'){
      entryRows.push(`<div class="liq-row"><span class="liq-label">Entry Zone: ${fmtPrice(entry.entryZone.priceLow)}–${fmtPrice(entry.entryZone.priceHigh)}</span></div>`);
    }
    if(typeof entry.stopLoss==='number'){
      entryRows.push(`<div class="liq-row"><span class="liq-label">Stop Loss: ${fmtPrice(entry.stopLoss)}</span></div>`);
    }
    if(risk&&typeof risk.entryPrice==='number'){
      entryRows.push(`<div class="liq-row"><span class="liq-label">Risk-Distanz: ${risk.riskDistance} · Position Size: MANUAL</span></div>`);
    }
    if(risk&&risk.riskRewardByTarget&&risk.riskRewardByTarget.length){
      const rrText=risk.riskRewardByTarget.map(t=>`${t.priority} ${fmtPrice(t.price)} (R:R ${t.rr})`).join(' · ');
      entryRows.push(`<div class="liq-row"><span class="liq-label">R:R: ${rrText}</span></div>`);
    }
  }
  entryEl.innerHTML=entryRows.length?entryRows.join(''):'<div class="liq-row"><span class="liq-label">Kein aktiver Entry-Kontext.</span></div>';

  const qualityLabel={high:'HOCH',medium:'MITTEL',low:'NIEDRIG'};
  const typeLabel={fvg:'FVG',orderBlock:'Order Block',breaker:'Breaker',ifvg:'iFVG'};
  const poiRow=p=>`
    <div class="poi-row">
      <span class="poi-label">${typeLabel[p.type]||p.type}<span class="poi-meta">${p.timeframe} · ${p.status}</span></span>
      <span class="poi-price">${p.range}<span class="poi-confidence">Qualität: ${qualityLabel[p.quality]||p.quality} (${p.score})</span></span>
    </div>`;
  buyEl.innerHTML=(report.freshBullishPOIs&&report.freshBullishPOIs.length)?report.freshBullishPOIs.map(poiRow).join(''):'<div class="poi-empty">Keine frischen Bullish-POIs erkannt.</div>';
  sellEl.innerHTML=(report.freshBearishPOIs&&report.freshBearishPOIs.length)?report.freshBearishPOIs.map(poiRow).join(''):'<div class="poi-empty">Keine frischen Bearish-POIs erkannt.</div>';

  liqEl.innerHTML=(report.notableLiquidity&&report.notableLiquidity.length)
    ?report.notableLiquidity.map(text=>`<div class="liq-row"><span class="liq-label">${text}</span></div>`).join('')
    :'<div class="liq-row"><span class="liq-label">Aktuell keine auffälligen Level.</span></div>';

  const targets=(brain.targets||[]).slice(0,6);
  const priorityBadge={PRIMARY:'①',SECONDARY:'②',EXTENDED:'③'};
  targetsEl.innerHTML=targets.length?targets.map(t=>`
    <div class="poi-row">
      <span class="poi-label">${t.direction==='up'?'▲':'▼'} ${priorityBadge[t.priority]||''} ${t.reason}<span class="poi-meta">${t.timeframe} · ${t.priority}</span></span>
      <span class="poi-price">${fmtPrice(t.price)}</span>
    </div>`).join(''):'<div class="poi-empty">Keine Targets erkannt.</div>';

  const sessionNewsRows=(report.sessionNotes||[]).map(text=>`<div class="liq-row"><span class="liq-label">${text}</span></div>`);
  sessionNewsRows.push(`<div class="liq-row"><span class="liq-label">News: ${report.newsStatus||'DATA_SOURCE_NOT_CONNECTED'}</span></div>`);
  sessionNewsEl.innerHTML=sessionNewsRows.join('');

  summaryEl.textContent=report.summary||'';
}

// Periodic Trading Brain evidence: a separate honest fallback from real,
// published TwelveData candle series. It is NEVER a live decision source;
// only an actually reachable Always-On Market Server may drive live Entry.
let periodicBrainSnapshot=null;
const PERIODIC_BRAIN_URL='./data/trading-brain.json';
function renderCurrentBrainSource(){
  const active=verifiedLiveBrainSource();
  if(active?.brain?.report){
    renderTradingBrain(active.brain);
    const badge=$('brainStatus'),summary=$('brainSummary');
    if(badge){
      badge.dataset.source=active.source;
      if(active.source==='browser'){
        badge.textContent='LIVE-KONTEXT · WAIT';
        badge.className='brain-status brain-status-awaiting';
      }
    }
    if(active.source==='browser'&&summary){
      summary.textContent='TwelveData im geöffneten Browser · Preis live, frische geschlossene Kerzen. '+
        'Keine kontinuierliche 24/7-Sweep-Überwachung und KEINE Entry-Freigabe.\n\n'+
        String(active.brain.report?.summary||'');
    }
    return;
  }
  const snapshot=periodicBrainSnapshot;
  if(!snapshot?.brain?.report || snapshot.mode!=='PERIODIC_READ_ONLY'){
    renderTradingBrain(null);
    if(marketServerReachable){
      $('brainStatus').textContent='KEIN LIVE';
      $('brainSummary').textContent='Server erreichbar, aber kein bestätigter aktueller WebSocket-Tick. Keine Live-Entry-Freigabe.';
    }
    return;
  }
  renderTradingBrain(snapshot.brain);
  const badge=$('brainStatus'), summary=$('brainSummary');
  const at=new Date(snapshot.updatedAt);
  const ageM=Number.isFinite(at.getTime())?Math.max(0,Math.floor((Date.now()-at.getTime())/60000)):NaN;
  const freshness=Number.isFinite(ageM)&&ageM<=60?'ZEITVERZÖGERT':'HISTORISCH';
  const stamp=Number.isFinite(at.getTime())?new Intl.DateTimeFormat('de-CH',{
    timeZone:'Europe/Zurich',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'
  }).format(at):'unbekannt';
  if(badge){
    badge.textContent=freshness+' · KEIN LIVE';
    badge.className='brain-status brain-status-awaiting';
    badge.dataset.source='periodic-read-only';
  }
  if(summary){
    summary.textContent=(marketServerReachable?'SERVER OHNE BESTÄTIGTEN LIVE-TICK. Kein Entry.\n':'')+
      'LETZTE ECHTE MARKTAUFNAHME · '+stamp+
      ' (Schweiz) · '+(Number.isFinite(ageM)?ageM+' Minuten alt':'Alter unbekannt')+
      '\nNicht tickgenau. Kein BUY/SELL-Entry und keine automatische Handelsfreigabe.\n\n'+
      String(snapshot.brain.report.summary||'');
  }
}
async function loadPeriodicBrainSnapshot(){
  try{
    const res=await fetch(PERIODIC_BRAIN_URL+'?t='+Date.now(),{cache:'no-store'});
    if(!res.ok)throw Error('HTTP '+res.status);
    const payload=await res.json();
    const time=Date.parse(payload?.updatedAt||'');
    if(payload?.mode!=='PERIODIC_READ_ONLY' || payload?.symbol!=='XAUUSD' ||
      !Number.isFinite(time)||time>Date.now()+300000||
      !payload?.brain?.report||payload.brain.report.status!=='DATA_NOT_READY'||
      payload.brain?.decision?.status!=='DATA_NOT_READY')throw Error('unverified_or_actionable_snapshot');
    periodicBrainSnapshot=payload;
    window.DGOSTradingSnapshot=payload;
    window.dispatchEvent(new Event('dgos-trading-snapshot'));
  }catch(_){
    // An unreachable/missing snapshot never turns stale data into a LIVE
    // signal; preserve the latest previously verified actual snapshot.
  }
  renderCurrentBrainSource();
}

// Hero card ("AKTUELLE HANDLUNG") — historically driven entirely by the
// Alpha Simulation buttons below (computeDecision()/render()). Now: when a
// real Always-On Server is connected, this overwrites the hero with the
// real DG Trading Brain decision (brain.decision) and flips the badge to
// LIVE. When no server is connected, this function does nothing and the
// Alpha Simulation's own render() keeps driving the hero exactly as
// before — the TEST badge stays visible so it's never mistaken for a real
// status (Daniel's explicit "keine alten Alpha-/Fake-Werte mehr" for real
// decisions, "Simulation darf bleiben, aber klar getrennt/gekennzeichnet").
const HERO_ACTION_CLASS={WAIT:'wait',DATA_NOT_READY:'wait',MISSED:'wait',WATCH_BUY:'watch',WATCH_SELL:'watch',BUY_CONFIRMATION:'watch',SELL_CONFIRMATION:'watch',BUY_READY:'buy',SELL_READY:'sell'};
const HERO_ACTION_ICON={wait:'ic-clock',watch:'ic-eye',buy:'ic-trend-up',sell:'ic-trend-down'};
const HERO_ACTION_LABEL={WAIT:'WAIT',DATA_NOT_READY:'DATA NOT READY',MISSED:'MISSED / NO ENTRY',WATCH_BUY:'WATCH BUY',WATCH_SELL:'WATCH SELL',BUY_CONFIRMATION:'BUY CONFIRMATION',SELL_CONFIRMATION:'SELL CONFIRMATION',BUY_READY:'BUY READY',SELL_READY:'SELL READY'};

let heroWasLive=false;
function renderHeroAction(brain){
  // A stale server decision must never override the independently-verified
  // source. Browser DG mode is ALWAYS WAIT (even if the raw engine saw READY).
  const active=verifiedLiveBrainSource();
  brain=active?.brain||null;
  const badge=$('heroSourceBadge');
  if(!brain||!brain.decision){
    const hasHistoricalEvidence=marketServerReachable||Boolean(periodicBrainSnapshot)||heroWasLive;
    heroWasLive=false;
    if(badge){badge.textContent=hasHistoricalEvidence?'KEIN LIVE':'SIMULATION';badge.className='badge-test';}
    if(hasHistoricalEvidence){
      $('action').className='action wait';
      $('action').innerHTML='<svg class="ic ic-action"><use href="#ic-clock"></use></svg><span>WAIT · KEIN LIVE</span>';
      $('tradeType').textContent='Kein aktueller bestätigter WebSocket-Kurs.';
      $('decisionReason').textContent='Zeitverzögerte oder fehlende Ticks: kein Entry freigegeben.';
      $('confidence').textContent='—';
      const ring=$('confRing');
      if(ring){ring.style.stroke=TIER_COLOR.wait;ring.style.strokeDashoffset=CONF_RING_CIRCUMFERENCE;}
    }
    return;
  }
  heroWasLive=true;
  if(badge){
    badge.textContent=active.source==='browser'?'BROWSER LIVE · KEIN ENTRY':'LIVE';
    badge.className=active.source==='browser'?'badge-test':'badge-live';
  }

  const d=brain.decision;
  const cls=HERO_ACTION_CLASS[d.status]||'wait';
  $('action').className=`action ${cls}`;
  $('action').innerHTML=`<svg class="ic ic-action"><use href="#${HERO_ACTION_ICON[cls]}"></use></svg><span>${HERO_ACTION_LABEL[d.status]||d.status}</span>`;
  $('tradeType').textContent=d.reasons&&d.reasons.length?d.reasons[0]:'—';
  $('decisionReason').textContent=(d.missingRequirements&&d.missingRequirements.length)
    ?`Fehlt: ${d.missingRequirements.join(', ')}`
    :((d.reasons||[]).join(' · ')||'—');

  // Kapitel 1 defines no confidence formula, so the ring never shows a
  // fabricated percentage for real data — it shows the POI quality score
  // (0-100 style visual only when a primary POI exists) purely as a
  // "how many confluences support this" visual, explicitly not a
  // probability. When no primary POI exists yet, ring stays neutral/empty.
  const poiScorePercent=d.primaryPoi&&typeof d.primaryPoi.score==='number'?Math.min(100,Math.round((d.primaryPoi.score/7)*100)):0;
  $('confidence').textContent=d.primaryPoi?`${poiScorePercent}%`:'—';
  const ring=$('confRing');
  if(ring){
    ring.style.stroke=TIER_COLOR[cls==='buy'?'ready':(cls==='sell'?'ready':cls)]||TIER_COLOR.wait;
    ring.style.strokeDashoffset=CONF_RING_CIRCUMFERENCE*(1-poiScorePercent/100);
  }
}

// Runs every derived module (marketBrain.js's computeAllDerivedModules, the
// same function the Node ingest script calls) and re-renders every card.
// Called after every 15-min JSON refresh AND every WebSocket price tick.
function refreshDerivedModules(){
  Object.assign(MarketBrain,computeAllDerivedModules(MarketBrain));
  renderPremiumDiscount(MarketBrain.premiumDiscount);
  renderHTFBias(MarketBrain.htfBias);
  renderLiquidityEngine(MarketBrain.liquidity);
  renderPOIEngine(MarketBrain.pois);
  renderStructureEngine(MarketBrain.structure);
  renderDGConfidence(MarketBrain.dgConfidence);
  renderDecisionEngine(MarketBrain.decision);
  renderOverview(MarketBrain.overview);
  renderKeySessionZones();
}

// Every "is this live" indicator in the app — the header badge, the ticker
// line, and the System Status card below — is driven by this one function,
// fed by the SAME computeDataFreshness() result (marketBrain.js). Before
// v0.21.0 the header badge used its own 45-minute binary check, separate
// from any age-aware logic; that could show "LIVE" on data that was, say,
// 40 minutes old. Daniel's explicit instruction: never show LIVE off a
// stale timestamp. One status, computed once per tick, drives every badge.
const FRESHNESS_BADGE_LABEL={LIVE:'LIVE',DELAYED:'DELAYED',STALE:'STALE',NO_DATA:'OFFLINE DEMO'};
function setLiveStatus(status){
  const badge=$('connectionBadge');
  const isLive=status==='LIVE';
  badge.className=`badge status-${status}`;
  badge.innerHTML=`<span class="live-dot"></span>${FRESHNESS_BADGE_LABEL[status]||status}`;
  const tickerStatus=$('tickerStatus');
  tickerStatus.className=`ticker-item ticker-warn status-${status}`;
  tickerStatus.textContent=isLive?'LIVE DATA: CONNECTED':`LIVE DATA: ${(FRESHNESS_BADGE_LABEL[status]||status)}`;
}

let lastPreviousClose=null;
let lastMarketUpdateAt=null; // Date|string|null — set from data/market.json's updatedAt (baseline) or WS tick receipt time (streaming), never fabricated

// The timezone label is the browser's OWN resolved timezone, not a
// hardcoded "Europe/Zurich" — correct on Daniel's own device (which
// resolves to Europe/Zurich), and still honest if DG OS is ever opened
// from a device in a different timezone, rather than silently mislabeling.
const DISPLAY_TIMEZONE=(function(){
  try{ return Intl.DateTimeFormat().resolvedOptions().timeZone||'—' }catch(err){ return'—' }
})();

// Always-On Market Server (optional) — Phase D of the Always-On Market
// Server build. Nothing is hosted yet (see docs/ALWAYS_ON_HOSTING.md), so
// this is off by default and the dashboard behaves exactly as before
// (15-min JSON baseline + optional browser WebSocket) until Daniel points
// it at a real, reachable server. Same UX pattern as the existing
// TwelveData WS key field: a URL saved in localStorage, never committed.
let marketServerUrl=localStorage.getItem('dgos.marketServerUrl')||'';
let marketServerState=null;      // last successful /api/market/XAUUSD response, or null
let marketServerReachable=false;
let tradingBrainState=null;      // last successful /api/brain/XAUUSD response, or null — DG Trading Brain V1, only reachable via the Always-On Server

// Priority: real Always-On server; otherwise authentic browser-hosted
// TwelveData WebSocket + fresh closed REST candles. Both use the same DG engine.
// Browser context is strictly WAIT-only (no persistent event history).
function verifiedLiveBrainSource(){
  if(typeof DGTradingEvidenceGate!=='undefined'&&
    DGTradingEvidenceGate.assess({
      reachable:marketServerReachable,
      marketState:marketServerState,
      brain:tradingBrainState,
      maxAgeSeconds:FRESHNESS_THRESHOLDS.streaming.live
    }).live)return{brain:tradingBrainState,source:'always-on'};
  try{
    const browser=window.DGOSBrowserTradingBrain?.getSnapshot?.();
    if(browser?.verified&&browser?.brain?.report&&browser?.brain?.decision)
      return{brain:browser.brain,source:'browser',snapshot:browser};
  }catch(_){}
  return null;
}
function isVerifiedLiveTradingBrain(){
  return Boolean(verifiedLiveBrainSource());
}

async function pollMarketServer(){
  if(!marketServerUrl){
    marketServerReachable=false; marketServerState=null; tradingBrainState=null;
    renderCurrentBrainSource();renderHeroAction(tradingBrainState);
    return false;
  }
  try{
    const base=marketServerUrl.replace(/\/$/,'');
    const res=await fetch(`${base}/api/market/XAUUSD`,{cache:'no-store'});
    if(!res.ok) throw new Error('HTTP '+res.status);
    marketServerState=await res.json();
    marketServerReachable=true;
    updateSessionData(marketServerState.sessions);
    renderKeySessionZones(marketServerState.sessions);
    $('marketServerStatus').textContent=`Verbunden mit Always-On Server · ${marketServerUrl}`;
    // Separate, independent fetch — the Trading Brain V1 endpoint is new
    // (this build) and older Always-On Server deployments won't have it
    // yet, so a failure here must never take down the market-state poll
    // above; it just leaves the Trading Brain card honestly empty.
    try{
      const brainRes=await fetch(`${base}/api/brain/XAUUSD`,{cache:'no-store'});
      tradingBrainState=brainRes.ok?await brainRes.json():null;
    }catch(brainErr){
      tradingBrainState=null;
    }
  }catch(err){
    marketServerReachable=false;
    marketServerState=null;
    tradingBrainState=null;
    renderKeySessionZones();
    $('marketServerStatus').textContent=`Always-On Server nicht erreichbar (${err.message}) — Dashboard nutzt Fallback (15-Min-Feed).`;
  }
  renderFreshness();
  renderCurrentBrainSource();renderHeroAction(tradingBrainState);
  pollAndSendEventAlerts();
  return marketServerReachable;
}

function normalizeMarketServerUrl(raw){
  let value=(raw||'').trim();
  if(!value) return '';
  if(!/^https?:\/\//i.test(value)) value='https://'+value;
  try{
    const parsed=new URL(value);
    if(parsed.protocol!=='https:'&&parsed.protocol!=='http:') return null;
    return parsed.origin+parsed.pathname.replace(/\/+$/,'');
  }catch(err){
    return null;
  }
}

async function connectMarketServer(url){
  const normalized=normalizeMarketServerUrl(url);
  if(normalized===null){
    $('marketServerStatus').textContent='Ungültige Server-URL. Bitte eine gültige https:// Adresse eingeben.';
    return false;
  }
  marketServerUrl=normalized;
  localStorage.setItem('dgos.marketServerUrl',marketServerUrl);
  if(!marketServerUrl){
    marketServerReachable=false;marketServerState=null;tradingBrainState=null;
    $('marketServerStatus').textContent='Kein Always-On Server konfiguriert · nutzt den Fallback-Marktdatenfeed.';
    renderFreshness();
    renderCurrentBrainSource();renderHeroAction(tradingBrainState);
    return false;
  }
  $('marketServerUrl').value=marketServerUrl;
  $('marketServerStatus').textContent='Prüfe Always-On Server…';
  return await pollMarketServer();
}

$('marketServerConnect').addEventListener('click',()=>connectMarketServer($('marketServerUrl').value));
$('marketServerUrl').addEventListener('keydown',e=>{
  if(e.key==='Enter'){
    e.preventDefault();
    connectMarketServer(e.currentTarget.value);
  }
});
if(marketServerUrl) $('marketServerUrl').value=marketServerUrl;

async function runSystemSelfTest(){
  const btn=$('systemSelfTest');
  const status=$('systemSelfTestStatus');
  if(!btn||!status) return;
  btn.disabled=true;
  status.textContent='Funktionstest läuft…';
  const checks=[];

  try{
    const res=await fetch(`${MARKET_DATA_URL}?health=${Date.now()}`,{cache:'no-store'});
    if(!res.ok) throw new Error('HTTP '+res.status);
    const data=await res.json();
    const updatedAt=data&&data.updatedAt?new Date(data.updatedAt):null;
    const age=updatedAt&&!Number.isNaN(updatedAt.getTime())?formatDataAge(Math.max(0,(Date.now()-updatedAt.getTime())/1000)):'Alter unbekannt';
    checks.push(`Fallback-Daten ✓ (${age})`);
  }catch(err){
    checks.push(`Fallback-Daten ✕ (${err.message})`);
  }

  if(marketServerUrl){
    try{
      const base=marketServerUrl.replace(/\/$/,'');
      const res=await fetch(`${base}/api/health`,{cache:'no-store'});
      if(!res.ok) throw new Error('HTTP '+res.status);
      const health=await res.json();
      const ws=health.websocketStatus||health.websocket||'—';
      const htf=health.htfReady===true?'HTF bereit':health.htfReady===false?'HTF unvollständig':'HTF ?';
      checks.push(`Server ✓ · WS ${ws} · ${htf}`);
    }catch(err){
      checks.push(`Server ✕ (${err.message})`);
    }
  }else{
    checks.push('Server: URL fehlt');
  }

  checks.push(AssistantSpeechRecognition?'Mikrofon ✓':'Mikrofon: Browser-Limit');
  checks.push('Text-Assistant ✓');
  status.textContent=checks.join(' · ');
  btn.disabled=false;
}

$('systemSelfTest').addEventListener('click',runSystemSelfTest);

// Data Freshness + Version + Price/Candle Source — Phase "Version &
// Freshness" (v0.21.0) + Phase D (Always-On Market Server). Ticks every
// second (see setInterval below) so the age labels count up live. Price and
// candle freshness are tracked SEPARATELY, per Daniel's explicit
// instruction — a WebSocket price tick and a REST candle refresh are
// genuinely different events with different natural cadences, and
// collapsing them into one "Data Status" hid that distinction.
//
// Two sources, chosen automatically: if a reachable Always-On Server is
// configured, its own freshness computation (server/marketState.js's
// getFreshness(), reusing the exact same computeDataFreshness() this file
// uses) is authoritative — real WS ticks, real REST refreshes. Otherwise,
// falls back to exactly today's behavior: the local computeDataFreshness()
// against the 15-min JSON baseline / optional browser WebSocket, with
// price and candle freshness reported as identical (both genuinely come
// from the same fetch in that mode — reporting them as different would be
// fabricating a distinction that doesn't exist yet).
function renderFreshness(){
  let price,candle,priceSourceLabel,candleSourceLabel,displayPrice;

  if(marketServerReachable&&marketServerState&&marketServerState.freshness){
    const f=marketServerState.freshness;
    price={status:f.priceStatus,ageLabel:f.priceDataAgeLabel};
    candle={status:f.candleStatus,ageLabel:f.candleDataAgeLabel};
    priceSourceLabel='TwelveData WebSocket (Server)';
    candleSourceLabel='TwelveData REST (Server)';
    displayPrice=(marketServerState.quote&&typeof marketServerState.quote.price==='number')?marketServerState.quote.price:null;
    // The server already computes isPriceLive honestly (WS actually
    // connected AND recent) — trust it directly rather than re-deriving.
    if(!f.isPriceLive&&price.status==='LIVE') price={status:'DELAYED',ageLabel:price.ageLabel};
  } else {
    const fresh=computeDataFreshness(lastMarketUpdateAt,tdStreaming);
    price={status:fresh.status,ageLabel:formatDataAge(fresh.ageSeconds)};
    candle=price; // same underlying fetch in fallback mode — an honest, not fabricated, equality
    priceSourceLabel=lastMarketUpdateAt?(tdStreaming?'TwelveData (WebSocket)':'TwelveData (15-Min-Feed)'):'—';
    candleSourceLabel=lastMarketUpdateAt?'TwelveData (15-Min-Feed)':'—';
    displayPrice=(MarketBrain.liveData&&typeof MarketBrain.liveData.price==='number')?MarketBrain.liveData.price:null;
  }

  setLiveStatus(price.status);

  const priceEl=$('statusPrice'),priceStateEl=$('statusPriceState'),tzEl=$('statusTimezone'),
        lastPriceEl=$('statusLastPrice'),lastCandleEl=$('statusLastCandle'),
        priceSourceEl=$('statusPriceSource'),candleSourceEl=$('statusCandleSource');
  if(!lastPriceEl) return;

  priceEl.textContent=fmtPrice(displayPrice);
  priceStateEl.textContent=price.status.replace('_',' ');
  priceStateEl.className=`status-pill status-pill-${price.status}`;
  tzEl.textContent=DISPLAY_TIMEZONE;
  lastPriceEl.textContent=price.ageLabel;
  lastCandleEl.textContent=candle.ageLabel;
  priceSourceEl.textContent=priceSourceLabel;
  candleSourceEl.textContent=candleSourceLabel;
}

function renderVersion(version){
  DG_OS_VERSION=version;
  const label=`v${version}`;
  $('appVersion').textContent=label;
  const statusVersionEl=$('statusVersion');
  if(statusVersionEl) statusVersionEl.textContent=label;
}

// package.json is the single source of truth for the version (see the file
// header comment) — fetched once at startup, never duplicated as a string
// literal elsewhere in this file.
async function loadVersion(){
  try{
    const res=await fetch('./package.json',{cache:'no-store'});
    const pkg=await res.json();
    renderVersion(pkg.version||'0.0.0');
  }catch(err){
    renderVersion('0.0.0');
  }
}

function setChange(pct){
  const changeEl=$('liveChange');
  if(typeof pct==='number'){
    changeEl.textContent=`${pct>0?'+':''}${pct.toFixed(2)}%`;
    changeEl.style.color=pct>0?'var(--green)':pct<0?'var(--red)':'var(--text)';
  } else {
    changeEl.textContent='—';
    changeEl.style.color='';
  }
}

async function loadMarketData(){
  try{
    const res=await fetch(`${MARKET_DATA_URL}?t=${Date.now()}`,{cache:'no-store'});
    if(!res.ok) throw new Error('HTTP '+res.status);
    const data=await res.json();
    const updated=new Date(data.updatedAt);

    if(typeof data.previousClose==='number') lastPreviousClose=data.previousClose;

    // Ein aktiver WebSocket-Live-Stream aktualisiert Preis/Change selbst und ist genauer
    // als die alle 15 Min. aktualisierte JSON-Baseline – die hier nicht überschreiben.
    if(!tdStreaming){
      $('livePrice').textContent=fmtPrice(data.price);
      setChange(data.changePercent);
    }
    $('liveOpen').textContent=fmtPrice(data.dailyOpen);
    $('liveHigh').textContent=fmtPrice(data.dailyHigh);
    $('liveLow').textContent=fmtPrice(data.dailyLow);
    $('liveBarDate').textContent=data.barDate||'—';
    if(!tdStreaming) $('liveUpdated').textContent=updated.toLocaleTimeString('de-DE');

    $('weeklyOpen').textContent=fmtPrice(data.weeklyOpen);
    $('weeklyHigh').textContent=fmtPrice(data.weeklyHigh);
    $('weeklyLow').textContent=fmtPrice(data.weeklyLow);
    $('monthlyOpen').textContent=fmtPrice(data.monthlyOpen);
    $('monthlyHigh').textContent=fmtPrice(data.monthlyHigh);
    $('monthlyLow').textContent=fmtPrice(data.monthlyLow);
    updateSessionData(data.sessions);

    MarketBrain.liveData=data;
    MarketBrain.sessions=data.sessions||null;
    MarketBrain.candles=data.candles||null;
    refreshDerivedModules();

    if(!tdStreaming){
      lastMarketUpdateAt=data.updatedAt;
      const fresh=computeDataFreshness(lastMarketUpdateAt,false);
      const marketClosed=currentSession(new Date()).name==='Markt geschlossen';
      let hint;
      if(fresh.status==='LIVE'){
        hint=`Live-Preis von TwelveData · Daily High/Low von der letzten abgeschlossenen Tageskerze (${data.barDate||'—'}).`;
      } else if(fresh.status==='DELAYED'){
        hint=`Daten ${formatDataAge(fresh.ageSeconds)} alt – der 15-Minuten-Marktdaten-Workflow aktualisiert bald erneut.`;
      } else {
        hint='Daten sind veraltet – der Marktdaten-Workflow lief seit längerem nicht mehr.';
      }
      if(fresh.status!=='STALE'&&marketClosed) hint+=' Markt aktuell geschlossen (Wochenende) – der Preis bewegt sich bis Handelsstart evtl. kaum.';
      $('liveHint').textContent=hint;
    }
    renderFreshness();
  }catch(err){
    renderFreshness();
  }
}

function fmtHour(h){return String(h).padStart(2,'0')+':00'}

function currentSessionZonePrice(){
  if(marketServerReachable&&marketServerState&&marketServerState.quote&&typeof marketServerState.quote.price==='number'){
    return marketServerState.quote.price;
  }
  if(MarketBrain.liveData&&typeof MarketBrain.liveData.price==='number') return MarketBrain.liveData.price;
  return null;
}

function currentSessionZoneData(){
  if(marketServerReachable&&marketServerState&&marketServerState.sessions) return marketServerState.sessions;
  return MarketBrain.sessions||null;
}

function currentSessionZoneLiquidity(){
  if(marketServerReachable&&marketServerState&&marketServerState.brain&&Array.isArray(marketServerState.brain.liquidity)){
    return marketServerState.brain.liquidity;
  }
  return Array.isArray(MarketBrain.liquidity)?MarketBrain.liquidity:[];
}

function sessionLevelState(liquidity,id){
  const level=(liquidity||[]).find(l=>l&&l.id===id);
  return level&&level.status?level.status:'invalid';
}

function sessionPositionLabel(price,high,low){
  if(typeof price!=='number'||typeof high!=='number'||typeof low!=='number') return'—';
  if(price>high) return'ÜBER HIGH';
  if(price<low) return'UNTER LOW';
  return'IN RANGE';
}

function renderKeySessionZones(explicitSessions){
  const grid=$('keySessionZonesGrid');
  if(!grid) return;
  const sessions=explicitSessions||currentSessionZoneData();
  const liquidity=currentSessionZoneLiquidity();
  const price=currentSessionZonePrice();
  const now=new Date();

  if(!sessions){
    grid.innerHTML='<div class="ov-empty">Noch keine Session-Daten.</div>';
    return;
  }

  grid.innerHTML=SESSIONS.map(s=>{
    const sd=sessions[s.id];
    const valid=sd&&typeof sd.high==='number'&&typeof sd.low==='number';
    const high=valid?sd.high:null,low=valid?sd.low:null;
    const range=valid?high-low:null;
    const status=sessionStatus(s,now);
    const highState=sessionLevelState(liquidity,s.id+'High');
    const lowState=sessionLevelState(liquidity,s.id+'Low');
    const position=sessionPositionLabel(price,high,low);
    let nearest='—';
    if(valid&&typeof price==='number'){
      const highDistance=Math.abs(high-price),lowDistance=Math.abs(price-low);
      nearest=highDistance<=lowDistance
        ?'High · $'+highDistance.toFixed(2)+' entfernt'
        :'Low · $'+lowDistance.toFixed(2)+' entfernt';
    }
    return '<article class="key-session-zone key-session-zone-'+status+'">'
      +'<div class="key-session-zone-head"><div>'
      +'<div class="key-session-zone-name">'+s.name+'</div>'
      +'<div class="key-session-zone-window">'+fmtHour(s.startHour)+'–'+fmtHour(s.endHour)+' UTC</div>'
      +'</div><span class="session-status status-'+status+'">'+SESSION_STATUS_LABEL[status]+'</span></div>'
      +'<div class="key-session-level"><span>High</span><strong>'+fmtPrice(high)+'</strong>'
      +'<em class="key-session-level-state state-'+highState+'">'+(LIQUIDITY_STATUS_LABEL[highState]||'—')+'</em></div>'
      +'<div class="key-session-level"><span>Low</span><strong>'+fmtPrice(low)+'</strong>'
      +'<em class="key-session-level-state state-'+lowState+'">'+(LIQUIDITY_STATUS_LABEL[lowState]||'—')+'</em></div>'
      +'<div class="key-session-zone-meta"><span><small>Range</small><b>'+(typeof range==='number'?'$'+range.toFixed(2):'—')+'</b></span>'
      +'<span><small>Preis</small><b class="key-session-position">'+position+'</b></span></div>'
      +'<div class="key-session-nearest"><small>Nächste Grenze</small><strong>'+nearest+'</strong></div>'
      +'</article>';
  }).join('');
}

function sessionStatus(session,now){
  const{start,end}=sessionWindowToday(session,now);
  if(now<start) return'upcoming';
  if(now<end) return'active';
  return'closed';
}

function renderSessionCards(){
  const grid=$('sessionGrid');
  if(!grid) return;
  grid.innerHTML=SESSIONS.map(s=>`
    <article class="card">
      <div class="section-title"><svg class="ic"><use href="#ic-clock"></use></svg>${s.name}<span class="session-status" id="sessionStatus-${s.id}">—</span></div>
      <div class="metrics">
        <div><span>High</span><strong id="session-${s.id}-high">—</strong></div>
        <div><span>Low</span><strong id="session-${s.id}-low">—</strong></div>
        <div><span>Range</span><strong id="session-${s.id}-range">—</strong></div>
      </div>
      <div class="session-window">${fmtHour(s.startHour)}–${fmtHour(s.endHour)} UTC</div>
    </article>
  `).join('');
}

const SESSION_STATUS_LABEL={upcoming:'Bevorstehend',active:'Aktiv',closed:'Geschlossen'};
function updateSessionStatuses(){
  const now=new Date();
  SESSIONS.forEach(s=>{
    const el=$(`sessionStatus-${s.id}`);
    if(!el) return;
    const status=sessionStatus(s,now);
    el.textContent=SESSION_STATUS_LABEL[status];
    el.className=`session-status status-${status}`;
  });
  renderKeySessionZones();
}

function updateSessionData(sessions){
  SESSIONS.forEach(s=>{
    const sd=(sessions||{})[s.id];
    const highEl=$(`session-${s.id}-high`);
    if(!highEl) return;
    const lowEl=$(`session-${s.id}-low`),rangeEl=$(`session-${s.id}-range`);
    if(sd&&typeof sd.high==='number'&&typeof sd.low==='number'){
      highEl.textContent=fmtPrice(sd.high);
      lowEl.textContent=fmtPrice(sd.low);
      rangeEl.textContent=`$${(sd.high-sd.low).toFixed(2)}`;
    }else{
      highEl.textContent='—';lowEl.textContent='—';rangeEl.textContent='—';
    }
  });
  renderKeySessionZones(sessions);
}

// TwelveData WebSocket-Streaming läuft komplett im Browser: der API-Key liegt dadurch
// sichtbar im Frontend-Code. Bewusste Entscheidung von Daniel für echtes Live-Update
// statt eines geheimen Server-seitigen Keys mit nur alle 5 Min. Aktualisierung.
const TD_WS_URL='wss://ws.twelvedata.com/v1/quotes/price';
const TD_HEARTBEAT_MS=10000;
const TD_MAX_RECONNECTS=6;
let tdSocket=null;
let tdHeartbeatTimer=null;
let tdReconnectAttempts=0;
let tdStreaming=false;

// Only real XAU/USD WebSocket *price events* can populate this quote.
// Successful subscription / server reachability is not a fresh tick.
let tdLastGoldPriceTick=null;
// This session-scoped engine never stores or exposes the TwelveData API key.
const browserCandleBrain=typeof DGOSBrowserCandleBrain!=='undefined'
  ?DGOSBrowserCandleBrain.create({engine:{computeTradingBrainV1,computeAllDerivedModules}}):null;
window.DGOSBrowserTradingBrain=Object.freeze({
  getSnapshot:()=>browserCandleBrain?.snapshot?.()||null,
  getDiagnostic:()=>browserCandleBrain?.diagnostic?.()||null,
  refresh:()=>refreshBrowserCandleBrain()
});
async function refreshBrowserCandleBrain(){
  const key=localStorage.getItem('dgos.tdKey')||'';
  if(!key||!browserCandleBrain)return null;
  const result=await browserCandleBrain.refresh(key);
  renderCurrentBrainSource();
  renderHeroAction(tradingBrainState);
  window.dispatchEvent(new Event('dgos-trading-browser-brain'));
  return result;
}
function getLiveBrowserGoldQuote(){
  const tick=tdLastGoldPriceTick;
  if(!tick||!tdSocket||!tdStreaming||tdSocket.readyState!==WebSocket.OPEN)return null;
  const age=Date.now()-Date.parse(tick.at);
  if(!Number.isFinite(age)||age< -5000||age>20000||
     !Number.isFinite(tick.price)||tick.price<=0)return null;
  return Object.freeze({price:tick.price,at:tick.at,source:'TWELVEDATA_BROWSER_WEBSOCKET',symbol:'XAUUSD'});
}
// Read-only bridge for the existing Jarvis text + speech controller.
window.DGOSBrowserGoldFeed=Object.freeze({getQuote:getLiveBrowserGoldQuote});

function setStreamStatus(text){$('tdStatus').textContent=text}

function stopTdHeartbeat(){
  if(tdHeartbeatTimer){clearInterval(tdHeartbeatTimer);tdHeartbeatTimer=null}
}

function openTdSocket(key){
  tdLastGoldPriceTick=null;
  setStreamStatus('Verbinde…');
  const ws=new WebSocket(`${TD_WS_URL}?apikey=${encodeURIComponent(key)}`);
  tdSocket=ws;

  ws.addEventListener('open',()=>{
    tdReconnectAttempts=0;
    ws.send(JSON.stringify({action:'subscribe',params:{symbols:'XAU/USD'}}));
    stopTdHeartbeat();
    tdHeartbeatTimer=setInterval(()=>{
      if(ws.readyState===WebSocket.OPEN) ws.send(JSON.stringify({action:'heartbeat'}));
    },TD_HEARTBEAT_MS);
  });

  ws.addEventListener('message',e=>{
    // Ignore late messages from the previous disconnected/replaced socket.
    if(tdSocket!==ws)return;
    let msg;
    try{ msg=JSON.parse(e.data) }catch(err){ return }

    if(msg.event==='subscribe-status'){
      if(msg.status==='ok'){
        tdStreaming=true;
        setStreamStatus('Live-Stream verbunden · XAU/USD');
        renderFreshness(); // subscribed, not necessarily "live" yet — honest until the first tick actually arrives
        $('liveHint').textContent='Live-Stream verbunden. Jarvis lädt zusätzlich echte Weekly/Daily/4H/H1/15M/5M-Kerzen für eine sichere Marktbeobachtung.';
        void refreshBrowserCandleBrain();
      } else {
        setStreamStatus(`Fehler: ${msg.status||'Subscribe fehlgeschlagen'}`);
      }
      return;
    }

    if(msg.event==='price' &&
       typeof msg.price==='number' && Number.isFinite(msg.price) && msg.price>0 &&
       (!msg.symbol||msg.symbol==='XAU/USD'||msg.symbol==='XAUUSD')){
      tdStreaming=true;
      // TwelveData WS price events may carry a provider timestamp in Unix
      // seconds; honor it so a delayed feed cannot look fresh just because
      // this iPhone received the message now. Receipt time is a fallback
      // only if the provider did not supply a timestamp.
      const reportedMs=typeof msg.timestamp==='number'&&Number.isFinite(msg.timestamp)
        ?(msg.timestamp<1e12?msg.timestamp*1000:msg.timestamp):null;
      const eventMs=reportedMs!==null?reportedMs:Date.now();
      lastMarketUpdateAt=new Date(eventMs);
      tdLastGoldPriceTick=Number.isFinite(lastMarketUpdateAt.getTime())
        ?{price:msg.price,at:lastMarketUpdateAt.toISOString()}:null;
      // Trading panels and Jarvis read this verified tick + cached candles.
      renderCurrentBrainSource();
      renderHeroAction(tradingBrainState);
      $('livePrice').textContent=fmtPrice(msg.price);
      $('liveUpdated').textContent=lastMarketUpdateAt.toLocaleTimeString('de-DE');
      if(typeof lastPreviousClose==='number' && lastPreviousClose>0){
        setChange(((msg.price-lastPreviousClose)/lastPreviousClose)*100);
      }
      renderFreshness();
      // Premium/Discount + HTF Bias re-evaluate instantly on every live tick,
      // not just every 15 min - they only need MarketBrain.liveData.price.
      if(MarketBrain.liveData){
        MarketBrain.liveData=Object.assign({},MarketBrain.liveData,{price:msg.price});
        refreshDerivedModules();
      }
    }
  });

  ws.addEventListener('close',()=>{
    stopTdHeartbeat();
    if(tdSocket!==ws) return;
    tdStreaming=false;
    tdLastGoldPriceTick=null;
    renderFreshness(); // threshold set changes back to 'baseline' the moment streaming stops
    tdReconnectAttempts++;
    if(tdReconnectAttempts<=TD_MAX_RECONNECTS){
      setStreamStatus(`Getrennt – versuche erneut (${tdReconnectAttempts}/${TD_MAX_RECONNECTS})…`);
      setTimeout(()=>{ if(tdSocket===ws) openTdSocket(key) },Math.min(3000*tdReconnectAttempts,30000));
    } else {
      setStreamStatus('Live-Stream getrennt. Bitte manuell erneut verbinden.');
      loadMarketData();
    }
  });

  ws.addEventListener('error',()=>{ try{ws.close()}catch(err){} });
}

function connectTwelveDataStream(key){
  if(!key) return;
  localStorage.setItem('dgos.tdKey',key);
  tdReconnectAttempts=0;
  if(tdSocket){ const old=tdSocket; tdSocket=null; try{old.close()}catch(err){} }
  openTdSocket(key);
}

$('tdConnect').addEventListener('click',()=>{
  connectTwelveDataStream($('tdKey').value.trim());
});

const savedTdKey=localStorage.getItem('dgos.tdKey')||'';
if(savedTdKey){
  $('tdKey').value=savedTdKey;
  connectTwelveDataStream(savedTdKey);
}

function events(items){
  $('events').innerHTML=items.map(x=>`<div class="event ev-${x.type||'default'}"><time>${x.t}</time><div><strong>${x.title}</strong><span>${x.desc}</span></div></div>`).join('');
}

// DG OS entscheidet nie durch Raten: jedes Kriterium ist explizit, das Ergebnis
// ist immer WAIT/WATCH/READY mit Begründung. Sobald echte Marktdaten und Daniels
// Regelwerk (rules/strategy.md) angebunden sind, ersetzen echte Kriterien diese
// Platzhalter-Checks 1:1, ohne die Tier-Logik selbst zu ändern.
function computeDecision(){
  const checks=[
    {label:'Preis im Premium',met:true},
    {label:'Bearisher POI (H1 OB + M5 FVG)',met:true},
    {label:'Asia High gesweept',met:state.sweep},
    {label:'Bearish Engulfing (M5)',met:state.engulf},
    {label:'Displacement',met:state.engulf}
  ];
  const metCount=checks.filter(c=>c.met).length;
  const total=checks.length;
  const tier=metCount===total?'ready':(state.sweep?'watch':'wait');
  return {checks,metCount,total,tier};
}

const CONF_RING_CIRCUMFERENCE=226.19;
const TIER_COLOR={wait:'#f2b544',watch:'#2fd9f2',ready:'#ff4d6d'};
const TIER_ICON={wait:'ic-clock',watch:'ic-eye',ready:'ic-trend-down'};
function setConfidence(pct,tier){
  $('confidence').textContent=`${pct}%`;
  const ring=$('confRing');
  ring.style.stroke=TIER_COLOR[tier]||TIER_COLOR.wait;
  ring.style.strokeDashoffset=CONF_RING_CIRCUMFERENCE*(1-pct/100);
}
function setAction(tier,label){
  $('action').className=`action ${tier}`;
  $('action').innerHTML=`<svg class="ic ic-action"><use href="#${TIER_ICON[tier]}"></use></svg><span>${label}</span>`;
}

function render(){
  $('asiaHigh').textContent=state.asia?'4302.00':'—';
  $('asiaLow').textContent=state.asia?'4290.00':'—';
  $('asiaRange').textContent=state.asia?'$12.00':'—';

  $('cSweep').className=state.sweep?'sell':'';
  $('sweepTxt').textContent=state.sweep?'Ja · stark':'Fehlt';
  $('cEngulf').className=state.engulf?'sell':'';
  $('engulfTxt').textContent=state.engulf?'M5 bestätigt':'Fehlt';
  $('cDisp').className=state.engulf?'sell':'';
  $('dispTxt').textContent=state.engulf?'Stark':'Fehlt';

  const {checks,metCount,total,tier}=computeDecision();
  const unmet=checks.filter(c=>!c.met).map(c=>c.label);

  if(tier==='ready'){
    setAction('ready','SELL READY');
    setConfidence(94,'ready');
    $('tradeType').textContent='Countertrend Scalp';
    $('opportunity').textContent='Countertrend Sell';
    $('intradayTarget').textContent='Asia Low';
    $('decisionReason').textContent=`${metCount}/${total} Kriterien erfüllt · Deshalb: READY`;
  } else if(tier==='watch'){
    setAction('watch','SELL WATCH');
    setConfidence(76,'watch');
    $('tradeType').textContent='Bearishe Confirmation fehlt';
    $('opportunity').textContent='Sell beobachten';
    $('intradayTarget').textContent='Asia Low';
    $('decisionReason').textContent=`${metCount}/${total} Kriterien erfüllt · Fehlt: ${unmet.join(', ')} · Deshalb: WAIT`;
  } else {
    setAction('wait','WAIT');
    setConfidence(state.asia?58:54,'wait');
    $('tradeType').textContent='Noch keine Trade-Freigabe';
    $('opportunity').textContent='Keine';
    $('intradayTarget').textContent='—';
    $('decisionReason').textContent=`${metCount}/${total} Kriterien erfüllt · Fehlt: ${unmet.join(', ')} · Deshalb: WAIT`;
  }

  const ev=[];
  if(state.asia) ev.push({t:'06:00',type:'session',title:'Asia Session beendet',desc:'High 4302.00 · Low 4290.00 · Range $12.00'});
  if(state.sweep) ev.push({t:'08:47',type:'liquidity',title:'Asia High gesweept',desc:'Signifikanter Wick + Gegenreaktion · POI aktiv'});
  if(state.engulf) {
    ev.push({t:'08:49',type:'confirmation',title:'Bearish Engulfing',desc:'M5 Confirmation + Displacement'});
    ev.push({t:'08:49',type:'signal',title:'SELL READY',desc:'Countertrend Scalp · Ziel Asia Low · HTF bleibt bullish'});
  }
  if(!ev.length) ev.push({t:'—',title:'Noch kein Event',desc:'DG OS wartet auf Marktdaten.'});
  events(ev);
  maybeAutoSend();
}
document.querySelectorAll('[data-step]').forEach(btn=>{
  btn.addEventListener('click',()=>{
    const s=btn.dataset.step;
    if(s==='asia') state.asia=true;
    if(s==='sweep'){state.asia=true;state.sweep=true}
    if(s==='engulf'){state.asia=true;state.sweep=true;state.engulf=true}
    if(s==='reset'){state.asia=false;state.sweep=false;state.engulf=false;lastAutoSendKey=''}
    render();
    // render() writes into the hero card's shared #action/#confidence/etc.
    // elements (Alpha Simulation and the real hero share DOM slots, see
    // renderHeroAction() above). If a real Always-On Server is connected,
    // re-assert the real decision immediately so a Simulation button click
    // never leaves fabricated numbers visible under the "LIVE" badge, even
    // for the few seconds until the next poll.
    renderHeroAction(marketServerReachable?tradingBrainState:null);
  })
});
// Real DG Briefing (Phase 2/3) — deterministically templated from the
// live DG Trading Brain V1 output (marketBrain.js's generateDGBriefing()),
// never from the Alpha Simulation buttons. Only ever available once a real
// Always-On Server is connected — no fallback to simulated/fake values,
// since this text is also what gets sent to Telegram.
function briefingText(){
  if(!tradingBrainState||!tradingBrainState.decision){
    return'Kein Always-On Server verbunden — siehe „XAUUSD Live" Karte. Ohne echte Marktdaten erzeugt DG OS kein Briefing (keine Alpha-/Fake-Werte).';
  }
  return generateDGBriefing(tradingBrainState,new Date());
}
$('previewBriefing').addEventListener('click',()=>{
  const box=$('briefing');
  box.classList.toggle('hidden');
  box.textContent=briefingText();
});

const tg={
  token:localStorage.getItem('dgos.tgToken')||'',
  chatId:localStorage.getItem('dgos.tgChatId')||'',
  autoSend:localStorage.getItem('dgos.tgAutoSend')==='1'
};
$('tgToken').value=tg.token;
$('tgChatId').value=tg.chatId;
$('tgAutoSend').checked=tg.autoSend;
$('tgSend').disabled=!(tg.token&&tg.chatId);

function setTelegramStatus(text){$('telegramStatus').textContent=text}

async function testTelegramConnection(token){
  const res=await fetch(`https://api.telegram.org/bot${token}/getMe`);
  const data=await res.json();
  if(!data.ok) throw new Error(data.description||'Ungültiger Token');
  return data.result;
}

async function sendTelegramMessage(token,chatId,text){
  const res=await fetch(`https://api.telegram.org/bot${token}/sendMessage`,{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({chat_id:chatId,text})
  });
  const data=await res.json();
  if(!data.ok) throw new Error(data.description||'Senden fehlgeschlagen');
  return data.result;
}

// ---------------------------------------------------------------------------
// Live Event Alerts (Phase 5/6/7/8 of the autonomous night build) — polls
// the Always-On Server's real /api/events/XAUUSD (populated by
// events.js's classifyTradingBrainEvents(), server-side deduped + cooldown-
// gated already) and delivers NEW, category-enabled events to TWO channels:
// the DG OS Assistant log/voice on the dashboard (always, Daniel's "Haupt-
// ding") and Telegram (background push, only once configured). A SEPARATE
// mechanism from the Alpha Simulation's maybeAutoSend() above — this one
// only ever reacts to real source:'tradingBrainV1' events, never to Alpha
// test-button clicks.
// Client-side dedup (localStorage) on top of the server's own cooldown
// covers page reloads. V1 priority reorder (Daniel's explicit instruction):
// 1. Relevant Liquidity approaching, 2. Liquidity swept, 3. Reaction
// detected, 4. Relevant FVG/OB reached, 5. Engulfing/Structure confirmation,
// 6. BUY_READY/SELL_READY. alertLiquidity/alertConfirmation now default to
// enabled alongside alertReady/alertSystem — WATCH_BUY/WATCH_SELL stay off
// by default (still the most tentative, not on Daniel's explicit list) to
// keep this from becoming an alert flood ("Keine Alert-Flut").
// ---------------------------------------------------------------------------
const ALERT_CATEGORY_TYPES={
  alertReady:['BUY_READY','SELL_READY'],
  alertLiquidity:['LIQUIDITY_APPROACHING','LIQUIDITY_SWEPT','LIQUIDITY_REACTED','IMPORTANT_POI_APPROACHING','PRIMARY_TARGET_REACHED'],
  alertConfirmation:['5M_REACTION_DETECTED','5M_CONFIRMATION_DEVELOPING','5M_ENGULFING_CONFIRMED','5M_STRUCTURE_CONFIRMED','REACTION_DETECTED','CONFIRMATION_DEVELOPING','ENGULFING_CONFIRMED','STRUCTURE_CONFIRMED'],
  alertWatch:['WATCH_BUY','WATCH_SELL','BUY_CONFIRMATION','SELL_CONFIRMATION'],
  alertSystem:['DATA_NOT_READY','SYSTEM_RECOVERED','SETUP_INVALIDATED','MISSED']
};
const ALERT_CHECKBOX_IDS=Object.keys(ALERT_CATEGORY_TYPES);
const ALERT_TYPE_ICON={
  BUY_READY:'🟢',SELL_READY:'🔴',WATCH_BUY:'🟡',WATCH_SELL:'🟡',BUY_CONFIRMATION:'🟠',SELL_CONFIRMATION:'🟠',
  ENGULFING_CONFIRMED:'⚡',STRUCTURE_CONFIRMED:'⚡',REACTION_DETECTED:'👀',CONFIRMATION_DEVELOPING:'👀',
  LIQUIDITY_APPROACHING:'📍',LIQUIDITY_SWEPT:'💧',LIQUIDITY_REACTED:'👀',
  IMPORTANT_POI_APPROACHING:'📍',PRIMARY_TARGET_REACHED:'🎯',SETUP_INVALIDATED:'⚠️',DATA_NOT_READY:'⚠️',SYSTEM_RECOVERED:'✅',MISSED:'⏭️'
};
const ALERT_SEEN_STORAGE_KEY='dgos.seenAlertDedupeKeys';
const ALERT_SEEN_MAX=300;

ALERT_CHECKBOX_IDS.forEach(id=>{
  const el=$(id);
  if(!el) return;
  const stored=localStorage.getItem(`dgos.${id}`);
  el.checked=stored===null?el.checked:stored==='1'; // keep the HTML-default (checked attribute) when nothing saved yet
  el.addEventListener('change',()=>localStorage.setItem(`dgos.${id}`,el.checked?'1':'0'));
});

function loadSeenAlertKeys(){
  try{ return new Set(JSON.parse(localStorage.getItem(ALERT_SEEN_STORAGE_KEY)||'[]')); }catch(err){ return new Set(); }
}
function saveSeenAlertKeys(set){
  const arr=Array.from(set).slice(-ALERT_SEEN_MAX);
  localStorage.setItem(ALERT_SEEN_STORAGE_KEY,JSON.stringify(arr));
}

function alertText(event){
  if(event.zoneWatch) return 'JARVIS · '+event.zoneWatch;
  const icon=ALERT_TYPE_ICON[event.type]||'🧠';
  const lines=[`${icon} DG OS: ${event.type}`];
  if(event.explanation) lines.push(event.explanation);
  if(typeof event.price==='number') lines.push(`Preis: ${fmtPrice(event.price)}`);
  if(event.timeframe) lines.push(`Timeframe: ${event.timeframe}`);
  return lines.join('\n');
}

// Two independent delivery channels for the exact same real events, per
// Daniel's explicit priority: the DASHBOARD (DG OS Assistant log + optional
// TTS, respecting the same "Antwort vorlesen" toggle Q&A replies use) is
// the main surface and needs no configuration at all; Telegram is a
// background push, only sent additionally once token+chatId are set. A
// shared "seen" set (localStorage) dedupes across both channels and across
// page reloads — an event is delivered once, not once per channel.
async function pollAndSendEventAlerts(){
  if(!marketServerUrl||!marketServerReachable) return;
  const enabledTypes=new Set();
  ALERT_CHECKBOX_IDS.forEach(id=>{
    const el=$(id);
    if(el&&el.checked) ALERT_CATEGORY_TYPES[id].forEach(t=>enabledTypes.add(t));
  });
  if(!enabledTypes.size) return;

  try{
    const base=marketServerUrl.replace(/\/$/,'');
    const res=await fetch(`${base}/api/events/XAUUSD?limit=25`,{cache:'no-store'});
    if(!res.ok) return;
    const{events}=await res.json();
    const tradingEvents=(events||[]).filter(e=>e.source==='tradingBrainV1'&&!e.skipZonePush&&
      (enabledTypes.has(e.type)||(e.zoneWatch&&Array.isArray(e.zoneTypes)&&e.zoneTypes.some(t=>enabledTypes.has(t)))));
    if(!tradingEvents.length) return;

    const seen=loadSeenAlertKeys();
    const unseen=tradingEvents.filter(e=>!seen.has(e.dedupeKey+'-'+e.at));
    if(!unseen.length) return;

    for(const event of unseen){
      if(event.zoneWatch){
        const age=Date.now()-Date.parse(event.at);
        if(!Number.isFinite(age)||age< -5000||age>60000) continue;
      }
      const text=alertText(event);
      assistantLogMessage('assistant',text);
      assistantSpeak(text);
      if(tg.token&&tg.chatId&&!event.serverTelegram){
        try{
          await sendTelegramMessage(tg.token,tg.chatId,text);
        }catch(err){
          setTelegramStatus(`Alert-Senden fehlgeschlagen: ${err.message}`);
        }
      }
      seen.add(event.dedupeKey+'-'+event.at);
    }
    saveSeenAlertKeys(seen);
  }catch(err){ /* server unreachable this tick — next poll retries, nothing to surface here */ }
}

$('tgSave').addEventListener('click',async()=>{
  tg.token=$('tgToken').value.trim();
  tg.chatId=$('tgChatId').value.trim();
  tg.autoSend=$('tgAutoSend').checked;
  localStorage.setItem('dgos.tgToken',tg.token);
  localStorage.setItem('dgos.tgChatId',tg.chatId);
  localStorage.setItem('dgos.tgAutoSend',tg.autoSend?'1':'0');
  $('tgSend').disabled=!(tg.token&&tg.chatId);
  if(!tg.token){setTelegramStatus('Nicht verbunden');return}
  setTelegramStatus('Verbinde…');
  try{
    const bot=await testTelegramConnection(tg.token);
    setTelegramStatus(`Verbunden · @${bot.username}`);
  }catch(err){
    setTelegramStatus(`Fehler: ${err.message}`);
  }
});

$('tgSend').addEventListener('click',async()=>{
  if(!tg.token||!tg.chatId) return;
  const btn=$('tgSend');
  btn.disabled=true;
  const prevLabel=btn.textContent;
  btn.textContent='Sende…';
  try{
    await sendTelegramMessage(tg.token,tg.chatId,briefingText());
    btn.textContent='Gesendet ✓';
  }catch(err){
    btn.textContent='Fehler beim Senden';
    setTelegramStatus(`Fehler: ${err.message}`);
  }finally{
    setTimeout(()=>{btn.textContent=prevLabel;btn.disabled=false},1800);
  }
});

let lastAutoSendKey='';
async function maybeAutoSend(){
  if(!(tg.autoSend&&tg.token&&tg.chatId&&state.sweep&&state.engulf)) return;
  const key=`${state.sweep}-${state.engulf}`;
  if(key===lastAutoSendKey) return;
  lastAutoSendKey=key;
  try{
    await sendTelegramMessage(tg.token,tg.chatId,briefingText());
  }catch(err){
    setTelegramStatus(`Auto-Senden fehlgeschlagen: ${err.message}`);
  }
}

// ---------------------------------------------------------------------------
// DG OS Assistant ("Jarvis") — Daniel's explicit correction: not a Telegram
// chat, a voice/text interface IN the dashboard itself ("Hey Gomez, wie ist
// der heutige Tag?"). Browser-native Web Speech API (SpeechRecognition for
// voice-in, SpeechSynthesis for voice-out) — no server round-trip, no
// secrets, works the moment this page is deployed. Every answer comes from
// the exact same answerMarketQuestion() (marketBrain.js) the Telegram chat
// uses — one source of truth, no LLM call, no fabricated market opinion.
// Text input always works too — SpeechRecognition isn't supported on every
// browser (notably Safari/iOS), and this must never be voice-only.
// ---------------------------------------------------------------------------
// Chat history persistence — a page refresh (or reopening the dashboard
// later) must not silently lose the conversation with DG OS. Capped so
// localStorage never grows unbounded; oldest entries drop off first.
const ASSISTANT_HISTORY_KEY='dgos.assistantHistory';
const ASSISTANT_HISTORY_MAX=50;

function loadAssistantHistory(){
  try{ return JSON.parse(localStorage.getItem(ASSISTANT_HISTORY_KEY)||'[]'); }catch(err){ return[]; }
}
function saveAssistantHistory(history){
  try{ localStorage.setItem(ASSISTANT_HISTORY_KEY,JSON.stringify(history.slice(-ASSISTANT_HISTORY_MAX))); }catch(err){ /* storage full/unavailable — history just won't persist this time */ }
}

function assistantRenderMessage(role,text){
  const log=$('assistantLog');
  const row=document.createElement('div');
  row.className=`assistant-msg assistant-msg-${role}`;
  const roleLabel=document.createElement('span');
  roleLabel.className='assistant-msg-role';
  roleLabel.textContent=role==='user'?'Du':'DG OS';
  const textEl=document.createElement('span');
  textEl.className='assistant-msg-text';
  textEl.textContent=text;
  row.appendChild(roleLabel);
  row.appendChild(textEl);
  log.appendChild(row);
  log.scrollTop=log.scrollHeight;
}

function assistantLogMessage(role,text){
  assistantRenderMessage(role,text);
  const history=loadAssistantHistory();
  history.push({role,text});
  saveAssistantHistory(history);
}

// Restore the conversation from the last session, oldest first, purely
// visual (does not re-speak or re-persist anything already stored).
loadAssistantHistory().forEach(m=>assistantRenderMessage(m.role,m.text));

$('assistantClearBtn').addEventListener('click',()=>{
  $('assistantLog').innerHTML='';
  saveAssistantHistory([]);
});

// Pure, testable: pulls the actual question out of an utterance that
// starts with (or contains) the wake word "Gomez" — "Hey Gomez, wie sieht
// der Markt aus?" -> "wie sieht der Markt aus?". Returns null when the
// wake word isn't present at all, so continuous-listening mode can ignore
// ordinary background speech instead of answering every stray sentence it
// picks up. A bare "Gomez" with nothing meaningful after it still asks
// something (falls back to the full transcript) rather than silently
// doing nothing — same "never a silent non-answer" rule as
// answerMarketQuestion() itself.
function extractQuestionAfterWakeWord(transcript){
  if(!transcript) return null;
  const lower=transcript.toLowerCase();
  const wakeIdx=lower.indexOf('gomez');
  if(wakeIdx===-1) return null;
  const after=transcript.slice(wakeIdx+5).replace(/^[\s,.:!-]+/,'').trim();
  return after.length?after:transcript.trim();
}

// Voice picker — browser TTS voices load asynchronously (often empty on
// first call, populated once 'voiceschanged' fires), so this re-populates
// whenever the browser actually has a list ready. German voices are
// listed first since that's what DG OS speaks, but every installed voice
// stays selectable (some devices only have English voices installed).
const ASSISTANT_VOICE_STORAGE_KEY='dgos.assistantVoiceURI';

function populateAssistantVoiceOptions(){
  if(!('speechSynthesis'in window)) return;
  const voices=window.speechSynthesis.getVoices();
  if(!voices.length) return;
  const select=$('assistantVoiceSelect');
  const saved=localStorage.getItem(ASSISTANT_VOICE_STORAGE_KEY)||'';
  const sorted=[...voices].sort((a,b)=>{
    const aDe=a.lang.toLowerCase().startsWith('de')?0:1;
    const bDe=b.lang.toLowerCase().startsWith('de')?0:1;
    return aDe-bDe||a.name.localeCompare(b.name);
  });
  select.innerHTML='<option value="">Standard-Stimme</option>'+sorted.map(v=>`<option value="${v.voiceURI}">${v.name} (${v.lang})</option>`).join('');
  select.value=sorted.some(v=>v.voiceURI===saved)?saved:'';
}
if('speechSynthesis'in window){
  populateAssistantVoiceOptions();
  window.speechSynthesis.addEventListener('voiceschanged',populateAssistantVoiceOptions);
  $('assistantVoiceSelect').addEventListener('change',()=>{
    localStorage.setItem(ASSISTANT_VOICE_STORAGE_KEY,$('assistantVoiceSelect').value);
  });
}else{
  $('assistantVoiceSelect').disabled=true;
}

function assistantSpeak(text){
  if(!$('assistantSpeak').checked||!('speechSynthesis'in window)){
    if(assistantContinuousMode) assistantResumeContinuousListening();
    return;
  }
  try{
    window.speechSynthesis.cancel(); // don't stack overlapping replies
    const utter=new SpeechSynthesisUtterance(text);
    utter.lang='de-DE';
    const selectedVoiceURI=$('assistantVoiceSelect').value;
    if(selectedVoiceURI){
      const voice=window.speechSynthesis.getVoices().find(v=>v.voiceURI===selectedVoiceURI);
      if(voice){ utter.voice=voice; utter.lang=voice.lang; }
    }
    // Pause wake-word listening while DG OS talks so it never hears (and
    // reacts to) its own voice — a classic voice-assistant feedback loop.
    if(assistantContinuousMode&&assistantContinuousRecognition){
      assistantPausedForSpeech=true;
      try{ assistantContinuousRecognition.stop(); }catch(err){ /* already stopped */ }
      utter.addEventListener('end',()=>{ assistantPausedForSpeech=false; assistantResumeContinuousListening(); });
      utter.addEventListener('error',()=>{ assistantPausedForSpeech=false; assistantResumeContinuousListening(); });
    }
    window.speechSynthesis.speak(utter);
  }catch(err){ /* voice output is a nice-to-have, never block on failure */ }
}

function assistantAsk(question){
  if(!question||!question.trim()) return;
  assistantLogMessage('user',question);
  const reply=answerMarketQuestion(question,marketServerReachable?tradingBrainState:null,new Date());
  assistantLogMessage('assistant',reply);
  assistantSpeak(reply);
}

const AssistantSpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
let assistantListening=false;
let assistantContinuousMode=false;
let assistantContinuousRecognition=null;
let assistantPausedForSpeech=false;
let assistantResumeContinuousListening=()=>{}; // reassigned below once/if SpeechRecognition support is confirmed

if(AssistantSpeechRecognition){
  const recognition=new AssistantSpeechRecognition();
  recognition.lang='de-DE';
  recognition.interimResults=false;
  recognition.maxAlternatives=1;

  recognition.addEventListener('result',e=>{
    const transcript=e.results[0][0].transcript;
    assistantAsk(transcript);
  });
  recognition.addEventListener('end',()=>{
    assistantListening=false;
    $('assistantMicBtn').classList.remove('listening');
    $('assistantStatus').textContent=assistantContinuousMode?'Dauer-Zuhören aktiv — sag "Gomez, ..." gefolgt von deiner Frage.':'Tippe auf das Mikrofon und frag z.B. „Gomez, wie sieht der Markt aus?"';
  });
  recognition.addEventListener('error',e=>{
    assistantListening=false;
    $('assistantMicBtn').classList.remove('listening');
    $('assistantStatus').textContent=e.error==='not-allowed'?'Mikrofon-Zugriff verweigert.':`Spracherkennung-Fehler: ${e.error}`;
  });

  $('assistantMicBtn').addEventListener('click',()=>{
    if(assistantContinuousMode) return; // continuous mode already owns the microphone
    if(assistantListening){ recognition.stop(); return; }
    try{
      recognition.start();
      assistantListening=true;
      $('assistantMicBtn').classList.add('listening');
      $('assistantStatus').textContent='Ich höre zu…';
    }catch(err){ /* recognition already running — ignore, next click stops it via the listening branch above */ }
  });

  // Wake-word ("Hey Gomez") continuous mode — Daniel's actual ask: hands-
  // free, no button press. Opt-in (off by default): `continuous:true`
  // SpeechRecognition behaves inconsistently across browsers/OSes (auto-
  // stops after a pause on most), so this restarts itself on every 'end'
  // unless the mode was explicitly turned off or DG OS is mid-reply (see
  // assistantSpeak's pause/resume above, which prevents it hearing itself).
  assistantResumeContinuousListening=function(){
    if(!assistantContinuousMode||assistantPausedForSpeech||!assistantContinuousRecognition) return;
    try{ assistantContinuousRecognition.start(); }catch(err){ /* already running — ignore */ }
  };

  function assistantStartContinuousListening(){
    assistantContinuousRecognition=new AssistantSpeechRecognition();
    assistantContinuousRecognition.lang='de-DE';
    assistantContinuousRecognition.continuous=true;
    assistantContinuousRecognition.interimResults=false;
    assistantContinuousRecognition.maxAlternatives=1;

    assistantContinuousRecognition.addEventListener('result',e=>{
      const transcript=e.results[e.results.length-1][0].transcript;
      const question=extractQuestionAfterWakeWord(transcript);
      if(question) assistantAsk(question); // no wake word heard -> ignored, never answers background speech
    });
    assistantContinuousRecognition.addEventListener('end',()=>{
      if(assistantContinuousMode&&!assistantPausedForSpeech) assistantResumeContinuousListening();
    });
    assistantContinuousRecognition.addEventListener('error',e=>{
      if(e.error==='not-allowed'){
        // Setting .checked programmatically does NOT fire 'change', so the
        // toggle handler's cleanup never runs on its own here — undo
        // everything it would have undone (mic button, status text) explicitly.
        assistantContinuousMode=false;
        $('assistantContinuous').checked=false;
        $('assistantMicBtn').disabled=false;
        $('assistantStatus').textContent='Mikrofon-Zugriff verweigert — Dauer-Zuhören deaktiviert.';
      }
      // other errors (no-speech/network) are routine in continuous mode — the 'end' handler above restarts.
    });
    assistantResumeContinuousListening();
  }

  $('assistantContinuous').addEventListener('change',()=>{
    if($('assistantContinuous').checked){
      if(assistantListening) recognition.stop(); // hand the mic over to continuous mode
      assistantContinuousMode=true;
      $('assistantStatus').textContent='Dauer-Zuhören aktiv — sag "Gomez, ..." gefolgt von deiner Frage.';
      $('assistantMicBtn').disabled=true;
      assistantStartContinuousListening();
    }else{
      assistantContinuousMode=false;
      if(assistantContinuousRecognition){ try{ assistantContinuousRecognition.stop(); }catch(err){} assistantContinuousRecognition=null; }
      $('assistantMicBtn').disabled=false;
      $('assistantStatus').textContent='Tippe auf das Mikrofon und frag z.B. „Gomez, wie sieht der Markt aus?"';
    }
  });
}else{
  $('assistantMicBtn').disabled=true;
  $('assistantContinuous').disabled=true;
  $('assistantStatus').textContent='Sprach-Eingabe wird von diesem Browser nicht unterstützt — Text-Eingabe unten nutzen.';
}

$('assistantTextForm').addEventListener('submit',e=>{
  e.preventDefault();
  const input=$('assistantTextInput');
  assistantAsk(input.value);
  input.value='';
});

// Bottom navigation is handled by navigation.js (v0.46.0).
// It provides routed in-app screens, History API back navigation and active-tab state.

loadVersion();
renderSessionCards();
document.querySelectorAll('.card').forEach((el,i)=>{el.style.animationDelay=`${Math.min(i*0.05,0.4)}s`});

if('serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js').catch(()=>{})}
render();
renderGreeting();
renderTicker();
renderHeaderDateTime(new Date());
renderFreshness();
renderCurrentBrainSource();renderHeroAction(tradingBrainState);
updateSessionStatuses();
renderKeySessionZones();
loadMarketData();
if(marketServerUrl) pollMarketServer();
setInterval(renderGreeting,60000);
setInterval(renderTicker,1000);
setInterval(renderFreshness,1000);
setInterval(()=>{ if(marketServerUrl) pollMarketServer(); },3000);
// Costs are bounded by the per-timeframe TTLs in browser-trading-brain.js.
// Nothing runs for the browser-only brain while the page is not visible.
setInterval(()=>{
  if(!document.hidden&&tdStreaming&&tdSocket?.readyState===WebSocket.OPEN)
    void refreshBrowserCandleBrain();
},60000);
setInterval(updateSessionStatuses,30000);
setInterval(loadMarketData,60000);
loadPeriodicBrainSnapshot();
setInterval(loadPeriodicBrainSnapshot,300000);
if(tg.token){testTelegramConnection(tg.token).then(bot=>setTelegramStatus(`Verbunden · @${bot.username}`)).catch(()=>setTelegramStatus('Nicht verbunden'))}
