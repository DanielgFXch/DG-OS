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

## 0.66.0 · Paarvergleich nach Liquidity Sweeps

Die Hauptaussage im Briefing stammt aus sessionPairs bzw. indexPairs in
radar-session.js. Die statistische Korrelation ist als Detail erhalten.
Für jedes Symbol eigene Hochs und Tiefs bilden. Referenzfenster sind Asia
00–08 UTC, London 08–16 UTC und NY des Vortags 13–21 UTC. Die Prüfung beginnt
nach dem jeweiligen Fenster. Beide M15-Reihen müssen vom Beginn des Fensters
bis zum letzten geprüften Schluss lückenlos sein. Der separate M5-Radar kann
deshalb einen anderen Zeitpunkt melden.

Nur Überschreiten und Schluss zurück zählt als Sweep. Gleichheit ist eine
Berührung. Ein erneuter Schluss jenseits des Levels hebt die aktuelle Rückkehr
auf. Einseitiger Sweep setzt beim Partner ein gehaltenes oder nur berührtes
Level voraus. Gegensätzliche Divergenzen werden gemeinsam genannt. Kein Entry.

Kraken liefert M15 für Krypto und FX. Twelve Data liefert mit vorhandenem
Browser-Key optional zwei M15-Reihen für Metalle oder FX. Ohne lokalen Key
kann der Gold-Workflow zusätzlich Silber lesen. scripts/build-metal-sweeps.js
nutzt frühestens nach 61 Sekunden die vorhandenen Zugangsdaten, maximal einen
Versuch pro gespeichertem Stundenstand von 08 bis 21 UTC ausser Samstag.
Nur abgeleitete Daten in radar-reference.json speichern. Vergleiche eines
anderen UTC-Tages verwerfen. Tarif, Quoten und erfolgreiche Gold-Läufe sind
Voraussetzungen. Für NDX/SPX die letzten zwei identischen US-Handelstage
anhand von Tageshoch, Tagestief und Schluss vergleichen. Kein Asia-Ersatz.

## 0.67.0 · Arbeitsablauf

radar-desk.js lädt in der sichtbaren Trading-Ansicht gemeinsame M15-Kerzen
über radar-feeds.js. Hinweise beginnen nach dem ersten Vergleich. US-Tagesdaten
und datierte Metallsnapshots bleiben separat. Ein fehlender Partner ist ungeprüft.
Das Journal liegt nur im Browser unter dgos.radar.journal.v1. JSON regelmässig
exportieren. Eigene Beispiele ändern die Strategie nicht automatisch.

radar-plan.js führt die Befunde aus gold-radar.js zusammen. Nächstes offenes
Level und ein erneuter M5-Schluss am oder jenseits des gesweepten Levels sind
Beobachtungskriterien, keine SL- oder TP-Regeln. Risiko und News bleiben manuell.
Der Rückblick rekonstruiert um 13 UTC die London-Idee und prüft bis 21 UTC
oder zum letzten abgeschlossenen M5-Schluss. Zeiten beziehen sich auf Kerzenschlüsse.
Lücken schliessen die Sitzung aus. Gleiche Kerzen bleiben mehrdeutig. Die geladenen
Sitzungen liefern keine belastbare Erfolgsquote.

## 0.68.0 · Flip Candle

Vorläufige Beobachtung aus Daniels XAUUSD-Beispielen. Die letzten drei
geschlossenen Kerzen im jeweiligen Zeitrahmen müssen lückenlos sein.
Zwei gleiche Richtungen, dann eine Gegenkerze. Dojis unterbrechen die Folge.
Engulfing bleibt separat. Bewegung vom ersten Open zum Extrem der zwei
Vorkerzen, Lage relativ zur zuletzt vor Musterbeginn abgeschlossenen Session
mit vollständigen M5-Daten. Keine automatische Bewertung der Range-Mitte.
Nur ein im Radar belegter erster Durchbruch während der beiden Vorkerzen
mit M5-Rückkehr spätestens zum Flip-Schluss und Flip-Schluss zurück im Level
zählt als passender Sweep. Erneuter Verlust wird angezeigt. FVG-Kontakt bezieht
sich nur auf die ausgewählten offenen H1/H4-Zonen, die vor dem Muster bestanden.
Keine Inducement-Automatik, kein CRT, keine Änderung der Entry-Regeln.
Test mit node scripts/test-radar-flip.js.

