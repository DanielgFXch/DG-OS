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

## Änderungen ab 0.63.0

Das Briefing in gold-radar.js steht vor den Details. Es verwendet die Struktur
von computeTimeframeBrain und trennt sie von der vollständigen DG-Bias- und
Entry-Prüfung. Die Checklisten werden weiterhin ausschliesslich manuell gesetzt.

Ohne Twelve-Data-Kerzen gelten für drei Märkte zusätzliche Quellen, die die
Tabelle oben ergänzen. Für XAGUSD liefert Gold API einen Spotpreis (Abruf alle
30 Sekunden bei sichtbarem Markt, Ablauf nach 90 Sekunden). Currency API über
jsDelivr liefert XAG/USD-Vergleichswerte für die UTC-Daten einen und sieben Tage
zuvor. Diese sind weder Hoch/Tief noch Kerzen und lösen keine Signale aus.

Für NAS100 und SP500 erzeugt node scripts/build-radar-reference.js aus Yahoo
Finance ^NDX und ^GSPC eine datierte Tagesübersicht. market-data.yml schreibt
data/radar-reference.json bei erfolgreichen Läufen mit dem Gold-Snapshot fort.
Bei Fehlern bleibt das Datum der letzten verifizierten Sitzung erhalten.
Die öffentliche Quelle kann Anfragen begrenzen. Keine Garantie für Intraday-Daten.
Der externe TradingView-Link bleibt separat verfügbar.

## 0.64.0 · London, New York und BTC/ETH

D1-Ausfall blockiert keine unabhängige M5/M15-Musterprüfung. Struktur und Entry
bleiben getrennt. radar-session.js verlangt volle UTC-Fenster. Asia 00–08,
London vor NY 08–13, NY 13–21. Ein M5-Schluss zurück vor NY belegt den Sweep.
Ein bereits berührtes Gegenziel ist keine neue Idee. Die M15-Referenz aus Daniels
Bild verbindet das erste Tief der vorherigen NY-Session mit dem höheren Asia-Tief
und prüft ab 08 Uhr den ersten Schluss darunter. Keine Bewertung der Stärke.
Die App-Zeiten können von TradingView abweichen.

BTC/ETH laden gegenseitig nur M15 nach. Pearson-Korrelation von 96 synchronen
15-Minuten-Logrenditen als Statistik ohne Signalgrenze. Der ETH-Vergleich trennt
voriges Asia- und NY-Tief. Replay mit originalen öffentlichen Kraken-OHLC-Dateien
über node scripts/test-radar-session.js btc5.json btc15.json eth15.json.

## 0.65.0 · Positive Korrelationspaare

In radar-session.js definiert partner() ausschliesslich BTCUSD/ETHUSD,
EURUSD/GBPUSD, XAUUSD/XAGUSD und NAS100/SP500. Für Kraken nutzt radar-feeds.js
beide M15-Reihen und vergleicht 96 zeitgleiche geschlossene Logrenditen (24 h).
Ein eindeutiger Asia-Sweep mit Rückkehr des Partners wird getrennt erwähnt.
Fehlen M15-Werte, entfällt der Intraday-Vergleich.

scripts/build-radar-reference.js prüft die 20 Schlussdaten der US-Indizes
(19 Renditen) und sammelt täglich gemeinsame Currency-API-Referenzen aus der
jeweiligen USD-Tabelle. Für XAU/XAG sowie den FX-Tagesvergleich werden die
letzten 21 lückenlosen Tageswerte verwendet. Die Umkehrung der USD-Notierung
ergibt USD pro Unze bzw. Währungseinheit. Das sind keine Intraday-Kerzen.

Die Pearson-Korrelation beschreibt den gewählten Zeitraum. interpret() prüft
getrennt die letzte Rendite beider Märkte, den Partner-Sweep und den Bezug zur
vorhandenen Struktur. Keine positive Bestätigung bei r <= 0. Eine Divergenz
bezeichnet hier die Gegenbewegung im letzten Intervall, kein SMT-Signal.
Keine Mindeststärke ausgedacht, keine Entry-Freigabe. Test mit
node scripts/test-radar-pairs.js. Live-Seite nach einem Wechsel auf alle acht
Symbole prüfen, einschliesslich richtiger Zuordnung der Prozentangaben.
