<!-- =============================================================================
SYNWAVE-STUDIO
Copyright (C) JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
GPL-3.0-or-later - see LICENSE
============================================================================= -->

<p align="center">
  <img src="images/SYNWAVE_BANNER.svg" alt="SYNWAVE-STUDIO banner" width="100%">
</p>

# SYNWAVE-STUDIO

<p align="center">
  <a href="README.md">English</a> |
  <a href="README_spa.md">Español</a> |
  <a href="README_deu.md">Deutsch</a> |
  <a href="README_fra.md">Français</a> |
  <b>Italiano</b> |
  <a href="README_jpn.md">日本語</a> |
  <a href="README_zho.md">简体中文</a> |
  <a href="README_por.md">Português</a>
</p>

**L'applicazione web per configurare e usare SYNWAVE da un computer.**

<p align="center">
  <img src="https://img.shields.io/badge/License-GPL%203.0--or--later-D90429.svg" alt="GPL-3.0-or-later">
  <img src="https://img.shields.io/badge/Language-React-5E656E.svg" alt="Language: React">
  <img src="https://img.shields.io/badge/Version-0.1.6-D90429.svg" alt="Version: 0.1.6">
  <img src="https://img.shields.io/badge/Maturity-functional-0B0B0D.svg" alt="Maturity: functional">
</p>

---

**Stato reale:** Questo repository è in una fase iniziale. Al banco, funziona su un Raspberry Pi Compute Module 5 accanto a SYNWAVE-SERVER. La parte radio è simulata: non ci sono FPGA, stadio RF né trasmettitore, e nulla viene trasmesso.

---

## 📋 In breve

| | |
|---|---|
| Versione | `0.1.6` |
| Maturità | Funzionante |
| Tecnologie | React 19, TypeScript, Vite |
| Destinazione | Browser web |
| Licenza | GPL-3.0-or-later |
| Test | 509 (`vitest`) |

## 📡 Che cos'è

L'applicazione web per configurare e usare SYNWAVE da un computer.

SYNWAVE è un progetto di trasmettitore ed eccitatore digitale FM (87-108 MHz) e DAB (174-230 MHz) con uscita RF a basso livello per amplificatori esterni. Sono obiettivi di progetto, non valori misurati.

## 🧩 Architettura

<p align="center">
  <img src="images/architecture.svg" alt="Architettura" width="100%">
</p>

Parla solo con SYNWAVE-SERVER. Non può abilitare la RF da sola: il permesso è deciso dal lato server e, in ultima istanza, dall'hardware.

### Verificare i download

