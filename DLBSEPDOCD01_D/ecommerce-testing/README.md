# E-Commerce-Testprojekt

Demo-Shop für AP4–AP6 mit React/TypeScript, Spring Boot, PostgreSQL, Jest, JUnit und Playwright. Die Anwendung simuliert Zahlungen; es werden keine echten Zahlungsdaten verarbeitet.

## Anwendung starten

Voraussetzungen: Docker Desktop mit laufender Linux-Container-Engine. Die Forgejo- und Datenbank-Infrastruktur wird im Projektstamm gestartet mit:

```powershell
Copy-Item .env.example .env
# Ersetze beide Platzhalter in .env durch eigene zufällige Werte.
docker compose up -d
```

Die Anwendung (Backend und Frontend) wird bei Bedarf zusätzlich gestartet mit:

```powershell
docker compose --profile application up -d --build backend frontend
```

Optionale Metriken und Schwellenwert-Alarmierung für JVM, HTTP-Anfragen und fehlgeschlagene Anmeldungen wird gestartet mit:

```powershell
docker compose --profile application --profile monitoring up -d --build backend frontend prometheus
```

Prometheus ist unter <http://localhost:9090> erreichbar. Die Alarmregel für wiederholte fehlgeschlagene Anmeldungen ist dort sichtbar. Für Benachrichtigungen an Betriebsteams muss eine organisationseigene Alertmanager-/SIEM-Instanz ergänzt werden.

Die Anwendung ist danach unter <http://localhost:5173> erreichbar. Das Backend stellt seine REST-API unter <http://localhost:8080/api> bereit. Forgejo bleibt unter <http://localhost:3000> erreichbar. Die Ports sind auf localhost beschränkt; die E-Commerce-Datenbank ist nicht öffentlich erreichbar.

Produkte werden beim ersten Start automatisch angelegt. Konten können über **Mein Konto → Neues Konto erstellen** registriert werden. Passwörter benötigen mindestens acht Zeichen, einen Groß- und einen Kleinbuchstaben sowie eine Zahl; die BCrypt-Grenze von 72 UTF-8-Bytes wird eingehalten. Die Anmeldung verwendet HTTP Basic und ist ausschließlich für diese lokale HTTP-Demonstration vorgesehen; die Browser-API wird same-origin über den Frontend-Proxy geroutet. Abmelden entfernt die Anmeldedaten aus der Browser-Sitzung. Im Warenkorb lässt sich ein fehlgeschlagener Mock-Zahlungsversuch gezielt simulieren.

**Sicherheitshinweis:** Ausschließlich synthetische Testkonten und Testdaten verwenden; niemals echte Kundendaten oder produktive Zugangsdaten. Die Compose-Datei ist eine lokale Demo-Infrastruktur, kein Produktionsdeployment. Ein produktiver Betrieb benötigt mindestens TLS an einem vertrauenswürdigen Reverse Proxy, verwaltete Secrets, restriktive Netzwerkregeln sowie zentrale Logauswertung und Alarmierung. Authentifizierungsfehler werden strukturiert und ohne E-Mail-Adresse protokolliert; der Backend-Healthcheck überwacht zusätzlich die Datenbankverbindung.

Zum Beenden:

```powershell
docker compose down
```

Die Datenbankdaten bleiben dabei im Docker-Volume erhalten.

## Tests

Frontend-Unit-Tests und Produktionsbuild:

```powershell
cd application/frontend
npm ci
npm test
npm run build
```

Backend-Unit- und Integrationstests (Java 21 und Maven erforderlich):

```powershell
cd application/backend
mvn test
```

Die Backend-Tests nutzen eine isolierte H2-In-Memory-Datenbank. Die Anwendung selbst verwendet PostgreSQL.

Für E2E-Tests zuerst die Infrastruktur und Anwendung starten, dann im Projektstamm:

```powershell
docker compose up -d
docker compose --profile application up -d --build backend frontend
npm ci
npx playwright install chromium
npm run test:e2e
```

Playwright erstellt einen HTML-Bericht unter `reports/playwright` und JUnit-Ergebnisse unter `reports/junit/results.xml`. Bei fehlgeschlagenen Tests werden Screenshots, Videos und Traces im Playwright-Testausgabeverzeichnis abgelegt.

## Forgejo-CI (AP 7)

Der Workflow unter [`.forgejo/workflows/ci.yml`](.forgejo/workflows/ci.yml) startet automatisch bei jedem Push und Pull Request. Er führt Dependency- und Secrets-Scans, SAST, Checkov-/Trivy-Infrastrukturprüfungen, einen OWASP-ZAP-DAST-Baseline-Scan sowie Jest-, JUnit-/Spring-Boot- und Playwright-Tests aus. Findings ab mittlerer Schwere in den blockierenden Scans lassen den Workflow fehlschlagen; Compose-Befunde werden als Scanbericht bereitgestellt.

Der Forgejo Runner muss mit `docker compose --profile actions up -d` gestartet und mit dem Label `ubuntu-latest` registriert sein. Der Artefakt-Proxy im DinD-Netzwerk leitet `localhost:3000` aus CI-Jobs an Forgejo weiter; dadurch bleiben die Forgejo-URL im Browser und die signierten Upload-URLs erreichbar. Testberichte und Diagnoseartefakte (JUnit XML, Spring-Testberichte, Jest-Coverage, Playwright-HTML-Bericht sowie E2E-Screenshots/Traces) werden auch bei fehlgeschlagenen Tests als Workflow-Artefakt `test-reports` gespeichert.

## Module und Tests

- **Authentifizierung:** Registrierung mit Passwortvalidierung, BCrypt-Hashing, HTTP-Basic-Anmeldung und geschützte Bestell-API.
- **Produktkatalog:** PostgreSQL-basierte Produktliste, Suche, Detailabfrage und Bestandsprüfung.
- **Auftragsverarbeitung:** Warenkorb-/Bestellsummen, Bestellhistorie und erfolgreicher bzw. fehlgeschlagener Mock-Zahlungsstatus.
- **E2E:** Anmelden/Registrieren, Produktsuche/Details und erfolgreiche/fehlgeschlagene Bestellung unter `tests/e2e`.

Viel Spaß beim Testen