## 0.69.0 · M5 im Radar

Daniel akzeptiert ein M5-Engulfing als eigenständige Bestätigung bei passendem
Setup. Grössere Körper zählen für ihn stärker. Anzeige des absoluten Körpers
und des Faktors relativ zum Vorkörper ohne Mindestfaktor oder Erfolgsprognose.
Vorläufig strenge Auslegung für die Radar-Prüfung anhand des BTC-Beispiels
um 19:10 Uhr. Vollständige Körperüberdeckung und Schluss jenseits des
vorherigen Hochs bzw. Tiefs. Beide Merkmale getrennt anzeigen. Genaue
Grenzfälle bleiben offen. Die bestehende Sweep-, FVG- und Kontextprüfung bleibt.
M15-Kerzen bleiben Datenquelle des Paarvergleichs. Kein eigenes M15-Muster
erforderlich. Keine Änderung an READY, Backend oder rules/strategy.md.

## 0.69.1 · Obere Dochte

Daniel markiert auch Kerzen mit grossem Körper. Provisorische Anzeigefilter
auf M5/M15 unabhängig von der Farbe. Oberer Docht mindestens 30 % der Spanne
und länger als der untere. Engere Shooting-Star-Form nach bullischer Vorkerze
mit höherem Hoch der aktuellen Kerze, bestehender bärischer Rejection,
oberem Docht mindestens zweimal so lang wie der Körper und unterem Docht
höchstens so lang wie der Körper. Dojis nur als Docht. Sekundäre Beobachtung.
Im M5-Rückblick die jüngste passende Folge der letzten drei Stunden mit
maximal drei oberen Dochten an höheren Hochs als der jeweiligen Vorkerze
nach strengem bärischem Engulfing. Zeiten im Verlauf sind Kerzenbeginn CH.
Keine Aussage über gemeinsame Zone oder Gültigkeitsdauer. Test mit
node scripts/test-radar-plan.js.

## 0.70.0 · Bärische Engulfing-Range

Daniel bestätigt den Bezug der grauen Box zum früheren M5-Engulfing.
Vorläufige Umsetzung mit Hoch und Tief inklusive Dochten. Nach einem
M5-Schluss darunter zählt erst eine spätere Berührung als Rücklauf.
Obere Dochte müssen die Range schneiden. Ein Schluss über dem Hoch beendet
die Beobachtung. Überlappende Zonen bleiben unabhängig. Anzeige bevorzugt
die jüngste offene Zone mit Docht, dann Rücklauf, dann offene Range.
Drei Stunden Rückblick, maximal drei Dochte sichtbar. Keine Entry-Regel.

## 0.71.0 · Märkte und Muster

radar-options.js initialisiert alle acht Märkte mit allen fünf Optionen.
dgos.radar.options.v1 enthält nur boolesche Einstellungen pro Symbol.
watch gilt für den Überblick. Manuell geöffnete Märkte bleiben analysierbar.
m5 und m15 steuern Engulfings im Radar, flip und wick die beiden Zeitrahmen.
range prüft den bärischen M5-Rücklauf als eigenes Muster einschliesslich der
dafür nötigen Engulfings und Dochte. Watchlist und Tagesreset bleiben separat.
Der sichtbare Überblick prüft geschlossene Kerzen alle fünf Minuten. Er darf
für einen Vergleich den M15-Partner nachladen. Muster sind Beobachtungen,
automatische Hinweise bleiben auf die bestehenden M15-Divergenzen begrenzt.
Kraken für BTC/ETH/EUR/GBP, Gold-Snapshot und vorhandene Einzelansichten.
Optional pro Seitenaufruf Twelve Data für Metalle und Indizes, je ausgewähltem
Symbol mit aktiven Mustern bis zu ein zusätzlicher M5-Abruf pro Zeitfenster.
M15 wird daraus aggregiert. Datenlücken oder abgelaufene Kerzen bleiben ungeprüft.

