// SYNWAVE-STUDIO - src/locales/fr.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// SYNWAVE - Studio texts, French. GPL-3.0-or-later.
import type { Texts } from "./en";

export const fr: Texts = {
  dashboard: "Tableau de bord", broadcast: "Diffusion", profiles: "Profils", validation: "Validation", rf: "RF", analyzer: "Analyseur",
  pa: "Amplificateur", sync: "Synchronisation", power: "Alimentation", network: "Réseau", alarms: "Alarmes", maintenance: "Maintenance",
  security: "Sécurité", pending: "Pas encore implémenté", language: "Langue",

  loginTitle: "Connexion", loginIntro: "Utilisez un jeton du fichier de sécurité du serveur.",
  serverTooOld: "Ce serveur ne sait pas dire à qui est le jeton. Mettez à jour SYNWAVE-SERVER.",
  token: "Jeton", remember: "Se souvenir de moi dans ce navigateur",
  rememberHint: "Sans cette case, le jeton reste en mémoire et disparaît à la fermeture de la page.",
  signIn: "Se connecter", signingIn: "Connexion…", signOut: "Se déconnecter",

  connected: "En direct", reconnecting: "Canal en direct fermé ; interrogation toutes les 2 s", offline: "Le serveur ne répond pas",
  simulated: "Sous-système simulé : rien ici n'est du matériel réel.",
  noTransmit: "Émission inhibée. Aucune action ici ne lance l'émission.",
  transmitterState: "Émetteur", rfCondition: "État RF", user: "Utilisateur", roleNote: "Seul ce que votre rôle permet est proposé ; le serveur vérifie chaque ordre.",
  criticalAlarms: "Alarmes critiques",
  role_viewer: "Observateur", role_operator: "Opérateur", role_engineer: "Ingénieur", role_service: "Maintenance technique",
  role_administrator: "Administrateur",
  muteRequest: "Demander la coupure RF",
  muteConfirm: "Demander au serveur de couper la RF ? Cela ne fait que couper et ne lance jamais l'émission.",
  muteSent: "Coupure demandée. Vérifiez l'état RF.", clearFault: "Effacer le défaut",
  clearConfirm: "Effacer ce défaut verrouillé ? Le serveur ne le fait que si la cause a disparu.",
  noConfigure: "Votre rôle ne permet pas de modifier la configuration.",

  tx_STOPPED: "Arrêté", tx_VALIDATING: "Validation", tx_PREPARING: "Préparation", tx_READY_MUTED: "Prêt, muet",
  tx_TX_ACTIVE: "En émission", tx_STOPPING: "Arrêt en cours", tx_FAULT_MUTED: "Coupé par un défaut",
  tx_RECOVERY_REQUIRED: "Rétablissement requis",
  rf_MUTED: "Coupée", rf_ACTIVE: "RF active", "rf_FAULT-MUTED": "Coupée par un défaut", rf_UNKNOWN: "Inconnu",

  health: "Santé du sous-système", health_UNKNOWN: "Inconnue", health_STARTING: "Démarrage", health_ONLINE: "En ligne",
  health_DEGRADED: "Dégradée", health_WARNING: "Avertissement", health_ERROR: "Erreur", health_CRITICAL: "Critique",
  health_MAINTENANCE: "Maintenance", health_OFFLINE: "Hors ligne",
  generation: "Génération de la configuration", blockers: "Conditions d'émission non remplies", noBlockers: "Aucune signalée",
  telemetry: "Télémétrie", metric: "Mesure", value: "Valeur", quality: "Qualité", age: "Âge",
  notFresh: "Pas de nouvelles récentes du serveur : l'affichage est ancien ou inconnu.",
  q_VALID: "Valide", q_STALE: "Périmée", q_INVALID: "Non valide", q_UNAVAILABLE: "Indisponible", q_SENSOR_FAULT: "Défaut du capteur",
  q_OUT_OF_RANGE: "Hors plage", q_SATURATED: "Saturée",

  activeAlarms: "Alarmes actives", closedAlarms: "Alarmes closes", noAlarms: "Aucune alarme", latched: "Verrouillée",
  acknowledge: "Acquitter", acknowledgedBy: "Acquittée par", since: "Depuis", sev_INFO: "Information", sev_WARNING: "Avertissement",
  sev_ERROR: "Erreur", sev_CRITICAL: "Critique",
  events: "Événements", noEvents: "Aucun événement depuis le début de cette session",
  eventsGap: "Des événements peuvent manquer dans cette liste.",
  eventsNeedLive: "Les événements arrivent par le canal en direct, fermé pour le moment.",

  configTitle: "Transaction de configuration",
  configIntro: "Une transaction terminée ne change que des paramètres. Elle n'arme ni n'émet jamais.",
  currentSettings: "Réglages en vigueur", noSettings: "Aucun", newTransaction: "Nouvelle transaction", settingName: "Nom",
  settingType: "Type", type_number: "Nombre", type_text: "Texte", type_boolean: "Booléen", addRow: "Ajouter un réglage",
  removeRow: "Retirer", create: "Créer",
  invalidSettings: "Les noms commencent par une minuscule (lettres, chiffres, _ et .), sans doublon ; chaque valeur doit suivre son type.",
  transaction: "Transaction", state: "État", baseGeneration: "Génération de départ", targetGeneration: "Génération cible",
  deadline: "Expire", report: "Rapport de validation", blockedBy: "L'application est bloquée par",
  commitConfirm: "Appliquer ce changement ? Il modifie des paramètres et n'émet pas.", confirm: "Confirmer", cancel: "Annuler",

  cfg_CREATED: "Créée", cfg_STAGED: "Chargée", cfg_VALIDATED: "Validée", cfg_PREPARED: "Préparée", cfg_COMMITTED: "Appliquée",
  cfg_COMPLETE: "Terminée", cfg_REJECTED: "Rejetée", cfg_ABORTED: "Abandonnée", cfg_EXPIRED: "Expirée",
  cfg_ROLLBACK_REQUIRED: "Retour arrière requis",
  step_stage: "Charger", step_validate: "Valider", step_prepare: "Préparer", step_commit: "Appliquer", step_abort: "Abandonner",
  result_PASS: "Réussie", result_WARNING: "Avertissement", result_BLOCK: "Bloque", result_NOT_APPLICABLE: "Sans objet",
  result_NOT_EVALUATED: "Non évaluée",
  guard_VALIDATED_AND_PREPARED: "Validée et préparée", guard_NOT_EXPIRED: "Non expirée", guard_SAME_BOOT: "Même démarrage du serveur",
  guard_BASE_GENERATION: "Fondée sur la configuration en vigueur", guard_TARGET_GENERATION: "Génération suivante",
  guard_SAME_DIGEST: "Même contenu", guard_MUTE_CONFIRMED: "Coupure confirmée", guard_DISARMED: "Désarmé",
  guard_HARDWARE_COMPATIBLE: "Matériel compatible", guard_NO_LATCHED_FAULT: "Aucun défaut verrouillé",

  err_INVALID_SCHEMA: "Le serveur n'a pas accepté le contenu de la requête.", err_PAYLOAD_TOO_LARGE: "La requête est trop grande.",
  err_UNAUTHENTICATED: "Le jeton n'a pas été accepté.",
  err_PERMISSION_DENIED: "Refusé : votre rôle ne le permet pas.",
  err_NOT_FOUND: "Le serveur ne l'a pas.", err_STALE_REVISION: "La configuration a changé entre-temps. Recommencez.",
  err_STALE_COMMAND: "Refusé à cause de son heure. Vérifiez l'horloge de cet ordinateur.",
  err_ID_CONFLICT: "Cet identifiant a déjà servi.", err_INVALID_STATE: "L'état actuel ne le permet pas.",
  err_INCOMPATIBLE_HARDWARE: "La validation n'est pas passée.", err_INTERLOCK_OPEN: "Une condition de sécurité n'est pas remplie.",
  err_RESOURCE_EXHAUSTED: "Le serveur ne peut pas en prendre davantage pour l'instant.",
  err_RATE_LIMITED: "Trop d'essais ratés. Patientez une minute.", err_BUSY: "Le sous-système ne répond pas.",
  err_INTERNAL_FAULT: "Défaut interne du serveur.",
  err_NETWORK: "Le serveur ne répond pas. On ignore si l'ordre a été appliqué ; vérifiez l'état.",
};
