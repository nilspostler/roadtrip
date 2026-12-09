# Faro → Gdańsk – eure eigene App

Die App ist eine **Web-App (PWA)**: Sie bekommt ein eigenes Icon auf dem Handy-Homescreen und am Laptop, öffnet sich ohne Browserleiste und funktioniert auch offline. Der gemeinsame Plan wird über **Firebase** synchronisiert (kostenloser Tarif reicht locker).

Einmalig ca. 20 Minuten. Du brauchst: einen Google-Account (für Firebase) und einen GitHub-Account (zum Hosten).

---

## 1 · Firebase-Projekt anlegen
1. Öffne <https://console.firebase.google.com> → **Projekt hinzufügen** → Name z. B. `roadtrip` → Google Analytics **aus** → Erstellen.
2. Links **Build → Authentication** → *Jetzt starten* → Reiter **Anmeldemethode** → **E-Mail/Passwort** aktivieren → Speichern.
3. Links **Build → Firestore Database** → *Datenbank erstellen* → Standort **europe-west3 (Frankfurt)** → **Produktionsmodus** → Erstellen.
4. In Firestore den Reiter **Regeln** öffnen, alles ersetzen durch den Inhalt von `firestore.rules` – **vorher eure zwei E-Mail-Adressen eintragen** – und **Veröffentlichen**.
5. Zahnrad oben links → **Projekteinstellungen** → unten bei „Meine Apps“ auf **</>** (Web) → Name `roadtrip` → *App registrieren*. Firebase zeigt dir `const firebaseConfig = { … }`.
6. Öffne `config.js` und trage die sechs Werte (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`) ein. `tripId` nicht ändern.

## 2 · Auf GitHub Pages veröffentlichen
1. Auf <https://github.com/new> ein neues **öffentliches** Repository anlegen, z. B. `roadtrip`.
2. **Add file → Upload files** → alle Dateien aus diesem Ordner hineinziehen (inkl. Ordner `icons`) → *Commit changes*.
3. **Settings → Pages** → *Source: Deploy from a branch* → Branch **main**, Ordner **/ (root)** → Save.
4. Nach 1–2 Minuten ist die App unter `https://DEIN-NAME.github.io/roadtrip/` erreichbar.
5. Zurück in Firebase: **Authentication → Einstellungen → Autorisierte Domains** → **Domain hinzufügen** → `DEIN-NAME.github.io`.

> Die Firebase-Werte in `config.js` sind kein Geheimnis – sie stehen bei jeder Web-App öffentlich. Geschützt sind eure Daten durch die Regeln aus Schritt 1.4: Nur eure zwei E-Mails kommen rein.

## 3 · Aufs Handy und den Laptop
- **iPhone:** Link in **Safari** öffnen → Teilen-Symbol → **Zum Home-Bildschirm**.
- **Android:** Link in Chrome öffnen → Menü ⋮ → **App installieren**.
- **Laptop:** Link in Chrome oder Edge öffnen → Installieren-Symbol rechts in der Adressleiste.

Dann in der App einmal **Konto erstellen** (mit genau der E-Mail aus den Regeln) – auf jedem Gerät einmal anmelden, danach bleibt ihr angemeldet.

Der Erste tippt unter **Route** auf **Routenvorschlag laden**. Danach seht ihr beide alles live.

## Gut zu wissen
- **Offline:** Alles, was ihr offline eintragt, wird automatisch synchronisiert, sobald wieder Netz da ist.
- **Fotos** werden verkleinert (ca. 200 KB) direkt in Firestore gespeichert – das passt problemlos in den kostenlosen Tarif.
- **Update der App:** neue `index.html` auf GitHub hochladen – die Apps holen sich die neue Version beim nächsten Öffnen.
- **Ohne Firebase** (leere `config.js`) läuft die App nur lokal auf dem jeweiligen Gerät.