## 0.71.1 · Safari / WebKit

candleTimeToIso muss Tagesdaten explizit auf T00:00:00Z normalisieren.
YYYY-MM-DDZ bricht in WebKit bei toISOString ab. Ein funktionierender
M5/M15-Überblick prüft den D1-Pfad nicht. Bei Analysefehlern bleiben nur
marktgeprüfter Kurs und Quelle mit Datum sichtbar, keine Setup-Freigabe.

## 0.72.0 · Persönliches Briefing

Der Vordergrundscan läuft jetzt auf Home und Trading. radar-focus.js
ordnet aktuelle M5/M15-Beobachtungen ein. Er verwendet vollständige
Sessionverläufe und die erste Rückkehr nach Durchbruch. Ein späterer
Schluss auf der Ausbruchsseite verwirft die Rückkehr. Ein unberührtes
Gegenziel, Sweep und ausgewähltes Engulfing nach dem Sweep haben Vorrang
vor einem Szenario ohne Muster, einem Partnerhinweis oder einem isolierten
Muster. Keine Erfolgswahrscheinlichkeit. D1/H4, POI, Risiko und News bleiben
separate Prüfungen. Die Reihenfolge ist eine Arbeitshilfe, keine Entry-Regel.
Hinweise im Marktüberblick sind optional und nur im Vordergrund sichtbar.
Lokale Einträge speichern scenario und optional lesson. Bei gleichem Symbol,
Session und Sweep-Seite ist die jüngste eigene Notiz im Fokus aufklappbar.
Kein automatisches Training, keine Veränderung der Regeln aus Journaltext.

## 0.73.0 · Hintergrundmeldungen

Die PWA verwendet radar-background.js, der Service Worker öffnet bei einem
Klick ?radar=SYMBOL#trading. iOS ab 16.4 benötigt die installierte Home-App,
eine gültige JARVIS-Gerätesitzung und die Zustimmung des Nutzers. Einstellungen
sind pro Gerät. Beim Ausschalten löscht die Funktion das Abo. Nur aktivierte
Märkte mit M5 oder M15 Engulfing werden gemeldet. Partnerdaten dienen dem
Konfliktcheck. Bei Netzfehlern kann die letzte gespeicherte Auswahl fortgelten.

Supabase-Projekt jzvnmhfhyvmmbontsoej, Migration 202701020001_dgos_radar.sql,
Edge Function dgos-radar. verify_jwt=false wegen eigener Prüfung der
Gerätesitzung und Eigentümerbindung bzw. des Cron-Secrets im Vault.
VAPID-Schlüssel und Abos sind nur für den Server lesbar. Cron läuft eine
Minute nach der M5-Grenze und ruft die Funktion nur bei aktiver Auswahl auf.
Die Funktion reserviert den letzten Fokus-Schlüssel je Gerät und Markt vor
dem Versand. Bei Versandfehlern keine Zustellgarantie. TTL 120 Sekunden.
Kein Auftrag und keine Entry-Freigabe.

Kraken liefert vier Märkte. Yahoo Finance liefert ^NDX und ^GSPC als
USD-Kassaindizes, möglicherweise verzögert. Für das Briefing braucht es 78
geschlossene M5-Kerzen vom letzten Werktag und lückenlose aktuelle US-Kerzen
ab 09.30 America/New_York. Feiertage und verkürzte Vortage werden ausgelassen.
Der Tagesvergleich im Marktüberblick bleibt getrennt.
Für den optionalen Metallabruf muss ein berechtigter Twelve-Data-Schlüssel
als DG_RADAR_TWELVE_KEY in Supabase Edge Function Secrets hinterlegt werden.
Vorher Tarif und Kontingent prüfen. Beide Metalle können zusammen 576 Abrufe
pro Tag im Hintergrund plus Vordergrundabrufe verursachen. Keine Übertragung
des lokalen Schlüssels. Ohne Secret keine Metall-Pushs.

