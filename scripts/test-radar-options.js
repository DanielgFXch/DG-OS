// Run in Node without network or browser credentials.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../radar-options.js'),'utf8');
const symbols=['XAUUSD','XAGUSD','EURUSD','GBPUSD','NAS100','SP500','BTCUSD','ETHUSD'];
const store=new Map();
function boot(){
  const fields=()=>({inputs:[],append(label){this.inputs.push(label.input)},querySelectorAll(){return this.inputs}});
  const markets=fields(),patterns=fields(),select={add(item){this.value??=item.value}};
  const actions=['all','none'].map(watch=>({dataset:{watch}}));
  const panel={querySelectorAll:()=>actions,querySelector:id=>({'#grMarkets':markets,'#grPatterns':patterns,select}[id]||{})};
  const root={querySelectorAll:()=>symbols.map(symbol=>({dataset:{symbol}})),dispatchEvent(){},addEventListener(){}};
  const ctx={document:{getElementById:id=>id==='goldRadar'?root:panel,createElement:()=>({append(input){this.input=input}})},
    Option:class{constructor(value){this.value=value}},CustomEvent:class{},
    localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}};
  vm.runInNewContext(source,ctx);
  return {get:ctx.DGRadarOptions.get,select,markets,patterns,actions};
}
const app=boot();
app.actions[1].onclick();
for(const s of symbols){
  app.select.value=s;
  app.patterns.onchange({target:{value:'flip',checked:false}});
  assert.equal(app.get(s).flip,false);
  app.patterns.onchange({target:{value:'flip',checked:s!=='XAUUSD'}});
  if(['BTCUSD','XAUUSD'].includes(s))app.markets.onchange({target:{value:s,checked:true}});
}
const next=boot();
assert.deepEqual(symbols.filter(s=>next.get(s).watch),['XAUUSD','BTCUSD']);
assert.equal(next.get('BTCUSD').flip,true);
assert.equal(next.get('XAUUSD').flip,false);
next.actions[0].onclick();
assert.ok(symbols.every(s=>next.get(s).watch));
assert.equal(next.get('XAUUSD').flip,false);
console.log('PASS market selection and independent pattern preferences');
