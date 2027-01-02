# v0.77.0 — Asia-Sweeps im Sessionverlauf

Der Sessionverlauf zeigt M5- und M15-Sweeps auch nach verlorener oder
erneuter Rückkehr. Die Vergleichszeiten unter Märkte & Muster gelten nur
lokal für diese Anzeige. Für den exakten Abgleich mit TradingView sind
Symbolanbieter und Indikatorzeiten noch zu überprüfen. Das nächste offene
Level wird bei vorhandener Richtung getrennt vom Setup angezeigt.

# v0.76.0 — Gründe, Gegenargumente und offene Schritte

Die Trading-Karte erklärt die Strukturrichtung, belegte Sweeps und
Divergenzen sowie bereits berührte Ziele und mögliche Gegenzonen.
Die nächsten Prüfschritte berücksichtigen aktivierte Engulfing-Zeitrahmen.
Der Zeitverlauf bleibt aufklappbar. Die Entry- und Push-Regeln bleiben gleich.

# v0.75.0 — Trend und Ablauf

Die Trading-Karte zeigt BUY in Grün und SELL in Rot als Strukturrichtung.
Der Setup-Status steht separat daneben. JARVIS zeigt belegte Ereignisse
nach Kerzenschluss in Schweizer Zeit und markiert bereits vor dem Sweep
berührte Ziele. Keine Änderung der Strategie oder Push-Regeln.

# v0.74.0 — Kompakte Trading-Ansicht

Auswahl, Kurs, Datenstand und nächster Prüfschritt stehen oben. Die
Marktanalyse zeigt ihre Kernaussage bereits im geschlossenen Zustand.
Liquidität, FVG und Struktur lassen sich separat aufklappen. Auf grossen
Bildschirmen stehen Marktüberblick, Journal und Einstellungen rechts.
Kein Wechsel bei Datenquellen, Strategie oder Push-Regeln.

# v0.73.1 — Marktbezogener Fokus

Das Trading-Briefing folgt dem gewählten Symbol. Der Startbildschirm
priorisiert weiterhin die Watchlist und öffnet den hervorgehobenen Markt.
Bei fehlenden Kerzen bleibt die Auswahl sichtbar. Der Marktüberblick
nutzt auch bei nachgeladenen Kerzen die gemeinsame Musterprüfung.

# v0.73.0 — Hintergrundmeldungen und US-Kassahandel

Unter Trading → Hintergrundmeldungen kann ein verbundenes Gerät Web Push
aktivieren. JARVIS prüft im Fünf-Minuten-Takt die ausgewählten Märkte. Eine
Meldung setzt einen belegten Sweep mit Rückkehr, ein offenes Gegenziel und
ein späteres passendes M5- oder M15-Engulfing voraus. Antippen öffnet den
Markt. Flip und Dochte lösen alleine keine Meldung aus.

Für NAS100 und SP500 prüft JARVIS die Hochs und Tiefs des vorigen regulären
US-Handelstags. Verzögerte Daten bleiben vom aktuellen Briefing ausgeschlossen.
Für Gold und Silber fehlt der serverseitige Twelve-Data-Zugang. Die lokalen
Zugänge bleiben auf dem Gerät.

# v0.72.0 — Persönliches Marktbriefing

Startseite und Trading zeigen den ersten Beobachtungspunkt der ausgewählten
Märkte. Direkte Links öffnen die Einzelanalyse. Das Briefing trennt offene
Sessionlevels, Partnerabweichung, Konflikte und Kerzenmuster nach Rückkehr.
Optionale Hinweise im Vordergrund und eigene Rückblicke aus dem lokalen Journal.

WebKit und Chromium mit BTC-Rückblick und öffentlichen Kursen getestet.
Vier von acht Märkten mit aktuellen M5/M15-Daten. Keine Prüfung eines
physischen iPhones, kostenpflichtiger Feeds oder einer Handelsrendite.

Geändert wurden radar-focus.js, radar-desk.js, gold-radar.css, index.html,
sw.js, package.json, scripts/test-radar-focus.js, AGENTS.md, ROADMAP.md,
PROJECT_CONTEXT.md und CHANGELOG.md.

# v0.71.1 — Tageskerzen in WebKit

Gold und BTC scheiterten beim Laden der D1-Struktur in WebKit. Reine
Datumswerte erhalten jetzt eine vollständige UTC-Uhrzeit. Die Einzelansicht
behält bei Analysefehlern eine gültige, zum Markt gehörende Preisangabe
mit Quelle und Zeit. WebKit-Test vor und nach dem Fix mit gespeicherten
Gold- und BTC-Daten sowie erzwungenem Analysefehler. Kein physischer iPhone-Test.

Geändert wurden marketBrain.js, gold-radar.js, index.html, sw.js,
package.json, scripts/test-candle-time.js, PROJECT_CONTEXT.md, AGENTS.md,
ROADMAP.md und CHANGELOG.md.

# v0.71.0 — Märkte und Muster individuell auswählen

Überwachte Märkte und fünf Musteroptionen je Symbol werden lokal gespeichert.
Der Marktüberblick prüft bei sichtbarer Trading-Ansicht geschlossene M5- und
M15-Kerzen. Optionale Zusatzabrufe für Metalle und US-Indizes sind aus.
Getestet in Chromium bei 320, 390 und 1440 px mit gespeicherten Kraken-Kerzen,
fehlenden Daten und ohne Twelve-Data-Zugang. Tarifabdeckung und physisches
iPhone bleiben ungeprüft.

Geändert wurden radar-options.js, radar-desk.js, radar-feeds.js, gold-radar.js,
gold-radar.css, index.html, sw.js, package.json, scripts/test-radar-options.js,
PROJECT_CONTEXT.md, ROADMAP.md, AGENTS.md und CHANGELOG.md.

# v0.70.0 — Rücklauf in die M5-Engulfing-Range

JARVIS zeigt die Grenzen des bärischen Engulfings, Verlassen der Range,
Rücklauf, obere Dochte und spätere Schlüsse. Beobachtung ohne Entry-Freigabe.
BTC-Rückblick mit gespeicherten Kraken-Daten bei 320, 390 und 1440 px
in Chromium. Das Beispiel ist ein anderer Zeitraum als Daniels Screenshot.

Geändert wurden radar-plan.js, gold-radar.js, scripts/test-radar-plan.js,
index.html, sw.js, package.json, ROADMAP.md, PROJECT_CONTEXT.md und CHANGELOG.md.

# v0.69.1 — Obere Dochte und Shooting Stars

M5 und M15 zeigen die Länge des oberen Dochts, Hoch-Sweep und FVG-Kontakt.
M5-Rückblick für ein früheres bärisches Engulfing und spätere obere Dochte.
Keine Entry-Freigabe. Historischer Gold-Test in Chromium bei 320, 390 und
1440 px. Die genauen BTC-Kerzen aus dem Screenshot sind nicht verifiziert.

Geändert wurden radar-plan.js, gold-radar.js, gold-radar.css, index.html,
sw.js, package.json, scripts/test-radar-plan.js, PROJECT_CONTEXT.md,
ROADMAP.md und CHANGELOG.md.

# v0.69.0 — M5-Engulfing im Radar

Körpergrösse, Verhältnis zur Vorkerze und Schluss relativ zum vorigen
Extrem werden separat angezeigt. Passendes M5-Engulfing kann die Musterprüfung
ohne separates M15-Muster erfüllen. Keine automatische Entry-Freigabe.
Historischer Gold-Test in Chromium bei 320, 390 und 1440 px.
Keine originalen OHLC-Werte der markierten BTC-Kerze verifiziert.

Geändert wurden gold-radar.js, radar-plan.js, scripts/test-radar-plan.js,
index.html, sw.js, package.json, PROJECT_CONTEXT.md, ROADMAP.md und CHANGELOG.md.

# v0.68.0 — Flip Candle

M15 und M5 im Briefing mit Richtung, Bewegung, Sessionlage, passendem
Sweep, Engulfing und FVG-Kontakt. Reine Beobachtung ohne Einfluss auf READY.
Chromium mit 320, 390 und 1440 px, einschliesslich Gold-Rückblick mit
bullischem Muster ohne passenden Sweep. Kein physischer iPhone-Test.

Geändert wurden radar-plan.js, gold-radar.js, gold-radar.css, index.html,
sw.js, package.json, scripts/test-radar-flip.js, CHANGELOG.md,
PROJECT_CONTEXT.md und ROADMAP.md.

# v0.67.1 — Gold-Briefing bei Ladefehlern

Bei fehlendem Sessionplan bleiben die verfügbaren Strukturdaten sichtbar.
Das Modul lädt automatisch erneut. Update wiederholt auch den Marktvergleich.
Der Überblick benennt fehlende Paare und zählt US-Tagesdaten separat.
Chromium-Test mit blockiertem Skript und ausgefallener EURUSD-Abfrage.
Die Ursache auf dem iPhone bleibt unbestätigt.

Geändert wurden gold-radar.js, radar-desk.js, index.html, package.json,
sw.js, ROADMAP.md und CHANGELOG.md.

# v0.67.0 — Sessionplan und Journal

Der Marktüberblick ordnet acht Märkte nach einseitigen Sweeps und Datenstand.
Das Briefing nennt offene Liquidität, Gegenzone und Bedingungen für den Verlust
der Rückkehr. Sieben Prüfpunkte trennen Beobachtung und manuelle Entscheidung.
Lokales Journal mit JSON-Export und zeitlich geordneter London–NY-Nachprüfung.

Geändert wurden gold-radar.js und .css, radar-plan.js, radar-desk.js,
radar-feeds.js, index.html, sw.js, package.json, scripts/test-radar-plan.js,
AGENTS.md, PROJECT_CONTEXT.md, ROADMAP.md und CHANGELOG.md.

Chromium bei 320, 390 und 1440 px. Beim Test lagen vier Kraken-Vergleiche und
zwei US-Tagesvergleiche vor. Der Metallvergleich fehlte. Keine Prüfung auf
physischem iPhone, keine Hintergrundbenachrichtigung und kein Renditetest.

# v0.66.0 — Einseitige Sweeps im Marktvergleich

JARVIS zeigt zuerst, welcher Markt ein Level geholt hat und ob der Partner
das eigene Level hält. Zeitgleiche M15-Fenster für Krypto, FX und bei
verfügbaren Kerzen Metalle. Für die US-Kassaindizes gilt der Vergleich mit dem
vorherigen Handelstag. Prozentänderungen und Korrelation bleiben aufklappbar.

Geändert wurden gold-radar.js und .css, radar-session.js, radar-feeds.js,
index.html, sw.js, package.json, scripts/build-radar-reference.js,
scripts/build-metal-sweeps.js, scripts/test-radar-pairs.js, scripts/test-radar-session.js,
data/radar-reference.json, .github/workflows/market-data.yml, PROJECT_CONTEXT.md,
ROADMAP.md und CHANGELOG.md.

# v0.65.0 — Vier Korrelationspaare im JARVIS-Briefing

Neu sind der direkte Partnermarktvergleich, die relative Bewegung im letzten
Intervall und die Prüfung auf Divergenzen. JARVIS trennt Kraken-M15 und
Tagesdaten. Die Entry-Logik bleibt unverändert.

Geändert wurden radar-session.js, radar-feeds.js, gold-radar.js, gold-radar.css,
scripts/build-radar-reference.js, data/radar-reference.json, scripts/test-radar-pairs.js,
index.html, sw.js, package.json, PROJECT_CONTEXT.md, ROADMAP.md und CHANGELOG.md.

# v0.64.0 — Bedingte NY-Szenarien und BTC/ETH

Neu sind die London-Sweep-Auswertung vor NY, der Rückblick bei erreichtem Gegenziel, die M15-Referenzlinie und die 24h-Korrelation. Fehlendes D1 sperrt die Musterprüfung anderer Zeiträume nicht mehr. Keine automatische Entry-Freigabe.

Geändert wurden gold-radar.js, gold-radar.css, radar-feeds.js, radar-session.js, scripts/test-radar-session.js, index.html, sw.js, package.json, PROJECT_CONTEXT.md, ROADMAP.md und CHANGELOG.md.

# v0.63.0 — JARVIS direkt beim Marktwechsel

## Neu
Das Briefing zeigt Struktur, relevante Preise und den nächsten Prüfschritt.
Silber zeigt den letzten geprüften Spotkurs und datierte Tagesvergleiche.
NAS100 und SP500 zeigen die letzten 20 Tagesschlüsse, Hoch, Tief und D1-Struktur.

## Verbessert und korrigiert
Die bisherigen gesperrten Index-Embeds entfallen. Externe TradingView-Links und
Twelve Data bleiben verfügbar. Leere Detailtabellen bleiben beim Laden verborgen.
Die Anzeige gibt keine Orders oder Entry-Freigaben aus.

## Geänderte Dateien
gold-radar.js, gold-radar.css, index.html, sw.js, package.json,
scripts/build-radar-reference.js, data/radar-reference.json, .gitignore,
.github/workflows/market-data.yml, PROJECT_CONTEXT.md, ROADMAP.md und CHANGELOG.md.

# v0.62.0 — Mobiler Marktwähler und Kraken-Absicherung

## Neu
Vertikales Wählrad bis 700 px, horizontale Auswahl auf grösseren Geräten.
Die separate Watchlist zeigt acht Märkte und beide täglichen Checklisten.
Interne BOS/CHOCH und Order-Block-Kandidaten sind mit Zeitangabe aufklappbar.

## Verbessert und korrigiert
Zeitgestempelte Kraken-Trades über REST bei ausbleibendem Stream.
Keine Sweep-Rückkehr über M5-Lücken hinweg. Engulfing mit Zonenkontakt
allein wird nicht als bestätigter Einstieg bezeichnet. Veraltete M5/M15-Prüfungen
bleiben ungeprüft. Details zu Quellen und Testgrenzen stehen in PROJECT_CONTEXT.md.

## Geänderte Dateien
index.html, gold-radar.css, gold-radar.js, radar-feeds.js, sw.js, package.json,
scripts/test-radar-kraken.js, PROJECT_CONTEXT.md, AGENTS.md, ROADMAP.md und CHANGELOG.md.

# v0.59.8 — Jarvis Direction Compass: BUY, SELL or WAIT without fake confidence

## Added
- A dedicated **DG Direction Compass** in the XAUUSD Trading area answers "which direction is more relevant?" separately from "can I enter now?"
- Uses only the already-implemented real DG Macro/Trading bias, validated current Gold price, targets and registered Sellside sweeps via `DGTrendContext.read()`.
- Reports **BUY-FOKUS**, **SELL-FOKUS**, or **WAIT / MIXED**, and visibly states why, which open target in that direction is actually beyond the current price, what contradicts it, and what evidence the DG rules require next.
- Distinguishes aligned Monthly/Weekly and Daily/4H context from conflicting Macro/Trading Bias; countertrend BUY observations after registered low sweeps remain conditional, not auto-entries.
- Voice and text Gold briefing reuses the very same Direction Compass and explicitly names the preferred *observation* direction and the independent DG Entry status.
- No numerical "win probability" or confidence metric is fabricated.
- Actual **DG BUY_READY/SELL_READY** is displayed only if the continuously verified Always-On engine reports that entry and complete entry zone, direction-correct SL invalidation and authentic directional target.
- Browser-only trading brain remains **WAIT** for entries because it lacks continuous setup history; unavailable/stale feeds cannot produce directional market focus.
- Premium responsive blue card, iPhone PWA asset versioning and regression coverage.

## Tests
- New `scripts/test-trading-direction-compass.js` covers bearish/bullish/mixed bias, macro conflicts, swept low reversal caveats, wrong-way targets, stale context, browser-only WAIT, continuous READY with complete risk plan and UI/voice wiring.
- Extended voice regression tests that distinguish SELL-FOKUS from an entry signal.

## Limitations
- This is DG-rule-based decision support, not a prediction of guaranteed outcome or a statistical trading edge.
- The existing TwelveData feed must supply verified current data and sufficient closed candles.
- Continuous push and full event/missed-trade history require the separately hosted Always-On market server; no subscriptions or live orders were created.

# v0.59.7 — Browser Trading Brain: echte XAUUSD-Kerzen, Trend, Ziele und Jarvis

## Implemented
- Uses existing user-configured TwelveData browser WebSocket ticks **plus authentic closed REST OHLC** to compute a per-tab version of the already-defined DG Trading Brain (Macro/Trading bias, relevant targets, liquidity and POIs).
- Reads seven intervals: Monthly, Weekly, Daily, 4H, H1, 15M and 5M. Rejects invalid symbols, too few bars, unfinished candles, stale price, stale core timeframe data and REST failures. Source and missing inputs are visible.
- Reuses the exact `marketBrain.js` DG strategy computation, `DGTrendContext`, and FOMO guard for written and spoken Gold market answers. No new trade scoring rules.
- Explicitly downgrades all browser-derived Entry statuses to `WAIT`: no persistent sweep/setup invalidation history while the app is closed; no false `BUY_READY`, `SELL_READY`, Stop Loss or automatic orders.
- The Trading dashboard can now display browser-held live trend facts when genuine market data is complete, with an explicit `DG BROWSER-TREND LIVE · ENTRY WAIT` label. Existing Always-On market server takes priority when available.
- Limits TwelveData REST traffic with per-timeframe refresh intervals and updates only while the browser tab is visible; requests go directly to TwelveData using the user's already-configured browser API key.
- Jarvis still speaks and renders the exact same final response text.

## Operational constraints
- **Not an always-on backend**: the app must remain open and live WebSocket + valid TwelveData subscription/API entitlements are required. A missing or restricted key, blocked browser cross-origin request, or closed market may prevent a verified live analysis.
- Continuous event memory, real-time unattended monitoring and push notifications still require a separately deployed Always-On Node market service. No paid Render service or upgrade was ordered.
- Tests exercise errors, no invented price/entries, valid closed candles and integration.

# v0.59.6 — Jarvis reads genuine XAU/USD price from the existing iPhone WebSocket

## Live Gold price without new paid hosting
- The existing user-configured TwelveData browser WebSocket now provides a read-only XAU/USD quote to Jarvis, including source and verified tick age (20-second freshness limit).
- Only genuine XAU/USD price events from the current open WebSocket count; subscription success, stale prices, old WebSocket connections, invalid symbols, or historical JSON never count as live prices.
- Jarvis answers a spoken or typed "wo steht Gold gerade?" with the real browser price, even if the full Always-On Trading Brain is not online.
- Reuses the same text + voice answer path. If available, the historical DG bias and prior levels are explicitly labelled as historical, never current strategy entry confirmation.
- Trading shows a separate status for **GOLD-PREIS LIVE · DG-BRAIN NICHT LIVE** versus fully verified Trading Brain; setup button first guides users to the existing TwelveData API key / browser streaming settings, only then to server settings.
- Existing strategy engine, risk rules, broker execution and user secrets are unchanged.

## Important
- Browser WebSocket needs the user's own TwelveData API key and an open app tab. It is not an always-on server, and will not provide continuous background/push monitoring.
- A full live SMC/DG market analysis with real-time candle/sweep/15M-confirmation still requires a deployed Always-On server, separate candle sources and a valid TwelveData plan.
- No new Render plan, paid service or subscription has been created.

## Tests
- Extended Jarvis conversation regressions for browser-only price, timestamp, historical context, stale/replaced/untrusted quotes, no fabricated READY.
- iPhone PWA cache and JS/CSS script versions bumped.

# v0.59.5 — Clear Jarvis Gold entry and live feed status on Trading

## New
- Visible "Frag Jarvis direkt zu Gold" card at the start of the Trading screen, above the session clock and TradingView cards.
- One tap opens the real Jarvis voice/text page and prefills an example XAUUSD question without automatically placing an order or starting the microphone.
- Separate "Live-Daten einrichten" action opens the genuine Always-On Market Server URL field in the advanced section.
- The card clearly distinguishes verified WebSocket XAUUSD live ticks, historical snapshots, no configured server, unreachable server, and a reachable server without a verified live tick.

## Important operational limitation
- A deployed GitHub Pages site does NOT host the persistent TwelveData WebSocket market server.
- The current scheduled TwelveData snapshots are historical and their GitHub Actions schedule is not a reliable substitute for real-time quotes.
- No subscription, Render service, market data plan, trade execution or notification was activated.
- Existing DG strategy and confirmation/entry rules are unchanged.

## Verification
- Extended trading context tests ensure the new CTA is visible before the session clock and opens the voice/text route and actual connection settings.
- iPhone PWA asset cache bumped to load the new components.

# v0.59.4 — Jarvis speaks real Gold price with DG market briefing

## Implemented
- Spoken or typed questions such as "Hey Jarvis, wo steht Gold gerade und was sollte man nun machen?" get a coherent XAUUSD price/strategy readout when the server has a verified live tick.
- Voice output explicitly names the observed USD/oz quote, tick age, DG Macro/Trading Bias, relevant downward/upward targets, swept low and reaction, countertrend caveat, DG Entry status, missing evidence, and anti-FOMO advice.
- The voice question uses the same DG Trading Brain, Trend Context and Setup Clarity already displayed in the trading dashboard. No second or invented price source.
- The personal Jarvis voice bridge now requires the existing strict Trading Evidence Gate (current WebSocket tick, XAUUSD symbol, current brain) rather than HTTP reachability.
- Historical TwelveData snapshots remain labeled as historical and may display the last genuine H1 candle close explicitly as NOT the current live Gold quote.
- No automatic entry/financial promise; personal broker positions remain unconnected.

## Safety checks
- A quote that is missing, stale, malformed, or has no verified live brain cannot produce a live price or live trading advice.
- Regression tests added for spoken price, liquidity goals, bearish trend, countertrend caution, stale ticks, historical H1 closing price, and response readout.
- Existing voice TTS, transcription provider configuration, and DG trading rules are unchanged.

# v0.59.3 — Jarvis Setup Clarity / No FOMO

## New
- Read-only Jarvis Setup Clarity panel distinguishes DG Entry progress (WAIT, WATCH, CONFIRMATION, READY, MISSED) from trading certainty.
- Three transparent evidence areas: what is documented, what conditions are still missing, and what might contradict the setup.
- Missing entry zone, SL invalidation or target is made explicit even if the existing engine reports READY.
- Countertrend and mixed HTF bias are shown as contextual risks, not invented numerical confidence.
- MISSED gets an explicit no-chasing message; WAIT is a valid deliberate outcome.

## Safety
- Old or missing WebSocket evidence never grants live trade approval. The panel explicitly blocks historical snapshots from showing as live entries.
- No new trade rules, scoring formula, profit probability, execution, position sizing, or alerts.
- DG rules and trading engine remain untouched; presentation reads only existing fact fields.

