# Arbeit an DG OS

- Zuerst PROJECT_CONTEXT.md, CLAUDE.md, docs/VISION.md, rules/strategy.md und ROADMAP.md lesen. Daniel pflegt das Regelwerk.
- Vor Änderungen main und lokale Arbeit prüfen. Automatische Datencommits in data/ und state/ erhalten. Kein Push auf main ohne Veröffentlichungsauftrag.
- Keine Ersatzkurse, angenommenen Signalregeln oder API-Keys im Repository. Quellzeit, Symbol, Kerzenschluss und Aktualität separat prüfen. TradingView-Charts sind keine JARVIS-Datenquelle.
- Bestehende Detektoren in marketBrain.js verwenden. Technische Beobachtungen und Entry-Freigabe getrennt halten. Session-Speicherschlüssel und Zeitzonen beibehalten.
- Lokal aus dem Projektordner mit python3 -m http.server 8080 starten. /#trading bei 320, 390 und 1440 px prüfen. Gold als Start, Wählrad, Watchlist, beide Häkchen, Reload, Zürcher Tageswechsel, Datenverlust und schnellen Marktwechsel testen.
- npm run test:jarvis-actions sowie node scripts/test-browser-trading-brain.js, node scripts/test-london-liquidity-radar.js und node scripts/test-trading-evidence-gate.js ausführen. Für den öffentlichen Netztest mit Node 22+ node scripts/test-radar-kraken.js verwenden.
- Für Releases package.json, CHANGELOG.md, ROADMAP.md, Asset-Parameter in index.html und Cache in sw.js abgleichen. Konkrete Testgrenzen dokumentieren.
- Für Sessionplan und Paarvergleich node scripts/test-radar-plan.js und node scripts/test-radar-pairs.js ausführen. Journal, JSON-Export und fehlende Partnerdaten im Browser prüfen.
- Nach Änderungen der Marktauswahl node scripts/test-radar-options.js ausführen und Gold/BTC getrennt nach Reload testen.
- Bei Änderungen an Kerzen oder Zeitstempeln node scripts/test-candle-time.js ausführen und Gold sowie BTC mit geladenen Tageskerzen in WebKit prüfen.
- Fokus mit node scripts/test-radar-focus.js sowie Home → Trading, pausierter Auswahl und Journal nach Reload prüfen.
- Für Push und Kassasessions zusätzlich node scripts/test-radar-background.js prüfen. Bei Änderungen an marketBrain.js, radar-plan.js, radar-focus.js, radar-session.js, radar-feeds.js oder radar-patterns.js auch die Edge Function dgos-radar mit denselben Dateien neu bündeln. Beim flachen Upload die relativen Imports auf ./ umstellen. Cron mit dry=true ohne Versand prüfen. Keine echten Testmeldungen ohne Auftrag.
- Trendanzeige mit node scripts/test-radar-story.js prüfen. Den Ablauf vor und nach dem Sweep getrennt testen. Die Farbe gibt keine Entry-Freigabe.
- Sessionhistorie mit node scripts/test-radar-sweeps.js testen. Speichern der Vergleichszeiten darf die Marktauswahl nicht ändern.
