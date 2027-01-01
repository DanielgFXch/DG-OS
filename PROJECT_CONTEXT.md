# DG OS / JARVIS

Persönlicher Trading-Assistent von Daniel Gomes. Die statische PWA läuft unter
https://danielgfxch.github.io/DG-OS/#trading. Ein Push auf main veröffentlicht
über deploy-pages.yml. Basis dieser Änderung ist main bei 3b9c5a5.
Die Versionsquelle ist package.json.

## Daten und Verantwortung

| Märkte | Quelle im Radar | Verifiziert für 0.62.0 |
| --- | --- | --- |
| XAUUSD | data/market.json aus market-data.yml, optional BrowserGoldFeed mit Twelve Data | Historischer Snapshot. Kein aktueller Tick geprüft |
| BTCUSD, ETHUSD | Kraken v2, Trades und OHLC | REST-Trade und fünf aktuelle Intervalle. Chromium empfing Kraken-v2-Snapshots und fortlaufende Trades |
| EURUSD, GBPUSD | Kraken ohne Schlüssel, sonst Twelve Data | Öffentliche Kraken-M5-Antworten und WebSocket-Updates in Chromium. Börsenplätze können abweichen |
| XAGUSD, NAS100, SP500 | Twelve Data XAG/USD, NDX, SPX | Tarif und Symbolzugriff offen. Ohne Key nur TradingView-Ansicht |

TradingView liefert Logos und eingebettete Charts. Die App liest keine Kurse aus
dem Chart. Twelve Data liefert im zusätzlichen Radar abgeschlossene Kerzen,
keine laufenden Trades. Es gibt keine neue kostenpflichtige Infrastruktur.
Der vorhandene GitHub-Secret ist für die Action bestimmt und gehört nie ins HTML.

## Ablauf

navigation.js öffnet tradingWorkspace. gold-radar.js verbindet die acht
Originalbuttons mit Wählrad und Checkliste. Die Häkchen liegen lokal unter
dgos.radar.analysis.v1.<lon|ny>.<symbol> mit Zürcher Kalendertag.
Die Sessionfenster selbst bleiben in UTC. radar-feeds.js lädt nur den aktiven
Markt. Kraken-REST prüft bei fehlendem Stream höchstens alle 15 Sekunden den
letzten Trade. Trades ab 20 Sekunden Alter verfallen. Der letzte bekannte
Kerzenschluss trägt seinen eigenen Zeitstempel.

marketBrain.js stellt die technischen Detektoren bereit. Kapitel 2, 4, 5 und 8
in rules/strategy.md bestimmen die Interpretation. Der Radar zeigt interne
Strukturbrüche, OB-Kandidaten, FVG-Überlappungen und die beobachtete Reihenfolge
von Sweep und Engulfing. Er prüft keine vollständige HTF-Freigabe. Ein fehlender
Treffer schliesst andere DG-Setups nicht aus. Browser-Entries bleiben WAIT.
