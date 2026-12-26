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
  <b>Français</b> |
  <a href="README_ita.md">Italiano</a> |
  <a href="README_jpn.md">日本語</a> |
  <a href="README_zho.md">简体中文</a> |
  <a href="README_por.md">Português</a>
</p>

**L'application web pour configurer et exploiter SYNWAVE depuis un ordinateur.**

<p align="center">
  <img src="https://img.shields.io/badge/License-GPL%203.0--or--later-D90429.svg" alt="GPL-3.0-or-later">
  <img src="https://img.shields.io/badge/Language-React-5E656E.svg" alt="Language: React">
  <img src="https://img.shields.io/badge/Version-0.1.6-D90429.svg" alt="Version: 0.1.6">
  <img src="https://img.shields.io/badge/Maturity-functional-0B0B0D.svg" alt="Maturity: functional">
</p>

---

**État réel:** Ce dépôt en est à ses débuts. Au banc, il fonctionne sur un Raspberry Pi Compute Module 5 à côté de SYNWAVE-SERVER. La partie radio est simulée : il n'y a ni FPGA, ni étage RF, ni émetteur, et rien n'est émis.

---

## 📋 En un coup d'œil

| | |
|---|---|
| Version | `0.1.6` |
| Maturité | Fonctionnel |
| Technologies | React 19, TypeScript, Vite |
| Cible | Navigateur web |
| Licence | GPL-3.0-or-later |
| Tests | 509 (`vitest`) |

## 📡 De quoi il s'agit

L'application web pour configurer et exploiter SYNWAVE depuis un ordinateur.

SYNWAVE est un projet d'émetteur-excitateur numérique FM (87-108 MHz) et DAB (174-230 MHz) avec une sortie RF bas niveau pour amplificateurs externes. Ce sont des objectifs de conception, non des mesures.

## 🧩 Architecture

<p align="center">
  <img src="images/architecture.svg" alt="Architecture" width="100%">
</p>

Elle ne dialogue qu'avec SYNWAVE-SERVER. Elle ne peut pas activer la RF seule : l'autorisation relève du serveur et, en dernier ressort, du matériel.

### Vérifier les téléchargements

Les paquets d'une version sont signés avec Ed25519. La clé publique est [`synwave-update-key.pem`](https://github.com/JuanenRac/SYNWAVE-STUDIO/blob/main/docs/synwave-update-key.pem) et les étapes pour vérifier un téléchargement sont dans [VERIFYING_DOWNLOADS.md](https://github.com/JuanenRac/SYNWAVE-STUDIO/blob/main/docs/VERIFYING_DOWNLOADS.md) (en anglais).

## 🔧 Ce qui existe aujourd'hui

Un premier Studio sur l'API à l'état de brouillon de SYNWAVE-SERVER, essayé contre son sous-système simulé : connexion par jeton ou par utilisateur et mot de passe (code à usage unique facultatif), utilisateurs et rôles, audit et sauvegardes du serveur, seul ce que le rôle de l'utilisateur permet est proposé, tableau de bord avec qualité et fraîcheur de la télémétrie, alarmes avec acquittement et effacement des défauts verrouillés, demande de coupure RF, événements et transaction de configuration avec ses gardes, en huit langues. Un en-tête permanent reste visible avec un panneau d'état de l'émetteur (état, condition RF, résumé de la télémétrie qui avertit quand les mesures sont anciennes, et alarmes actives), et la demande de coupure RF est toujours à portée. Un test de contrat vérifie que chaque route, corps et code d'erreur utilisé par le client figure dans le contrat de SYNWAVE-CORE et dans le client TypeScript de SYNWAVE-SDK. Il a vingt thèmes, clairs, sombres et à fort contraste (le principal en blanc, argent, rouge et noir du logo), et peut suivre le réglage du système ; un thème ne change que les couleurs. Le panneau d'état indique si la coupure est demandée, confirmée par une mesure ou non confirmée. Pour un administrateur, la zone Maintenance propose la mise à jour des programmes depuis GitHub ou depuis un paquet signé, voies désactivées par défaut dans le serveur. La zone Programmation montre la grille, ce qui est en vigueur, les prochains changements et un forçage manuel. Le panneau d'état montre aussi la référence de temps et le verrou « local uniquement », les mises à jour sont confirmées deux fois et peuvent être planifiées, un administrateur voit les informations, le journal et le diagnostic du serveur, et une zone d'aide existe. La zone Analyseur montre ce que l'analyseur RF a reçu, avec des niveaux relatifs et non étalonnés, et la zone Alarmes montre les canaux d'avis du serveur. Une partie du menu est encore vide. La zone RF demande l'armement et l'activation de l'émetteur simulé, et l'arrêt est présent dans toutes les zones. Ils ne s'adressent qu'à un superviseur simulé, sont coupés tant que le serveur ne les active pas et demandent une confirmation ; rien n'est émis. Le lancement est décrit dans docs/USAGE.md. La zone de diffusion édite un multiplex DAB avec sa capacité l'enregistre dans un fichier et, avec un serveur réglé pour cela, l'applique après confirmation au service simulé de la chaîne DAB, avec retour au précédent ; les zones PA et alimentation montrent les mesures en direct, pour l'instant simulées, avec des jauges, des graphiques et l'historique du serveur. Les zones FM et DAB montrent chaque canal tel que le serveur le signale (niveaux, spectre MPX, pilote et RDS ; ensemble, services, capacité, ETI et EDI), et la zone Réglages modifie tous les réglages du catalogue du serveur avec recherche, confirmation et annulation ; les valeurs sont pour l'instant simulées et marquées comme telles. La zone Analyseur offre aussi un spectre et une cascade en direct, avec zoom, deux marqueurs, pause, maintien des maxima, moyenne, noms de bande et export PNG et CSV, et liste les signaux trouvés, avec la constellation et la réponse impulsionnelle DAB quand l'analyseur les fournit ; essayé uniquement avec des données synthétiques.