## Tests
- `scripts/test-trading-fomo-guard.js` verifies stage behavior, countertrend risk, lack of trade plan, historical fail-closed data, and UI integration.

# v0.59.2 — Jarvis Trend, Market Targets & Countertrend Awareness

## New
- Premium XAUUSD trading-context board separates Macro (Monthly/Weekly), Trading (Daily/4H), and individually observed structural trend facts.
- Shows real downward and upward liquidity/POI targets concurrently instead of assuming every target supports the prevailing trend.
- Displays relevant registered Sellside Low sweeps and independently verified H1 reaction evidence.
- When the DG Trading Bias is bearish, a recorded low sweep is explicitly framed as a **possible countertrend long context**, not a trend reversal or trade approval.
- Read-only context module `trading-trend-context.js` and regression tests cover missing data, invalid lows, unconfirmed reactions, HTF bias conflicts, and no fabricated BUY_READY.

## Safety & source quality
- Historical TwelveData snapshots are visibly marked and never authorize live entry.
- An observed level breach (`SWEPT`) does not count as a confirmed bullish rejection or valid 15M entry.
- No modification to `rules/strategy.md`, the Entry/Decision Engine, position sizing, orders, Telegram delivery, or hosting.
- This release improves in-app transparency; persistent push notifications require a separately verified live data and delivery service.

# v0.59.1 — Trading Brain: Verified Live Evidence

## New
- Trading Command Center shows the real data source and last tick/snapshot age in a compact status line.
- A fail-closed WebSocket evidence check distinguishes an HTTP-reachable server from a genuinely live XAUUSD price feed.

## Improved
- A missing, delayed, disconnected or future-dated WebSocket tick cannot display LIVE or a live BUY/SELL READY decision.
- Session sweeps and current POIs are no longer claimed when there is no verified live feed; missing liquidity observations are distinguished from an observed NO SWEEP.
- Historical TwelveData reports remain available as clearly labeled context, never as entry authorization.
- Previous live hero decisions are cleared if the live feed disconnects.

## Checks
- Added regression tests for disconnected, stale, missing, and future-dated market evidence.
- No change to DG strategy, Market Brain formulas, TradingView alerts, trading execution or paid services.

## Changed files
- `trading-evidence-gate.js`, `app.js`, `trading-command.js`, `index.html`, `trading-command.css`
- `scripts/test-trading-evidence-gate.js`, `.github/workflows/trading-live-readiness.yml`, `package.json`, `CHANGELOG.md`

# v0.59.0 — Fixed Dock + Jarvis Pixel Wave OS

## Navigation
- Bottom navigation is now explicitly anchored to the viewport with a high fixed z-index and GPU-stable transform.
- Safe-area spacing is reserved at page level so content cannot disappear behind the dock.
- Mobile keeps the dock fixed above the iPhone home indicator.

## Jarvis Orb
- Rebuilt Jarvis into a layered pixel-based OS orb.
- Added circular pixel matrix, three concentric HUD rings, orbital particles and two expanding wave shells.
- Added a central scan layer and animated waveform bars.
- Orb now has explicit visual states: idle, listening, thinking and speaking.
- Voice recognition drives listening/thinking automatically; replies drive speaking; the orb returns to idle after completion.
- Typed Jarvis commands also enter a short thinking state before execution.
- Reduced-motion users get a static version of the same design.

## Scope
- Presentation/state animation only.
- No task, calendar, WHOOP, Social, Trading Brain, Market Brain or decision-rule changes.

# v0.58.1 — Precision Liquid Glass Controls

## Liquid Glass
- Cards and panels are more transparent with clearer background visibility and stronger premium blur.
- Refined specular top edges, inner reflections and softer floating shadows.
- Nested cards now feel like secondary glass layers instead of opaque blocks.
- Buttons are more translucent with finer borders, subtle inner light and softer shadows.
- Active controls now use a restrained cyan core with a subtle violet edge.
- Touch feedback is faster and softer with a short scale/brightness response.
- Hover feedback remains understated and premium on pointer devices.
- Inputs, selects and dialogs now use the same glass material language.
- Bottom navigation is treated as one continuous curved glass surface.

## Performance / Accessibility
- Mobile uses reduced blur values for smoother performance.
- Reduced-motion disables control transitions.
- CSS-only visual change; no application, task, calendar, WHOOP, Social or Trading logic changed.

# v0.58.0 — Ambient Pixel Glass

## Visual System
- New multi-layer animated pixel/grid background across DG OS.
- Adds sparse starfield pixels, precision-grid depth and slow independent parallax drift.
- Adds cinematic cyan/teal/violet light fields with a very subtle moving shimmer/scan layer.
- Adds a soft luminous horizon behind the app for extra depth without a gaming look.
- Trading keeps the same visual language with a slightly stronger cyan/violet atmosphere.

## Liquid Glass
- Cards and panels are more transparent so the animated world is visible behind the interface.
- Blur, saturation, specular top edges and inner reflections were refined for a more premium liquid-glass effect.
- Buttons now use lighter translucent glass with softer hover/tap feedback.
- Bottom navigation is more transparent while keeping enough contrast for readability.

## Performance / Accessibility
- Pure CSS visual layer; no new runtime data or application logic.
- Mobile uses reduced ambient intensity and lower visual density.
- Reduced-motion users get a static premium background with all ambient animations disabled.
- No Trading Brain, task, calendar, WHOOP, Social or integration logic changed.

# v0.57.1 — Fluid Persistent Task Checkoff

## Tasks
- To-do items now react instantly when checked instead of waiting for a full network reload.
- Checking a task immediately animates the glass checkbox, strikes the task through and updates today’s progress.
- The persistent Supabase `toggle` endpoint remains the source of truth: status is stored as `done/open` and `completed_at` is recorded server-side.
- After persistence succeeds, the task moves cleanly into the collapsed “Erledigt” section.
- Completed tasks can be reopened with the same checkbox and are persisted back to `open`.
- If saving fails, the optimistic UI automatically rolls back instead of pretending the task was saved.
- Tapping the task title/copy now also toggles completion for a larger mobile touch target.
- Completed tasks show their completion time in Europe/Zurich.

## Design
- New animated liquid-glass checkbox state with glow/pulse confirmation.
- Smooth strike-through and row transition.
- “Erledigt” section gets a clearer completed-state treatment.
- Reduced-motion accessibility remains respected.

## Scope
- Existing Supabase Tasks backend and database schema are reused; no data migration is required.
- Trading logic and Trading Command Center are unchanged.

# v0.57.0 — Trading Session Command Center

## Trading Mode
- Trading now opens as a distinct DG TRADING mode instead of a continuation of the personal dashboard.
- Added a dedicated “Personal Zentrale” back control while the bottom Trading navigation stays available.
- Removed greeting, timezone and technical system-status clutter from the primary Trading view.
- The first screen is now session-first: active/upcoming session, WAIT/WATCH/READY, Trading Bias, session Liquidity and what Jarvis is waiting for.
- London automatically focuses on Asia + London liquidity; New York focuses on Asia + London + New York context.
- Relevant Daily/4H/H1 bullish/bearish POIs are surfaced in one compact zone map.
- Session Liquidity clearly shows OPEN / TOUCHED / SWEPT and a concise “Liquidity geholt” summary.
- The scenario card summarizes only existing DG Trading Brain output and the matching primary target when available.
- No direction is invented when the real Trading Brain is offline.

## Interface
- Added an immersive trading-specific visual shell and DG TRADING / Session Intelligence chrome.
- Existing detailed Trading Brain, assistant, engines, server settings and technical cards remain available under “Erweiterte Analyse & Technik”.
- Personal greeting remains exclusively in the personal centre.

## Safety / Logic
- Presentation-only Trading redesign.
- Trading Brain, Market Brain, Entry Decision Engine, targets, confirmations and all DG trading rules are unchanged.
- No automatic order execution was added.

# v0.56.1 — Persistent WHOOP Device Handoff

## Fix
- WHOOP authorization now survives the iOS PWA/Safari context switch.
- DG OS creates a private high-entropy handoff secret before opening WHOOP.
- After WHOOP authorization, the server holds the new DG-OS WHOOP session only for that handoff.
- Returning to the installed DG OS app automatically claims and stores the session locally.
- WHOOP sessions still use a 180-day sliding expiry and are renewed during normal use.
- Existing direct device-session recovery remains available when a DG OS device token exists.

## Security
- The handoff secret never appears in the OAuth URL.
- Only a SHA-256 hash of the handoff secret is stored server-side.
- The temporary WHOOP session is encrypted at rest and expires after 15 minutes if unclaimed.
- The handoff table is protected by RLS and is inaccessible to anon/authenticated browser roles.
- WHOOP access and refresh tokens remain encrypted server-side.

## Scope
- One final WHOOP authorization may be required on an installation that currently has no local session.
- After that successful handoff, repeated authorization should no longer be necessary.
- No Trading Brain, Market Brain, Decision Engine or trading-rule changes.

# v0.56.0 — Jarvis Life OS

## Jarvis
- Home Jarvis is now a dedicated personal Life OS instead of reusing the Trading assistant.
- New Jarvis command field and dedicated voice recognition for personal commands.
- Quick actions for Daily Briefing, tasks, appointments and the private organizer.
- Voice/text commands can open calendar, bills, shopping, notes, health, social and trading without mixing personal and trading logic.
- Current task, appointment, bill and inbox counts are mirrored into the Jarvis hero in real time.

## Design
- Stronger transparent Liquid Glass across DG OS surfaces.
- Jarvis hero uses lighter glass, stronger blur, specular highlights and deeper layered reflections.
- New glass command deck, life-status strip and command bar.
- Obsidian moved out of the main Jarvis experience into a collapsed optional Integrations section.
- Obsidian remains fully functional when explicitly opened.

## Scope
- Trading Brain, Market Brain, Decision Engine and trading rules are unchanged.
- No Instagram/Meta or other external account authorization changes.

# v0.55.0 — Jarvis Visual Overhaul

## Design
- New animated pixel-field background with cinematic cyan/teal/violet depth.
- New premium glass system across DG OS cards, panels and status surfaces.
- Jarvis voice panel upgraded into a dedicated visual hero with layered pixel atmosphere.
- Jarvis Orb rebuilt visually with multi-ring orbital motion, stronger core depth, glow and listening/speaking states.
- Bottom navigation upgraded into a floating OS-style glass dock.
- Today hero and quick-info surfaces gain stronger depth and ambient lighting.
- PWA theme/background colours aligned with the new dark Jarvis visual system.

## Native iOS
- Native launch experience upgraded with pixel field, layered orbital rings, cyan/teal/violet glow and SYSTEM ONLINE state.
- Native shell background aligned with the web experience.

## Safety / Scope
- Presentation-only web changes; no task, calendar, WHOOP, Social, Telegram or trading logic changed.
- No Trading Brain, Market Brain, Decision Engine or trading-rule changes.
- Reduced-motion users keep a static version of the visual system.

# v0.54.0 — Social Command Center Foundation

## Social
- Social Hub upgraded from local-only cleanup to a private snapshot-based follower intelligence foundation.
- Business and private Instagram accounts remain fully separated.
- Instagram export imports now sync securely to the DG OS backend when a trusted DG OS device session is available.
- New follower metrics: 24h, 7d and 30d change, plus backend cleanup count.
- New follower history chart based on stored snapshots.
- Repeated imports detect new followers, lost followers, started-following and stopped-following events.
- Existing local cleanup flow and whitelist remain available; no automated Instagram unfollow actions are performed.

## Backend
- Added service-only social tables for accounts, snapshots, relationship state and change events.
- Added authenticated `social` Edge Function with dashboard, import-snapshot, cleanup and decision endpoints.
- Social tables use RLS and are not accessible to anon/authenticated browser roles.
- No Instagram passwords or Meta access tokens are stored in frontend code.

## Scope
- This release does not yet add Meta/Instagram OAuth. Direct professional-account sync will be implemented separately after the Meta authorization step.
- No changes to Trading Brain, Market Brain, Decision Engine or trading rules.

# v0.53.2 — Persistente WHOOP-Verbindung

## Fix
- WHOOP kann eine fehlende lokale WHOOP-Sitzung automatisch aus einer gültigen DG-OS-Gerätesitzung wiederherstellen.
- Bestehende WHOOP-OAuth-Tokens bleiben serverseitig die Quelle der Verbindung; keine WHOOP-Secrets wandern ins Frontend.
- WHOOP-Sitzungen werden bei erfolgreicher Nutzung automatisch verlängert.
- Der fehlerhafte Zugriff auf einen nicht definierten Session-Key beim Ablauf einer WHOOP-Sitzung wurde korrigiert.
- In der nativen iOS-App bleibt der WHOOP-OAuth-Flow innerhalb von DG OS, damit die erfolgreiche Sitzung im selben WKWebView gespeichert wird.

## Sicherheit
- Die automatische Wiederherstellung funktioniert nur mit einer gültigen, nicht abgelaufenen DG-OS-Gerätesitzung.
- WHOOP- und Telegram-/Aufgaben-Sitzungen bleiben als getrennte Session-Typen gespeichert.
- Keine Änderungen an Trading Brain, Market Brain, Decision Engine oder Trading-Regeln.

# v0.53.1 — Telegram → Kalender Sync

## Fix
- Telegram-/Jarvis-Termine werden direkt im DG-OS-Kalender angezeigt.
- Termine ohne Uhrzeit erscheinen ganztägig; Termine mit Uhrzeit zeigen die gespeicherte Uhrzeit.
- Jarvis-Termine sind als eigene Quelle „Jarvis · Telegram“ und mit violetter Kalender-Markierung erkennbar.
- Beim Zurückwechseln zu DG OS sowie nach einer neuen Gerätesitzung wird der Jarvis-Kalender neu geladen.
- WHOOP liest wieder den separaten gespeicherten WHOOP-Session-Key; Telegram-/Aufgaben-Sitzungen bleiben davon unabhängig.

## Backend verifiziert
- Mehrzeilen-Eingaben, 23.09 / 23..09, Zivilschutz/Kurs/Schicht/Training/Geburtstag und Wochentag-Datum-Konfliktprüfung sind im aktuellen Telegram-Backend vorhanden.
- Die aktive tasks-Edge-Function stellt offene Jarvis-Termine über /calendar bereit.

## Unverändert
- Keine Änderungen an Trading Brain, Market Brain, Decision Engine oder Trading-Regeln.
- Keine Änderungen an LiveUP, Trading Academy oder Prestige.

# v0.53.0 — Morning Intelligence Briefing

## Proaktives Morgenbriefing
- Jarvis sendet morgens automatisch ein persönliches Telegram-Briefing.
- Standardzeit ist **07:00 Europe/Zurich**; die Zeit kann direkt in Telegram mit `/morning HH:MM` geändert werden.
- `/morning off` deaktiviert die automatische Zustellung.
- Tages-Deduplizierung verhindert doppelte Morgenbriefings nach Restarts oder mehrfachen Cron-Läufen.

## Inhalt
- Persönliche Begrüssung mit aktuellem Datum.
- Echte Tagesprognose für Oetwil am See: Wetterlage, Min/Max, Regenrisiko, Sonnenaufgang und Sonnenuntergang.
- WHOOP-Zustand, wenn verbunden und verfügbar: Recovery, Schlaf/Schlafdauer und Strain.
- Heutige Aufgaben, Termine, fällige Rechnungen, Einkauf und Jarvis Inbox.
- Automatischer **Jarvis Fokus** priorisiert Überfälliges, fällige Rechnungen, wichtige Aufgaben und heutige Termine.
- Das bestehende manuelle Telegram-**Tagesbriefing** nutzt dieselbe reichere Übersicht.

## Backend
- Neue Supabase-Cron-Konfiguration mit geschütztem internen Secret.
- `pg_cron` + `pg_net` prüfen das Briefing alle 5 Minuten im Morgenfenster; die Edge Function entscheidet anhand der Europe/Zurich-Zeit, ob gesendet wird.
- WHOOP erhält einen internen server-to-server Summary-Zugriff; Browser- und OAuth-Schutz bleiben unverändert.
- Keine Trading-Regeln, Decision Engine oder Trade-Ausführung verändert.

## Geänderte/Neue Dateien
- `supabase/functions/telegram-tasks/index.ts`
- `supabase/functions/telegram-tasks/deno.json`
- `supabase/functions/whoop/index.ts`
- `supabase/functions/whoop/deno.json`
- `supabase/migrations/20260922051500_morning_briefing.sql`
- `supabase/migrations/20260922052000_adjust_morning_briefing_cron_window.sql`
- `package.json`
- `CHANGELOG.md`

# v0.52.0 — Jarvis Voice Orb + Obsidian Bridge

## Home / Mobile
- Header und Tagesübersicht auf Mobile deutlich kompakter gestaltet.
- Doppelte grosse Uhr auf der Heute-Seite entfernt; Wetter-/Sonnen-/Terminleiste ist flacher und schneller erfassbar.
- Bestehender Jarvis-Fokus bleibt erhalten und sitzt direkt vor dem neuen Voice-Bereich.

## Jarvis Voice Orb
- Neuer animierter Jarvis-Orb direkt auf der Heute-Seite.
- Der Orb nutzt die bestehende DG-OS-Spracherkennung statt eine zweite Voice-Logik zu erfinden.
- Zustände **Bereit / Ich höre zu / Antwortet** werden live gespiegelt.
- Letzte Jarvis-Antwort erscheint kompakt direkt unter dem Orb.
- Reduced-Motion wird respektiert.

## Obsidian
- Neuer lokaler Obsidian-Connector über das offizielle `obsidian://` URI-Protokoll.
- Vault-Name oder Vault-ID wird nur lokal im Browser gespeichert.
- **Notiz speichern** legt neue Jarvis-Notizen in `00 Inbox` an.
- **Obsidian Inbox** öffnet/erstellt `00 Inbox/Jarvis Inbox`.
- **Daily Note** öffnet die aktuelle Daily Note im verbundenen Vault.
- Keine Obsidian-Zugangsdaten und keine Cloud-Secrets nötig.

## Changed files
- `index.html`
- `personal.css`
- `personal.js`
- `sw.js`
- `package.json`
- `CHANGELOG.md`

# v0.51.0 — Jarvis Attention Cockpit + AI Inbox Foundation

## Aufmerksamkeit statt Listen durchsuchen
- Neue Karte **Was braucht heute deine Aufmerksamkeit?** direkt oben auf Heute.
- Jarvis priorisiert überfällige Aufgaben, heute fällige Rechnungen/Termine, wichtige Aufgaben und Inbox-Eingänge.
- Kompakte Tagesstatistik für Aufgaben, Rechnungen, Termine und Inbox.
- Dringende Einträge werden visuell stärker markiert.

## Tagesbriefing
- Neuer Button **Tagesbriefing** im Interface.
- Fasst Überfälliges, heutige Aufgaben, kommende Termine, Rechnungen, Einkauf und Inbox zusammen.
- Nimmt vorhandene Wetter- und WHOOP-Werte aus dem Interface mit auf, wenn sie geladen sind.
- Telegram erhält **☀️ Briefing** / `/briefing`.

## Wochenreview
- Neuer Button **Wochenreview**.
- Zeigt erledigte Aufgaben/private Punkte, offene Punkte der Woche sowie Termine und Rechnungen der nächsten Woche.
- Telegram erhält **↗ Wochenreview** / `/week`.

## AI Inbox Foundation
- Inbox erweitert um Analysezustand, Vorschlag, Sicherheit, Modell, Fehlerstatus und Telegram-Metadaten.
- Bilder, Voice und Dokumente/PDFs können über den neuen Edge-Dienst `jarvis-ai` verarbeitet werden.
- Architektur: Telegram-Datei -> sichere Serveranalyse -> strukturierter Vorschlag -> **Übernehmen / Ignorieren**.
- Bestätigte Vorschläge werden erst danach als Aufgabe, Termin, Rechnung, Einkauf oder Notiz gespeichert.
- Kühlschrank-/Lebensmittelbilder können Einkaufsvorschläge erzeugen; Unsicherheit bleibt sichtbar.
- Voice wird vor Klassifikation transkribiert.
- Ohne `OPENAI_API_KEY` bleibt alles sicher gespeichert und wartet; es gibt keine Fake-Auswertung.

## Privat / Trading
- Eingehender Bot bleibt privat/Jarvis.
- Interaktive Trading-Abfragen über `/trade` sind deaktiviert.
- Automatische Trading-Meldungen bleiben unverändert möglich und klar mit **📈 TRADING** gekennzeichnet.
- Keine Änderung an Trading Brain, Decision Engine oder Trading-Regeln.

# v0.50.0 — Private Organizer

## Privat zuerst
- Eingehende Telegram-Nachrichten sind jetzt standardmässig privat/Jarvis.
- Kein manueller Trading-Modus mehr nötig.
- Trading bleibt ein reiner ausgehender Bereich: spätere Markt-/Trading-Meldungen behalten eine klare `📈 TRADING`-Überschrift.
- Keine Änderungen an Trading Brain, Decision Engine oder Trading-Regeln.

## Automatische Sortierung
- Aufgaben bleiben unter **Aufgaben**.
- Termine werden unter **📅 Termine** gespeichert.
- Rechnungen und Zahlungen unter **💳 Rechnungen**.
- Einkäufe unter **🛒 Einkauf**.
- Notizen und Ideen unter **📝 Notizen**.
- Einfache Datums-/Zeitangaben wie heute, morgen, übermorgen, Wochentage, `21.10.` und Uhrzeiten wie `14:30` werden erkannt.
- Rechnungen können Betrag/Währung speichern, wenn diese eindeutig im Text enthalten sind.

## Jarvis Oberfläche
- Neue Übersicht **Privat organisiert** direkt auf der Heute-Seite.
- Offene Termine, Rechnungen, Einkauf und Notizen werden getrennt angezeigt.
- Einträge können abgehakt/archiviert oder gelöscht werden.
- Alles wird im separaten DG-OS-Supabase-Projekt synchron gespeichert.

## Bilder & Voice
- Bilder und Sprachnachrichten landen weiterhin sicher in der privaten Jarvis Inbox.
- Automatische Bildanalyse/Transkription wird erst aktiviert, wenn ein echter Vision-/Speech-Dienst verbunden ist; keine erfundenen Auswertungen.

## Fix
- Fehlende Session-Konstanten im Aufgaben-Modul korrigiert.
- Aufgaben/Privat bleiben unabhängig vom WHOOP-Status.

