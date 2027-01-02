// Market-specific radar preferences are independent of the daily checklist.
(()=>{
  const root=document.getElementById('goldRadar');
  const panel=document.getElementById('grOptions');
  if(!root||!panel)return;
  const symbols=Array.from(root.querySelectorAll('#grWatch button[data-symbol]'),b=>b.dataset.symbol);
  const key='dgos.radar.options.v1';
  const labels={m5:'M5 Engulfing',m15:'M15 Engulfing',flip:'Flip Candle',wick:'Shooting Stars & Dochte',range:'M5 Engulfing-Rücklauf'};
  let saved={},memory=false;
  try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{memory=true}
  const options=Object.fromEntries(symbols.map(s=>[s,Object.fromEntries(['watch',...Object.keys(labels)].map(k=>[k,saved[s]?.[k]!==false]))]));
  const get=s=>options[s];
  globalThis.DGRadarOptions={get};
  const markets=panel.querySelector('#grMarkets'),patterns=panel.querySelector('#grPatterns');
  const picker=panel.querySelector('select');
  function check(container,name,text){
    const label=document.createElement('label'),input=document.createElement('input');
    input.type='checkbox';input.value=name;label.append(input,text);container.append(label);
  }
  for(const s of symbols){
    check(markets,s,s);
    picker.add(new Option(s,s));
  }
  for(const [k,v] of Object.entries(labels))check(patterns,k,v);
  function paint(){
    const active=symbols.filter(s=>get(s).watch);
    panel.querySelector('summary small').textContent=active.length+'/'+symbols.length+' überwacht';
    for(const input of markets.querySelectorAll('input'))input.checked=get(input.value).watch;
    for(const input of patterns.querySelectorAll('input'))input.checked=get(picker.value)[input.value];
    panel.querySelector('output').textContent=memory?'Speichern nicht möglich · nur für diese Sitzung':'Auf diesem Gerät gespeichert';
  }
  function update(symbol){
    try{localStorage.setItem(key,JSON.stringify(options));memory=false}catch{memory=true}
    paint();
    root.dispatchEvent(new CustomEvent('radar-options',{detail:symbol}));
  }
  markets.onchange=e=>{get(e.target.value).watch=e.target.checked;update(null)};
  patterns.onchange=e=>{get(picker.value)[e.target.value]=e.target.checked;update(picker.value)};
  picker.onchange=paint;
  for(const button of panel.querySelectorAll('button[data-watch]'))button.onclick=()=>{
    for(const s of symbols)get(s).watch=button.dataset.watch==='all';
    update(null);
  };
  root.addEventListener('radar-market',e=>{picker.value=e.detail;paint()});
  paint();
})();
