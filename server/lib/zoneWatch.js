'use strict';
const MB = require('../../marketBrain.js');
const gate = require('../../trading-evidence-gate.js');
const { ACTIVE_ENTRY_STATUSES } = require('../../events.js');

const labels = {
  NO_CONFIRMATION: 'offen', REACTION_DETECTED: 'Reaktion, Bestätigung offen',
  CONFIRMATION_DEVELOPING: 'in Entwicklung', ENGULFING_CONFIRMED: 'Engulfing bestätigt',
  STRUCTURE_CONFIRMED: 'Struktur bestätigt'
};
const session = { asiaLow:'Asia Low', asiaHigh:'Asia High', londonLow:'London Low',
  londonHigh:'London High', nyLow:'New York Low', nyHigh:'New York High' };
const intervals = { '5min':5, '15min':15, '1h':60, '4h':240 };
function barTime(bar) {
  const raw = bar?.datetime;
  return typeof raw === 'string' && /^\d{4}-\d\d-\d\d[ T]\d\d:\d\d:\d\dZ?$/.test(raw)
    ? Date.parse(raw.replace(' ','T').replace(/Z?$/, 'Z')) : NaN;
}
// Twelve Data timestamps are UTC bar opens. Never let a cached partial bar
// become a completed confirmation simply because the clock moved forward.
function closedConfirmations(data, now = Date.now()) {
  const copy = { ...data };
  for (const id of ['5min','15min']) {
    const frame = data[id];
    if (!frame?.series) continue;
    const cutoff = Math.min(now, new Date(frame.fetchedAt).getTime());
    const series = frame.series.filter(b => barTime(b) + intervals[id]*60000 <= cutoff);
    copy[id] = { ...frame, series, latestRealBar:series.at(-1) || null };
  }
  return copy;
}
function describe(brain) {
  const d = brain?.decision, p = d?.primaryPoi;
  if (!p || typeof d.status !== 'string' || !['bullish','bearish'].includes(p.direction) ||
      !Number.isFinite(p.priceLow) || !Number.isFinite(p.priceHigh) || p.priceHigh < p.priceLow ||
      !p.timeframe || !p.type || !p.id || (d.direction && d.direction !== p.direction)) return null;
  const side = p.direction === 'bullish' ? 'BUY' : 'SELL';
  const sweeps = MB.liquiditySweepSupport(p.direction,brain.liquidity)
    .filter(l => !['prevDayHigh','prevDayLow'].includes(l.id) && Number.isFinite(l.price)).sort((a,b) => Number(!!session[b.id])-Number(!!session[a.id]))
    .slice(0,3).map(l => (session[l.id] || l.label || l.id)+' '+MB.fmtPrice(l.price));
  const zone = ({fvg:'FVG',ifvg:'iFVG',orderBlock:'Order Block',breaker:'Breaker'})[p.type] || p.type;
  const status = d.status.startsWith('WATCH_') ? 'Reaktion abwarten' :
    d.status.endsWith('_CONFIRMATION') ? 'M15 abwarten' :
    d.status.endsWith('_READY') ? 'Setup manuell prüfen' : 'Beobachten';
  return [
    'XAUUSD · '+side+'-Zone · '+status,
    p.timeframe+' '+zone+' · '+MB.fmtPrice(p.priceLow)+' – '+MB.fmtPrice(p.priceHigh),
    sweeps.length ? 'Sweeps: '+sweeps.join(' · ') : 'Kein weiterer Sweep ausgewiesen',
    'M5 (Hinweis): '+(labels[d.confirmation5m?.status] || 'unbekannt'),
    'M15 (massgeblich): '+(labels[d.confirmation?.status] || 'unbekannt'),
    d.reasons?.[0]
  ].filter(Boolean).join('\n');
}
function prepare(events, brain, frames, freshness, now = Date.now()) {
  const d = brain?.decision;
  const relevant = events.filter(e => ACTIVE_ENTRY_STATUSES.includes(e.type) ||
    e.type === 'IMPORTANT_POI_APPROACHING' || /^(5M_)?(REACTION_DETECTED|CONFIRMATION_DEVELOPING|ENGULFING_CONFIRMED|STRUCTURE_CONFIRMED)$/.test(e.type));
  if (!relevant.length) return;
  const live = gate.assess({reachable:true,marketState:{symbol:'XAUUSD',freshness},brain,nowMs:now});
  const stale = Object.entries(intervals).filter(([id,min]) => {
    const age = now - barTime(frames[id]?.series?.at(-1));
    return !Number.isFinite(age) || age < 0 || age > (2*min+1)*60000;
  }).map(([id]) => id);
  const message = describe(brain);
  // Preserve every original event for audit. Only one delivery per transition batch.
  let delivered = false;
  for (const e of relevant) {
    const invalid = !message || e.relatedPoi !== d.primaryPoi.id ||
      (e.type !== 'IMPORTANT_POI_APPROACHING' && !ACTIVE_ENTRY_STATUSES.includes(d.status)) ||
      brain.status === 'DATA_NOT_READY' || brain.report?.status === 'DATA_NOT_READY';
    if (invalid || !live.live || stale.length || delivered) {
      e.skipZonePush = true;
      e.zoneHold = invalid ? 'NO_ACTIVE_ZONE' : !live.live ? live.reason : stale.length ? 'STALE_'+stale.join('_') : 'COMBINED';
      continue;
    }
    e.zoneWatch = message+'\n'+MB.zurichTimeString(new Date(now))+' Zürich · Nur zur Prüfung';
    e.zoneTypes = relevant.filter(x => x.relatedPoi === e.relatedPoi).map(x => x.type);
    delivered = true;
  }
}
module.exports = { prepare, describe, closedConfirmations };