# v0.49.1 — Telegram-Gerätesitzung statt WHOOP-Abhängigkeit

## Fix
- Aufgaben und Telegram hängen nicht mehr von einer WHOOP-Browsersitzung ab.
- Ein Gerät wird jetzt direkt über den bestehenden DG-OS-Telegram-Bot bestätigt.
- Nach erfolgreichem Pairing erhält der Browser eine eigene private DG-OS-Gerätesitzung.
- Aufgabenliste und Telegram funktionieren danach unabhängig vom WHOOP-Status in diesem Browser/WebView.
- Bestehende WHOOP-Sitzungen bleiben vorübergehend als Legacy-Fallback gültig.

## Pairing
- `Telegram verbinden` funktioniert auch auf einem neuen Gerät ohne WHOOP-Login.
- Jarvis erzeugt einen einmaligen 6-stelligen Code plus privaten Claim-Schlüssel.
- Nur Daniels bereits gekoppelter Telegram-Chat kann das Gerät bestätigen.
- Die Browser-Sitzung wird erst nach der Telegram-Bestätigung ausgegeben.
- Gerätesitzungen laufen nach 180 Tagen ab und können dann neu gekoppelt werden.

## Unverändert
- Ein Telegram-Bot für Privat/Jarvis + Trading.
- Keine Änderungen an Trading Brain, Decision Engine oder Trading-Regeln.
- LiveUP Academy wurde nicht verändert.

# v0.49.0 — Ein Telegram-Bot für Jarvis + Trading

## Neu
- Derselbe bestehende Telegram-Bot kann jetzt sicher für zwei Bereiche verwendet werden.
- `/private` schaltet in den Jarvis-/Privatmodus.
- `/trading` schaltet in den Tradingmodus.
- `/todo ...` speichert unabhängig vom Modus eine Aufgabe.
- `/today` zeigt offene Aufgaben für heute.
- `/trade ...` zeigt den aktuellen gespeicherten DG-OS-Trading-Stand.
- Jarvis koppelt den Bot über einen einmaligen 6-stelligen Pairing-Code; die Chat-ID muss nicht manuell eingetragen werden.
- Trading bleibt nach dem Pairing Standardmodus, damit der bisherige Bot-Workflow nicht unerwartet umgestellt wird.
- Telegram-Keyboard mit Privat, Trading und Heute.

## Trennung
- Persönliche Antworten sind mit `✅ JARVIS` gekennzeichnet.
- Trading-Antworten und Trading-Pushs sind mit `📈 TRADING` gekennzeichnet.
- Trading-Push-Logik und DG-Trading-Regeln bleiben unverändert; es wurde nur die Telegram-Darstellung ergänzt.
- Voice/Bilder werden im Privatmodus in die Jarvis Inbox gelegt; im Tradingmodus werden sie nicht als persönliche Aufgabe interpretiert.

## Sicherheit
- Ein einziger Telegram-Webhook wird auf den privaten Supabase-Connector gesetzt.
- Der Webhook nutzt einen aus dem Bot-Token abgeleiteten Telegram Secret Token.
- Nach dem Pairing werden nur Nachrichten aus Daniels gekoppeltem Chat verarbeitet.
- Bot-Token bleibt ausschliesslich als Supabase Edge Function Secret.

## Unverändert
- Keine Änderungen an Market Brain, Decision Engine oder Trading-Regeln.
- LiveUP Academy wurde nicht verändert.

# v0.48.0 — Jarvis Heute-Aufgaben

## Neu
- Neue Aufgaben-Zentrale direkt auf der Heute-Seite.
- Schnelle Eingabe für Aufgaben des aktuellen Tages.
- Prioritäten Normal, Wichtig und Später.
- Aufgaben mit einem Haken erledigen und wieder öffnen.
- Fortschritt erledigt/gesamt.
- Eigener Bereich für überfällige Aufgaben mit "Heute"-Aktion.
- Erledigte Aufgaben bleiben nachvollziehbar und können wieder geöffnet werden.
- Aufgaben werden im separaten DG-OS-Supabase-Projekt synchron gespeichert.
- Jarvis Inbox zeigt noch nicht verarbeitete Telegram-Voice-/Bild-Eingänge.

## Telegram
- Neue Supabase Edge Function `telegram-tasks`.
- Telegram-Text wird nach Verbindung direkt als Aufgabe gespeichert.
- Präfix `morgen` legt die Aufgabe für morgen an; `heute` für heute.
- Ein führendes `!` markiert die Aufgabe als wichtig.
- Voice und Bilder werden sicher in der Jarvis Inbox gespeichert.
- Automatische Bild-/Voice-Auswertung ist bewusst noch nicht simuliert; dafür wird ein echter Vision-/Transkriptionsdienst benötigt.

## Sicherheit
- Task-API ist nicht öffentlich lesbar.
- Zugriff aus Jarvis benötigt die aktive private DG-OS-Gerätesitzung.
- Tabellen sind per RLS gesperrt und für anon/authenticated nicht freigegeben.
- Telegram Webhook akzeptiert nur den konfigurierten Telegram Secret Token und den erlaubten Chat.

## Unverändert
- Keine Änderungen an Trading Brain, Market Brain oder Trading-Regeln.
- LiveUP Academy wurde nicht verändert.

# v0.47.1 — WHOOP ohne Railway

## Neu
- WHOOP läuft jetzt über einen eigenen kostenlosen Supabase Edge Connector statt Railway.
- Jarvis auf GitHub Pages verbindet sich direkt mit dem Supabase-WHOOP-Connector.
- OAuth Callback speichert nur eine anonyme DG-OS-Sitzung im Browser; WHOOP Access-/Refresh-Tokens bleiben serverseitig.
- Keine separate DG-OS-Server-URL mehr nötig, um WHOOP zu verwenden.

## Sicherheit
- WHOOP Client Secret liegt ausschliesslich als Supabase Edge Function Secret.
- WHOOP Refresh- und Access-Tokens werden verschlüsselt in einem eigenen DG-OS-Supabase-Projekt gespeichert.
- Tabellen sind per RLS gesperrt und nicht für anon/authenticated freigegeben.
- Health-Endpunkte akzeptieren nur die DG-OS-GitHub-Origin und verlangen für Gesundheitsdaten eine zufällige Session.

## Kosten
- Eigenes DG-OS Supabase-Projekt auf dem aktuell verfügbaren kostenlosen Plan: 0 USD/Monat.

## Unverändert
- Keine Änderungen an Trading Brain, Market Brain oder Trading-Regeln.
- LiveUP Academy Supabase wurde nicht verändert.

# v0.47.0 — Live WHOOP in Jarvis

## Neu
- Echte WHOOP-v2-Integration für den Gesundheitsbereich.
- Einmaliger OAuth-Login über den bestehenden WHOOP Developer App Client.
- Automatische Darstellung von Schlafdauer, Sleep Performance, Recovery und Tages-Strain.
- Erweiterte WHOOP-Daten: HRV, Ruhepuls, SpO₂, Hauttemperatur, Schlaf-Effizienz, Konsistenz, Atemfrequenz, REM-, Tief- und Leichtschlaf, Schlafbedarf, Schlafzyklen und Störungen.
- Letzte WHOOP-Workouts mit Strain, Herzfrequenz und Energie.
- WHOOP-Verbindungsstatus erscheint auch in der Jarvis-Serviceübersicht.

## OAuth & Sicherheit
- Verwendet die aktuelle WHOOP v2 API.
- Scopes: offline, read:recovery, read:cycles, read:sleep, read:workout, read:profile, read:body_measurement.
- Client Secret bleibt ausschliesslich serverseitig.
- Refresh Tokens werden AES-256-GCM-verschlüsselt gespeichert.
- WHOOP rotiert Refresh Tokens; DG OS persistiert nach jedem Refresh den neuesten Token.
- Gesundheitsdaten-Routen sind same-origin und zusätzlich durch eine signierte HttpOnly-Sitzung geschützt.
- Disconnect widerruft den WHOOP-Zugriff und löscht die lokal gespeicherte Verbindung.

## Tests
- Neue WHOOP-Unit-Tests für OAuth-State, Scopes und Gesundheitswert-Normalisierung.
- Node-Syntaxprüfung umfasst die neue WHOOP-Integration.

## Unverändert
- Keine Änderungen an Trading Brain, Market Brain, Trading-Regeln oder Orderausführung.

# v0.46.3 — Mobile Cleanup nach iPhone-Screenshot

## Behoben
- Gesundheit, E-Mail, Social und Verbindungen werden auf Mobile jetzt garantiert einspaltig dargestellt statt gequetscht nebeneinander.
- Der überflüssige grosse Einzel-Tag-Block in der Tagesübersicht wird auf Mobile ausgeblendet; die Agenda folgt direkt unter dem ausgewählten Datum.
- Versehentlich sichtbares "\\n" oberhalb der App entfernt.
- Untere Navigation visuell etwas ruhiger abgestimmt.

## Begrüssung
- 05:00–10:59: Guten Morgen.
- 11:00–17:59: Guten Tag.
- Ab 18:00 sowie nachts: Guten Abend.
- Persönlicher und allgemeiner DG-OS-Greeting verwenden jetzt dieselbe Logik.

## Unverändert
- Kalenderdaten, Social-Cleanup und Trading-Logik bleiben unverändert.

# v0.46.2 — Kalender zuerst, kompakter Tageskopf

## Verbessert
- Auf Mobile gibt es nur noch eine Uhrzeit: die Uhr im oberen DG-OS-Header.
- Datum und aktuelle Temperatur stehen kompakt direkt bei dieser Uhr.
- Die zweite grosse Uhr im Tagesbereich wird auf Mobile ausgeblendet.
- Wetterblock deutlich verkleinert; dort bleiben nur Sonnenaufgang, Sonnenuntergang und heutige Termine als Mini-Übersicht.
- Begrüssungsbereich stark reduziert, damit der Kalender deutlich weiter nach oben rückt.
- Kalenderkopf, Navigation und Monatsraster auf Mobile kompakter gemacht; Monatsansicht zeigt mehr Inhalt im ersten Viewport.
- Kalenderansichten heissen jetzt Tagesübersicht, Wochenübersicht und Monatsübersicht.
- Tagesübersicht ist beim Laden standardmässig aktiv.

## Unverändert
- Desktop-Struktur, Terminlogik und Google-Kalender-Integration bleiben erhalten.

# v0.46.1 — Mobile Formation & Responsive Layout

## Verbessert
- Eigener Mobile-Layer statt zusammengedrücktem Desktop-Layout.
- Heute-Screen auf iPhone kompakter aufgebaut: Begrüssung, Uhrzeit und Wetter bleiben übersichtlich und der Kalender rückt höher.
- Alle Hauptbereiche verwenden auf Mobile eine klare Einspalten-Struktur.
- Kalender für schmale Displays optimiert: kompaktere Tagesfelder, passende Abstände und keine horizontale Überbreite.
- Gesundheit mit sauberem 3-Spalten-Werteblock.
- Social Media Hub als echter mobiler Screen statt Desktop-Modal-Formation.
- Trading-Screen auf Mobile auf eine Spalte reduziert; Status- und Metrik-Karten bleiben lesbar.
- Bottom-Navigation für 5 Tabs auf iPhone optimiert und mit zusätzlichem Content-Abstand abgesichert.
- Safe Areas, Dialogbreiten und sehr schmale Geräte bis 380px berücksichtigt.

## Unverändert
- Keine Änderungen an Datenlogik, Trading Brain, Social-Cleanup-Regeln oder gespeicherten Nutzerzuständen.

# v0.46.0 — Echte In-App-Seiten & Zurück-Navigation

## Neu
- Bottom-Navigation öffnet Kalender, Gesundheit, Social Media und Trading jetzt als eigene DG-OS-Screens statt nur dorthin zu scrollen.
- Jeder Unterbereich erhält oben einen sichtbaren Zurück-Button.
- Browser-/iPhone-Zurück und Vorwärts funktionieren über die History API.
- Deep Links über #calendar, #health, #social und #trading werden unterstützt.
- Social Media verwendet im eigenen Screen dieselbe Live-State-Instanz wie der bestehende Hub — keine doppelten Daten.
- Trading öffnet im eigenen Screen automatisch den vollständigen Market Workspace.
- Flüssige Screen-Transitions mit kurzer, reduzierter Bewegung; bestehende Eingaben und Zustände bleiben erhalten.

## Navigation
- Heute = bestehendes Dashboard.
- Kalender = dedizierter Kalender-Screen.
- Gesundheit = dedizierter Health/WHOOP-Screen.
- Social = dedizierter Social Media Hub.
- Trading = dedizierter Trading-Screen.

## Unverändert
- Keine Änderungen an Trading Brain, Market Brain, Cleanup-Regeln oder gespeicherten Nutzerdaten.

# v0.45.3 — Social Bottom-Navigation final gefixt

## Behoben
- Ursache gefunden: Die Bottom-Navigation war im Basis-CSS noch auf exakt 4 Spalten festgelegt.
- Navigation verwendet jetzt 5 gleich breite Spalten: Heute, Kalender, Gesundheit, Social, Trading.
- Social.js ergänzt den Social-Button zusätzlich als Fallback, falls ein älteres gecachtes HTML ohne Social-Button geladen wurde.
- Kritische CSS-/JS-Dateien tragen jetzt einen v0.45.3 Cache-Buster, damit iOS/PWA keine gemischten alten/neuen Shell-Dateien mehr verwendet.
- Service-Worker-Cache erneut erhöht.

## Unverändert
- Social-Hub-Daten, Cleanup-Logik und Trading-System bleiben unverändert.

# v0.45.2 — Frischer PWA-Cache statt alter DG-OS-Version

## Behoben
- HTML, JavaScript und CSS werden im Service Worker jetzt network-first geladen.
- Dadurch bleibt die iPhone/PWA-Ansicht nach einem erfolgreichen GitHub-Pages-Deploy nicht mehr unnötig auf einer alten DG-OS-Version hängen.
- Fonts und Bilder bleiben weiterhin cache-first für schnellen Start und Offline-Resilienz.

## Unverändert
- Social Media Hub, Cleanup-Logik und Trading-System wurden nicht verändert.

# v0.45.1 — Social in der Bottom-Navigation

## Verbessert
- Neuer „Social“-Button in der unteren DG-OS-Navigation.
- Ein Tipp auf „Social“ öffnet direkt den Social Media Hub, statt nur zur Social-Karte zu scrollen.
- Navigation bleibt im bestehenden Glass-/Jarvis-Stil und funktioniert auch mobil mit fünf Hauptbereichen.

## Unverändert
- Keine Änderungen an Trading Brain, Market Brain, Trading-Regeln oder Instagram-Cleanup-Logik.

# v0.45.0 — Social Media Hub & Instagram Cleanup\n\n## Neu\n- Neuer Social Media Hub direkt im persönlichen DG-OS-Bereich.\n- Zwei vollständig getrennte Instagram-Profile: Business und Privat.\n- Instagram-Username pro Profil lokal speicherbar, ohne Instagram-Passwort.\n- Import des entpackten Instagram-Datenexports (Followers + Following, JSON oder HTML).\n- Automatischer Vergleich: Following, Followers und Accounts, die nicht zurückfolgen.\n- Whitelist für Accounts, die beim Cleanup immer geschützt bleiben.\n- Smart-Cleanup-Queue: Instagram-Profil öffnen, danach Behalten / Entfernt / Später markieren.\n- Cleanup-Fortschritt und Entscheidungen werden pro Profil lokal im Browser gespeichert.\n- Glassmorphism-Oberfläche passend zum aktuellen DG-OS/Jarvis-Design, inklusive Mobile-Ansicht.\n\n## Datenschutz & Sicherheit\n- Keine Instagram-Zugangsdaten werden abgefragt oder gespeichert.\n- Importierte Follower-/Following-Listen bleiben im Browser-localStorage.\n- Kein automatisiertes Entfolgen und kein Umgehen von Instagram-Schutzmechanismen.\n- Die tatsächliche Unfollow-Aktion erfolgt bewusst manuell auf Instagram.\n\n## Unverändert\n- Keine Änderungen an Trading Brain, Market Brain, Trading-Regeln, LiveUP, Trading Academy oder Prestige.\n\n## Geänderte/Neue Dateien\n- index.html\n- social.css (neu)\n- social.js (neu)\n- sw.js\n- package.json\n- README.md\n- CHANGELOG.md\n\n# v0.44.1 — WHOOP OAuth setup pages

## Neu
- Öffentliche Privacy Policy für DG OS Integrationen.
- Stabile WHOOP OAuth Redirect-Seite unter `/whoop-callback.html`.
- WHOOP Callback speichert keine Tokens im Browser und leitet den einmaligen Autorisierungscode nur an den verbundenen privaten DG-OS-Server weiter.

## Sicherheit
- WHOOP Client Secret bleibt serverseitig.
- Autorisierungscode wird nach dem Laden sofort aus der Browser-History entfernt.
- Ohne verbundenen DG-OS-Server wird keine WHOOP-Verbindung simuliert oder gespeichert.

## Unverändert
- Keine Änderungen an Trading Brain, Market Brain oder Trading-Regeln.

# v0.44.0 — Unified Jarvis Hub

## Neu
- Eine zentrale DG-OS-Hub-Verbindung bündelt die persönlichen Dienste.
- Google Business und Google Privat verwenden je eine gemeinsame OAuth-Freigabe für Gmail + Google Kalender.
- Google-Kalender-Termine werden in der servergehosteten DG-OS-Version direkt im bestehenden Kalender angezeigt.
- Beim Erstellen eines Termins kann zwischen lokal, Business Google und Privat Google gewählt werden.
- Neue Google-Termine werden im primären Kalender des gewählten Kontos gespeichert.
- Hub-Serviceübersicht zeigt Google, Wetter, Telegram sowie die noch nicht eingerichteten WHOOP-/iCloud-Connectoren ehrlich an.
- Neuer `/api/hub/status`-Endpoint für den privaten Verbindungsstatus.
- Neue Calendar-API-Routen für Kalenderliste, Termine lesen und Termine erstellen.
- Railway-Deployment ist mit `npm start`, Node >=22, `railway.json` und Healthcheck vorbereitet.

## Google-Sicherheit
- Gmail und Calendar teilen denselben verschlüsselten serverseitigen Refresh-Token.
- Google-Scopes bleiben auf Gmail Modify, Calendar Events und Calendar List Readonly begrenzt.
- Kein Gmail-Vollzugriff `mail.google.com` und kein voller Calendar-Administrationsscope.
- Bestehende reine Gmail-Tokens werden als "Kalender neu freigeben" erkannt.

## Tests
- Bestehende Gmail-Tests bleiben aktiv.
- Neue Unit-Tests für Google Calendar.
- CI prüft Gmail, Calendar, Server-Dateien und `personal.js` mit Node 22.

## Unverändert
- Keine Änderungen an Trading Brain, Market Brain, Trading-Regeln oder Orderausführung.
- WHOOP und iCloud werden nicht als verbunden dargestellt, solange keine echte Autorisierung existiert.

## Geänderte/Neue Dateien
- index.html, personal.css, personal.js
- server/index.js, server/api.js, server/lib/gmailIntegration.js
- server/lib/googleCalendarIntegration.js, server/lib/googleCalendarIntegration.test.js
- package.json, railway.json, .env.example, sw.js
- docs/GMAIL_INTEGRATION.md, docs/HUB_SETUP.md, README.md, CHANGELOG.md
- .github/workflows/test-gmail.yml

# v0.43.0 — In-App E-Mail-Fenster + DG OS Hub

## Neu
- Business- und Privat-E-Mail öffnen als eigenes Jarvis-Fenster innerhalb von DG OS.
- Auf iPhone ist das Mailfenster vollflächig; auf iPad/Desktop bleibt es als schwebende In-App-Oberfläche.
- Das Mailfenster kann per X oder Escape geschlossen werden und sperrt den Hintergrund während der Nutzung.
- Neuer "DG OS Hub" im persönlichen Assistenten: Server-Adresse eintragen, Verbindung prüfen und als Jarvis-Bridge speichern.
- Von GitHub Pages kann ein gewähltes Postfach direkt an die sichere Server-Version weitergegeben werden, sobald ein Hub verbunden ist.

## Verhalten
- Echte Mailinhalte werden weiterhin nur über die sichere serverseitige Gmail-API geladen.
- Ohne Hub bleibt der direkte Gmail-Fallback verfügbar; Gmail selbst wird nicht per iframe eingebettet.
- Newsletter-Filter und Papierkorb-Verhalten aus v0.42.x bleiben unverändert.

## Unverändert
- Keine Änderungen an Trading Brain, Market Brain oder Trading-Regeln.

## Geänderte Dateien
- index.html, personal.css, personal.js, package.json, sw.js, CHANGELOG.md, docs/GMAIL_INTEGRATION.md

# v0.42.1 — Cleaner disconnected E-Mail state

## Behoben
- Newsletter-Auswahl/Papierkorb wird nicht mehr im normalen Posteingang angezeigt.
- Ohne verbundenen DG OS Server werden Inbox-Filter, Suche und leere Mailflächen nicht mehr als scheinbar aktive Funktionen dargestellt.
- Auf iPhone ist der noch nicht verbundene Zustand deutlich kompakter und verständlicher.
- Wenn noch kein sicherer Server hinterlegt ist, öffnet der primäre Button das gewählte Business- oder Privat-Postfach direkt in Gmail.
- "+ E-Mail" erscheint erst, wenn das jeweilige Gmail-Konto wirklich mit DG OS verbunden ist.

## Unverändert
- Die sichere Gmail-OAuth-/Server-Architektur aus v0.42.0 bleibt unverändert.
- Keine Änderungen an Trading Brain, Market Brain oder Trading-Regeln.

## Geänderte Dateien
- personal.js, personal.css, package.json, sw.js, CHANGELOG.md

# v0.42.0 — Secure Gmail Center

## Neu
- Business- und Privat-Postfach können in der servergehosteten DG-OS-Version direkt innerhalb von DG OS geöffnet werden.
- Inbox, Ungelesen, Suche, Lesen, Schreiben und Antworten über die Gmail API.
- Newsletter-Filter anhand nachvollziehbarer Gmail-/Mailinglisten-Merkmale.
- Mehrfachauswahl für Newsletter; Löschen verschiebt bewusst in den Gmail-Papierkorb.
- DG OS Server kann die persönliche Oberfläche selbst ausliefern, damit Mail-UI und private Gmail-API same-origin laufen.

