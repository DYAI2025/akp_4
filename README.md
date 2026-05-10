# AKP Architekten Static Site

Statische Landingpage für AKP Architekten Kauschke + Partner, vorbereitet für ein Node/Nixpacks-Deployment auf Railway.

## Lokal starten

```bash
npm install
npm start
```

Die Seite ist anschließend unter <http://localhost:3000> erreichbar. Der Server nutzt automatisch die von Railway gesetzte `PORT`-Variable.

## Tests

```bash
npm test
```

Die Tests prüfen den statischen Deployment-Vertrag, referenzierte Assets, wichtige Frontend-Strukturen und den produktionsnahen HTTP-Server.

## Railway Deployment

Railway nutzt `railway.json` und startet die Anwendung mit:

```bash
npm start
```

Der Healthcheck läuft gegen `/`, also gegen die ausgelieferte `index.html`.
