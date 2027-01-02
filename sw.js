const CACHE='dgos-personal-shell-5331';
const ASSETS=['./','./index.html','./styles.css?v=0.45.3','./wow.css?v=0.37.1','./personal.css?v=0.57.1','./social.css?v=0.61.2','./navigation.css?v=0.51.0','./mobile.css?v=0.46.3','./jarvis-visuals.css?v=0.56.0','./trading-command.css?v=0.59.8','./ambient-glass.css?v=0.58.1','./jarvis-os-v2.css?v=0.59.0','./jarvis-replies.js?v=1','./jarvis-conversation.js?v=4','./jarvis-trading-coach-engine.js?v=1','./jarvis-trading-coach-ui.js?v=1','./jarvis-trading-coach.css?v=1','./jarvis-market-chart.js?v=3','./jarvis-dashboard.js?v=3','./jarvis-dashboard.css?v=1','./jarvis-weather-outfit.js?v=1','./jarvis-weather-ui.js?v=1','./jarvis-weather.css?v=1','./premium-ui.css?v=1.0.1','./home-compact.css?v=1','./health-premium.css?v=1.0.0','./health-cinematic-v2.css?v=2','./health-compact-whoop.css?v=1','./health-dock-date.css?v=1','./trading-london-radar.css?v=1','./trading-session-clock.css?v=1','./tradingview-feed.css?v=1','./trading-session-clock.js?v=1','./tradingview-feed.js?v=1','./trading-intelligence.js?v=2','./trading-intelligence-ui.js?v=2','./dg-unified-premium.css?v=1','./assets/health-nightscape-v2.svg','./jarvis-premium.css?v=1','./jarvis-reference-ui.css?v=1','./assets/jarvis-nightscape.svg','./premium-ui.js?v=1.0.2','./jarvis-bill-speech.js?v=1','./jarvis-bills.js?v=1','./jarvis-bills.css?v=1','./jarvis-life-photo.js?v=1','./personal.js?v=0.59.12.8','./whoop-sleep.css?v=1','./whoop-sleep-analytics.js?v=1','./whoop-sleep-ui.js?v=2','./jarvis-microphone.js?v=2','./jarvis-voice-audio.js?v=1','./jarvis-voice-audibility.css?v=1','./jarvis-conversation.css?v=1','./jarvis-market-chart.css?v=2','./jarvis-native-voice.js?v=3.2','./jarvis-voice.css?v=5','./jarvis-voice.js?v=14.2','./jarvis-brain.js?v=3.1','./jarvis-premium.js?v=1','./jarvis-reference-ui.js?v=1','./health-cinematic-v2.js?v=2','./health-dock-date.js?v=1','./social.js?v=0.61.2','./navigation.js?v=0.46.0','./trading-command.js?v=0.59.8','./weather.js?v=0.47.0','./marketBrain.js?v=0711','./browser-trading-brain.js?v=1','./trading-evidence-gate.js?v=1','./trading-trend-context.js?v=1','./trading-direction-compass.js?v=1','./trading-fomo-guard.js?v=1','./app.js?v=0.59.7','./muse-bridge.html','./manifest.webmanifest','./icon-192.png','./icon-512.png',
  './gold-radar.css?v=22','./radar-session.js?v=3','./radar-plan.js?v=5','./radar-options.js?v=2','./radar-focus.js?v=2','./radar-patterns.js?v=1','./radar-background.js?v=1','./radar-story.js?v=3','./radar-sweeps.js?v=1','./radar-desk.js?v=10','./gold-radar.js?v=27','./radar-feeds.js?v=12',
  './fonts/chakra-petch-500.woff2','./fonts/chakra-petch-600.woff2','./fonts/chakra-petch-700.woff2',
  './fonts/jetbrains-mono-400.woff2','./fonts/jetbrains-mono-500.woff2','./fonts/jetbrains-mono-700.woff2'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(k=>k!==CACHE&&k.startsWith('dgos-')).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});

async function networkFirst(request){
  const cache=await caches.open(CACHE);
  try{
    const response=await fetch(request,{cache:'no-store'});
    if(response&&response.ok) cache.put(request,response.clone());
    return response;
  }catch(_){
    const cached=await cache.match(request);
    if(cached) return cached;
    throw _;
  }
}

self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;

  // App shell must prefer the live deployment so iPhone/PWA users do not
  // remain stuck on an old DG OS version after a successful Pages deploy.
  if(
    e.request.mode==='navigate' ||
    e.request.destination==='document' ||
    e.request.destination==='script' ||
    e.request.destination==='style'
  ){
    e.respondWith(networkFirst(e.request));
    return;
  }

  // Fonts/images remain cache-first for fast startup and offline resilience.
  e.respondWith(
    caches.open(CACHE)
      .then(c=>c.match(e.request))
      .then(r=>r||fetch(e.request))
  );
});

self.addEventListener('push',event=>{
  const msg=event.data.json();
  event.waitUntil(self.registration.showNotification('JARVIS · '+msg.symbol+' · '+msg.title,{
    body:msg.body+' Keine Entry-Freigabe.',icon:'./icon-192.png',tag:'radar-'+msg.symbol,
    data:{symbol:msg.symbol}
  }));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const url=new URL('./',self.registration.scope);
  url.searchParams.set('radar',event.notification.data.symbol);
  url.hash='trading';
  event.waitUntil(self.clients.openWindow(url.href));
});