## Sicherheit
- Google OAuth läuft serverseitig; keine Passwörter, Client Secrets oder OAuth-/Refresh-Tokens im Frontend.
- Refresh-Tokens werden mit AES-256-GCM verschlüsselt gespeichert.
- Mail-Endpunkte verwenden kein öffentliches Wildcard-CORS.
- Signierte HttpOnly-Session; Konto wird nach OAuth gegen die fest definierte Business-/Privat-Adresse geprüft.
- Kein permanentes Gmail-Delete und keine automatische Newsletter-Löschung.
- GitHub Pages bleibt ein sicherer Fallback mit direkten Gmail-Links und zeigt ehrlich, wenn die interne Mailansicht nicht verbunden ist.

## Tests
- Neue Unit-Tests für Newsletter-Klassifikation, Body-Aufbereitung und ausgehende Mail-Erstellung.

## Unverändert
- Keine Änderungen an Trading Brain, Market Brain, Trading-Regeln oder Orderausführung.

## Geänderte Dateien
- index.html, personal.css, personal.js, server/index.js, server/api.js
- server/lib/gmailIntegration.js, server/lib/gmailIntegration.test.js, server/lib/staticApp.js
- .env.example, .gitignore, docs/GMAIL_INTEGRATION.md, README.md
- package.json, sw.js, CHANGELOG.md

# v0.41.0 — Business- und Privat-E-Mail

## Neu
- Eigener E-Mail-Bereich auf der persönlichen DG-OS-Startseite.
- Getrennte Postfach-Karten für Business (`imdanielgomes@gmail.com`) und Privat (`gomesdani1999@gmail.com`).
- Jede Karte öffnet gezielt den passenden Gmail-Posteingang über das bereits angemeldete Google-Konto des Geräts.
- Keine Passwörter, OAuth-Tokens oder E-Mail-Inhalte werden in DG OS gespeichert.

## Klarstellung
- DG OS liest E-Mails in dieser Version noch nicht selbst. Die Karten sind sichere Direktverknüpfungen zu den zwei Gmail-Postfächern.
- Falls das gewählte Google-Konto auf dem Gerät noch nicht angemeldet ist, übernimmt Google die Anmeldung.

## Unverändert
- Keine Änderungen an Trading Brain, Market Brain, Trading-Regeln, Marktdaten oder Telegram-Logik.

## Geänderte Dateien
- index.html, personal.css, sw.js, package.json, CHANGELOG.md.

# v0.40.1 — Responsive personal home polish

## Improved
- iPad widths keep the compact weather, sunrise, sunset and today's appointment summary beside the greeting instead of pushing it into a full-width second row.
- Small tablets and landscape phone widths use a controlled two-row layout, while iPhone portrait keeps the compact stacked layout.
- Mobile backgrounds no longer rely on fixed attachment, reducing Safari scroll/rendering glitches while preserving the glassmorphism look.
- Calendar remains directly below the daily header with less wasted vertical space.

## Unchanged
- No changes to Trading Brain, Market Brain, trading rules, market data, Telegram logic or decision logic.
- Google Calendar, iCloud, Gmail and WHOOP remain clearly marked as not connected.

## Changed files
- personal.css, sw.js, package.json, CHANGELOG.md.

# v0.40.0 — Compact top-right daily summary

## Improved
- Weather, sunrise, sunset and today's appointment count are compactly grouped in the upper-right area.
- Calendar now follows directly after the greeting, so it appears much earlier when DG OS opens.
- The detailed weather cards and large weather heading are removed from the main flow; values remain visible in the compact glass summary.

## Changed files
- index.html, personal.css, sw.js, package.json, CHANGELOG.md.

# v0.39.0 — Glass dashboard and weather

## New
- Open-Meteo weather for Oetwil am See: temperature, feels-like, weather condition, sunrise, sunset and daylight duration.
- Zurich clock, ten-minute refresh, manual retry, response validation and explicit unavailable states.

## Improved
- Frosted-glass panels, atmospheric cyan/violet light, translucent calendar cells and navigation; opaque fallback without backdrop-filter.
- Greeting uses Gomes only.

## Changed files
- index.html, personal.css, personal.js, weather.js, app.js, sw.js, package.json, CHANGELOG.md.

# v0.38.0 — Personal home and device calendar

## New
- Personal greeting and Zurich date; usable day/week/month calendar with local event creation and deletion.
- Local appointments persist on this browser only, with explicit sync and storage-error messages.

## Improved
- Personal home is the entry point; the existing Trading workspace is collapsible.
- Responsive calendar, keyboard-operable controls and appointment dialog.

## Bugfixes
- Service-worker asset paths corrected; updated shell assets replace the previous cache.

## Changed files
- index.html, personal.css, personal.js, app.js, sw.js, manifest.webmanifest, package.json, CHANGELOG.md
- Google/iCloud, WHOOP, weather, Gmail and Telegram calendar ingestion are not connected in this build.

# Changelog

