# Testkatalog AP5–AP6

| ID | Testart | Modul | Testfall | Erwartetes Ergebnis | Implementierung |
|---|---|---|---|---|---|
| AUTH-01 | Unit | Authentifizierung | Passwortregeln | Zu schwache Passwörter werden abgelehnt | [AuthServiceTest.java](../application/backend/src/test/java/ecommerce/auth/AuthServiceTest.java) |
| AUTH-02 | Unit | Authentifizierung | Konto registrieren | E-Mail wird normalisiert und Passwort gehasht | [AuthServiceTest.java](../application/backend/src/test/java/ecommerce/auth/AuthServiceTest.java) |
| AUTH-07 | Unit | Authentifizierung | BCrypt-Grenze | Passwörter über 72 UTF-8-Bytes werden abgelehnt | [AuthServiceTest.java](../application/backend/src/test/java/ecommerce/auth/AuthServiceTest.java) |
| AUTH-08 | Unit | Authentifizierung | Sicherheitsmetriken | Fehlversuche werden ohne personenbezogene Labels gezählt | [AuthenticationAuditListenerTest.java](../application/backend/src/test/java/ecommerce/auth/AuthenticationAuditListenerTest.java) |
| PROD-01 | Unit | Produktkatalog | Produktsuche | Suche ignoriert Groß-/Kleinschreibung | [ProductServiceTest.java](../application/backend/src/test/java/ecommerce/products/ProductServiceTest.java) |
| PROD-02 | Unit | Produktkatalog | Leere Suche | Alle Produkte werden geliefert | [ProductServiceTest.java](../application/backend/src/test/java/ecommerce/products/ProductServiceTest.java) |
| ORDER-01 | Unit | Auftragsverarbeitung | Gesamtpreis und Bestand | Gesamtpreis stimmt; bezahlte Bestellung reduziert Bestand | [OrderServiceTest.java](../application/backend/src/test/java/ecommerce/orders/OrderServiceTest.java) |
| ORDER-02 | Unit | Auftragsverarbeitung | Bestandsprüfung | Bestellung über verfügbarem Bestand wird abgelehnt | [OrderServiceTest.java](../application/backend/src/test/java/ecommerce/orders/OrderServiceTest.java) |
| AUTH-03 | Integration | Authentifizierung | Benutzer anmelden | Registrierung und authentifizierter Endpunkt funktionieren | [StoreApiIntegrationTest.java](../application/backend/src/test/java/ecommerce/api/StoreApiIntegrationTest.java) |
| AUTH-04 | Integration | Authentifizierung | Ungültiger Login | API antwortet mit HTTP 401 | [StoreApiIntegrationTest.java](../application/backend/src/test/java/ecommerce/api/StoreApiIntegrationTest.java) |
| PROD-03 | Integration | Produktkatalog | Produkte suchen | HTTP 200 mit passendem Produkt | [StoreApiIntegrationTest.java](../application/backend/src/test/java/ecommerce/api/StoreApiIntegrationTest.java) |
| PROD-04 | Integration | Produktkatalog | Unbekannte Produkt-ID | API antwortet mit HTTP 404 | [StoreApiIntegrationTest.java](../application/backend/src/test/java/ecommerce/api/StoreApiIntegrationTest.java) |
| ORDER-03 | Integration | Auftragsverarbeitung | Bestellung speichern | Bestellung und korrekter Gesamtpreis sind abrufbar | [StoreApiIntegrationTest.java](../application/backend/src/test/java/ecommerce/api/StoreApiIntegrationTest.java) |
| ORDER-04 | Integration | Auftragsverarbeitung | Zahlung simulieren | Fehlgeschlagene Zahlung ist nicht als bezahlt markiert | [StoreApiIntegrationTest.java](../application/backend/src/test/java/ecommerce/api/StoreApiIntegrationTest.java) |
| ORDER-07 | Integration | Auftragsverarbeitung | Doppelte Produktpositionen | Doppelte Produkt-IDs werden vor Bestandsänderungen abgelehnt | [StoreApiIntegrationTest.java](../application/backend/src/test/java/ecommerce/api/StoreApiIntegrationTest.java) |
| AUTH-05 | E2E | Authentifizierung | Registrierung und Login | Konto wird angelegt und Benutzer angemeldet | [authentication.spec.ts](./e2e/authentication.spec.ts) |
| AUTH-06 | E2E | Authentifizierung | Falscher Login | Fehlermeldung wird angezeigt | [authentication.spec.ts](./e2e/authentication.spec.ts) |
| PROD-05 | E2E/APIRequest | Produktkatalog | Produktsuche | API liefert Treffer und Oberfläche filtert die Liste | [products.spec.ts](./e2e/products.spec.ts) |
| PROD-06 | E2E | Produktkatalog | Produktdetails | Details zum ausgewählten Produkt erscheinen | [products.spec.ts](./e2e/products.spec.ts) |
| ORDER-05 | E2E | Auftragsverarbeitung | Bestellung erfolgreich | Status „Bezahlt“ und korrekte Summe erscheinen | [orders.spec.ts](./e2e/orders.spec.ts) |
| ORDER-06 | E2E | Auftragsverarbeitung | Zahlung fehlgeschlagen | Bestellung bleibt unbezahlt | [orders.spec.ts](./e2e/orders.spec.ts) |