Les réglages RDS sont présentés en quatre niveaux au choix de chaque utilisateur (de base, intermédiaire, avancé, complet), avec préréglages, grille hebdomadaire et sources de données ; la zone PA règle le niveau de sortie selon l'heure, également en quatre niveaux. La zone de diffusion édite le multiplex des stations de radio par internet (services, sous-canaux, sorties et fonctions, chacune avec son interrupteur). Rien de cela n'a été essayé avec un récepteur ni un émetteur. Studio applique aussi les réglages réseau de la chaîne DAB et des stations de radio par internet, où une station peut prendre son audio d'un encodeur externe. La zone Analyseur trace les spectres face à leurs gabarits, liste les émetteurs identifiés et règle les limites qui déclenchent des alarmes. La page Toutes les sorties montre les 8 sorties FM et les 4 DAB et active ou coupe chacune, sur un serveur simulé.

## 📸 Captures d'écran

Prises sur le Studio en fonctionnement face à SYNWAVE-SERVER et son sous-système simulé : toutes les valeurs sont simulées, ce ne sont pas des mesures sur du matériel. `tools/screenshots.mjs` (workflow `Screenshots`) les reprend.

<p align="center">
  <img src="docs/screenshots/sign-in.png" alt="Connexion avec un jeton" width="80%">
  <br>
  <sub>Connexion avec un jeton</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="Tableau de bord : état de l&#x27;émetteur et télémétrie (simulés)" width="90%">
  <br>
  <sub>Tableau de bord : état de l'émetteur et télémétrie (simulés)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/audio-processor.png" alt="Processeur audio : vumètres d&#x27;entrée et de sortie, écoute et tous les étages (signal simulé)" width="90%">
  <br>
  <sub>Processeur audio : vumètres d'entrée et de sortie, écoute et tous les étages (signal simulé)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/grid.png" alt="Grille des horaires : une semaine de programmes inventés" width="90%">
  <br>
  <sub>Grille des horaires : une semaine de programmes inventés</sub>
</p>

<p align="center">
  <img src="docs/screenshots/analyzer-live.png" alt="Spectre et cascade en direct de l&#x27;analyseur RF (signal simulé, niveaux non étalonnés)" width="90%">
  <br>
  <sub>Spectre et cascade en direct de l'analyseur RF (signal simulé, niveaux non étalonnés)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard-alarms.png" alt="Tableau de bord avec des défauts simulés : alarmes et RF coupée par un défaut" width="90%">
  <br>
  <sub>Tableau de bord avec des défauts simulés : alarmes et RF coupée par un défaut</sub>
</p>

<p align="center">
  <img src="docs/screenshots/alarms.png" alt="Alarmes et événements (simulés)" width="90%">
  <br>
  <sub>Alarmes et événements (simulés)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/mute-request.png" alt="Demande de coupure de la RF avec confirmation" width="90%">
  <br>
  <sub>Demande de coupure de la RF avec confirmation</sub>
</p>

