// Opt-in network smoke test. No credentials, persisted prices or orders.
const assert=require('node:assert/strict');
require('../radar-feeds.js');
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function check(symbol){
  const feed=DGRadarFeeds.kraken(()=>{},symbol);
  try{
    let snapshot;
    for(let i=0;i<16;i++){
      snapshot=feed.poll(Date.now());
      if(snapshot&&!snapshot.missing.length&&(snapshot.live||snapshot.polled))break;
      await wait(1000);
    }
    assert.equal(snapshot?.symbol,symbol,JSON.stringify(feed.status(Date.now()).error));
    console.log(symbol,snapshot.updatedAt,snapshot.live?'WebSocket':snapshot.polled?'REST trade':'close',snapshot.missing);
    assert.deepEqual(snapshot.missing,[]);
    assert.ok(snapshot.live||snapshot.polled,'No fresh trade');
    assert.ok(!feed.status(Date.now()+30000).quote,'Expired trade');
  }finally{feed.stop()}
}
(async()=>{
  for(const symbol of ['BTCUSD','ETHUSD']){
    try{await check(symbol)}catch(e){console.error(symbol,e.message);process.exitCode=1}
    await wait(2000);
  }
})();