Verifiziert mit WebKit 320/390 und Chromium 1440, simuliertem Push-Abo auf
390/1440, HTTP 401 ohne Gerät und serverseitigem Test ohne Versand inklusive
VAPID und Verschlüsselung. Vier Kraken-Märkte aktuell, beide US-Indizes am
letzten Kassaschluss. Reale iOS-Zustellung und offener US-Handel noch ungeprüft.
Der separate Kraken-Test mit System-CA und Umgebungsproxy bestätigte BTCUSD
über WebSocket und ETHUSD über REST mit allen fünf Zeitrahmen.

## 0.73.1 · Marktauswahl

radar-desk.js trennt die Rangfolge auf Home vom gewählten Markt im Trading.
radar-market aktualisiert die Karte im aktuellen M5-Zeitfenster ohne neuen
Netzabruf. Beim Wechsel BTC → ETH → Gold auch bei fehlenden Daten prüfen,
dass grFocus und tradingWorkspace.dataset.asset zusammenpassen.

## 0.74.0 · Trading-Layout

In index.html enthält grPrimary den Kurs und grFocus sowie die aufklappbare
Marktanalyse grAnalysis. gold-radar.js aktualisiert grDirection zusammen mit
grBrief. grSecondary bündelt Marktüberblick, Journal, Muster und Push. Ab
1000 px stehen beide Bereiche nebeneinander. grLevels enthält die Tabellen.
Bei Tests erst die jeweiligen Details öffnen. Mobil schliesst ein Klick
auf ein Symbol die Watchlist, ein Häkchen bleibt separat bedienbar.

## 0.75.0 · Richtung und Ereignisfolge

radar-story.js bereitet die vorhandenen Fokus-Level und M15-Paarvergleiche
für die Anzeige auf. radar-structure liefert die bestehenden Strukturstimmen
des ausgewählten Markts. BUY/SELL bezeichnen die D1/H4-Tendenz oder den
ausgewiesenen einzelnen Zeitrahmen. Bei Konflikten, historischen Daten
oder fehlender aktueller Prüfung bleibt WARTEN. Keine Orderfreigabe.
Zeiten beziehen sich auf Kerzenschlüsse, nicht auf genaue Tick-Zeitpunkte.
Browserprüfung bei 320/390/1440 mit BTC und Gold. BUY und SELL zusätzlich
mit kontrollierten Testdaten in scripts/test-radar-story.js geprüft.

## 0.76.0 · Interpretation

radar-story.js interpret() erzeugt die drei Abschnitte der Trading-Karte
aus dem Fokus, der Struktur und den lokalen Einstellungen. gold-radar.js
liefert offene H1/H4-Zonen in Rücklaufrichtung und Gegenrichtung sowie den
Prüfstand der bestehenden Regeln. Eine mögliche Zone belegt keinen Kontakt.
Die Richtung ist keine Entry-Freigabe. Die Zeitleiste liegt unter Zeitverlauf.
Tests in scripts/test-radar-story.js prüfen auch fehlende und widersprüchliche
Daten, aktive Zeitrahmen und eine bereits vorliegende M5-Bestätigung.

## 0.77.0 · Asia-Vergleich

radar-sweeps.js verarbeitet vollständige geschlossene M5- und M15-Reihen
getrennt. Pro Level bleibt der erste bestätigte Sweep sichtbar. Ein späterer
Schluss am oder jenseits des Levels hebt die Rückkehr auf. Nach erneutem
Überschreiten und Schluss zurück wird die erneute Rückkehr dokumentiert.
Diese Historie erzeugt weder ein neues Signal noch eine Push-Meldung.
Der Vergleich verwendet standardmässig 00–08 UTC. Ein eigenes Zeitfenster
in UTC oder Europe/Zurich wird lokal unter dgos.radar.asia.compare.v1
gespeichert. Mehrdeutige oder fehlende Zeitgrenzen beim Wechsel der
Sommerzeit bleiben ungeprüft. Keine Asia-Berechnung aus US-Kassakursen.
TradingView-Screenshots sind keine OHLC-Quelle. Für einen direkten Abgleich
müssen Börse, Indikatorregeln und Sessionzeiten übereinstimmen.