Alle nennenswerten Änderungen an DG OS werden hier dokumentiert.
Format angelehnt an [Keep a Changelog](https://keepachangelog.com/lang/de/),
Versionierung nach [Semantic Versioning](https://semver.org/lang/de/):

- **MAJOR** — große Meilensteine / grundlegende Architekturänderungen
- **MINOR** — neue Module oder größere Funktionen
- **PATCH** — Bugfixes, Optimierungen, kleine Verbesserungen

## [0.37.1] — Aktueller Stand: Uhrzeit + Datum im Header

### Neu
- Oben im Header steht jetzt permanent der **aktuelle Stand** mit Live-Uhrzeit inklusive Sekunden und Datum.
- Anzeige verwendet die lokale Gerätezeit des Nutzers und aktualisiert sich jede Sekunde.
- Auf Mobile wird die Anzeige kompakt, damit Branding und Live-Status weiterhin sauber sichtbar bleiben.
- Der bestehende Ticker nutzt dieselbe lokale 24h-Zeitdarstellung.

### Unverändert
Keine Änderungen an Trading Brain, Market Brain, Session-Zonen, Datenfeeds oder Serverlogik.

### Geänderte Dateien
`index.html`, `app.js`, `wow.css`, `package.json`, `CHANGELOG.md`

---

## [0.37.0] — Wichtigste Session-Zonen: Asia / London / New York

Neue permanente Dashboard-Sektion direkt im oberen Bereich für Daniels wichtigsten Session-Liquidity-Kontext.

### Neu
- Eigene **Wichtigste Session-Zonen**-Sektion für Asia, London und New York.
- Pro Session werden echtes High, Low und Range gezeigt.
- High und Low zeigen den bestehenden Liquidity-Status: OPEN / APPROACHING / TOUCHED / SWEPT.
- Zeigt die aktuelle Preisposition relativ zur Session-Range (IN RANGE / ÜBER HIGH / UNTER LOW).
- Zeigt automatisch, ob High oder Low aktuell die nähere Grenze ist und wie weit der Preis davon entfernt ist.
- Session-Status (Bevorstehend / Aktiv / Geschlossen) bleibt sichtbar.

### Datenlogik
- Mit Always-On Server werden dessen aktuelle Session-Daten, Live-Preis und bestehende Liquidity-Engine verwendet.
- Ohne Server fällt die Sektion sauber auf den bestehenden Fallback-Marktdatenfeed zurück.
- Keine neue Tradingregel, kein neues Scoring und keine automatische Tradeentscheidung.

### Aufgeräumt
- Die ältere doppelte Session-High/Low-Kartenreihe weiter unten wurde entfernt; die Information lebt jetzt in der priorisierten Sektion.

### Geänderte Dateien
`index.html`, `app.js`, `wow.css`, `package.json`, `CHANGELOG.md`

---

## [0.36.3] — Functionality First: Navigation, Server-Verbindung & Selbsttest

Nach dem UI-Polish liegt die Priorität wieder auf Funktion und Zuverlässigkeit.

### Behoben / verbessert
- Bottom Navigation ist nicht mehr dekorativ: Dashboard, Market Plan, Events und Learning springen jetzt zu echten Bereichen.
- Always-On-Server-URL wird robust normalisiert (https:// wird bei Bedarf ergänzt), validiert und kann auch mit Enter verbunden werden.
- Server-Verbindung zeigt während des Verbindungsversuchs einen echten Prüfstatus und liefert ein klares Ergebnis zurück.
- Neuer **Funktionstest** im System-Status prüft den Fallback-Marktdatenfeed, optional den Always-On-Server inkl. /api/health, HTF-Bereitschaft sowie Browser-Unterstützung für Mikrofon/Text-Assistant.
- Keine Änderung an Trading Brain, Market Brain, Regeln, Entry-Logik, Alerts oder Datenberechnung.

### Geänderte Dateien
`index.html`, `app.js`, `package.json`, `CHANGELOG.md`

---

## [0.36.2] — Premium WOW / Clean Mobile Pass

UI-only: Premium-Glass-Polish, kompakterer Assistant, Hero/Header/Bottom-Navigation optisch verfeinert. Keine Trading-/Serverlogik geändert.

---

## [0.36.1] — Cleaner Mobile Dashboard UI

UI-only: Hierarchie, Abstände, Cards und Mobile-Darstellung aufgeräumt. Keine Trading-/Serverlogik geändert.

---

## [0.36.0] — Live Telegram-Push (App zu) + 5M Confirmation + Session-Open-Zonen

Daniels expliziter Wunsch: "ich will das alles auf Telegram bekommen, auch
wenn die App zu ist." Bisher liefen die Live-Events (Sweep, Reaktion,
Confirmation, Entry-Status) nur ins Dashboard bzw. — wenn ein Browser-Tab
offen war — client-seitig an Telegram. Ab jetzt pusht der Server selbst,
unabhängig vom Handy/Browser.

### Neu — Server-seitiger Live-Event-Push
`server/marketState.js` nimmt einen optionalen `onEvent`-Callback entgegen
und feuert ihn für jedes neu klassifizierte Trading Event, direkt an der
Stelle, an der es ohnehin schon erkannt wird (kein zweiter Erkennungsweg).
`server/index.js` verdrahtet das mit dem bestehenden Telegram-Sender —
Session-High/Low-Sweeps, Liquidity Sweep + Reaktion, POI/Zone erreicht,
Confirmation-Fortschritt (15M und neu 5M), Entry-Status-Wechsel
(WATCH/CONFIRMATION/READY), MISSED, Setup ungültig. Neue Datei
`server/lib/telegramEventFormatter.js` formatiert jedes Event in eine
lesbare deutsche Nachricht — reine Präsentation bereits berechneter Fakten,
keine neue Interpretation.

### Neu — DG Confirmation (Kapitel 8): 5M zusätzlich zu 15M
Auf Daniels Wunsch (2026-08-20) läuft ab jetzt eine zweite, parallele
Confirmation-Prüfung auf 5M — als früherer Hinweis, damit er selbst
rechtzeitig reinschauen kann. **15M bleibt allein entscheidend** für
WATCH/CONFIRMATION/READY; 5M-Events sind eigene, klar als "früher Hinweis"
markierte Telegram-Alerts, nie hohe Priorität, nie eine zweite
Entry-Autorität. `rules/strategy.md` Kapitel 8 entsprechend aktualisiert
(Daniels eigene Worte, von ihm bestätigt). Server holt jetzt 8 statt 7
Timeframes (neu: 5M, `server/lib/timeframes.js`).

### Neu — Session-Open Zonen-Update
Bei Asia-/London-/NY-Open schickt der Server automatisch eine Buy/Sell-
Zonen-Übersicht (`MB.buildSessionOpenZonesMessage()`) — Format an Daniels
eigenem Vorbild orientiert, aber ausschließlich mit DG OS' echten Feldern
(POI-Typ/Timeframe/Quality-Confluence/Ziel), kein SMT oder anderes
undefiniertes Kriterium. Höchstens einmal pro Session pro Tag (neue Datei
`server/lib/sessionOpenStore.js`, `MB.nextSessionOpenToSend()`).

### Bugfix
`server/lib/candleRefreshScheduler.js` kannte 5M noch nicht ("No boundary
rule for timeframe: 5min") — eigener Boundary-Fall ergänzt, exakt nach dem
15M-Muster.

### Getestet
25 neue Assertions (5M-Confirmation-Parametrisierung, Session-Open-Logik,
Telegram-Formatierung, 5M-Event-Diff unabhängig von 15M) + volle
End-to-End-Regression von `server/index.js` gegen Mock-TwelveData (jetzt
8/8 Timeframes) + bestehende 92 (marketBrain) + 14 (Finnhub) Tests weiterhin
grün.

### Geänderte Dateien
`marketBrain.js`, `events.js`, `server/marketState.js`, `server/index.js`,
`server/lib/timeframes.js`, `server/lib/candleRefreshScheduler.js`,
`server/lib/telegramEventFormatter.js` (neu), `server/lib/sessionOpenStore.js` (neu),
`rules/strategy.md`, `package.json`, `CHANGELOG.md`

---

## [0.35.0] — DG News (Kapitel 14): Finnhub-Anbindung

Erste echte Datenquelle für Kapitel 14. Bisher war `newsStatus` immer der
feste String `DATA_SOURCE_NOT_CONNECTED` — jetzt kann DG OS optional einen
echten Wirtschaftskalender laden, sobald ein `FINNHUB_API_KEY` gesetzt ist.
Kostenlose Finnhub-Stufe, Daniels ausdrückliche Wahl ("machen wir erstmal
das kostenlose"). Ohne Key läuft alles exakt wie vorher — ehrlicher
Fallback, keine erfundenen News.

**Weiterhin absolut:** News bleibt reiner Kontext, nie eine automatische
Trade-Richtung (Kapitel 14) — der Events-Array fließt an keiner Stelle in
Bias-Voting oder Entry-Logik ein, nur in Report/Briefing/Chat-Anzeige.

### Neu (`server/lib/finnhubClient.js`)
- Schlanker REST-Client für Finnhubs `/calendar/economic` — nur
  High-Impact-Events, standardmäßig auf US gefiltert (optional), sortiert
  chronologisch. Kein Key gesetzt → leeres Array, nie ein Fehler.

### Geändert (`marketBrain.js`)
- `computeNewsContext(newsEvents)` ersetzt die feste `NEWS_STATUS`-Konstante
  durch eine echte Auswertung: `CONNECTED` sobald echte Events vorliegen,
  sonst weiterhin ehrlich `DATA_SOURCE_NOT_CONNECTED`.
- `answerNewsQuestion`, `generateMarketReport`, `computeTradingBrainV1`
  geben bei `CONNECTED` die realen bevorstehenden High-Impact-Events aus
  (inkl. des Kapitel-14-Hinweises "News ≠ automatische Trade-Richtung");
  ohne Anbindung exakt wie vorher.

### Geändert (`server/marketState.js`, `server/index.js`)
- `MarketState` nimmt optional `newsApiKey`/`newsBaseUrl` entgegen, neue
  Methode `refreshNews()`. `getHealth()` meldet zusätzlich
  `newsConfigured`/`newsStatus`/`lastNewsError`/`lastNewsUpdateAt`.
- Server lädt News einmal beim Start (falls Key gesetzt) und danach alle
  30 Minuten (`newsInterval`, sauber gestoppt in `shutdown()`) — ein
  Wirtschaftskalender braucht keine WebSocket-Frische.
- `FINNHUB_API_KEY` wird wie `TWELVEDATA_API_KEY`/`TELEGRAM_BOT_TOKEN`
  direkt als Railway-Variable gesetzt, nie über den Code oder Chat.

### Getestet
Unit-Tests (`normalizeImpact`, `fetchEconomicCalendar` gegen einen lokalen
Mock-Finnhub-Server, 14 Assertions) + 8 neue `computeNewsContext`/
`answerNewsQuestion`-Assertions in der Haupt-Suite (92/92 bestanden) +
volle End-to-End-Regression von `server/index.js` gegen Mock-TwelveData
(alle Checks bestanden, Verhalten ohne `FINNHUB_API_KEY` unverändert).
**Ehrlich offene Lücke:** Feldnamen/Response-Form von Finnhubs echter API
sind aus Dokumentation übernommen, noch nicht gegen einen echten Key
verifiziert — sollte nach dem ersten echten Aufruf kurz gegengecheckt
werden.

### Geänderte Dateien
`marketBrain.js`, `server/marketState.js`, `server/index.js`,
`server/lib/finnhubClient.js` (neu), `package.json`, `CHANGELOG.md`

---

## [0.34.0] — DG OS Assistant ganz oben + Stimmenauswahl

Direktes Feedback nach dem ersten Live-Test: Jarvis soll das Erste sein,
was man sieht — sprechen können, bevor die Zahlen kommen.

### Geändert (`index.html`)
- Reihenfolge der Dashboard-Karten neu: **DG OS Assistant → Begrüßung →
  System Status → Rest** (vorher: System Status → Begrüßung → Assistant).
  Reine Reihenfolgeänderung, keine Karte entfernt/verändert.

### Neu (`app.js`, `index.html`, `styles.css`)
- Stimmenauswahl für die Vorlese-Funktion: `<select>` mit allen vom
  Browser installierten Stimmen (Deutsch zuerst sortiert), Auswahl in
  `localStorage` gespeichert. Browser laden ihre Stimmenliste asynchron
  (`voiceschanged`-Event) — wird korrekt nachgeladen, sobald verfügbar.

### Getestet
Playwright: Kartenreihenfolge korrekt, Stimmenauswahl-Logik lädt/speichert
ohne Fehler (tatsächliche Stimmenliste hängt vom Gerät/Browser ab — in der
Test-Umgebung ohne Audio-Subsystem naturgemäß leer, Populate-Logik selbst
verifiziert fehlerfrei).

### Geänderte Dateien
`app.js`, `index.html`, `styles.css`, `package.json`, `CHANGELOG.md`

---

## [0.33.3] — DG OS Assistant: Gesprächsverlauf bleibt erhalten

Kleine Politur am Jarvis-Dashboard: der Chat-Verlauf ging bisher bei jedem
Neuladen der Seite verloren. Jetzt in `localStorage` persistiert (max. 50
Nachrichten, älteste fällt zuerst raus), wird beim nächsten Öffnen wieder
angezeigt. Neuer "Verlauf löschen"-Link, erscheint nur wenn tatsächlich
ein Verlauf vorhanden ist.

### Getestet
Playwright: eine gestellte Frage übersteht einen Seiten-Reload, "Verlauf
löschen" leert sowohl Anzeige als auch `localStorage` und blendet sich
danach selbst wieder aus.

### Geänderte Dateien
`app.js`, `index.html`, `styles.css`, `package.json`, `CHANGELOG.md`

---

## [0.33.2] — Mobile: horizontales Scrollen/Wackeln behoben

Beim Mobile-Check des neuen DG OS Assistant (der wahrscheinlichste
Nutzungsort für "ich steh auf und sage Hey Gomez" ist das Handy) ein
echtes, vorbestehendes Layout-Problem gefunden: die ganze Seite ließ sich
auf schmalen Bildschirmen ein Stück nach rechts wegwischen/scrollen
(Ticker-Leiste ohne feste Breite ließ den gesamten Body etwas breiter
werden als der Viewport). Betraf die gesamte App, nicht nur die neue
Assistant-Karte.

### Behoben (`styles.css`)
- `.ticker-inner` bekommt jetzt explizit `width:100%` (statt nur
  `max-width`), damit der Flex-Container sich nicht an seinem eigenen
  nicht umbrechenden Inhalt aufbläht.
- `html`/`body` zusätzlich mit `overflow-x:hidden` abgesichert — die App
  ist eine Single-Page-Oberfläche, seitliches Scrollen war nie gewollt.

Restliche Pixel-Differenz bei einzelnen Karten (Grid-Sizing-Detail,
vorbestehend, nicht durch heutige Arbeit verursacht) bleibt als bekannte
kleine Kosmetik-Unschärfe — das eigentliche Problem (Seite lässt sich
wegwischen) ist behoben und verifiziert.

### Getestet
Playwright: `window.scrollX` bleibt nach einem Scroll-Versuch bei 0,
`document.documentElement.scrollWidth` entspricht wieder der Viewport-
Breite. Alle bestehenden Assistant-/Wake-Word-/Event-Tests weiterhin grün.

### Geänderte Dateien
`styles.css`, `package.json`, `CHANGELOG.md`

---

## [0.33.1] — Live-Ereignisse jetzt auch im Dashboard, nicht nur Telegram

Daniels explizite Prioritäts-Klarstellung: "Hauptding ist das Dashboard
Jarvis-System, Telegram nur Hintergrund für wichtige Ereignisse." Bisher
lief `pollAndSendEventAlerts()` komplett leer, wenn kein Telegram-Token
konfiguriert war — das Dashboard selbst bekam nie ein Live-Ereignis zu
sehen. Jetzt zwei unabhängige Kanäle für dieselben echten Ereignisse:

### Geändert (`app.js`)
- Neue Ereignisse (Liquidity Swept/Reaction/Approaching, Confirmation,
  BUY_READY/SELL_READY etc., je nach aktivierten Alert-Kategorien)
  erscheinen jetzt immer im DG OS Assistant Log und werden — sofern
  "Antwort vorlesen" aktiv ist — automatisch vorgelesen, komplett ohne
  Telegram-Konfiguration.
- Telegram-Versand bleibt ein zusätzlicher, optionaler zweiter Kanal
  (nur wenn Token+Chat-ID gesetzt sind) — beide teilen sich dieselbe
  Dedupe-Logik (localStorage), ein Ereignis wird nie doppelt zugestellt.

### Getestet
Playwright: ein gemocktes Live-Ereignis erscheint im Assistant-Log auch
ganz ohne konfiguriertes Telegram; ein zweiter Poll desselben Ereignisses
(gleicher dedupeKey+Zeitstempel) erzeugt keinen doppelten Log-Eintrag.

### Geänderte Dateien
`app.js`, `index.html`, `package.json`, `CHANGELOG.md`

---

## [0.33.0] — DG OS Assistant: Dauer-Zuhören ("Hey Gomez", hands-free)

Direkte Umsetzung von Daniels beschriebenem Ablauf: "ich steh auf und
sage: Hey Gomez, wie ist der heutige Tag?" — ohne eine Taste zu drücken.
Opt-in-Checkbox "Dauer-Zuhören" im DG OS Assistant.

### Neu (`app.js`, `index.html`)
- `extractQuestionAfterWakeWord()`: erkennt das Wort "Gomez" in einem
  laufend erkannten Sprachstrom und extrahiert alles danach als Frage
  ("Hey Gomez, wie sieht der Markt aus?" → "wie sieht der Markt aus?").
  Ohne das Wake-Word wird der Satz ignoriert — DG OS Assistant reagiert
  nie auf zufälliges Hintergrundgespräch. Eine reine "Gomez"-Aussage ohne
  weiteren Text fragt trotzdem etwas (fällt auf den vollen Transkript-Text
  zurück) statt gar nicht zu reagieren.
- Kontinuierliche `SpeechRecognition` mit automatischem Neustart (die
  meisten Browser stoppen `continuous:true` nach kurzer Stille) — pausiert
  sauber während DG OS selbst spricht, damit der Assistant sich nicht
  selbst als neue Anfrage hört (klassische Feedback-Loop-Falle bei
  Sprachassistenten).
- Fail-safe bei verweigerter Mikrofon-Berechtigung: Dauer-Zuhören schaltet
  sich selbst ab, Status-Text erklärt warum, manuelle Mikrofon-Taste bleibt
  nutzbar (ein beim Debuggen gefundener Bug — die Taste blieb vorher
  dauerhaft deaktiviert, jetzt korrekt gefixt).

### Getestet
Playwright: alle Wake-Word-Extraktionsfälle korrekt (mit/ohne Satzzeichen,
alleinstehendes "Gomez", kein Wake-Word im Satz, leere/null Eingabe),
Mikrofon-Taste wird bei aktivem Dauer-Zuhören korrekt deaktiviert und bei
verweigerter Berechtigung wieder korrekt freigegeben.

### Geänderte Dateien
`app.js`, `index.html`, `package.json`, `CHANGELOG.md`

---

## [0.32.1] — DG OS Assistant: Bias- und Risiko-Fragen

Erweitert den in v0.32.0 gebauten Jarvis-Assistenten (Dashboard = Hauptding,
Telegram nur Hintergrund-Push, laut Daniels expliziter Priorität) um zwei
weitere direkt beantwortbare Fragetypen — Teil der "wie ich analysiere"-
Anforderung, die vorher nur über das volle Briefing erreichbar war.

### Neu (`marketBrain.js`)
- `buildBiasSection()`: Macro-/Trading-Bias direkt abfragbar ("was ist der
  Bias?", "wie ist der Trend?").
- `buildRiskSection()`: Invalidation/SL, R:R pro Target, Position Size
  (immer `MANUAL`) direkt abfragbar ("wie ist mein Risiko?", "R:R?").
- Beide über `answerMarketQuestion()` erreichbar — Dashboard-Jarvis und
  Telegram-Chat nutzen automatisch dieselbe erweiterte Logik.

### Getestet
85 Tests in `test_dg_rules_v1.js` (2 neu), voller End-to-End-Servertest
weiterhin grün.

### Geänderte Dateien
`marketBrain.js`, `package.json`, `CHANGELOG.md`

---

## [0.32.0] — DG OS Assistant: Jarvis-Sprachinterface im Dashboard

Korrektur nach Daniels Rückmeldung: nicht Telegram-Chat, sondern ein
echtes Sprach-/Text-Interface direkt im Dashboard ("Hey Gomez, wie ist
der heutige Tag?"). Neue Karte "DG OS Assistant" — Mikrofon-Button oder
Texteingabe, Antwort erscheint im Log und wird optional vorgelesen.

### Neu (`app.js`, `index.html`, `styles.css`)
- Browser-natives Web Speech API (`SpeechRecognition` für Spracheingabe,
  `SpeechSynthesis` für Vorlesen) — kein Server-Roundtrip, keine Secrets,
  funktioniert sofort nach Deploy. Fällt ehrlich auf reine Text-Eingabe
  zurück, wenn der Browser keine Spracherkennung unterstützt (v.a.
  Safari/iOS) statt eine kaputte Mikrofon-Taste zu zeigen.
- Jede Antwort läuft durch dieselbe `answerMarketQuestion()`
  (`marketBrain.js`, bereits in v0.31.0 für den Telegram-Chat gebaut) —
  eine Wahrheitsquelle für beide Oberflächen, kein LLM-Call, keine
  erfundene Markteinschätzung. Ohne verbundenen Always-On Server
  antwortet der Assistant ehrlich statt zu raten.
- Jarvis-optisch ins bestehende dunkle HUD-Theme eingepasst (pulsierender
  Mikrofon-Button während der Aufnahme, Chat-Log im Karten-Stil).

### Getestet
Playwright-End-to-End-Test: Texteingabe → echte `answerMarketQuestion()`-
Antwort im Log, Eingabefeld wird geleert, kein Konsolenfehler. Die
zugrunde liegende Antwortlogik ist bereits über `test_dg_rules_v1.js`
(77 Tests) abgedeckt — hier neu nur die DOM-Verkabelung geprüft.

### Geänderte Dateien
`app.js`, `index.html`, `styles.css`, `package.json`, `CHANGELOG.md`

---

## [0.31.1] — Proaktives Morgen-Briefing

Ergänzt v0.31.0's reaktiven DG OS Chat um eine proaktive Variante von
Daniels "ich will einfach immer up to date werden" — DG OS schickt
täglich von selbst ein echtes Briefing, ohne dass er fragen muss.

### Neu
- `shouldSendScheduledBriefing()` (`marketBrain.js`): reine Entscheidungs-
  funktion (Europe/Zurich-Zeit), feuert einmal pro Kalendertag ab der
  konfigurierten Uhrzeit — holt eine verpasste Sendezeit (Redeploy/Ausfall)
  am selben Tag nach, sendet aber nie doppelt.
- `server/lib/scheduledBriefingStore.js`: persistiert das letzte Sende-
  Datum, gleiches Muster wie `tradingBrainStore.js`.
- `server/index.js`: 60s-Check, sendet über `generateDGBriefing()` +
  den bestehenden `sendTelegramMessage()`. Komplett aus (kein
  ungefragtes Verhalten), solange `TELEGRAM_MORNING_BRIEFING_TIME` nicht
  gesetzt ist — ehrliches Opt-in, kein Default-An.

### Getestet
83 Tests in `test_dg_rules_v1.js` (6 neu: Zeitfenster-Logik, Tages-Reset,
Opt-in-Verhalten), voller End-to-End-Servertest weiterhin grün.

### Geänderte/neue Dateien
`marketBrain.js`, `server/index.js`, `server/lib/scheduledBriefingStore.js`
(neu), `.gitignore`, `README.md`, `package.json`, `CHANGELOG.md`

---

## [0.31.0] — DG OS Chat: Konversationelle Telegram-Anbindung

Auf Daniels Vision ("ich steh auf und sage: Gomez, wie sieht der aktuelle
Markt aus im Gold?"): ein erster echter Konversations-Layer. Daniel schreibt
dem Telegram-Bot eine Frage, DG OS antwortet mit real berechneten Daten aus
dem DG Trading Brain V1 — kein LLM-Call, keine erfundene Markteinschätzung,
exakt dieselbe Ehrlichkeits-Regel wie überall sonst im System. Push-Alerts
(bestehender Mechanismus) bleiben unverändert zusätzlich bestehen.

### Neu: `answerMarketQuestion()` (`marketBrain.js`)
- Deterministisches Keyword-Routing (kein LLM) auf real bereits vorhandene
  Report-Sektionen: Liquidity, POIs/FVG/Order Blocks, Targets, Entry-
  Status/Signal, News/Fundamental (ehrlich `DATA_SOURCE_NOT_CONNECTED`,
  Kapitel 14 — keine erfundene Einschätzung zur Weltlage), Fallback auf
  das volle Briefing bei unerkannter Frage — nie stille Nicht-Antwort.
- `generateDGBriefing()` intern in wiederverwendbare Sektionen zerlegt
  (`buildLiquiditySection`, `buildRecentEventsSection`, `buildPOISection`,
  `buildTargetsSection`, `buildStatusSection`) — eine Wahrheitsquelle pro
  Sektion für Briefing UND Chat, keine Duplikation.

### Neu: Telegram-Webhook (`server/lib/telegramAssistant.js`, `server/api.js`)
- `POST /api/telegram/webhook` — empfängt eingehende Telegram-Nachrichten,
  antwortet über `answerMarketQuestion()` gegen den echten, aktuellen
  Trading-Brain-Snapshot.
- **Datenschutz: fail closed, nicht fail open.** Ohne konfigurierte
  `TELEGRAM_CHAT_ID` antwortet der Bot niemandem — echte Marktdaten gehen
  nie an einen fremden Chat, der den Bot zufällig findet. Optionaler
  `TELEGRAM_WEBHOOK_SECRET`-Header-Check gegen gefälschte Aufrufe.
- Antwortet Telegram immer mit 200 (auch bei kaputtem Body/Sende-Fehler) —
  Telegram würde eine Nicht-200-Antwort sonst endlos wiederholt zustellen.
- `scripts/setTelegramWebhook.js` — einmaliges Setup-Skript, das Telegram
  die Server-URL mitteilt (README dokumentiert die genauen Schritte).

### Bewusst NICHT gebaut (siehe Ansage an Daniel)
- **Fundamentale/News-Analyse**: braucht eine echte, ggf. kostenpflichtige
  News-/Wirtschaftskalender-Quelle — Daniels Entscheidung, nicht heute
  Nacht autonom festgelegt. Bleibt ehrlich `DATA_SOURCE_NOT_CONNECTED`.
- **Automatisierte Order-Ausführung**: laut Daniel selbst "nur für die
  Zukunft gedacht" — bleibt komplett außen vor, passt zur permanenten
  Regel, dass DG OS nie selbst Trades platziert.

### Getestet
77 Tests in `test_dg_rules_v1.js` (8 neu: Chat-Intent-Routing, ehrliche
Nicht-Antworten), 12 neue Tests in `test_telegram_chat.js` (Privacy-
Fail-Closed, Chat-ID-Filter, Non-Text-Updates, HTTP-Route inkl. Secret-
Header und kaputtem JSON-Body), voller End-to-End-Servertest weiterhin
grün.

### Geänderte/neue Dateien
`marketBrain.js`, `server/api.js`, `server/index.js`,
`server/lib/telegramAssistant.js` (neu), `scripts/setTelegramWebhook.js`
(neu), `README.md`, `package.json`, `CHANGELOG.md`

---

## [0.30.0] — V1 Prioritäten: Liquidity → Sweep → Reaction → FVG/OB → Meldung

Auf Daniels expliziten Auftrag "DG OS – V1 PRIORITÄTEN VEREINFACHEN":
Premium/Discount, komplexes Bias-Scoring und feine POI-Rankings haben keine
Priorität mehr. Höchste Priorität ist jetzt: relevante Liquidity sauber
erkennen → Sweep erkennen → Reaktion danach erkennen → relevante FVGs/Order
Blocks im Kontext zeigen → klar melden. Bestehende Architektur nicht
umgebaut — Priorisierung/Filterung angepasst plus zwei neue, kleine
Zustands-Bausteine (Liquidity Memory, Liquidity-Events), nach demselben
Muster wie das bestehende Active Setup Model.

### DG Liquidity — V1-Prioritätsfilter (`marketBrain.js`)
- `isV1PrimaryLiquidity()`: nur noch Previous/aktuelles Daily High/Low,
  relevante externe Daily/4H Swings und die drei Session-Levels
  (Asia/London/New York High/Low) zählen als primäre Liquidity. Weekly/
  Monthly-Level und H1-Swings bleiben Bias-Kontext, sind aber nie mehr
  Haupt-Liquidity/-Target/-Sweep-Support in V1.
- Neuer Status `APPROACHING` zwischen `OPEN` und `TOUCHED`
  (`LIQUIDITY_APPROACH_PERCENT`), Anzeige-Vokabular jetzt Daniels eigenes:
  OPEN/APPROACHING/TOUCHED/SWEPT.

### Liquidity Memory — Sweep-Persistenz + Reaktionserkennung
- `enrichLiquidityWithMemory()`: ein Sweep wird nur einmal als neu gemeldet
  ("nicht immer wieder als neu melden") — der Status bleibt SWEPT (sticky),
  auch wenn der Preis kurz zurück in die Zone läuft; `sweptAt` wird beim
  ersten echten Beobachtungszeitpunkt gesetzt und danach nie überschrieben.
  Eine neue Periode (z.B. der nächste Handelstag) startet mit einer sauberen
  Weste, keine Vererbung alter Sweeps.
- `detectLiquidityReaction()`: prüft nach jedem relevanten Sweep exakt
  Daniels fünf Kriterien — Rejection, Engulfing, Displacement, BOS/CHOCH,
  neue FVG — auf H1 und liefert `REACTED` oder `NO_REACTION_YET`.
- Zustand wird wie das Active Setup Model serverseitig persistiert
  (`server/marketState.js`, gleiche `tradingBrainState.json`), übersteht
  also einen Railway-Neustart.

### DG Entry (Kapitel 9) — Bias ist Context, kein Gatekeeper mehr
- `computeEntryDecision()` blockiert bei NEUTRAL_MIXED Bias nicht mehr
  automatisch auf WAIT. Liegt in einer der beiden Richtungen ein echter
  Liquidity Sweep + relevanter POI + Reaktion vor, kann WATCH_BUY/
  WATCH_SELL (bis hin zu READY) trotzdem entstehen — beide Richtungen
  werden rein faktenbasiert geprüft, die weiter fortgeschrittene gewinnt.
  MISSED-Erkennung (Kapitel 12) läuft jetzt unabhängig von der aktuellen
  Bias-Richtung.
- `liquiditySweepSupport()`/`computeTargets()`: nur noch primäre Liquidity
  zählt als Sweep-Support bzw. Liquidity-Target; bereits TOUCHED/SWEPT
  Level werden nie erneut als frisches Target behandelt.

### Briefing/Report V1 (`generateDGBriefing`, `generateMarketReport`)
- Neues Format exakt nach Daniels Vorgabe: STATUS / LIQUIDITY (Oben/Unten,
  Status + Swept-At + Reaction pro Level) / RECENT EVENTS (aus echten
  Sweep-/Reaction-Zeitstempeln, keine erfundene Reihenfolge) / RELEVANT
  POIs (Bullish/Bearish) / WAITING FOR.
- FVG/Order-Block-Auswahl im Report jetzt auf Daily/4H/1H begrenzt, frisch,
  mit Priorität für bereits reagierte Zonen und Nähe zum Preis — nicht mehr
  hunderte alte Zonen aller Timeframes.

### Alerts (`events.js`, `app.js`, `index.html`)
- Neue Event-Typen `LIQUIDITY_APPROACHING`, `LIQUIDITY_SWEPT`,
  `LIQUIDITY_REACTED` (source `tradingBrainV1`, eigene Dedupe-Keys/Cooldown,
  nur für primäre Liquidity).
- Alert-Kategorien in der Telegram-Karte neu priorisiert und umbenannt:
  Liquidity (Approaching/Swept/Reaction/POI/Target) jetzt standardmäßig an,
  ebenso Confirmation — passend zu Daniels Prioritätenliste 1–6.

### Getestet
69 Unit-Tests in `test_dg_rules_v1.js` (22 neu: Liquidity-Status/Prioritäts-
filter/Memory/Reaction, Bias-als-Context, SELL_READY-Kette), 23 in
`test_alert_engine.js` (7 neu: Liquidity-Events), vollständiger End-to-End-
Servertest (`test_trading_brain.js`) und Sweep-Reversal-Regressionstest
weiterhin grün. Playwright-Smoke-Test ohne Konsolenfehler.

### Geänderte Dateien
`marketBrain.js`, `events.js`, `server/marketState.js`, `app.js`,
`index.html`, `styles.css`, `package.json`, `CHANGELOG.md`

---

## [0.29.1] — Testabdeckung für alle 8 Kapitel-15-Beispiele komplettiert

Checkpoint 6 der Nacht-Session. Audit der Unit-Tests gegen Daniels eigene
Kapitel-15-Beispiele (`rules/strategy.md`) ergab: 4 von 8 Beispielen hatten
noch keinen expliziten Test (Beispiel 1/2 Valid Buy/Sell, Beispiel 5
Counter-POI as Target, Beispiel 8 No Trade). Beispiel 1 (Valid Buy, volle
BUY_READY-Kette) war bereits abgedeckt, aber ohne explizite Referenz.

### Neu (Tests, nicht Teil des Repos — siehe scratchpad)
- Beispiel 2 (Valid Sell): volle SELL_READY-Kette, symmetrisch zum
  bestehenden BUY_READY-Test — Stop Loss oberhalb des geswepten Levels,
  Entry Zone aus der bestätigenden FVG.
- Beispiel 5 (Counter-POI as Target): bestätigt, dass ein gegenläufiger
  POI zwischen Preis und einem weiter entfernten Liquidity-Level als Target
  berücksichtigt wird (nicht ignoriert) und `hasCounterPOIInPath()` korrekt
  erkennt, wann ein Counter-POI im Pfad liegt (Grundlage für die Prioritäts-
  Reduktion in `computeTargets()`).
- Beispiel 8 (No Trade): mehrere kleine/niedrigqualitative POIs plus
  vorhandener Liquidity Sweep führen weiterhin zu WAIT, nie zu einer
  erzwungenen Trade-Idee.

Kein Code in `marketBrain.js`/`events.js`/`server/` geändert — reiner
Testabdeckungs-Checkpoint, alle 45 Tests (vorher 37) grün.

### Geänderte Dateien
`package.json`, `CHANGELOG.md`

---

## [0.29.0] — Dashboard-Ehrlichkeits-Audit (Phase 4 Nacharbeit)

Checkpoint 5 der Nacht-Session — Fortsetzung nach "AUTONOME NIGHT BUILD".
Gezielter Audit aller Karten auf erfundene/statische Werte, wie in Daniels
"keine erfundene Prozentzahl"-Vorgabe für Phase 4 gefordert.

### Gefunden & behoben (`index.html`, `app.js`)
- Der DG-Confidence-Ring im Hero-Bereich hatte einen fest einprogrammierten
  Startwert `54%` in der HTML-Datei (Rückstand aus der Alpha-Simulation).
  Standard jetzt `—`, keine erfundene Zahl mehr vor der ersten Berechnung.
- **Echter Bug:** Die Alpha-Simulation (`render()`) und die reale Hero-Anzeige
  (`renderHeroAction()`) teilen sich dieselben DOM-Elemente (`#action`,
  `#confidence`, `#tradeType`, `#decisionReason`). Ein Klick auf einen
  Alpha-Simulation-Button überschrieb bisher — auch bei aktiv verbundenem
  Always-On Server — kurzzeitig (bis zu 3s, bis zum nächsten Poll) die echten
  Werte mit simulierten Zahlen, während das Badge weiterhin "LIVE" zeigte.
  Fix: nach jedem Simulation-Klick wird sofort `renderHeroAction()` mit dem
  echten (oder `null`, wenn nicht verbunden) Zustand erneut aufgerufen, sodass
  nie fingierte Werte unter einem "LIVE"-Badge sichtbar sind.
- Vier Legacy-Karten ("Market Plan", "Asia Session", "Liquidity",
  "Confirmation") zeigten Alpha-Simulation-Werte völlig unbeschriftet, sahen
  also wie echte Module aus. Jetzt alle mit dem gleichen `TEST`-Badge markiert
  wie die "Alpha Simulation"-Karte selbst.
- Die "Market Plan"-Karte enthielt außerdem zwei komplett tote, nie von JS
  aktualisierte Felder (`HTF Plan: Bullish`, `Primary Target: Daily Buyside`)
  — fest verdrahtete Fantasiewerte ohne jede Datenquelle. Entfernt.
- Die zwei statischen "Ja"/"H1 OB + M5 FVG"-Checks in der Liquidity-Karte
  (Teil von `computeDecision()`s Platzhalter-Kriterien) sind jetzt explizit
  als "(simuliert)" gekennzeichnet.
- System-Status-Karte und die separate "DG Confidence Engine"-Karte geprüft:
  beide zeigten bereits ehrliche `—`/"Noch keine Daten"-Fallbacks, keine
  Änderung nötig.

### Getestet
`test_dg_rules_v1.js` (37/37 grün, unverändert — reine Logik, nicht
betroffen), Duplicate-ID-Check auf `index.html`, Playwright-Check bestätigt:
(a) unverbunden → Simulation läuft frei unter "SIMULATION"-Badge, (b) mit
simuliertem `marketServerReachable=true`+`tradingBrainState` → Klick auf
Alpha-Simulation-Button ändert die Hero-Anzeige nicht mehr, echte Werte
bleiben unter "LIVE"-Badge sichtbar.

### Geänderte Dateien
`index.html`, `app.js`, `package.json`, `CHANGELOG.md`

---

## [0.28.0] — MISSED/NO_ENTRY Status (Kapitel 12)

Checkpoint 4 der Nacht-Session — schließt die im letzten Abschlussbericht
explizit genannte Lücke.

### Neu (`marketBrain.js`, `events.js`, `server/marketState.js`)
- `computeEntryDecision()` bekommt einen optionalen 5. Parameter `priorSetupContext` (das vom Server persistierte Active Setup) — die einzige Möglichkeit, MISSED überhaupt zu erkennen, da die Funktion sonst zustandslos ist. Ohne diesen Parameter (Browser, Tests) kann MISSED nie auftreten — ehrliche Konsequenz fehlender Historie, kein Bug.
- `detectMissedMove()`: MISSED feuert nur, wenn ein Setup bereits mindestens BUY_CONFIRMATION/SELL_CONFIRMATION/BUY_READY/SELL_READY erreicht hatte UND der Preis sich seitdem um eine volle Zonenhöhe vom verpassten POI wegbewegt hat, ohne dass ein neuer Kandidat existiert — mechanische, offengelegte Distanzregel (dokumentiert als eigene V1-Entscheidung, keine Daniel-Zahl), passend zu Kapitel 12: "Markt ist ohne sinnvollen Entry gelaufen."
- `server/marketState.js` reicht das vorherige Active Setup jetzt bei jeder Neuberechnung durch; `events.js` feuert ein neues `MISSED`-Event bei diesem Übergang (nie durch das Cooldown-Fenster unterdrückt, da inhärent einmalig — `buildActiveSetup()` räumt den Zustand danach automatisch ab).
- Dashboard/Telegram: `MISSED` in allen Status-Label-Zuordnungen (Hero-Karte, Briefing-Headline, Alert-Kategorien) ergänzt.

### Getestet
7 neue Unit-Tests (MISSED-Erkennung, Abstandsgrenze, zustandslose Aufrufer bekommen nie MISSED, ein reines WATCH qualifiziert nicht, Event-Emission, Active-Setup-Clearing) — alle grün. Bestehende Regressionstests unverändert grün.

### Geänderte Dateien
`marketBrain.js`, `events.js`, `server/marketState.js`, `app.js`, `index.html`, `package.json`, `CHANGELOG.md`

---

## [0.27.0] — Echte Event-basierte Telegram-Alerts + Alert-Einstellungen

Checkpoint 3 der Nacht-Session. DG OS meldet jetzt wichtige Veränderungen
selbstständig an Telegram — zentral für Daniels Vision ("informiere mich,
auch wenn ich nicht am Chart bin").

### Neu (`app.js`, `index.html`)
- Live-Alerts-Sektion in der Telegram-Karte: 5 Kategorie-Checkboxen (BUY/SELL READY, Confirmation, WATCH BUY/SELL, POI-Nähe/Target erreicht, System-/Datenprobleme), Zustand pro Checkbox in `localStorage` persistiert. Default konservativ (nur READY + System aktiv), wie von Daniel explizit gefordert.
- `pollAndSendEventAlerts()`: läuft im bestehenden Poll-Takt (`pollMarketServer()`), holt `/api/events/XAUUSD`, filtert auf `source:'tradingBrainV1'` + aktivierte Kategorien, sendet neue (noch nicht gesehene) Events als kurze Telegram-Nachricht. Eigenständiger Mechanismus, komplett getrennt vom Alpha-Simulation-Auto-Send.
- Client-seitiges Dedup (`localStorage`, gedeckelt auf 300 Einträge) zusätzlich zum bereits serverseitig gedeckelten Cooldown (v0.26.0) — übersteht auch einen Seiten-Reload ohne Doppel-Alerts.

### Getestet
Dashboard gegen echten Server per Playwright geprüft — Checkboxen zeigen korrekte konservative Defaults, keine JS-Fehler. Bestehende Regressionstests weiterhin grün.

### Geänderte Dateien
`app.js`, `index.html`, `package.json`, `CHANGELOG.md`

---

## [0.26.0] — Event/Alert Engine V1 + Active Setup Model (Market Memory)

Checkpoint 2 der Nacht-Session. DG Trading Brain V1 wird jetzt auf jeder
Brain-Änderung neu berechnet (nicht mehr nur bei API-Anfragen), gegen den
vorherigen Zustand gediffed und persistiert — DG OS "vergisst" ein
laufendes Setup nicht mehr bei einem Railway-Restart.

### Neu
- `server/lib/tradingBrainStore.js`: persistiert Entry Status + Active Setup nach `state/tradingBrainState.json` auf dem bestehenden Railway Volume (nicht git-getrackt, wie `data/`).
- `events.js`: `classifyTradingBrainEvents()` + `buildActiveSetup()` — neue, vom Legacy-Event-Pipeline getrennte Diff-Logik (Tag `source:'tradingBrainV1'`) für die Kapitel-9-Statuswechsel (WATCH_BUY/WATCH_SELL/BUY_CONFIRMATION/SELL_CONFIRMATION/BUY_READY/SELL_READY/SETUP_INVALIDATED/DATA_NOT_READY/SYSTEM_RECOVERED), Confirmation-Fortschritt (REACTION_DETECTED→…→STRUCTURE_CONFIRMED, nur vorwärts, nur am selben POI), `IMPORTANT_POI_APPROACHING` (SYSTEM_THRESHOLD, keine DG-Regel, klar so gekennzeichnet) und `PRIMARY_TARGET_REACHED`. Jedes Event trägt type/timestamp/symbol/direction/timeframe/price/relatedPoi/significance/explanation/dedupeKey.
- Alert-Fatigue-Schutz: Status- und Approach-Events haben eine 60s-Cooldown, damit kurzfristig zappelnder Preis nicht WATCH_BUY/SETUP_INVALIDATED im Sekundentakt spammt — BUY_READY/SELL_READY werden davon nie unterdrückt.
- `server/marketState.js`: `_recomputeTradingBrain()` läuft bei jeder Brain-Änderung (gleicher Trigger wie die bestehende Legacy-Diff-Logik), `getTradingBrain()` liefert jetzt den konsistenten gecachten Stand inkl. `activeSetup` statt bei jeder Anfrage neu (und aus dem Nichts) zu rechnen.

### Bugfix
- `getTradingBrain()`s Fallback-Pfad (vor der ersten Brain-Änderung) berechnete den Trading Brain zwar frisch, aktualisierte aber `activeSetup` nicht mit — dadurch konnte die API einen WATCH_BUY-Status mit `activeSetup: null` zurückgeben. Behoben, indem der Fallback denselben Pfad wie jede andere Neuberechnung nutzt.

### Getestet
16 neue Unit-Tests (Cold Start, Übergänge, Cooldown-Unterdrückung, „BUY_READY nie unterdrückt", Confirmation-Fortschritt nur vorwärts, DATA_NOT_READY/SYSTEM_RECOVERED, Active-Setup-Regeln, Persistenz-Round-Trip) — alle grün. Live gegen echten Server verifiziert: vor dem Fix Status-Flapping alle paar Sekunden, danach nur noch reale Übergänge; Restart-Test bestätigt, dass Setup-Status nach Neustart erhalten bleibt. Bestehende Regressionstests (End-to-End Trading Brain, Sweep/Reversal, Initial-Fetch-Retry) weiterhin grün.

### Geänderte Dateien
`events.js`, `server/marketState.js`, `server/lib/tradingBrainStore.js` (neu), `.gitignore`, `package.json`, `CHANGELOG.md`

---

## [0.25.0] — Decision Summary, echter DG Report, Live-Dashboard

Erster Checkpoint der Nacht-Session (Autonomous Night Build, Daniels
Auftrag): Trading Brain V1 aus v0.24.0 bekommt jetzt einen sauberen
Decision-Block, einen echten trader-tauglichen Report-Text und wird
tatsächlich im Dashboard/Briefing/Telegram angezeigt statt der alten
Alpha-Simulationswerte.

### Neu (`marketBrain.js`)
- `brain.decision` — flacher Summary-Block (`status`, `direction`, `macroBias`, `tradingBias`, `primaryPoi`, `confirmation`, `entryZone`, `invalidation`, `targets`, `riskReward`, `missingRequirements`, `reasons`). Reine Zusammenfassung bereits berechneter Felder, keine neue Logik.
- `generateDGBriefing(brain, now)` — deterministischer, kompakter Report-Text (Begrüßung nach Tageszeit in Europe/Zurich, Market Status, HTF, Liquidity, Top Buy/Sell Areas, Current Scenario, Waiting For, Targets, Invalidation, Why). Ausschließlich aus bereits berechneten Market Facts/DG-Regeln zusammengesetzt, keine erfundene Analyse.

### Dashboard (`app.js`, `index.html`, `styles.css`)
- Hero-Karte „Aktuelle Handlung" zeigt jetzt den echten Entry Status (`brain.decision`) inkl. Badge LIVE/SIMULATION, sobald ein Always-On Server verbunden ist — ohne Server bleibt die bisherige Alpha-Simulation als Demo aktiv, jetzt klar als TEST gekennzeichnet.
- „DG Briefing anzeigen" und „An Telegram senden" nutzen ab sofort ausschließlich `generateDGBriefing()` — keine Alpha-/Fake-Werte mehr in einem Report, der real gesendet werden kann.
- Alpha-Simulation-Karte trägt jetzt einen sichtbaren TEST-Badge und einen Hinweistext, dass sie nur ohne verbundenen Server die Hero-Karte steuert.

### Getestet
Bestehende 30 Unit-Tests weiterhin grün; End-to-End-Test gegen echten Server weiterhin grün; Dashboard gegen echten Server per Playwright geprüft — Hero-Karte zeigt live „WATCH BUY" mit LIVE-Badge, Briefing-Text zeigt reale Kurse/POIs/Liquidity.

### Geänderte Dateien
`marketBrain.js`, `app.js`, `index.html`, `styles.css`, `package.json`, `CHANGELOG.md`

---

## [0.24.0] — DG Trading Brain V1: alle 17 Kapitel implementiert

Daniel hat alle 17 Kapitel von `rules/strategy.md` in einer Session direkt
diktiert. Dieser Build implementiert die Regelanwendung für die 14 davon,
die auf ein echtes Laufzeitmodul abbilden (Philosophy/Examples/Edge Cases
sind reine Referenzkapitel ohne eigenständiges Modul). `DG_RULES_DEFINED`
ist jetzt für diese 14 Kapitel `true`.

### Neu / Geändert (`marketBrain.js`, Modul 11)
- **DG HTF Bias** (Kapitel 1): Macro (Monthly/Weekly) und Trading (Daily/4H) getrennt bewertet, je eine offengelegte Confluence-Abstimmung (Struktur + Premium/Discount + Liquidity-Sweeps + frische POIs) statt einer erfundenen Gewichtungsformel. Keine erfundene Confidence-Zahl.
- **DG Liquidity** (Kapitel 2): neues `relevance`-Feld pro Level (Score + Tier `low/medium/high`) nach Daniels expliziter Vorgabe — externe Struktur-Swings + HTF vor internen/LTF, zusätzliche Relevanz durch Equal-Level- und POI-Nähe. Keine neue Swing-Erkennung — nutzt die bestehende Structure Engine unverändert.
- **DG Premium/Discount** (Kapitel 3): Range kommt jetzt aus dem jüngsten externen Struktur-Swing-High/Low statt aus dem vollen Kerzen-Fenster; zusätzlich OTE-(0.68-0.78) und Deep-(0.85-0.89) Fibonacci-Zonen.
- **DG Order Block / Valid FVG / Breaker / Inverse FVG** (Kapitel 4/5/6/7): reales Confluence-Score-Ranking (`score`/`quality`) nach den in den Kapiteln genannten Faktoren; 65%-Mitigations-Richtwert für Order Blocks; OPEN/PARTIALLY/FULLY-MITIGATED-Status für FVGs. `detectBreakers()`/`detectInverseFairValueGaps()` sind jetzt echte Detektoren (vorher Stubs) und in die Multi-Timeframe-POI-Pipeline eingebunden.
- **DG Confirmation** (Kapitel 8): prüft 15M-Kerzen nach einer POI-Reaktion auf Engulfing/Structure-Shift/Rejection — alle 5 Zustände (NO_CONFIRMATION bis STRUCTURE_CONFIRMED) erreichbar.
- **DG Entry** (Kapitel 9): echte Zustandsmaschine (WAIT/WATCH_BUY/WATCH_SELL/BUY_CONFIRMATION/SELL_CONFIRMATION/BUY_READY/SELL_READY) aus Bias + Liquidity-Sweep + POI-Qualität + Confirmation. Entry Zone kommt aus der bestätigenden FVG, Stop Loss liegt hinter dem stützenden Sweep — nie automatische Order-Ausführung.
- **DG Exit/Targets** (Kapitel 10): reale PRIMARY/SECONDARY/EXTENDED-Priorität nach Timeframe-Rang, Bias-Übereinstimmung, Distanz und Counter-POI-Kontext.
- **DG Risk Management** (Kapitel 11): R:R wird arithmetisch berechnet, sobald ein echtes BUY_READY/SELL_READY-Setup existiert; `positionSize` bleibt immer die Konstante `'MANUAL'`.
- **DG No-Trade Rules** (Kapitel 12): WAIT-Zustände + `DATA_NOT_READY`-Override, wenn ein HTF-Kern-Timeframe fehlt.
- **DG Sessions** (Kapitel 13): informative Sweep-Notizen (z. B. "Asia Low gesweept"), nie eine Handelsregel.
- **DG News** (Kapitel 14): `NEWS_STATUS = 'DATA_SOURCE_NOT_CONNECTED'` — Daniels eigene V1-Antwort, keine Annahme.
- HTF-Kontext erweitert um Monthly (Macro Bias) und 15M (nur für Confirmation).

### Dashboard (`app.js`, `index.html`, `styles.css`)
- „DG Trading Brain V1"-Karte zeigt jetzt reale Werte statt `AWAITING_DG_RULE`: farbcodierter Entry Status, Macro/Trading Bias, POI-Qualität mit Score, Target-Priorität, neuer Entry/Risk-Block (Entry Zone, Stop Loss, R:R) sowie Sessions/News-Hinweise.

### Getestet
30 neue Unit-Tests direkt gegen die einzelnen Regel-Funktionen (Bias-Gruppierung, POI-Qualität, alle 5 Confirmation-Zustände, vollständige Entry-Kette bis BUY_READY inkl. Kapitel-15-Beispielszenarien 3/4/7); bestehender End-to-End-Test gegen den echten Server aktualisiert und grün (reale Werte statt der alten Gating-Assertions); Sweep/Reversal- und Initial-Fetch-Retry-Regressionstests unverändert grün; Dashboard-Karte per Playwright gegen den echten Server geprüft.

### Geänderte Dateien
`marketBrain.js`, `app.js`, `index.html`, `styles.css`, `CLAUDE.md`, `package.json`, `CHANGELOG.md`

---

## [0.23.1] — DG Trading Brain V1: Interpretation-Ebene ehrlich gegated

Korrektur an v0.23.0, noch vor Produktionsverifikation: die POI-Score-,
HTF-Bias- und Report-Status-Logik aus dem ersten V1-Build war generische
SMC/ICT-artige Interpretation — genau das, was die dauerhafte Projektregel
„DG-Methodik" verbietet, solange die zugehörigen Kapitel in
`rules/strategy.md` TODO sind. Auf Daniels explizite Anweisung umgebaut:
Market Facts bleiben vollständig echt, aber jedes Interpretation-Ergebnis
ist jetzt ehrlich `AWAITING_DG_RULE`, solange die passende Regel fehlt.

### Geändert
- `marketBrain.js`: `computeOverallBias()` liefert `overallBias: 'AWAITING_DG_RULE'`, `confidence: null`, solange `DG_RULES_DEFINED.htfBias` `false` ist (aktuell immer) — `reasoning` listet weiterhin die rohen Fakten (Struktur/Premium-Discount/Sweeps je Timeframe) als Kontext, ohne sie zu einem Bias zu verdichten.
- `rankPOI()` liefert `score: null, quality: 'AWAITING_DG_RULE'`, solange Kapitel 4 (DG Order Block) bzw. 5 (DG Valid FVG) TODO sind — `reasons` bleibt die gleiche Fakten-Liste wie vorher, nur ohne Punktevergabe.
- `computeTargets()`: `priority` ist jetzt `'AWAITING_DG_RULE'` statt einer erfundenen Timeframe-Gewichtung; die Kandidatenliste selbst (welches Level über/unter dem Preis liegt) bleibt ein reiner, geometrischer Fakt.
- `generateMarketReport()`: `status` ist immer `'AWAITING_DG_RULE'` (nie mehr WAIT/WATCH BUY/WATCH SELL/BULLISH/BEARISH SCENARIO, solange kein Kapitel definiert ist); `bestBuyPOIs`/`bestSellPOIs`/`keyLiquidity` umbenannt zu `freshBullishPOIs`/`freshBearishPOIs`/`notableLiquidity` — ungewichtete Fakten-Listen statt einer impliziten "beste/wichtigste"-Bewertung.
- Neues Feld `awaitingDgRule` im `/api/brain/XAUUSD`-Output — maschinenlesbare Liste, welche `rules/strategy.md`-Kapitel aktuell gaten.
- `rules/strategy.md`: die in v0.23.0 hinzugefügten 🟡 V1-DRAFT-Inhalte (Kapitel 1-5) vollständig zurückgenommen — diese Datei bleibt ausschließlich Daniels eigener Text, nie aus einem Build-Prompt übernommener Inhalt. Alle 17 Kapitel wieder 🔴 TODO. Die Modul-Zuordnungstabelle beschreibt weiterhin akkurat, welche Fakten-Engine existiert, ohne eine Regel zu behaupten.
- Dashboard-Karte „DG Trading Brain V1": zeigt `AWAITING_DG_RULE`-Felder jetzt im gleichen gedämpften Stil wie die bestehende DG-Confidence-Karte für „fehlend" — keine bullish/bearish-Einfärbung mehr ohne echte Regel dahinter.

### Getestet
Alle Assertions aus dem v0.23.0-Testlauf auf die neue Gating-Logik umgeschrieben und erneut grün: `overallBias`/`score`/`priority`/`status` sind durchgängig `AWAITING_DG_RULE`/`null`, nirgends ein fabriziertes bullish/bearish/neutral im JSON-Output; Market Facts (Struktur, Liquidity, Premium/Discount, FVG/OB-Erkennung) unverändert real; Regressionstests (Sweep/Reversal, Initial-Fetch-Retry) weiterhin grün; Dashboard-Karte per Playwright im verbundenen Zustand geprüft.

### Geänderte Dateien
`marketBrain.js`, `app.js`, `index.html`, `styles.css`, `rules/strategy.md`, `package.json`, `CHANGELOG.md`

---

## [0.23.0] — DG Trading Brain V1

Erster Ausbau der eigentlichen Trading-Logik, direkt aus Daniels "DG TRADING
BRAIN V1"-Prompt umgesetzt (Funktion statt Perfektion, keine unnötigen
Architektur-Umbauten, bestehende Infrastruktur beibehalten). Alles unten ist
ausdrücklich **V1-Entwurf**, keine finalen DG-Regeln — siehe die neuen
🟡 V1 DRAFT-Kapitel in `rules/strategy.md`.

### Neu
- **Modul 11 „DG Trading Brain V1"** in `marketBrain.js` — HTF Context (Weekly → Daily → 4H → 1H), Structure/FVG/Order Block jetzt pro Timeframe statt nur H1, POI Ranking (Score 0-100, regelbasiert, nachvollziehbar), Targets-Engine, Market Report. Nutzt ausschließlich die bereits bestehenden Detektoren (`detectStructure`/`detectFairValueGaps`/`detectOrderBlocks`, jetzt mit Timeframe-Parameter statt hartem `'H1'`) — keine zweite parallele Engine.
- **`GET /api/brain/XAUUSD`** (`server/api.js`) — liefert `{symbol, timestamp, htfContext, structure, liquidity, premiumDiscount, pois, targets, report, status}`. Bestehende Endpoints unverändert.
- **Neue Karte „DG Trading Brain V1"** im Dashboard (`index.html`/`app.js`) — HTF Bias, Status, Top Buy/Sell POIs, Key Liquidity, Targets, Market-Report-Zusammenfassung. Nur mit verbundenem Always-On Server sichtbar; ohne Verbindung ehrlich "Nicht verbunden", keine Fake-Zahlen.
- **`rules/strategy.md`**: neuer Status 🟡 V1 DRAFT; Kapitel 1 (DG HTF Bias), 2 (DG Liquidity), 3 (DG Premium/Discount), 4 (DG Order Block), 5 (DG Valid FVG) mit dem tatsächlich in Daniels Prompt definierten V1-Inhalt gefüllt, offene Punkte klar als "noch offen" markiert. Alle anderen Kapitel bleiben unverändert 🔴 TODO.

### Bewusst NICHT gebaut (wie von Daniel vorgegeben)
Keine Trade-Ausführung, keine Entry-Automation, keine Risk-Engine, keine News-Engine, kein M1/M5-System, kein BUY/SELL READY — Status bleibt bei WAIT/WATCH BUY/WATCH SELL/BULLISH SCENARIO/BEARISH SCENARIO.

### Bekannte Lücken in V1 (ehrlich benannt, nicht erfunden)
- Equal Highs/Equal Lows fehlen in der Liquidity — kein Detector vorhanden.
- "Schwache Reaktion" als POI-Ranking-Negativfaktor nicht umgesetzt — `detectZoneReaction()` liefert nur ja/nein, keine Stärke.
- "Nächstes relevantes HTF Target" fließt nur als Kontext in die Bias-Begründung ein, nicht als Score-Faktor — keine nicht-willkürliche Regel dafür vorhanden.

### Getestet (lokal, gegen Mock-TwelveData REST/WebSocket + echten Browser)
Alle 4 HTF-Timeframes liefern echte Kontextdaten; FVG/Orderblock pro Timeframe; POI-Score 0-100 mit nachvollziehbaren `reasons`; Targets vorhanden; Report wird erzeugt, Status einer der 5 erlaubten Werte; keine BUY/SELL-READY-Sprache irgendwo in der Ausgabe; bestehender WebSocket bleibt `streaming`; Event-Pipeline unverändert erreichbar; Persistence-Flush weiterhin aktiv; bestehende APIs (`/api/health`, `/api/market/XAUUSD`, `/api/events/XAUUSD`) unverändert funktionsfähig; Dashboard-Karte per Playwright im verbundenen und nicht-verbundenen Zustand geprüft, keine Konsolenfehler, reale Daten sichtbar.

### Geänderte Dateien
`marketBrain.js`, `server/api.js`, `app.js`, `index.html`, `styles.css`, `rules/strategy.md`, `package.json`, `CHANGELOG.md`

---

## [0.22.1] — Initial-Fetch-Zuverlässigkeit nach Railway-Deployment

Gefunden bei der Produktions-Persistenz-Verifikation nach dem ersten echten Railway-Restart: `/api/health` zeigte nach dem Neustart nur 3 von 7 Timeframes (`15min`, `30min`, `1h`) — Monthly/Weekly/Daily/4H fehlten. `/api/market/XAUUSD` bestätigte den Effekt: `premiumDiscount.daily/weekly/monthly` und `htfBias` waren `null`.

### Root Cause
Der initiale Fetch beim Serverstart (`server/index.js`) feuerte 8 TwelveData-Requests (1 Quote + 7 Kerzen-Timeframes) in ~2,4s (300ms Abstand) — vermutlich zu schnell für das TwelveData-Rate-Limit. Ein fehlgeschlagener Request wurde nur geloggt, nie wiederholt: das betroffene Timeframe bekam nie einen Eintrag in `candlesByTimeframe` und blieb bis zu seinem eigenen nächsten Candle-Close leer (bei Monthly bis zu ~30 Tage).

### Bugfix
- `server/index.js`: Abstand zwischen Initial-Fetch-Requests von 300ms auf 1500ms erhöht; genau EIN Retry-Pass nach 10s ausschließlich für die nach dem ersten Durchlauf fehlenden Timeframes (kein Retry für bereits erfolgreiche, keine Endlosschleife). WebSocket, Persistence, Scheduler (Phase E), `marketBrain.js` und die Event-Pipeline bleiben unverändert.
- `server/marketState.js`: `getHealth()` liefert jetzt ehrlich `expectedTimeframes`, `loadedTimeframes`, `missingTimeframes` und `htfReady` (true nur wenn der HTF-Kern Weekly/Daily/4H/1H vollständig geladen ist). `restStatus` ist kein reiner Last-Call-Status mehr, sondern `"ok"` (7/7 geladen) / `"partial"` (teilweise) / `"error"` (0/7) — vorher konnte ein einzelner erfolgreicher Quote-Refresh `restStatus: "ok"` zeigen, obwohl mehrere HTF-Timeframes fehlten.

### Getestet (lokal, gegen Mock-TwelveData-REST/WebSocket — kein echter API-Key)
Alle 7 Timeframes laden erfolgreich ohne Retry; ein simulierter einmaliger Fehler auf 2 Timeframes wird vom Retry-Pass korrekt und ausschließlich für diese behoben (Aufruf-Zähler bewiesen: kein erneuter Request für bereits erfolgreiche Timeframes); ein dauerhaft fehlschlagendes HTF-Kern-Timeframe bleibt nach dem einen Retry-Pass korrekt als `missingTimeframes` markiert, `htfReady: false`, `restStatus: "partial"`, genau 2 Aufrufe (Initial + 1 Retry, kein Endlosloop); WebSocket erreicht weiterhin `streaming`; Event-Pipeline (`/api/events/XAUUSD`) antwortet unverändert; debounced Disk-Flush (`state/latest.json`) feuert weiterhin wie vorher.

### Geänderte Dateien
`server/index.js`, `server/marketState.js`, `package.json`, `CHANGELOG.md`

---

## [0.22.0] — DG OS Always-On Market Server (gebaut, lokal getestet, nicht gehostet)

### Neu
- **Neuer `server/`-Ordner**: ein kleiner, abhängigkeitsfreier Node.js-Dienst (Node 22 `fetch`/`WebSocket`, keine npm-Pakete), der `marketBrain.js`/`events.js` unverändert wiederverwendet — keine zweite parallele Engine
- **Phase A** — HTTP API (`server/api.js`, Node `http`, kein Express): `GET /api/health`, `GET /api/market/XAUUSD`, `GET /api/events/XAUUSD`, `POST /api/tradingview/webhook` (Architektur-Stub, `501`, siehe Phase G)
- **Phase B** — REST-Kerzendaten auf 7 HTF-priorisierte Timeframes erweitert (`server/lib/timeframes.js`): Monthly (24×), Weekly (52×), Daily (120×), 4H (180×), 1H (168×), 30M (192×), 15M (192×) — 5M/1M bewusst noch nicht dabei, wie von Daniel angeordnet. Jeder Timeframe dokumentiert mit Intervall, Kerzenanzahl und historischer Reichweite
- **Phase C** — TwelveData WebSocket serverseitig (`server/lib/twelveDataSocket.js`): Verbindung, Subscription, Heartbeat, Reconnect mit Backoff — Server-Portierung der bisherigen browserseitigen Logik, API-Key ausschließlich aus Environment Variable, nie geloggt, nie im Frontend
- **Phase D** — Market Freshness zentral bereitgestellt und im Dashboard getrennt nach Preis und Kerzen angezeigt (Last Price / HTF Candles / Price Source / Candles) statt einer einzigen Kennzahl; neues optionales Feld „Always-On Market Server URL" im Dashboard mit automatischem, unterbrechungsfreiem Fallback auf den bisherigen 15-Min-Feed, solange kein Server konfiguriert ist (was heute der reale Produktionsstand ist)
- **Phase E** — Kerzen-Refresh an tatsächlichen Candle-Close-Zeitpunkten ausgerichtet (`server/lib/candleRefreshScheduler.js`), nicht an einem festen Intervall — keine unnötigen Requests
- **Phase F** — Live-Preis überwacht bestehende Level/POIs kontinuierlich auf Touch, über die unveränderte Event-Klassifizierung (Market Context/Trading Event bleibt exakt bestehen); jeder Preis-Tick wird sofort im Speicher klassifiziert, nur das Schreiben auf die Festplatte ist gebündelt (5s) — verifiziert per Test, dass ein Sweep-und-Reversal innerhalb eines Bündelungsfensters trotzdem als echtes Event erfasst wird
- **Phase G** — TradingView-Webhook-Route architektonisch vorbereitet, funktional nicht implementiert (`501`)
- **Phase H** — `docs/ALWAYS_ON_HOSTING.md`: Vergleich von Railway/Fly.io/Render, Empfehlung Railway — kein Hosting gebucht, kein Account erstellt, kein Secret übertragen
- Neue Datei `docs/ALWAYS_ON_SERVER.md`: vollständige Architektur-Dokumentation, inkl. Testprotokoll

### Bugfix (während des Testens gefunden und behoben)
- Ursprüngliches Debounce-Design hätte Ereignisse verloren: wenn ein Sweep UND seine Reversal-Reaktion innerhalb desselben 5-Sekunden-Bündelungsfensters passierten, wäre der Netto-Vergleich „keine Änderung" gewesen und das Event verloren gegangen. Behoben durch zweistufiges Diffing: jede Preis-Änderung wird sofort im Speicher klassifiziert, nur die Festplatten-Schreibung ist gebündelt

### Geändert
- `scripts/ingest.js`: Persistenz-Logik nach `server/lib/marketStateStore.js` ausgelagert und von dort wiederverwendet (identisches Verhalten, keine doppelte Implementierung)
- `app.js`/`index.html`/`styles.css`: System-Status-Karte erweitert (getrennte Preis-/Kerzen-Anzeige, optionale Server-Verbindung)
- `.gitignore`: `.env` und `node_modules/` ergänzt

### Getestet (lokal, gegen Mock-TwelveData-REST/WebSocket-Server — kein echter API-Key verwendet)
REST-Modul, WebSocket-Modul (inkl. abruptem Verbindungsabbruch + Reconnect-Timing), Kerzen-Scheduler (alle 7 Timeframes inkl. Jahreswechsel), vollständiger End-to-End-Lauf des echten Servers, Event-Pipeline (inkl. des behobenen Bugs), Frontend in beiden Modi (Server konfiguriert/nicht konfiguriert), „LIVE nur bei echter WebSocket-Verbindung" unter simuliertem WS-Ausfall, vollständiger Regressionstest des bestehenden Dashboards

### Geänderte Dateien
`server/` (neu: `index.js`, `api.js`, `marketState.js`, `lib/timeframes.js`, `lib/twelveDataRest.js`, `lib/twelveDataSocket.js`, `lib/candleRefreshScheduler.js`, `lib/marketStateStore.js`), `scripts/ingest.js`, `app.js`, `index.html`, `styles.css`, `.env.example` (neu), `.gitignore`, `package.json`, `docs/ALWAYS_ON_SERVER.md` (neu), `docs/ALWAYS_ON_HOSTING.md` (neu), `docs/MARKET_BRAIN.md`, `CLAUDE.md`, `ROADMAP.md`, `CHANGELOG.md`

---

## [0.21.0] — TradingView-Integrationsplan, Version- & Daten-Aktualitäts-Anzeige

### Neu
- **`docs/TRADINGVIEW_INTEGRATION_PLAN.md`** (neu): vollständiger Architektur-Plan für eine Hybrid-Lösung (TwelveData liefert kontinuierliche OHLC/Preis-Daten, TradingView liefert strategische Events über Webhook/Alerts, beide laufen im selben Event Store zusammen) — Webhook Flow, Payload Schema, Secret-Validierung, Duplicate Protection, Timestamp Handling, Event Mapping (identisches Vokabular wie `events.js`), Fehlerbehandlung, welche Events besser aus TradingView vs. direkt aus Market Data kommen. Bewusst nur der Plan — noch keine Webhook-Infrastruktur gebaut, da GitHub Pages keine POST-Requests annehmen kann und GitHub Actions kein dauerhaft lauschender Server ist; das braucht erst die noch offene Always-on-Host-Entscheidung
- **Version als Single Source of Truth**: neue `package.json` mit `version`-Feld — einzige Stelle, an der die Versionsnummer als String steht. Browser lädt sie per `fetch()` (`loadVersion()` in `app.js`), Node-Ingest-Skript per `require()` (stempelt `dgOsVersion` in `state/latest.json`). `package.json` bewusst NICHT im Service-Worker-Precache, damit eine installierte PWA nie eine veraltete Versionsanzeige zeigt
- **Neue Karte „System Status"** ganz oben im Dashboard: Version, Last Market Update (Uhrzeit + tatsächliche Browser-Zeitzone, nicht hartkodiert), Data Age (live hochzählend), Data Status (LIVE/DELAYED/STALE/NO DATA), Market Source
- **Vier-Stufen-Datenaktualität** (`computeDataFreshness()` in `marketBrain.js`): Schwellenwerte technisch aus den tatsächlichen Feed-Intervallen abgeleitet (WebSocket-Heartbeat 10s → LIVE ≤20s/DELAYED ≤90s; 15-Min-Cron-Baseline → LIVE ≤5min/DELAYED ≤20min), reine technische Darstellung, keine Tradingregel
- Der bisherige Header-Badge („LIVE"/„OFFLINE DEMO") nutzt jetzt denselben Freshness-Status wie die neue Karte — vorher eigene, lockerere 45-Minuten-Schwelle (`MARKET_STALE_MS`, jetzt entfernt), die theoretisch 40 Minuten alte Daten noch als „LIVE" zeigen konnte. Header, Ticker und Status-Karte können jetzt nicht mehr widersprüchliche Aussagen zeigen

### Geändert
- `app.js`: `DG_OS_VERSION`-Konstante entfernt (durch `loadVersion()` ersetzt), `setLiveStatus()` arbeitet jetzt mit dem 4-Stufen-Status statt einem Boolean
- `marketBrain.js`: `computeDataFreshness()`/`formatDataAge()` ergänzt
- `scripts/ingest.js`: liest `package.json`, stempelt `dgOsVersion` in den persistierten Zustand

### Geänderte Dateien
`app.js`, `marketBrain.js`, `scripts/ingest.js`, `index.html`, `styles.css`, `package.json` (neu), `docs/TRADINGVIEW_INTEGRATION_PLAN.md` (neu), `docs/MARKET_BRAIN.md`, `CLAUDE.md`, `ROADMAP.md`, `CHANGELOG.md`

---

## [0.20.0] — Phase 1: Core Foundation — Event Store & Ingest Pipeline

### Neu
- Neue Datei `marketBrain.js`: jede reine Market-Brain-/Daniel-Brain-Berechnung (Premium/Discount, HTF Bias, Liquidity Engine, POI Engine, Structure Engine, DG Confidence Engine, Daniel Decision Engine, DG Overview) aus `app.js` extrahiert — läuft jetzt identisch im Browser (als globale Funktionen, vor `app.js` geladen) und in Node (`require()`), damit Browser und Server-Ingest niemals auseinanderlaufen können
- Neue Datei `events.js`: `classifyMarketEvents()` implementiert Daniels Korrektur exakt — Session-Level-Entstehung (`ASIA_HIGH_CREATED` etc.) ist **Market Context** (still, nie Notification, nie Trading-Event-Stream, nie Setup-Signal), Touch/Sweep/Reaktion/Confirmation sind **Trading Events** (persistiert, benachrichtigungsfähig); Kategorie steckt in einem Feld pro Event, nicht in einer manuell gepflegten Ausschlussliste
- Neue Datei `scripts/ingest.js` (Node): läuft in `.github/workflows/market-data.yml` direkt nach dem bestehenden TwelveData-Fetch, berechnet den nächsten Market-Brain-Snapshot, vergleicht ihn mit dem vorherigen und persistiert beides — `state/latest.json` (aktueller Snapshot, restart-sicher, git-committed) und `state/events.jsonl` (Event-Log, auf die letzten 2000 Einträge begrenzt, git-committed)
- `market-data.yml` committet `state/` jetzt automatisch zurück ins Repo (nur bei echter Änderung, `contents: write`) — das ist DG OS' erster echter, dauerhafter Datenspeicher: ein Neustart rekonstruiert den letzten bekannten Zustand direkt aus `state/latest.json`
- Implementierte Event-Typen (alle aus bereits bestehenden, echten Detektoren abgeleitet, keine neue Tradingregel erfunden): `ASIA/LONDON/NY_HIGH/LOW_CREATED` (Kontext), `ASIA/LONDON/NY_HIGH/LOW_TOUCHED`/`_SWEPT`, `LIQUIDITY_SWEPT`, `POI_REACHED`, `FVG_REACHED`, `ORDERBLOCK_REACHED`, `REACTION_DETECTED`, `BOS_CONFIRMED`, `CHOCH_CONFIRMED`, `DISPLACEMENT_DETECTED`, `ENGULFING_CONFIRMED` (zwei neue generische, DG-regel-freie Kerzenmuster-Detektoren, gleiche Kategorie wie FVG/Order Block)
- `SETUP_FORMING`/`SETUP_CONFIRMED`/`SETUP_INVALIDATED`/`TARGET_REACHED` bewusst nur im Vokabular registriert, aber ohne Emitter — ein "Setup" ist untrennbar eine `rules/strategy.md`-Regel, die noch nicht existiert
- Deterministische IDs für POIs und Structure-Elemente (vorher zufällig, jetzt aus Typ/Timeframe/Kerzenzeit/Preisgrenzen abgeleitet) — notwendige Voraussetzung dafür, dass zwei aufeinanderfolgende Snapshots überhaupt verglichen werden können

### Bugfixes
- `detectZoneReaction()` scannte fälschlich ab der mittleren FVG-Kerze statt der zuletzt zonenbildenden Kerze — dadurch konnte eine frische, nie wirklich retestete FVG sofort wie "getestet und reagiert" aussehen. Betraf bereits die produktive DG-Overview-"Meldungen"-Anzeige (v0.19.0), nicht erst diesen Build

### Geändert
- `app.js` (1738 → ~700 Zeilen): jetzt nur noch DOM/Rendering + App-Logik (Begrüßung, Sessions-Uhr, Alpha Simulation, Telegram, WebSocket-Stream) — jede `render*()`-Funktion unverändert, nur die Berechnungen sind umgezogen
- `index.html`: lädt `marketBrain.js` vor `app.js`
- `sw.js`: Cache-Liste um `marketBrain.js` ergänzt, Cache-Version erhöht

### Bekannte Grenzen (bewusst, dokumentiert)
- Läuft weiterhin auf dem bestehenden 15-Minuten-Cron — noch kein echtes durchgängiges Live-Monitoring unabhängig vom Cron; das braucht einen eigenen Always-on-Host (spätere, separate Infrastruktur-Entscheidung, siehe `docs/DG_OS_V2_AUDIT.md`)
- `state/events.jsonl` auf 2000 Einträge begrenzt (Git-Historie bleibt vollständig) — eine echte Datenbank ist spätere Ausbaustufe
- Keine neue UI in diesem Build — bewusst, wie von Daniel angeordnet ("keine UI-Aufräumarbeiten vorziehen")

### Geänderte Dateien
`app.js`, `marketBrain.js` (neu), `events.js` (neu), `scripts/ingest.js` (neu), `index.html`, `sw.js`, `.github/workflows/market-data.yml`, `docs/MARKET_BRAIN.md`, `docs/DG_OS_V2_AUDIT.md`, `ROADMAP.md`, `CLAUDE.md`, `CHANGELOG.md`

---

## [0.19.2] — Audit-Korrektur: Event-Klassifikation Market Context vs. Trading Event

### Neu
- `docs/DG_OS_V2_AUDIT.md` ergänzt um Daniels Korrektur zur Event-Logik: Session-Level-Entstehung (`ASIA_HIGH_CREATED`, `ASIA_LOW_CREATED`, `LONDON_HIGH_CREATED`, `LONDON_LOW_CREATED`, `NY_HIGH_CREATED`, `NY_LOW_CREATED`) ist reiner „Market Context" — intern berechnet/gespeichert, aber niemals Notification, niemals Trading-Event-Stream, niemals Setup-Signal
- Erst Touch/Sweep/Reaktion/Confirmation (`*_TOUCHED`, `*_SWEPT`, `LIQUIDITY_SWEPT`, `POI_REACHED`, `FVG_REACHED`, `ORDERBLOCK_REACHED`, `REACTION_DETECTED`, `ENGULFING_CONFIRMED`, `DISPLACEMENT_DETECTED`, `BOS_CONFIRMED`, `CHOCH_CONFIRMED`, `SETUP_FORMING`, `SETUP_CONFIRMED`, `SETUP_INVALIDATED`, `TARGET_REACHED`) zählen als „Trading Event" — persistiert und benachrichtigungsfähig
- Als Architekturentscheidung festgehalten: jedes Event trägt im Event Store ein Kategorie-Feld (Market Context / Trading Event), das Alert Layer und Event-Stream-Abfragen filtert — statt einer manuell gepflegten Ausschlussliste, damit auch künftige Event-Typen automatisch korrekt behandelt werden
- Reine Dokumentations-Korrektur — keine funktionalen Code-Änderungen

### Geänderte Dateien
`app.js`, `docs/DG_OS_V2_AUDIT.md`, `CHANGELOG.md`

---

## [0.19.1] — DG OS V2 Audit

### Neu
- Neue Datei `docs/DG_OS_V2_AUDIT.md`: vollständiger technischer Audit des bestehenden Projekts vor dem Umbau zu „DG OS – Personal AI Trading Brain" — aktuelle Architektur, echte vs. simulierte Komponenten, implementierte Tradinglogik, Datenquellen, Datenbank (keine vorhanden), Frontend/Backend-Analyse, bekannte technische Schulden (u. a. defekte PWA-Icon-Pfade, komplett simulierte Hero-Entscheidungsanzeige), was für V2 erhalten bleibt, was ersetzt wird, empfohlene V2-Architektur (Ingestion Layer, Event Store, DG Trading Brain, Query/Conversation Layer, Alert Layer) und ein phasenweiser, jeweils freigabepflichtiger Migrationsplan
- Reine Analyse- und Dokumentations-Arbeit — keine funktionalen Code-Änderungen, kein Feature entfernt oder umgebaut, wie explizit angefordert

### Geänderte Dateien
`app.js`, `docs/DG_OS_V2_AUDIT.md`, `CHANGELOG.md`

---

## [0.19.0] — DG Overview: Dashboard auf einen Blick

### Neu
- Neue Karte „DG Overview" ganz oben im Dashboard — auf einen Blick: Asia/London/New-York/Daily/Weekly High &amp; Low mit Status, aktuelle Struktur (intern &amp; extern, bullish/bearish) und offene, hochwertige H1-Zonen (fresh, ≥65% Confidence aus FVG/Order-Block-Erkennung)
- Reine Aggregation bestehender Engines (Liquidity/Structure/POI Engine) — kein neues Modul, keine neue Erkennung, keine neue DG-Regel
- Neue Textmeldungen-Liste: Sweeps aktiver Liquiditäts-Levels (Daily/Weekly/Session High/Low) als lesbarer Satz, plus ein neuer, bewusst NICHT „DG Confirmation" genannter mechanischer Check „Zonen-Reaktion" (`detectZoneReaction()`): Preis hat eine frische Zone getestet und mit einer Kerze wieder außerhalb geschlossen — eine strukturelle Tatsache wie `status`, keine erfundene DG-Regel
- Ehrlichkeits-Hinweis direkt in der UI: „Offene Zonen" sind H1-Zonen, nicht echte Daily-Kerzen-FVGs — DG OS ruft aktuell keine Daily-Kerzen-Historie ab, das wird klar so benannt statt vorgetäuscht

### Geänderte Dateien
`app.js`, `index.html`, `styles.css`, `docs/MARKET_BRAIN.md`, `CHANGELOG.md`

---

## [0.18.3] — Dauerhafte Projektregel: DG Knowledge Assistant

### Neu
- Neue dauerhafte Projektregel dokumentiert (`CLAUDE.md`, `ROADMAP.md`, `docs/MARKET_BRAIN.md`, Hinweis auch in `rules/strategy.md`): DG OS unterstützt Daniel ab sofort aktiv beim Digitalisieren seiner Strategie, statt Kapitel nur zu speichern
- Bei jedem definierten/geänderten Kapitel in `rules/strategy.md` soll DG OS: Unklarheiten/Widersprüche erkennen, Rückfragen stellen, mögliche Edge Cases nennen, Beispiele erzeugen, Testfälle erzeugen, Vorschläge machen, wie die Regel später gegen Live-Marktdaten geprüft werden kann, und welche bestehenden Module sie verwenden könnten
- Weiterhin absolut: DG OS erfindet dabei niemals eine eigene Tradingregel — jeder Vorschlag ist zur Bestätigung durch Daniel gedacht, nie eine eigenmächtige Ergänzung von `rules/strategy.md`
- Reine Verhaltens-/Governance-Regel ohne UI oder neues Modul — reine Dokumentations-Änderung, keine funktionalen Code-Änderungen

### Geänderte Dateien
`app.js`, `CLAUDE.md`, `ROADMAP.md`, `docs/MARKET_BRAIN.md`, `rules/strategy.md`, `CHANGELOG.md`

---

## [0.18.2] — Neue Projektphase: Knowledge Mode

### Neu
- Neue dauerhafte Projektphase „Knowledge Mode" in `ROADMAP.md` und `CLAUDE.md` verankert (formaler Name für das bisherige „Wissensmodus"-Prinzip, jetzt vollständig als Phase 2 dokumentiert): Fokus liegt nicht mehr auf neuen Modulen, sondern auf der Digitalisierung von Daniels Trading-Wissen
- Neue Module werden ab sofort nur noch gebaut, wenn sie direkt zur Umsetzung einer definierten DG-Regel benötigt werden — keine weiteren Architektur-Module auf Vorrat, bis Daniel neue Anforderungen definiert
- Permanente Prioritätsreihenfolge dokumentiert: Denkweise dokumentieren → Regeln digitalisieren → Regeln implementieren → gegen echte Marktdaten testen → Performance messen → Verbesserungsvorschläge erzeugen → niemals eigenständig Regeln verändern
- `ROADMAP.md`s „Next phases"-Liste als abhängig von Knowledge Mode gekennzeichnet, statt als eigenständige Bauvorhaben
- Reine Dokumentations-/Governance-Änderung, keine funktionalen Code-Änderungen

### Geänderte Dateien
`app.js`, `CLAUDE.md`, `ROADMAP.md`, `CHANGELOG.md`

---

## [0.18.1] — Dauerhafte Projektregel: DG Learning Philosophy

### Neu
- Neue dauerhafte Projektregel dokumentiert (`CLAUDE.md`, `ROADMAP.md`, `docs/MARKET_BRAIN.md`): DG OS ist **keine Trading-KI**, sondern eine digitale Erweiterung von Daniel Gomes. Oberstes Ziel: „DG OS soll im Laufe der Zeit immer besser verstehen, wie Daniel Gomes denkt."
- Erlaubt: kontinuierliches Lernen aus echten Markt-/historischen Daten und Trading-Ergebnissen, Statistiken, Mustererkennung, Performance-Analyse, Verbesserungsvorschläge, alternative Szenarien, Wahrscheinlichkeitsvergleiche
- Niemals erlaubt: DG OS darf Tradingregeln niemals eigenständig ändern, überschreiben oder neue Regeln aktivieren. Jede Verbesserung muss explizit als Empfehlung gekennzeichnet werden — nur Daniel entscheidet über Übernahme, indem er selbst `rules/strategy.md` bearbeitet
- Gilt automatisch für alle künftigen Module, insbesondere Learning Engine, Reports, Statistics und jede künftige Auto-Trading-Arbeit
- **`ROADMAP.md`** neu angelegt: vollständige Modul-Roadmap (Ist-Stand, aktuelle Phase „Wissensmodus", nächste Phasen bis v1.0 Alpha) plus die neue Lern-Philosophie
- Reine Dokumentations-/Governance-Änderung, keine funktionalen Code-Änderungen

### Geänderte Dateien
`app.js`, `CLAUDE.md`, `ROADMAP.md` (neu), `docs/MARKET_BRAIN.md`, `CHANGELOG.md`

---

## [0.18.0] — Daniel Decision Engine (Modul 10): vollständige Architektur

### Neu
- **Daniel Decision Engine** (Modul 10): vollständige Architektur für WAIT/WATCH/READY/INVALID — liest HTF Bias, Structure Engine, Liquidity Engine, POI Engine, Premium/Discount und die DG Confidence Engine. Noch **keine** Tradingentscheidung, keine DG-Regeln, keine Entries, keine Alerts
- Vollständiges `DecisionState`-Datenmodell (Status, Confidence, Begründung, verfügbare/fehlende Module, Konflikte zwischen Modulen, erfüllte/fehlende Bedingungen, Regel-Status-Snapshot, vollständiger Modul-Snapshot) — bereit für künftige Konsumenten: Telegram Alerts, Reports, Replay, Learning Engine, Auto Trading
- `DG_RULES_DEFINED`: von Hand gepflegte Kopie der Status-Übersicht aus `rules/strategy.md` — solange kein Kapitel definiert ist, liefert die Engine ehrlich immer `WAIT` mit expliziter Begründung, nie eine erfundene Bewertung
- Konflikterkennung zwischen Modulen (z. B. HTF Bias vs. Structure Engine vs. POI-Mehrheitsrichtung) — rein mechanischer Abgleich, keine DG-Bewertung
- Gleiche Modularität wie POI/DG Confidence Engine: `DECISION_INPUT_MODULES`-Registry, jedes Modul liefert nur eine `input`/`describe`-Paarung
- Neue Karte „Daniel Decision Engine" im Dashboard

### Geänderte Dateien
`app.js`, `index.html`, `styles.css`, `docs/MARKET_BRAIN.md`, `rules/strategy.md`, `CHANGELOG.md`

---

## [0.17.0] — Structure Engine (Modul 9): reine Marktstruktur-Erkennung

### Neu
- **Structure Engine** (Modul 9): erkennt Swing High/Low, Higher High/Higher Low/Lower High/Lower Low, Break of Structure (BOS) und Change of Character (CHOCH) — sowohl interne als auch externe Struktur (zwei Fraktal-Fenstergrößen auf derselben H1-Kerzenreihe, keine zusätzliche API-Abfrage)
- Jedes erkannte Element als einheitliches Objekt: Typ, Label (HH/HL/LH/LL), Preis, Zeit, Timeframe, Bullish/Bearish, interne/externe Struktur, Status (Active/Broken/Confirmed), Confidence, zugehörige Session, HTF-Kontext
- Gleiche Modularität wie die POI Engine: der Detector kennt ausschließlich die eigene Kerzenreihe, keine Kopplung an andere Module — Anreicherung mit Session/HTF Bias passiert zentral in `enrichStructureContext()`
- Grundlage für DG HTF Bias, die Daniel Decision Engine, die Learning Engine, Reports und Alerts — noch bewusst **keine** Tradingentscheidung, keine Alerts, keine DG-Regeln
- Neue Karte „Structure Engine" im Dashboard mit interner/externer Bias-Anzeige und vollständiger Element-Liste

### Geänderte Dateien
`app.js`, `index.html`, `styles.css`, `docs/MARKET_BRAIN.md`, `rules/strategy.md`, `CHANGELOG.md`

---

## [0.16.1] — `rules/strategy.md`: Kapitel 0 „DG Philosophy" ergänzt

### Neu
- Neues Kapitel **0. DG Philosophy** vor Kapitel 1 eingefügt — bewusst keine Regeln, sondern Daniels grundlegende Sicht auf den Markt (Warum bewegt sich der Markt? Was ist Liquidität? Warum entstehen Sweeps/Order Blocks/Fair Value Gaps? Was ist das Ziel des Marktes? Wann wird grundsätzlich nicht gehandelt?) als künftiges Leitbild für die Auslegung aller anderen Kapitel
- Status-Übersicht und Kapitel-Modul-Zuordnung in `rules/strategy.md` entsprechend erweitert
- `CLAUDE.md` aktualisiert: „Wissensmodus"-Workflow dauerhaft dokumentiert — Regel → Implementierung → Tests → Deploy → BUILD FERTIG, ein Kapitel nach dem anderen, kein neues Feature ohne ausgefülltes Kapitel

### Geänderte Dateien
`app.js`, `CLAUDE.md`, `rules/strategy.md`, `CHANGELOG.md`

---

## [0.16.0] — `rules/strategy.md`: vollständige Architektur der Wissensbasis

### Neu
- **`rules/strategy.md`** von einem 7-Punkte-Platzhalter zur vollständigen, zentralen Wissensbasis von DG OS ausgebaut: 16 Kapitel (DG HTF Bias, DG Liquidity, DG Premium/Discount, DG Order Block, DG Valid FVG, DG Inverse FVG, DG Breaker, DG Confirmation, Entry, Exit, Risk Management, No Trades, Session-Regeln, News, Beispiele, Edge Cases)
- Jedes Kapitel mit Status-Marker (🔴 TODO / 🟢 DEFINIERT), Leitfragen als Orientierung und explizitem Platzhalter — noch **keine** erfundenen Regeln
- Status-Übersichtstabelle am Anfang des Dokuments für schnellen Fortschrittsüberblick
- Neue Zuordnungstabelle: welches Kapitel später von welchem Code-Modul gelesen wird (Market Brain, POI Engine, DG Confidence Engine, künftige Confirmation/Entry/Exit/Risk-Module)
- `CLAUDE.md` aktualisiert: verweist jetzt auf die vollständige Kapitelstruktur statt auf den alten 7-Punkte-Platzhalter

### Geänderte Dateien
`app.js`, `CLAUDE.md`, `rules/strategy.md`, `CHANGELOG.md`

---

## [0.15.0] — DG Confidence Engine (Modul 8) — Architektur

### Neu
- **DG Confidence Engine** (Modul 8): erstes Modul des künftigen Daniel Brain, direkt über dem Market Brain. Sammelt einen einheitlichen "Contribution Score" von jedem bestehenden Modul (Sessions, Liquidity Engine, Premium/Discount, HTF Bias, Fair Value Gap, Order Block) und berechnet daraus Confidence, Positive Faktoren, Negative Faktoren und Fehlende Faktoren
- Vollständig konfigurationsgetrieben (`CONFIDENCE_CONTRIBUTORS`), wie schon `POI_TYPE_DEFS`: ein neues Modul liefert künftig nur einen Registry-Eintrag mit eigenem Score — der Rest (Aggregation, Gruppierung, Darstellung) passiert automatisch
- Confidence ist bewusst nur ein transparenter Durchschnitt der verfügbaren Scores — keine erfundene DG-Gewichtung, da Daniels exakte Regeln noch nicht definiert sind. Genau diese Formel wird ersetzt, sobald sie es sind
- Bewusst noch **keine** finale Tradingentscheidung, keine Alerts, keine Entries
- Neue Karte „DG Confidence Engine" im Dashboard

### Geänderte Dateien
`app.js`, `index.html`, `styles.css`, `docs/MARKET_BRAIN.md`, `CHANGELOG.md`

---

## [0.14.1] — Dauerhafte Projektregel: DG-Methodik statt ICT/Standard-SMC

### Sonstiges
- Neue dauerhafte Projektregel dokumentiert (`CLAUDE.md`, `docs/MARKET_BRAIN.md`): DG OS digitalisiert Daniel Gomes' eigene Handelsweise — nicht ICT, nicht generische Smart-Money-Concepts, kein Standard-Indikator. Künftige Module heißen und werden definiert als DG Order Block, DG Valid FVG, DG Liquidity, DG HTF Bias, DG Confirmation, DG Decision Engine
- Alle bisherigen Module (Liquidity Engine, Fair-Value-Gap-Detector, Order-Block-Detector, HTF Bias) sind ab sofort explizit als technische Basis gekennzeichnet — generische/strukturelle Umsetzung, noch nicht Daniels DG-spezifisches Regelwerk. Anpassung erfolgt schrittweise, sobald die exakten DG-Regeln definiert sind
- Regel verankert: niemals generische Tradinglogik erfinden oder annähern, solange die exakte DG-Regel dafür noch nicht in `rules/strategy.md` steht — stattdessen Architektur vorbereiten und warten

### Geänderte Dateien
`app.js`, `CLAUDE.md`, `docs/MARKET_BRAIN.md`, `CHANGELOG.md`

---

## [0.14.0] — Market Brain Modul 7: POI Engine Stage 2/4 — Order Block Detector

### Neu
- **Order Block Detector** (`detectOrderBlocks`): zweite echte Erkennung der POI Engine — Architektur für den späteren "Daniel Order Block", noch keine finale Tradingbewertung. Erkennt strukturell die letzte gegensätzliche Kerze vor einer echten Displacement-Kerze (Range ≥ 1,5x Ø-Range, starker Close im äußeren Drittel)
- POI-Datenmodell um `impulseSize` (Impulsgröße), `displacement` (Displacement-Nachweis: Kerze, Range, Ø-Range, Ratio), `structureReference` (reserviert für künftige BOS/CHOCH Structure Engine) und `mitigationDetail` (reserviert für ein späteres, feineres Mitigation-Flag) erweitert — beide reservierten Felder bewusst `null`, nicht erfunden
- Gemeinsame Kerzen-Hilfsfunktionen (`localAverageRange`, `isZoneMitigatedAfter`) zwischen FVG- und Order-Block-Detector geteilt, ohne die Modularitätsregel zu verletzen — beide Detectoren bleiben vollständig unabhängig von Liquidity/Session/HTF Bias und kennen nur ihre eigene Kerzenreihe
- POI-Karte zeigt Order Blocks jetzt inklusive Displacement-Ratio und Impulsgröße im Kontext

### Geänderte Dateien
`app.js`, `index.html`, `docs/MARKET_BRAIN.md`, `CHANGELOG.md`

---

## [0.13.0] — Market Brain Modul 7: POI Engine Stage 2/4 — Fair Value Gap Detector

### Neu
- **Fair Value Gap Detector** (`detectFairValueGaps`): erste echte Erkennung der POI Engine. Klassische 3-Kerzen-ICT-Imbalance auf H1, mit intrinsischer Confidence (Gap-Größe relativ zum lokalen ATR), Fresh/Mitigated-Status (per Preisverlauf-Scan) und Entstehungskerze
- **Strikte Modularität**: Detector-Funktionen erhalten ausschließlich ihre eigenen Rohdaten (z. B. die H1-Kerzenreihe) und besitzen keinerlei Wissen über andere Module. Die Verknüpfung mit Liquidity, Session und HTF Bias passiert an genau einer Stelle im Market Brain (`enrichPOIContext()`), zentral für alle aktuellen und künftigen Detectoren
- POI-Datenmodell um `sourceCandle` (Entstehungskerze) und `relatedSession` erweitert
- `data/market.json` liefert jetzt `candles.h1` (72h-Stundenkerzen, wiederverwendet aus dem bestehenden Session-Engine-Fetch, kein zusätzlicher API-Call)
- POI-Karte im Dashboard zeigt erkannte Fair-Value-Gaps mit Preisbereich, Confidence, Status und Kontext (Session/Bias/Zone/Liquidity)

### Geänderte Dateien
`app.js`, `index.html`, `styles.css`, `.github/workflows/market-data.yml`, `docs/MARKET_BRAIN.md`, `CHANGELOG.md`

---

## [0.12.0] — Market Brain Modul 7: POI Engine (Stage 1/4 — Architektur)

### Neu
- **POI Engine** (Modul 7), erste von vier geplanten Stufen: Architektur. Vollständiges POI-Datenmodell (`createPOI()`) mit Typ, Preisbereich, Timeframe, Erstellungszeit, Status (Frisch/Mitigated), Stärke, Confidence, Grund, zugehöriger Liquidity, zugehörigem HTF Bias und Premium/Discount-Lage
- Registry für alle 8 geplanten POI-Typen (Order Block, Breaker, Fair Value Gap, Inverse Fair Value Gap, Mitigation Block, Rejection Block, Supply Zone, Demand Zone) — jeder mit eigenem, einzeln dokumentiertem Detector-Stub und `implemented`-Flag, damit Stufe 2 (Erkennung) einzelne Funktionen ersetzt statt die Architektur neu zu bauen
- Neue Karte „POI Engine" im Dashboard: zeigt ehrlich „Noch keine POIs erkannt" plus Typ-Registry mit Status („Aktiv" / „Erkennung folgt") — keine erfundenen Beispiel-Zonen
- Bewusst noch **keine** echte Erkennung, keine Bewertung, keine Anbindung an die Daniel Decision Engine — folgt in den nächsten drei Builds

### Geänderte Dateien
`app.js`, `index.html`, `styles.css`, `docs/MARKET_BRAIN.md`, `CHANGELOG.md`

---

## [0.11.0] — Market Brain Modul 6: Liquidity Engine

### Neu
- **Liquidity Engine** (Modul 6): 12 Liquiditäts-Level (Daily/Weekly/Monthly High & Low, Asia/London/New York High & Low), jedes mit Preis, Typ, Session/Zeitraum und Status — `ACTIVE`, `TOUCHED`, `SWEEPED`, `INVALID`
- Konfigurationsgetriebenes Modell (`LIQUIDITY_LEVEL_DEFS`), wie schon bei der Session Engine — ein 13. Level bedeutet einen neuen Eintrag, keine neue Funktion
- Status-Logik funktioniert identisch für noch laufende Zeiträume (können per Konstruktion nie „sweeped" sein) und bereits abgeschlossene (echte Sweeps erkennbar) — ohne separate „ist der Zeitraum geschlossen"-Prüfung
- Noch bewusst **keine** Tradingentscheidung, kein Alert, keine Confirmation — reine Status-Engine als Grundlage für die spätere Daniel Decision Engine, Alerts, Reports und Learning Engine
- Neue Karte „Liquidity Engine" im Dashboard, unterhalb von Premium/Discount & HTF Bias

### Geänderte Dateien
`app.js`, `index.html`, `styles.css`, `docs/MARKET_BRAIN.md`, `CHANGELOG.md`

---

## [0.10.0] — Market Brain Modul 4 + 5: Premium/Discount & HTF Bias

### Neu
- **Premium/Discount Engine** (Modul 4): vollständiges Objekt pro Timeframe (Daily/Weekly/Monthly) statt nur true/false — Equilibrium, Distance to EQ, aktuelle Zone, `isPremium`/`isDiscount`/`isEquilibrium`
- **HTF Bias Engine** (Modul 5): Bias, Confidence, Trend Strength, Reason — bewusst als struktureller Proxy (Preis vs. Daily/Weekly/Monthly Open) gekennzeichnet, noch nicht Daniels echtes Regelwerk. `lastBOS`/`currentStructure` sind reserviert, aber `null`, bis eine echte Struktur-Engine existiert
- `MarketBrain`-Aggregator-Objekt: gemeinsame Datenbasis, auf der künftig Daniel Brain (Decision/Scenario/Risk Engine) und System-Layer (Alerts/Reports/Learning/Statistics) aufbauen
- Semantic Versioning eingeführt (dieses Changelog, Versionsanzeige im Interface)

### Geänderte Dateien
`app.js`, `index.html`, `styles.css`, `docs/MARKET_BRAIN.md`, `CHANGELOG.md` (neu)

---

## [0.9.0] — Market Brain Modul 3: Session Engine

### Neu
- Wiederverwendbare Session-Architektur (Asia/London/New York): Status (Bevorstehend/Aktiv/Geschlossen), High/Low/Range
- Server-seitige Intraday-Datenabfrage mit robuster "echte Kerze finden"-Logik (72h Rückblick, überspringt Wochenend-Platzhalter)

### Geänderte Dateien
`.github/workflows/market-data.yml`, `app.js`, `index.html`, `styles.css`, `docs/MARKET_BRAIN.md` (neu)

---

## [0.8.1] — Doku: Kommunikationspräferenz

### Sonstiges
- `CLAUDE.md`: Regel für Abschluss-Signal + weiterleitbare Zusammenfassung nach jedem Build dokumentiert

---

## [0.8.0] — Market Brain Modul 2: Weekly/Monthly Range

### Neu
- Weekly & Monthly Open/High/Low, gleiche robuste Kerzen-Logik wie Modul 1

### Geänderte Dateien
`.github/workflows/market-data.yml`, `app.js`, `index.html`

---

## [0.7.1] – [0.7.5] — Daily-Range-Fixes (5 Iterationen)

### Bugfixes
- Daily High/Low zeigte am Wochenende/Periodenwechsel eine unrealistisch enge Range (z. B. $0.26 statt der echten ~$142 Tagesspanne)
- Ursache: TwelveData liefert für jeden Kalendertag eine Kerze, auch für Tage ohne echten Handel (flacher Platzhalter statt Auslassung), und rollt Tagesgrenzen anders als reines UTC-Kalenderdatum
- Finale Lösung: Kerzen nach Spannweite (nicht nach Datum) bewerten, vorwärts durch mehrere Tage scannen, bis eine Kerze mit echter (> 0,1 % vom Preis) Range gefunden wird
- Zusätzlich: ehrlicher Hinweistext im Interface, wenn der Markt gerade geschlossen ist

### Geänderte Dateien
`.github/workflows/market-data.yml`, `app.js`

---

## [0.7.0] — Echtzeit-Preis-Stream

### Neu
- Optionaler TwelveData-WebSocket-Stream für sekundengenaue Live-Preise direkt im Browser (bewusste Entscheidung: API-Key liegt dafür sichtbar im Frontend-Code, im Gegenzug für echtes Live-Update statt 15-Minuten-Takt)

### Geänderte Dateien
`app.js`, `index.html`, `styles.css`

---

## [0.6.0] — Echte Marktdaten angebunden

### Neu
- XAUUSD Live-Preis, Daily Open/High/Low über TwelveData (kostenloser Tarif), automatisiert per GitHub Actions alle 15 Minuten
- Ehrlicher LIVE/OFFLINE-DEMO-Status statt erfundener Zahlen, wenn keine echten Daten verfügbar sind

### Geänderte Dateien
`.github/workflows/market-data.yml` (neu), `app.js`, `index.html`, `README.md`

---

## [0.5.1] — Eigene Schriftarten

### Verbessert
- Chakra Petch (Überschriften/Chrome) + JetBrains Mono (Daten) selbst gehostet statt Systemschriften, für ein konsistentes Erscheinungsbild auf jedem Gerät

### Geänderte Dateien
`styles.css`, `sw.js`, `fonts/` (neu)

---

## [0.5.0] — HUD-Terminal-Redesign

### Verbessert
- Emoji durch ein einheitliches SVG-Icon-System ersetzt
- Status-Ticker-Leiste, größeres Hero-Panel mit Gauge-Tickmarks und Radar-Reticle
- Responsives Multi-Panel-Layout ab 1080px Breite statt gestreckter Handy-Spalte
- Market Events als farbcodiertes Log statt Emoji-Marker

### Geänderte Dateien
`index.html`, `app.js`, `styles.css`

---

## [0.4.1] — Jarvis-HUD-Politur

### Verbessert
- Animierter Confidence-Ring, pulsierende Live-Status-Punkte, atmendes Logo-Glühen, Boot-Sequenz-Animation der Cards

### Geänderte Dateien
`app.js`, `index.html`, `styles.css`

---

## [0.4.0] — Entscheidungslogik & Projekt-Leitplanken

### Neu
- WAIT/WATCH/READY-System mit erklärbarer, itemisierter Begründung (`computeDecision()`) statt binärem WAIT/SELL
- `docs/VISION.md` (Daniels vollständige Projektvision) und `CLAUDE.md` (verdichteter Leitfaden für künftige Sessions) als dauerhafte Referenz
- `rules/strategy.md`-Gerüst für Daniels Trading-Regelwerk

### Geänderte Dateien
`app.js`, `index.html`, `styles.css`, `docs/VISION.md` (neu), `CLAUDE.md` (neu), `rules/strategy.md` (neu)

---

## [0.3.0] — Zeitbewusstes Dashboard

### Neu
- Begrüßung ("Guten Morgen/Tag/Abend/Nacht, Daniel Gomes") und aktuelle Session nach Uhrzeit
- Telegram-Heartbeat-Workflow (Server-seitiger Verbindungstest über GitHub Actions)

### Geänderte Dateien
`app.js`, `index.html`, `styles.css`, `.github/workflows/telegram-heartbeat.yml` (neu)

---

## [0.2.1] — Live-Vorschau

### Neu
- GitHub Pages Auto-Deploy bei jedem Merge nach `main`, damit der aktuelle Stand jederzeit unter einem festen Link einsehbar ist

### Geänderte Dateien
`.github/workflows/deploy-pages.yml` (neu), `README.md`

---

## [0.2.0] — Telegram-Integration & erstes Jarvis-Theme

### Neu
- Client-seitige Telegram-Anbindung (manuelles/automatisches Senden des Briefings)
- Erstes dunkles Jarvis-HUD-Farbschema (Cyan/Gold-Akzente)

### Geänderte Dateien
`app.js`, `index.html`, `styles.css`, `README.md`

---

## [0.1.0] — Initial Alpha

### Neu
- Erste statische PWA mit simulierten Alpha-Buttons (Asia Session / Sweep / Bearish Engulfing) zur Demonstration des WAIT/SELL-Konzepts