I pacchetti di una versione sono firmati con Ed25519. La chiave pubblica è [`synwave-update-key.pem`](https://github.com/JuanenRac/SYNWAVE-STUDIO/blob/main/docs/synwave-update-key.pem) e i passi per verificare un download sono in [VERIFYING_DOWNLOADS.md](https://github.com/JuanenRac/SYNWAVE-STUDIO/blob/main/docs/VERIFYING_DOWNLOADS.md) (in inglese).

## 🔧 Cosa c'è oggi

Un primo Studio sull'API in bozza di SYNWAVE-SERVER, provato contro il suo sottosistema simulato: accesso con token o con utente e password (codice monouso facoltativo), utenti e ruoli, audit e backup del server, è offerto solo ciò che il ruolo dell'utente può fare, pannello con qualità e attualità della telemetria, allarmi con riconoscimento e cancellazione dei guasti memorizzati, richiesta di silenziamento RF, eventi e transazione di configurazione con le sue protezioni, in otto lingue. Un'intestazione permanente resta in vista con un pannello di stato del trasmettitore (stato, condizione RF, riepilogo della telemetria che avvisa quando le letture sono vecchie, e allarmi attivi), e la richiesta di silenziamento RF è sempre a portata di mano. Un test di contratto verifica che ogni percorso, corpo e codice di errore usato dal client sia nel contratto di SYNWAVE-CORE e nel client TypeScript di SYNWAVE-SDK. Ha venti temi, chiari, scuri e ad alto contrasto (quello principale nel bianco, argento, rosso e nero del logo), e può seguire l'impostazione del sistema; un tema cambia solo i colori. Il pannello di stato mostra se il silenziamento è richiesto, confermato da una lettura o non confermato. A un amministratore l'area Manutenzione offre l'aggiornamento dei programmi da GitHub o da un pacchetto firmato, vie disattivate per impostazione predefinita nel server. L'area Programmazione mostra il palinsesto, ciò che è in vigore, i prossimi cambi e una forzatura manuale. Il pannello di stato mostra anche il riferimento di tempo e il blocco «solo locale», gli aggiornamenti si confermano due volte e si possono pianificare, un amministratore vede informazioni, registro e diagnostica del server, e c'è un'area di aiuto. L'area Analizzatore mostra ciò che ha ricevuto l'analizzatore RF, con livelli relativi e non calibrati, e l'area Allarmi mostra i canali di avviso del server. Una parte del menu è ancora vuota. L'area RF chiede l'armamento e l'attivazione del trasmettitore simulato, e il comando di arresto è in ogni area. Vanno solo a un supervisore simulato, sono spenti finché il server non li attiva e richiedono una conferma; non viene trasmesso nulla. Come avviarlo è descritto in docs/USAGE.md. L'area di trasmissione modifica un multiplex DAB con la sua capacità lo salva in un file e, con un server predisposto, lo applica dopo una conferma al servizio simulato della catena DAB, con ritorno al precedente; le aree PA e alimentazione mostrano le letture in tempo reale, per ora simulate, con indicatori, grafici e lo storico del server. Le aree FM e DAB mostrano ogni canale come lo comunica il server (livelli, spettro MPX, pilota e RDS; ensemble, servizi, capacità, ETI ed EDI), e l'area Impostazioni modifica tutte le impostazioni del catalogo del server con ricerca, conferma e annullamento; per ora i valori sono simulati e segnalati come tali. L'area Analizzatore ha anche uno spettro e una cascata dal vivo, con zoom, due marcatori, pausa, tenuta dei massimi, media, nomi di banda ed esportazione PNG e CSV, ed elenca i segnali trovati, con la costellazione e la risposta all'impulso DAB quando l'analizzatore le fornisce; provato solo con dati sintetici.

Le impostazioni RDS sono mostrate in quattro livelli scelti da ogni utente (base, intermedio, avanzato, completo), con preimpostazioni, palinsesto settimanale e sorgenti di dati; l'area PA imposta il livello di uscita in base all'ora, anch'essa in quattro livelli. L'area di emissione modifica il multiplex delle radio via internet (servizi, sottocanali, uscite e funzioni, ciascuna con il suo interruttore). Nulla di questo è stato provato con un ricevitore o un trasmettitore. Studio applica anche le impostazioni di rete della catena DAB e delle radio via internet, dove un'emittente può prendere l'audio da un codificatore esterno. L'area Analizzatore disegna gli spettri rispetto alle loro maschere, elenca i trasmettitori identificati e imposta i limiti che generano allarmi. La pagina Tutte le uscite mostra le 8 uscite FM e le 4 DAB e accende o spegne ciascuna, su un server simulato.

## 📸 Schermate

Prese dallo Studio in esecuzione contro SYNWAVE-SERVER con il suo sottosistema simulato: tutti i valori sono simulati, non misure su hardware. `tools/screenshots.mjs` (workflow `Screenshots`) le riprende.

<p align="center">
  <img src="docs/screenshots/sign-in.png" alt="Accesso con un token" width="80%">
  <br>
  <sub>Accesso con un token</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="Cruscotto: stato del trasmettitore e telemetria (simulati)" width="90%">
  <br>
  <sub>Cruscotto: stato del trasmettitore e telemetria (simulati)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/audio-processor.png" alt="Processore audio: livelli in ingresso e in uscita, ascolto e tutti gli stadi (segnale simulato)" width="90%">
  <br>
  <sub>Processore audio: livelli in ingresso e in uscita, ascolto e tutti gli stadi (segnale simulato)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/grid.png" alt="Griglia oraria: una settimana di programmi inventati" width="90%">
  <br>
  <sub>Griglia oraria: una settimana di programmi inventati</sub>
</p>

<p align="center">
  <img src="docs/screenshots/analyzer-live.png" alt="Spettro e cascata dal vivo dell&#x27;analizzatore RF (segnale simulato, livelli non calibrati)" width="90%">
  <br>
  <sub>Spettro e cascata dal vivo dell'analizzatore RF (segnale simulato, livelli non calibrati)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard-alarms.png" alt="Cruscotto con guasti simulati: allarmi e RF silenziata da un guasto" width="90%">
  <br>
  <sub>Cruscotto con guasti simulati: allarmi e RF silenziata da un guasto</sub>
</p>

<p align="center">
  <img src="docs/screenshots/alarms.png" alt="Allarmi ed eventi (simulati)" width="90%">
  <br>
  <sub>Allarmi ed eventi (simulati)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/mute-request.png" alt="Richiesta di silenziare la RF con conferma" width="90%">
  <br>
  <sub>Richiesta di silenziare la RF con conferma</sub>
</p>

<p align="center">
  <img src="docs/screenshots/stations.png" alt="Stazioni in streaming di un multiplex DAB+: capacità, indicatori di livello e l&#x27;encoder di ogni scheda (toni di prova, solo software)" width="90%">
  <br>
  <sub>Stazioni in streaming di un multiplex DAB+: capacità, indicatori di livello e l'encoder di ogni scheda (toni di prova, solo software)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/station-encoder.png" alt="Modifica di una stazione: la scelta dell&#x27;encoder e le opzioni che supporta" width="70%">
  <br>
  <sub>Modifica di una stazione: la scelta dell'encoder e le opzioni che supporta</sub>
</p>

<p align="center">
  <img src="docs/screenshots/stations-phone.png" alt="Le stazioni su uno schermo stretto" width="40%">
  <br>
  <sub>Le stazioni su uno schermo stretto</sub>
</p>

<p align="center">
  <img src="docs/screenshots/configuration-transaction.png" alt="Transazione di configurazione, prima del commit" width="90%">
  <br>
  <sub>Transazione di configurazione, prima del commit</sub>
</p>

<p align="center">
  <img src="docs/screenshots/configuration-complete.png" alt="Transazione di configurazione completata" width="90%">
  <br>
  <sub>Transazione di configurazione completata</sub>
</p>

<p align="center">
  <img src="docs/screenshots/multiplex.png" alt="Editor del multiplex DAB: sottocanali, servizi e capacità" width="90%">
  <br>
  <sub>Editor del multiplex DAB: sottocanali, servizi e capacità</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-fm.png" alt="Pannello FM: livelli, spettro MPX, pilota e RDS (simulato)" width="90%">
  <br>
  <sub>Pannello FM: livelli, spettro MPX, pilota e RDS (simulato)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-dab.png" alt="Pannello DAB: ensemble, servizi, capacità, ETI ed EDI (simulato)" width="90%">
  <br>
  <sub>Pannello DAB: ensemble, servizi, capacità, ETI ed EDI (simulato)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/settings.png" alt="Impostazioni generate dal catalogo del server, con ricerca" width="90%">
  <br>
  <sub>Impostazioni generate dal catalogo del server, con ricerca</sub>
</p>

<p align="center">
  <img src="docs/screenshots/server-settings.png" alt="Configurazione, scheda Server (amministratore): le impostazioni del server, con la durata della sessione" width="90%">
  <br>
  <sub>Configurazione, scheda Server (amministratore): le impostazioni del server, con la durata della sessione</sub>
</p>

<p align="center">
  <img src="docs/screenshots/validation.png" alt="Validazione: il controllo preliminare del server, condizione per condizione (simulato)" width="90%">
  <br>
  <sub>Validazione: il controllo preliminare del server, condizione per condizione (simulato)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/sync.png" alt="Sincronizzazione: il riferimento temporale e il tempo residuo senza di esso (simulato)" width="90%">
  <br>
  <sub>Sincronizzazione: il riferimento temporale e il tempo residuo senza di esso (simulato)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/network.png" alt="Rete: rilevamento e associazione dei telefoni, servizio stazioni, destinazioni EDI" width="90%">
  <br>
  <sub>Rete: rilevamento e associazione dei telefoni, servizio stazioni, destinazioni EDI</sub>
</p>

<p align="center">
  <img src="docs/screenshots/about.png" alt="Informazioni: versioni, servizi e collegamenti" width="90%">
  <br>
  <sub>Informazioni: versioni, servizi e collegamenti</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-pa.png" alt="Pannello dell&#x27;amplificatore: potenza, ROS, temperature e ventole (simulati)" width="90%">
  <br>
  <sub>Pannello dell'amplificatore: potenza, ROS, temperature e ventole (simulati)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-power.png" alt="Pannello di alimentazione: tensioni, correnti e consumi (simulati)" width="90%">
  <br>
  <sub>Pannello di alimentazione: tensioni, correnti e consumi (simulati)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard-narrow.png" alt="Cruscotto su uno schermo stretto (simulato)" width="40%">
  <br>
  <sub>Cruscotto su uno schermo stretto (simulato)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/sign-in-password.png" alt="Accesso con nome utente e password" width="80%">
  <br>
  <sub>Accesso con nome utente e password</sub>
</p>

<p align="center">
  <img src="docs/screenshots/security-users.png" alt="Sicurezza: il proprio account, gli utenti con i loro ruoli e il registro (orari coperti)" width="90%">
  <br>
  <sub>Sicurezza: il proprio account, gli utenti con i loro ruoli e il registro (orari coperti)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/two-factor-setup.png" alt="Attivazione della verifica in due passaggi (codice QR e segreto coperti)" width="90%">
  <br>
  <sub>Attivazione della verifica in due passaggi (codice QR e segreto coperti)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/two-factor-recovery-codes.png" alt="Codici di recupero, mostrati una sola volta (qui coperti)" width="90%">
  <br>
  <sub>Codici di recupero, mostrati una sola volta (qui coperti)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/maintenance.png" alt="Manutenzione: un pacchetto firmato, verificato e in attesa (aggiornamento simulato, pacchetto creato per la cattura) e il backup" width="90%">
  <br>
  <sub>Manutenzione: un pacchetto firmato, verificato e in attesa (aggiornamento simulato, pacchetto creato per la cattura) e il backup</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-synwave-light.png" alt="Cruscotto nel tema chiaro del marchio (simulato)" width="90%">
  <br>
  <sub>Cruscotto nel tema chiaro del marchio (simulato)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-midnight.png" alt="Cruscotto nel tema Midnight (simulato)" width="90%">
  <br>
  <sub>Cruscotto nel tema Midnight (simulato)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-contrast-dark.png" alt="Cruscotto nel tema scuro ad alto contrasto (simulato)" width="90%">
  <br>
  <sub>Cruscotto nel tema scuro ad alto contrasto (simulato)</sub>
</p>

## 📊 Stato del progetto

| Voce | Stato |
|---|---|
| Struttura, test e CI | 🟡 |
| Funzioni | 🟡 |
| Validazione su hardware reale | 🟡 |

🟡 avviato, 💡 previsto, 🔴 non fatto.

## 📂 Struttura del repository

```text
SYNWAVE-STUDIO/
├── .github/
│       # Flussi di lavoro e modelli
├── docs/
│       # Documentazione e sorgenti delle figure
├── images/
│       # Banner, icona e figure
├── public/
│       # File statici
├── src/
│       # Codice sorgente
├── tools/
│       # Strumenti e validatore
├── README.md, README_deu.md, README_fra.md, README_ita.md
│   README_jpn.md, README_por.md, README_spa.md, README_zho.md
│       # Questo documento in otto lingue
├── CODE_OF_CONDUCT.md, CONTRIBUTING.md, SECURITY.md
│   SUPPORT.md
│       # Contributi, condotta, sicurezza e supporto
├── .gitattributes, .gitignore
│       # Impostazioni Git
├── package-lock.json, package.json, tsconfig.json
│   vite.config.ts
│       # Configurazione di build
├── build-test.bat, build-test.sh, build.bat, build.sh
│   run.bat, run.sh, test.bat, test.sh
│       # Avviatori per compilare, provare ed eseguire
├── CHANGELOG.md
│       # Cronologia delle modifiche
├── index.html
│       # Pagina iniziale
├── LICENSE
│       # Testo della licenza
└── synwave.project.json
        # Manifesto del progetto
```

<p align="center">
  <img src="images/repository-structure.svg" alt="Struttura del repository" width="100%">
</p>

## 🚀 Primi passi

Controllate il repository, poi compilate e provate. Le compilazioni vengono eseguite anche su GitHub Actions.

```bash
python tools/synwave_ci_validate.py
npm ci
npm run typecheck
npm run build
npm test
```

## 🛡️ Sicurezza

Nulla trasmette per impostazione predefinita. Armare è distinto dal configurare, l'inibizione RF hardware indipendente ha l'ultima parola e un dato scaduto o mancante è sconosciuto, mai valido. Trasmettere richiede una licenza nella maggior parte dei paesi.

## 🔗 Repository collegati

**SYNWAVE** è formato da repository indipendenti. Ognuno ha la sua versione, i suoi test e il suo README; questa è l'intera famiglia:

* **[SYNWAVE-CORE](https://github.com/JuanenRac/SYNWAVE-CORE)** - Il modello comune di SYNWAVE: i contratti e le definizioni su cui si basano gli altri repository.
* **[SYNWAVE-DOCS](https://github.com/JuanenRac/SYNWAVE-DOCS)** - La documentazione pubblica di SYNWAVE e gli strumenti che disegnano il marchio e scrivono i README di tutti i repository.
* **[SYNWAVE-SERVER](https://github.com/JuanenRac/SYNWAVE-SERVER)** - Il server di SYNWAVE: il punto unico con cui parlano i client per API, stato e orchestrazione.
* **SYNWAVE-STUDIO** (questo repository) - L'applicazione web per configurare e usare SYNWAVE da un computer.
* **[SYNWAVE-HMI](https://github.com/JuanenRac/SYNWAVE-HMI)** - La console locale dell'apparato, su un display touch ESP32-P4.
* **[SYNWAVE-HMI-NETWORK](https://github.com/JuanenRac/SYNWAVE-HMI-NETWORK)** - Un pannello autonomo per il banco o la parete: uno schermo touch ESP32-P4 da 10,1 pollici che funziona da solo e raggiunge il server via Ethernet o Wi-Fi.
* **[SYNWAVE-ANDROID](https://github.com/JuanenRac/SYNWAVE-ANDROID)** - L'app Android per supervisionare e controllare SYNWAVE da telefono o tablet.
* **[SYNWAVE-IOS](https://github.com/JuanenRac/SYNWAVE-IOS)** - L'app per iPhone per supervisionare e controllare SYNWAVE, adattamento di quella Android.
* **[SYNWAVE-WATCH-ANDROID](https://github.com/JuanenRac/SYNWAVE-WATCH-ANDROID)** - L'app Wear OS per avvisi e un breve riepilogo dello stato al polso.
* **[SYNWAVE-MEDIA](https://github.com/JuanenRac/SYNWAVE-MEDIA)** - Acquisizione dei contenuti: sorgenti, buffer, ricampionamento e metadati prima della codifica.
* **[SYNWAVE-ENCODER](https://github.com/JuanenRac/SYNWAVE-ENCODER)** - I motori di codifica di SYNWAVE, sviluppati dal progetto.
* **[SYNWAVE-MUX](https://github.com/JuanenRac/SYNWAVE-MUX)** - Multiplazione secondo lo standard di diffusione, per FM e DAB.
* **[SYNWAVE-BROADCAST](https://github.com/JuanenRac/SYNWAVE-BROADCAST)** - Pianificazione e coordinamento dei servizi in onda: profili, continuità e failover.
* **[SYNWAVE-CONTROL](https://github.com/JuanenRac/SYNWAVE-CONTROL)** - Il confine tra i servizi e l'hardware: astrazione, driver e supervisione.
* **[SYNWAVE-FPGA](https://github.com/JuanenRac/SYNWAVE-FPGA)** - Il progetto FPGA: la parte in tempo reale del percorso del segnale e le sue protezioni hardware.
* **[SYNWAVE-RF](https://github.com/JuanenRac/SYNWAVE-RF)** - Controllo RF: profili, permesso di trasmissione, dati di calibrazione e telemetria.
* **[SYNWAVE-RF-ANALYZER](https://github.com/JuanenRac/SYNWAVE-RF-ANALYZER)** - Acquisizione e misura su un campione accoppiato del segnale in uscita.
* **[SYNWAVE-HARDWARE](https://github.com/JuanenRac/SYNWAVE-HARDWARE)** - I file di progetto della scheda carrier: convertitori, clock, RF a basso livello e interblocco.
* **[SYNWAVE-PA](https://github.com/JuanenRac/SYNWAVE-PA)** - Il progetto di stadi di potenza FM e DAB separati, con filtri e raffreddamento.
* **[SYNWAVE-POWER](https://github.com/JuanenRac/SYNWAVE-POWER)** - Il progetto di alimentatori, distribuzione in continua, protezioni e sequenza di accensione.
* **[SYNWAVE-FIRMWARE](https://github.com/JuanenRac/SYNWAVE-FIRMWARE)** - Il firmware dei controllori nei moduli: stadi di potenza, alimentatori e supervisore ausiliario.
* **[SYNWAVE-OS](https://github.com/JuanenRac/SYNWAVE-OS)** - L'immagine Linux del modulo di calcolo, con servizi, aggiornamenti e ripristino.
* **[SYNWAVE-INFRA](https://github.com/JuanenRac/SYNWAVE-INFRA)** - Distribuzione: pacchetti, firma, elenchi dei componenti, installazione e ripristino.
* **[SYNWAVE-TOOLS](https://github.com/JuanenRac/SYNWAVE-TOOLS)** - Strumenti di sviluppo: validatori, diagnostica, analisi dei log e ausili da laboratorio.
* **[SYNWAVE-TEST](https://github.com/JuanenRac/SYNWAVE-TEST)** - Simulatori, vettori di conformità e banchi di prova per tutto l'ecosistema.
* **[SYNWAVE-SDK](https://github.com/JuanenRac/SYNWAVE-SDK)** - Librerie client per i programmi che usano l'API pubblica di SYNWAVE.
* **[SYNWAVE-UPDATER](https://github.com/JuanenRac/SYNWAVE-UPDATER)** - Trova, installa e aggiorna i repository SYNWAVE su un computer, un progetto alla volta, da riga di comando o da una finestra in otto lingue.

## 👤 Autore

**JuanenRac (Electro Hobby 3D)** · electrohobby3d@gmail.com

## 📄 Licenza

Vedi [LICENSE](LICENSE) (GPL-3.0-or-later).