<p align="center">
  <img src="docs/screenshots/stations.png" alt="Stations en flux d&#x27;un multiplex DAB+ : capacité, vumètres et l&#x27;encodeur de chaque fiche (tonalités d&#x27;essai, logiciel seul)" width="90%">
  <br>
  <sub>Stations en flux d'un multiplex DAB+ : capacité, vumètres et l'encodeur de chaque fiche (tonalités d'essai, logiciel seul)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/station-encoder.png" alt="Modification d&#x27;une station : le choix de l&#x27;encodeur et les options qu&#x27;il accepte" width="70%">
  <br>
  <sub>Modification d'une station : le choix de l'encodeur et les options qu'il accepte</sub>
</p>

<p align="center">
  <img src="docs/screenshots/stations-phone.png" alt="Les stations sur un écran étroit" width="40%">
  <br>
  <sub>Les stations sur un écran étroit</sub>
</p>

<p align="center">
  <img src="docs/screenshots/configuration-transaction.png" alt="Transaction de configuration, avant validation finale" width="90%">
  <br>
  <sub>Transaction de configuration, avant validation finale</sub>
</p>

<p align="center">
  <img src="docs/screenshots/configuration-complete.png" alt="Transaction de configuration terminée" width="90%">
  <br>
  <sub>Transaction de configuration terminée</sub>
</p>

<p align="center">
  <img src="docs/screenshots/multiplex.png" alt="Éditeur du multiplex DAB : sous-canaux, services et capacité" width="90%">
  <br>
  <sub>Éditeur du multiplex DAB : sous-canaux, services et capacité</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-fm.png" alt="Panneau FM : niveaux, spectre MPX, pilote et RDS (simulé)" width="90%">
  <br>
  <sub>Panneau FM : niveaux, spectre MPX, pilote et RDS (simulé)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-dab.png" alt="Panneau DAB : ensemble, services, capacité, ETI et EDI (simulé)" width="90%">
  <br>
  <sub>Panneau DAB : ensemble, services, capacité, ETI et EDI (simulé)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/settings.png" alt="Réglages générés à partir du catalogue du serveur, avec recherche" width="90%">
  <br>
  <sub>Réglages générés à partir du catalogue du serveur, avec recherche</sub>
</p>

<p align="center">
  <img src="docs/screenshots/server-settings.png" alt="Configuration, onglet Serveur (administrateur) : les réglages du serveur, dont la durée de session" width="90%">
  <br>
  <sub>Configuration, onglet Serveur (administrateur) : les réglages du serveur, dont la durée de session</sub>
</p>

<p align="center">
  <img src="docs/screenshots/validation.png" alt="Validation : le contrôle préalable du serveur, condition par condition (simulé)" width="90%">
  <br>
  <sub>Validation : le contrôle préalable du serveur, condition par condition (simulé)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/sync.png" alt="Synchronisation : la référence de temps et le temps restant sans elle (simulé)" width="90%">
  <br>
  <sub>Synchronisation : la référence de temps et le temps restant sans elle (simulé)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/network.png" alt="Réseau : découverte et appairage des téléphones, service des stations, destinations EDI" width="90%">
  <br>
  <sub>Réseau : découverte et appairage des téléphones, service des stations, destinations EDI</sub>
</p>

<p align="center">
  <img src="docs/screenshots/about.png" alt="À propos : versions, services et liens" width="90%">
  <br>
  <sub>À propos : versions, services et liens</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-pa.png" alt="Panneau de l&#x27;amplificateur : puissance, ROS, températures et ventilateurs (simulés)" width="90%">
  <br>
  <sub>Panneau de l'amplificateur : puissance, ROS, températures et ventilateurs (simulés)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-power.png" alt="Panneau d&#x27;alimentation : tensions, courants et consommations (simulés)" width="90%">
  <br>
  <sub>Panneau d'alimentation : tensions, courants et consommations (simulés)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard-narrow.png" alt="Tableau de bord sur un écran étroit (simulé)" width="40%">
  <br>
  <sub>Tableau de bord sur un écran étroit (simulé)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/sign-in-password.png" alt="Connexion avec un nom d&#x27;utilisateur et un mot de passe" width="80%">
  <br>
  <sub>Connexion avec un nom d'utilisateur et un mot de passe</sub>
</p>

<p align="center">
  <img src="docs/screenshots/security-users.png" alt="Sécurité : son propre compte, les utilisateurs et leurs rôles, et le journal (heures masquées)" width="90%">
  <br>
  <sub>Sécurité : son propre compte, les utilisateurs et leurs rôles, et le journal (heures masquées)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/two-factor-setup.png" alt="Activation de la vérification en deux étapes (le code QR et le secret sont masqués)" width="90%">
  <br>
  <sub>Activation de la vérification en deux étapes (le code QR et le secret sont masqués)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/two-factor-recovery-codes.png" alt="Codes de récupération, affichés une seule fois (masqués ici)" width="90%">
  <br>
  <sub>Codes de récupération, affichés une seule fois (masqués ici)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/maintenance.png" alt="Maintenance : un paquet signé, vérifié et en attente (mise à jour simulée, paquet créé pour la capture) et la sauvegarde" width="90%">
  <br>
  <sub>Maintenance : un paquet signé, vérifié et en attente (mise à jour simulée, paquet créé pour la capture) et la sauvegarde</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-synwave-light.png" alt="Tableau de bord dans le thème clair de la marque (simulé)" width="90%">
  <br>
  <sub>Tableau de bord dans le thème clair de la marque (simulé)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-midnight.png" alt="Tableau de bord dans le thème Midnight (simulé)" width="90%">
  <br>
  <sub>Tableau de bord dans le thème Midnight (simulé)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-contrast-dark.png" alt="Tableau de bord dans le thème sombre à contraste élevé (simulé)" width="90%">
  <br>
  <sub>Tableau de bord dans le thème sombre à contraste élevé (simulé)</sub>
</p>

## 📊 État du projet

| Élément | État |
|---|---|
| Structure, tests et CI | 🟡 |
| Fonctions | 🟡 |
| Validation sur matériel réel | 🟡 |

🟡 commencé, 💡 prévu, 🔴 non fait.

## 📂 Structure du dépôt

```text
SYNWAVE-STUDIO/
├── .github/
│       # Flux de travail et modèles
├── docs/
│       # Documentation et sources des figures
├── images/
│       # Bannière, icône et figures
├── public/
│       # Fichiers statiques
├── src/
│       # Code source
├── tools/
│       # Outils et validateur du dépôt
├── README.md, README_deu.md, README_fra.md, README_ita.md
│   README_jpn.md, README_por.md, README_spa.md, README_zho.md
│       # Ce document en huit langues
├── CODE_OF_CONDUCT.md, CONTRIBUTING.md, SECURITY.md
│   SUPPORT.md
│       # Contribution, conduite, sécurité et assistance
├── .gitattributes, .gitignore
│       # Réglages Git
├── package-lock.json, package.json, tsconfig.json
│   vite.config.ts
│       # Configuration de compilation
├── build-test.bat, build-test.sh, build.bat, build.sh
│   run.bat, run.sh, test.bat, test.sh
│       # Lanceurs de compilation, test et exécution
├── CHANGELOG.md
│       # Historique des changements
├── index.html
│       # Page d'entrée
├── LICENSE
│       # Texte de la licence
└── synwave.project.json
        # Manifeste du projet
```

<p align="center">
  <img src="images/repository-structure.svg" alt="Structure du dépôt" width="100%">
</p>

## 🚀 Prise en main

Vérifiez le dépôt, puis compilez et testez. Les compilations s'exécutent aussi sur GitHub Actions.

```bash
python tools/synwave_ci_validate.py
npm ci
npm run typecheck
npm run build
npm test
```

## 🛡️ Sécurité

Rien n'émet par défaut. L'armement est distinct de la configuration, l'inhibition RF matérielle indépendante a le dernier mot, et une valeur périmée ou absente est inconnue, jamais valide. Émettre exige une autorisation dans la plupart des pays.

## 🔗 Dépôts liés

**SYNWAVE** est composé de dépôts indépendants. Chacun a sa version, ses tests et son README ; voici toute la famille :

* **[SYNWAVE-CORE](https://github.com/JuanenRac/SYNWAVE-CORE)** - Le modèle commun de SYNWAVE : les contrats et définitions sur lesquels reposent les autres dépôts.
* **[SYNWAVE-DOCS](https://github.com/JuanenRac/SYNWAVE-DOCS)** - La documentation publique de SYNWAVE et les outils qui dessinent la marque et écrivent les README de tous les dépôts.
* **[SYNWAVE-SERVER](https://github.com/JuanenRac/SYNWAVE-SERVER)** - Le serveur de SYNWAVE : le point unique auquel les clients s'adressent pour l'API, l'état et l'orchestration.
* **SYNWAVE-STUDIO** (ce dépôt) - L'application web pour configurer et exploiter SYNWAVE depuis un ordinateur.
* **[SYNWAVE-HMI](https://github.com/JuanenRac/SYNWAVE-HMI)** - La console locale de l'équipement, sur un écran tactile ESP32-P4.
* **[SYNWAVE-HMI-NETWORK](https://github.com/JuanenRac/SYNWAVE-HMI-NETWORK)** - Un panneau autonome pour l'établi ou le mur : un écran tactile ESP32-P4 de 10,1 pouces qui fonctionne seul et joint le serveur par Ethernet ou Wi-Fi.
* **[SYNWAVE-ANDROID](https://github.com/JuanenRac/SYNWAVE-ANDROID)** - L'application Android pour superviser et piloter SYNWAVE depuis un téléphone ou une tablette.
* **[SYNWAVE-IOS](https://github.com/JuanenRac/SYNWAVE-IOS)** - L'application iPhone pour superviser et piloter SYNWAVE, portage de l'application Android.
* **[SYNWAVE-WATCH-ANDROID](https://github.com/JuanenRac/SYNWAVE-WATCH-ANDROID)** - L'application Wear OS pour les alertes et un bref résumé de l'état au poignet.
* **[SYNWAVE-MEDIA](https://github.com/JuanenRac/SYNWAVE-MEDIA)** - Acquisition des médias : sources, tampons, rééchantillonnage et métadonnées avant l'encodage.
* **[SYNWAVE-ENCODER](https://github.com/JuanenRac/SYNWAVE-ENCODER)** - Les moteurs d'encodage de SYNWAVE, développés par le projet.
* **[SYNWAVE-MUX](https://github.com/JuanenRac/SYNWAVE-MUX)** - Multiplexage selon la norme de diffusion, pour la FM et le DAB.
* **[SYNWAVE-BROADCAST](https://github.com/JuanenRac/SYNWAVE-BROADCAST)** - Planification et coordination des services diffusés : profils, continuité et bascule.
* **[SYNWAVE-CONTROL](https://github.com/JuanenRac/SYNWAVE-CONTROL)** - La frontière entre les services et le matériel : abstraction, pilotes et supervision.
* **[SYNWAVE-FPGA](https://github.com/JuanenRac/SYNWAVE-FPGA)** - La conception FPGA : la partie temps réel du trajet du signal et ses protections matérielles.
* **[SYNWAVE-RF](https://github.com/JuanenRac/SYNWAVE-RF)** - Contrôle RF : profils, autorisation d'émettre, données d'étalonnage et télémétrie.
* **[SYNWAVE-RF-ANALYZER](https://github.com/JuanenRac/SYNWAVE-RF-ANALYZER)** - Acquisition et mesure sur un échantillon couplé du signal de sortie.
* **[SYNWAVE-HARDWARE](https://github.com/JuanenRac/SYNWAVE-HARDWARE)** - Les fichiers de conception de la carte porteuse : convertisseurs, horloges, RF bas niveau et verrouillage.
* **[SYNWAVE-PA](https://github.com/JuanenRac/SYNWAVE-PA)** - La conception d'étages de puissance FM et DAB séparés, avec filtres et refroidissement.
* **[SYNWAVE-POWER](https://github.com/JuanenRac/SYNWAVE-POWER)** - La conception des alimentations, de la distribution continue, des protections et de l'ordre de mise sous tension.
* **[SYNWAVE-FIRMWARE](https://github.com/JuanenRac/SYNWAVE-FIRMWARE)** - Le micrologiciel des contrôleurs des modules : étages de puissance, alimentations et superviseur auxiliaire.
* **[SYNWAVE-OS](https://github.com/JuanenRac/SYNWAVE-OS)** - L'image Linux du module de calcul, avec ses services, ses mises à jour et sa récupération.
* **[SYNWAVE-INFRA](https://github.com/JuanenRac/SYNWAVE-INFRA)** - Livraison : empaquetage, signature, listes de composants, déploiement et retour arrière.
* **[SYNWAVE-TOOLS](https://github.com/JuanenRac/SYNWAVE-TOOLS)** - Outils de développement : validateurs, diagnostic, analyse de journaux et aides de laboratoire.
* **[SYNWAVE-TEST](https://github.com/JuanenRac/SYNWAVE-TEST)** - Simulateurs, vecteurs de conformité et bancs d'essai pour tout l'écosystème.
* **[SYNWAVE-SDK](https://github.com/JuanenRac/SYNWAVE-SDK)** - Bibliothèques clientes pour les programmes qui utilisent l'API publique de SYNWAVE.
* **[SYNWAVE-UPDATER](https://github.com/JuanenRac/SYNWAVE-UPDATER)** - Trouve, installe et met à jour les dépôts SYNWAVE sur un ordinateur, un projet à la fois, en ligne de commande ou dans une fenêtre en huit langues.

## 👤 Auteur

**JuanenRac (Electro Hobby 3D)** · electrohobby3d@gmail.com

## 📄 Licence

Voir [LICENSE](LICENSE) (GPL-3.0-or-later).
